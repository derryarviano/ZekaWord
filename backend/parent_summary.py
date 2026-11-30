"""Parent-requested weekly practice summary, emailed to the account's own address.

Privacy design:
- The app builds the summary on the device from aggregate counts only (lessons,
  minutes, stars per skill area, number of clearly spoken words, up to four
  activity names to replay). No answers, transcripts, audio or backup contents
  are sent, and the server does not open family backups to build it.
- Nothing is stored except the time of the last email, for rate limiting.
- Off by default. WOPH_PARENT_SUMMARY=test sends only to addresses listed in
  WOPH_PARENT_SUMMARY_TEST_EMAILS; =on is the owner's later decision.
"""
import html, math, os, time

MIN_INTERVAL = 20 * 3600
AREAS = ('sounds', 'words', 'hands')


class SummaryError(Exception):
    def __init__(self, status, message):
        self.status, self.message = status, message


def initialize(db):
    db.execute('CREATE TABLE IF NOT EXISTS parent_summary_log('
               'account_id TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,'
               'sent REAL NOT NULL)')


def mode():
    value = os.getenv('WOPH_PARENT_SUMMARY', 'off')
    return value if value in ('off', 'test', 'on') else 'off'


def allowed(email):
    if mode() == 'on':
        return True
    if mode() == 'test':
        tests = {e.strip().lower() for e in os.getenv('WOPH_PARENT_SUMMARY_TEST_EMAILS', '').split(',') if e.strip()}
        return email.lower() in tests
    return False


def _int(value, top):
    if isinstance(value, bool) or not isinstance(value, int) or not 0 <= value <= top:
        raise SummaryError(400, 'Invalid summary number')
    return value


def _stars(value):
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value) or not 0 <= value <= 3:
        raise SummaryError(400, 'Invalid summary stars')
    return round(float(value), 1)


def _text(value, top):
    if not isinstance(value, str) or not value.strip() or len(value) > top or any(ord(c) < 32 for c in value):
        raise SummaryError(400, 'Invalid summary text')
    return value.strip()


def validate(summary, nicknames):
    """Accept only the aggregate fields; nicknames must belong to the account."""
    if not isinstance(summary, dict) or set(summary) != {'schema', 'language', 'children'}:
        raise SummaryError(400, 'Unsupported summary fields')
    if summary['schema'] != 1 or summary['language'] not in ('en', 'id'):
        raise SummaryError(400, 'Unsupported summary version')
    children = summary['children']
    if not isinstance(children, list) or not 1 <= len(children) <= 3:
        raise SummaryError(400, 'Invalid summary children')
    clean = []
    for child in children:
        keys = {'nickname', 'lessons', 'minutes', 'areas', 'fluentWords', 'replay'}
        if not isinstance(child, dict) or set(child) != keys:
            raise SummaryError(400, 'Unsupported summary fields')
        nickname = _text(child['nickname'], 40)
        if nickname not in nicknames:
            raise SummaryError(409, 'Profiles changed. Refresh before sending.')
        areas = child['areas']
        if not isinstance(areas, dict) or set(areas) != set(AREAS):
            raise SummaryError(400, 'Invalid summary areas')
        replay = child['replay']
        if not isinstance(replay, list) or len(replay) > 4:
            raise SummaryError(400, 'Invalid summary replay list')
        clean.append({
            'nickname': nickname,
            'lessons': _int(child['lessons'], 500),
            'minutes': _int(child['minutes'], 7 * 24 * 60),
            'areas': {a: _stars(areas[a]) for a in AREAS},
            'fluentWords': _int(child['fluentWords'], 500),
            'replay': [_text(r, 40) for r in replay],
        })
    return {'language': summary['language'], 'children': clean}


TEXT = {
    'en': {
        'subject': 'WOPH this week',
        'intro': 'Here is this week\'s practice on WOPH, as you requested from the parent area.',
        'lessons': '{n} lessons · {m} minutes',
        'areas': {'sounds': 'Sounds & Letters', 'words': 'Words & Stories', 'hands': 'Little Hands, Little Voices'},
        'stars': '{v} stars on average',
        'none': 'not played yet',
        'fluent': 'Words said clearly: {n}',
        'replay': 'Worth playing again: {list}',
        'note': 'Practice reflects attempts and support, not a diagnosis or a formal mastery score. '
                'This email was sent because you pressed the button in the parent area; WOPH does not send it on its own.',
    },
    'id': {
        'subject': 'WOPH minggu ini',
        'intro': 'Berikut latihan minggu ini di WOPH, sesuai permintaan Anda dari area orang tua.',
        'lessons': '{n} pelajaran · {m} menit',
        'areas': {'sounds': 'Bunyi & Huruf', 'words': 'Kata & Cerita', 'hands': 'Tangan Kecil, Suara Kecil'},
        'stars': 'rata-rata {v} bintang',
        'none': 'belum dimainkan',
        'fluent': 'Kata yang diucapkan dengan jelas: {n}',
        'replay': 'Bagus dimainkan lagi: {list}',
        'note': 'Latihan mencerminkan usaha dan bantuan, bukan diagnosis atau skor penguasaan resmi. '
                'Email ini dikirim karena Anda menekan tombol di area orang tua; WOPH tidak mengirimnya sendiri.',
    },
}


def compose(message, summary):
    """Fill an EmailMessage with plain text and a simple HTML version."""
    t = TEXT[summary['language']]
    message['Subject'] = t['subject']
    lines, blocks = [t['intro'], ''], [f'<p>{html.escape(t["intro"])}</p>']
    for child in summary['children']:
        head = child['nickname']
        total = t['lessons'].format(n=child['lessons'], m=child['minutes'])
        rows = [f'{t["areas"][a]}: ' + (t['stars'].format(v=child['areas'][a]) if child['areas'][a] > 0 else t['none'])
                for a in AREAS]
        rows.append(t['fluent'].format(n=child['fluentWords']))
        if child['replay']:
            rows.append(t['replay'].format(list=', '.join(child['replay'])))
        lines += [head, total] + ['- ' + r for r in rows] + ['']
        blocks.append(f'<h2 style="font-family:sans-serif;color:#352b49">{html.escape(head)}</h2>'
                      f'<p><strong>{html.escape(total)}</strong></p><ul>'
                      + ''.join(f'<li>{html.escape(r)}</li>' for r in rows) + '</ul>')
    lines.append(t['note'])
    blocks.append(f'<p style="color:#6b6478;font-size:13px">{html.escape(t["note"])}</p>')
    message.set_content('\n'.join(lines))
    message.add_alternative('<div style="font-family:sans-serif;max-width:560px">' + ''.join(blocks) + '</div>',
                            subtype='html')


def claim(db, account_id, now=None):
    """Allow one email per account per 20 hours; claimed before sending."""
    now = now or time.time()
    row = db.execute('SELECT sent FROM parent_summary_log WHERE account_id=?', (account_id,)).fetchone()
    if row and now - row['sent'] < MIN_INTERVAL:
        raise SummaryError(429, 'A summary was already sent today')
    db.execute('INSERT INTO parent_summary_log VALUES(?,?) ON CONFLICT(account_id) DO UPDATE SET sent=excluded.sent',
               (account_id, now))
