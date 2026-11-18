"""Send due parent-only follow-up notices; never print recipients or child data."""
import os,json,smtplib,ssl
from email.message import EmailMessage
from runtime_config import load_secret_files
load_secret_files()
import server,parental_consent

def send(email):
    msg=EmailMessage();msg['From']=os.environ['WOPH_SMTP_FROM'];msg['To']=email;msg['Subject']='WOPH parent consent reminder / Pengingat persetujuan orang tua'
    msg.set_content(parental_consent.email_notice(os.environ['WOPH_PUBLIC_URL'].rstrip('/')))
    with smtplib.SMTP_SSL(os.environ['WOPH_SMTP_HOST'],int(os.getenv('WOPH_SMTP_PORT','465')),timeout=20,context=ssl.create_default_context()) as smtp:
        smtp.login(os.environ['WOPH_SMTP_USER'],os.environ['WOPH_SMTP_PASSWORD']);smtp.send_message(msg)

if __name__=='__main__':
    if server.MODE!='production' or os.getenv('WOPH_DATA_REGION')!='ID':raise SystemExit('Production Indonesia configuration required')
    with server.connect() as db:report=parental_consent.deliver_due(db,send)
    print(json.dumps(report))
    if report['failed']:raise SystemExit(1)
