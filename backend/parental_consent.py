"""Versioned parent notice and explicit consent; no identity documents collected.
This is a technical control, not a legal certification or approved COPPA safe harbor.
"""
import time
VERSION='child-data-2026-11-v1'
NOTICE={
 'en':[
  'Zeka Edu Studio manages WOPH data. Don Yaku Studio publishes the app. Privacy contact: admin@zeka.co.id.',
  'A child cloud profile contains a nickname, age band, language, optional gender and learning preferences. Connected missions store learning progress. A full history of answers, learning time, created books, coins and pet items is uploaded only when you separately choose manual backup.',
  'Account and child data stay on our Biznet GIO server in Indonesia. Encrypted local recovery copies expire within seven days. These same-server copies do not guarantee recovery after loss of that server.',
  'Resend processes only parent email addresses and verification, reset and consent messages in the United States. No child profile, answers, photos, recordings or account passwords are sent to Resend. Its standard email/log retention is 30 days.',
  'We do not request a child legal name, exact birth date, photo, identity document or recording upload. Optional microphone recognition stays on supported devices. No ads or advertising profile are used.',
  'You can view this notice, withdraw consent or delete your account in the Parent area. Withdrawing removes child cloud profiles and the current backup and prevents new child cloud data until consent is given again. Local copies on other devices must be managed there. Deletion invalidates earlier infrastructure snapshots.',
  'Confirm that you are the parent or legal guardian and agree to these child-data practices. Manual full-history backup remains a separate choice. We schedule a follow-up consent notice to your parent email after 24 hours; it explains how to withdraw.'
 ],
 'id':[
  'Zeka Edu Studio mengelola data WOPH. Don Yaku Studio menerbitkan aplikasi. Kontak privasi: admin@zeka.co.id.',
  'Profil cloud anak memuat nama panggilan, kelompok usia, bahasa, jenis kelamin opsional dan preferensi belajar. Misi terhubung menyimpan progres. Riwayat jawaban lengkap, waktu belajar, buku buatan, koin dan barang peliharaan hanya diunggah jika Anda memilih backup manual secara terpisah.',
  'Data akun dan anak disimpan di server Biznet GIO kami di Indonesia. Salinan pemulihan lokal terenkripsi kedaluwarsa maksimal tujuh hari. Salinan pada server yang sama ini tidak menjamin pemulihan jika server hilang.',
  'Resend hanya memproses email orang tua dan pesan verifikasi, reset serta persetujuan di Amerika Serikat. Profil anak, jawaban, foto, rekaman dan kata sandi akun tidak dikirim ke Resend. Retensi email/log standar penyedia adalah 30 hari.',
  'Kami tidak meminta nama lengkap, tanggal lahir lengkap, foto, dokumen identitas atau unggahan rekaman anak. Pengenalan mikrofon opsional tetap di perangkat yang mendukung. Tidak ada iklan atau profil periklanan.',
  'Anda dapat membaca pemberitahuan, menarik persetujuan atau menghapus akun di area orang tua. Penarikan menghapus profil cloud anak dan backup terkini serta menghentikan data cloud anak baru sampai persetujuan diberikan kembali. Salinan lokal perangkat lain dikelola di perangkat tersebut. Penghapusan membatalkan snapshot infrastruktur sebelumnya.',
  'Konfirmasikan bahwa Anda orang tua atau wali yang sah dan setuju dengan praktik data anak ini. Backup riwayat lengkap tetap pilihan terpisah. Pemberitahuan lanjutan dijadwalkan ke email orang tua setelah 24 jam dan menjelaskan cara menarik persetujuan.'
 ]}

class ConsentError(Exception):
    def __init__(self,status,message):self.status,self.message=status,message

def initialize(db):
    db.execute("""CREATE TABLE IF NOT EXISTS parent_consents (
      account_id TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
      notice_version TEXT NOT NULL,accepted REAL NOT NULL,confirmation_due REAL,
      confirmation_attempted REAL,confirmation_sent REAL,confirmation_error TEXT,
      revoked REAL,source TEXT NOT NULL DEFAULT 'parent')""")

def status(db,aid,required=True,include_notice=False):
    row=db.execute('SELECT notice_version,accepted,confirmation_due,confirmation_attempted,confirmation_sent,confirmation_error,revoked FROM parent_consents WHERE account_id=?',(aid,)).fetchone()
    accepted=bool(row and row[0]==VERSION and row[6] is None)
    result={'required':required,'noticeVersion':VERSION,'accepted':accepted,'acceptedAt':row[1] if accepted else None,'revoked':bool(row and row[6] is not None),'confirmationStatus':'sent' if row and row[4] else 'failed' if row and row[5] else 'review-required' if row and row[3] else 'pending' if row and row[2] else 'not-scheduled'}
    if include_notice:result['notice']=NOTICE
    return result

def require(db,aid,production):
    if not production:return
    if not db.execute('SELECT 1 FROM verified_accounts WHERE account_id=?',(aid,)).fetchone():raise ConsentError(403,'Verify the parent email before creating or sending child cloud data.')
    if not status(db,aid)['accepted']:raise ConsentError(403,'Parent consent to the child-data notice is required before child cloud data can be created or sent.')

def accept(db,aid,version,accepted,source='parent',now=None):
    if version!=VERSION or accepted is not True:raise ConsentError(400,'Explicit agreement to the current parent notice is required.')
    if source not in ['parent','review-fixture']:raise ConsentError(400,'Invalid consent source')
    if not db.execute('SELECT 1 FROM verified_accounts WHERE account_id=?',(aid,)).fetchone():raise ConsentError(403,'Verify the parent email first.')
    if status(db,aid)['accepted']:return status(db,aid)
    now=time.time() if now is None else now
    due=now+86400 if source=='parent' else None
    db.execute('INSERT OR REPLACE INTO parent_consents VALUES(?,?,?,?,NULL,NULL,NULL,NULL,?)',(aid,VERSION,now,due,source))
    return status(db,aid)

def revoke(db,aid,now=None):
    import recovery_guard,family_backup
    now=time.time() if now is None else now
    recovery_guard.invalidate(db)
    family_backup.delete(db,aid,family_backup.status(db,aid)['revision'])
    db.execute('DELETE FROM profiles WHERE account_id=?',(aid,))
    db.execute('UPDATE parent_consents SET revoked=?,confirmation_due=NULL WHERE account_id=?',(now,aid))
    return status(db,aid)

def email_notice(base):
    if not base.startswith('https://'):raise ConsentError(503,'A secure public notice address is required.')
    return '\n\n'.join(NOTICE['en'])+'\n\n--- Bahasa Indonesia ---\n\n'+'\n\n'.join(NOTICE['id'])+'\n\nPrivacy / Privasi: '+base+'/privacy.html\nManage or withdraw / Kelola atau tarik persetujuan: '+base+'/?parent-privacy=1\nDelete account / Hapus akun: '+base+'/delete-account.html\n'

def deliver_due(db,send,now=None):
    now=time.time() if now is None else now
    rows=db.execute("SELECT c.account_id,a.email FROM parent_consents c JOIN accounts a ON a.id=c.account_id WHERE c.notice_version=? AND c.source='parent' AND c.revoked IS NULL AND c.confirmation_due<=? AND c.confirmation_sent IS NULL AND c.confirmation_attempted IS NULL LIMIT 25",(VERSION,now)).fetchall()
    sent=failed=0
    for aid,email in rows:
        # Claim before SMTP: ambiguous failures must not cause automatic duplicate email.
        cur=db.execute("UPDATE parent_consents SET confirmation_attempted=? WHERE account_id=? AND revoked IS NULL AND confirmation_attempted IS NULL AND notice_version=? AND source='parent' AND confirmation_due<=?",(now,aid,VERSION,now));db.commit()
        if cur.rowcount!=1:continue
        try:send(email)
        except Exception as error:
            db.execute('UPDATE parent_consents SET confirmation_error=? WHERE account_id=?',(type(error).__name__,aid));db.commit();failed+=1
        else:
            db.execute('UPDATE parent_consents SET confirmation_sent=? WHERE account_id=?',(now,aid));db.commit();sent+=1
    return {'sent':sent,'failed':failed,'recipientAddressesPrinted':False}
