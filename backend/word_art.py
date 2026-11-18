"""Original geometric object illustrations; unsupported seed art is visibly marked in admin."""
from html import escape
from seed import seed
WORDS={w['id']:w for w in seed()['words']}
def word_svg(wid):
    word=WORDS.get(wid,{}).get('word',wid.split('-',1)[-1]);word=word.lower()
    fruit=['apel','apple','tomat','nanas','pisang','jagung','wortel','carrot','roti','jam','egg','es']
    shapes={
    'apple':'<path fill="#ff7c62" d="M100 68C45 28 10 81 42 137Q64 181 100 159Q138 181 165 129C190 72 147 30 100 68Z"/><path d="M100 67Q94 35 113 23"/><path fill="#79cba5" d="M108 48Q119 16 153 28Q146 55 108 48Z"/><path d="M57 83Q44 99 53 119" stroke="#fff4db" stroke-width="9"/>',
    'ball':'<circle cx="100" cy="102" r="69" fill="#ffc85d"/><path d="M38 72Q105 108 158 144M76 38Q60 106 118 170M154 54Q96 76 44 135" stroke="#ee7b76" stroke-width="15"/>',
    'fish':'<path fill="#8ebff0" d="M45 105L15 72V138Z"/><path fill="#8ebff0" d="M44 105Q106 12 183 105Q106 194 44 105Z"/><path d="M112 49L93 31L81 66M110 160L91 177L80 144" fill="#79cba5"/><circle cx="147" cy="92" r="8" fill="#153452"/><path d="M165 117Q171 122 175 115"/>',
    'cat':'<path fill="#edb177" d="M48 76L39 24L82 57Q102 49 121 57L163 24L152 78Q178 112 148 152Q101 191 53 152Q24 118 48 76Z"/><path d="M46 105H68M137 105H158M94 130L101 137L109 130M101 137V147M27 128L66 136M25 148L64 145M137 135L178 127M139 145L180 149"/><circle cx="74" cy="109" r="5" fill="#153452"/><circle cx="129" cy="109" r="5" fill="#153452"/>',
    'dog':'<path fill="#b88b70" d="M58 48Q6 34 24 128Q42 147 62 103M142 48Q194 34 176 128Q158 147 138 103"/><path fill="#f5d4a7" d="M53 68Q100 24 148 68L151 135Q139 175 101 177Q58 174 48 136Z"/><circle cx="77" cy="98" r="6" fill="#153452"/><circle cx="125" cy="98" r="6" fill="#153452"/><path fill="#153452" d="M88 123Q100 115 113 123L101 137Z"/><path d="M101 137V146Q116 160 125 147M101 146Q84 161 77 146"/>',
    'house':'<path fill="#ffcc83" d="M39 90H162V175H39Z"/><path fill="#a689d4" d="M22 90L100 27L180 90Z"/><path fill="#fff7de" d="M82 175V119Q100 104 119 119V175"/><rect x="49" y="108" width="24" height="29" rx="7" fill="#9dd8e5"/><rect x="129" y="108" width="24" height="29" rx="7" fill="#9dd8e5"/>',
    'moon':'<path fill="#ffcf68" d="M128 25Q38 30 40 108Q51 183 128 168Q164 159 177 123Q112 153 93 98Q82 54 128 25Z"/><circle cx="67" cy="118" r="8" fill="#f3b44d" stroke="none"/>',
    'sun':'<circle cx="100" cy="100" r="45" fill="#ffce68"/><path d="M100 15V35M100 165V185M15 100H35M165 100H185M40 40L54 54M146 146L160 160M40 160L54 146M146 54L160 40" stroke="#eeb551" stroke-width="10"/>',
    'car':'<path fill="#aa96dd" d="M23 105L48 91L68 54H129L153 90L179 105V148H23Z"/><path fill="#d9f2f1" d="M63 91L78 65H117L135 91Z"/><circle cx="58" cy="149" r="21" fill="#153452"/><circle cx="145" cy="149" r="21" fill="#153452"/><circle cx="58" cy="149" r="9" fill="#fff7de"/><circle cx="145" cy="149" r="9" fill="#fff7de"/>',
    'flower':'<path d="M100 95V177M100 143Q60 114 56 141Q64 167 100 159" stroke="#64ac8e" stroke-width="9"/><g fill="#bca1e6"><ellipse cx="100" cy="56" rx="20" ry="32"/><ellipse cx="66" cy="82" rx="32" ry="20"/><ellipse cx="134" cy="82" rx="32" ry="20"/><ellipse cx="81" cy="111" rx="20" ry="30"/><ellipse cx="119" cy="111" rx="20" ry="30"/></g><circle cx="100" cy="83" r="23" fill="#ffce68"/>',
    'hat':'<path fill="#bba3e6" d="M54 125L66 50Q100 24 134 50L147 125Z"/><path fill="#ffcc83" d="M33 124Q99 102 168 124L178 147Q98 170 23 147Z"/>',
    'hand':'<path fill="#f5c8a2" d="M65 168L33 116Q29 96 46 100L64 121V52Q67 35 78 47V91V34Q85 18 96 34V91V35Q107 23 115 38V94V54Q127 42 134 58V126Q149 88 162 99Q169 103 156 137L136 167Z"/>',
    'chair':'<rect x="51" y="30" width="100" height="75" rx="17" fill="#a58bd3"/><path d="M54 91V176M147 91V176" stroke="#7559ac" stroke-width="13"/><rect x="43" y="103" width="116" height="33" rx="10" fill="#ffcc83"/>',
    'eye':'<path fill="#fff8e4" d="M15 103Q100 3 185 103Q100 198 15 103Z"/><ellipse cx="100" cy="103" rx="34" ry="43" fill="#80bfd4"/><ellipse cx="100" cy="103" rx="17" ry="30" fill="#153452"/><circle cx="110" cy="87" r="7" fill="#fff8e4" stroke="none"/>',
    'lamp':'<path fill="#ffce68" d="M67 34H136L163 109H39Z"/><path d="M100 109V167M70 170H130" stroke-width="10"/><path d="M151 112V137"/>',
    'flag':'<path d="M59 25V177" stroke-width="9"/><path fill="#b69bdd" d="M62 30Q100 13 146 39L137 99Q100 73 62 92Z"/>',
    'kite':'<path fill="#a58bd3" d="M100 20L153 83L100 143L47 83Z"/><path d="M100 20V143M47 83H153M100 143Q157 183 101 191" stroke="#fff2da" stroke-width="5"/>',
    'egg':'<path fill="#fff2d1" d="M100 24C69 24 35 91 39 126Q43 175 100 176Q157 175 161 126C165 91 131 24 100 24Z"/>',
    'carrot':'<path fill="#ffac63" d="M48 75L89 45Q165 119 166 177Q100 155 48 75Z"/><path d="M68 56L39 25M70 56L79 17M68 56L22 53" stroke="#72b48a" stroke-width="14"/><path d="M96 80L82 94M125 111L113 124"/>',
    'book':'<path fill="#b69bdd" d="M23 42Q64 26 100 47Q138 26 177 42V164Q137 148 100 170Q64 148 23 164Z"/><path d="M100 47V170M44 65Q65 58 83 68M118 68Q140 58 159 65"/>',
    'leaf':'<path fill="#81b892" d="M39 158Q15 57 164 30Q187 172 39 158Z"/><path d="M34 170L143 53M66 136L62 92M91 110L132 112M112 88L108 53" stroke="#4e8272" stroke-width="5"/>',
    'lizard':'<path fill="#91c69f" d="M83 76Q112 44 139 69Q162 89 135 113Q113 142 89 124Q44 117 26 159Q26 106 75 101Z"/><path d="M87 84L64 61L44 66M101 122L83 150L61 152M129 84L151 56L171 59M131 114L157 135L175 132" stroke="#6b9d81" stroke-width="13"/><circle cx="133" cy="79" r="5" fill="#17334c"/>',
    'ice':'<path fill="#a8d9ec" d="M45 64L108 37L166 69L159 142L96 170L40 133Z"/><path d="M45 64L102 98L166 69M102 98L96 170M64 68L103 50" stroke="#f5fcff" stroke-width="6"/>',
    'teeth':'<path fill="#fffefa" d="M52 44Q77 28 100 45Q123 28 148 44Q175 68 149 110L137 163Q129 181 116 160L100 129L84 160Q71 181 63 163L51 110Q25 68 52 44Z"/>',
    'nose':'<path fill="#f3caa7" d="M85 38Q99 23 113 39L134 112Q159 119 150 140Q138 154 121 145Q100 163 79 145Q58 154 50 140Q41 119 66 112Z"/>',
    'camera':'<rect x="24" y="65" width="153" height="103" rx="20" fill="#aa98d3"/><path fill="#aa98d3" d="M64 65L75 40H126L139 65"/><circle cx="102" cy="116" r="37" fill="#d9f0f5"/><circle cx="102" cy="116" r="22" fill="#80b9d1"/><circle cx="155" cy="86" r="6" fill="#ffe5a3"/>',
    }
    mapping={'apel':'apple','apple':'apple','bola':'ball','ball':'ball','cat':'cat','cicak':'lizard','dog':'dog','fish':'fish','ikan':'fish','moon':'moon','sun':'sun','hat':'hat','tangan':'hand','chair':'chair','kursi':'chair','mata':'eye','hidung':'nose','lampu':'lamp','kite':'kite','egg':'egg','carrot':'carrot','wortel':'carrot','van':'car','bus':'car','daun':'leaf','gigi':'teeth','foto':'camera','es':'ice'}
    key=mapping.get(word)
    if key:shape=shapes[key]
    elif word=='house':shape=shapes['house']
    elif word in ['flower','lamp','flag']:shape=shapes[word]
    else:
        letter=escape(WORDS.get(wid,{}).get('letter',word[:1].upper()))
        shape=f'<rect x="34" y="30" width="132" height="140" rx="35" fill="#e5dcf6"/><text x="100" y="135" text-anchor="middle" stroke="none" fill="#153452" font-family="sans-serif" font-size="100">{letter}</text>'
    # Art aliases are illustrative development placeholders, explicitly listed for replacement.
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="#2e4258" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><title>{escape(word)}</title>{shape}</svg>'
