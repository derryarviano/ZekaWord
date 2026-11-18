"""Short action-first verification email; full parent notice remains below it."""

import html

def compose(message,base,token,notice):

    link=base+'/verify.html#token='+token

    intro='Verify your WOPH email / Verifikasi email WOPH'

    note='Valid for 24 hours, one use. Verification is not child-data consent. / Berlaku 24 jam, sekali pakai. Verifikasi bukan persetujuan data anak.'

    message.set_content(intro+'\n\n'+link+'\n\n'+note+'\n\n--- Parent privacy notice / Pemberitahuan orang tua ---\n'+notice)

    message.add_alternative('<html><body style="font:16px Arial,sans-serif;line-height:1.5;color:#302344"><h2>Welcome to WOPH!</h2><p>Verify your parent email / Verifikasi email orang tua.</p><p><a style="display:inline-block;padding:16px 24px;background:#6542a6;color:white;border-radius:16px;text-decoration:none" href="'+html.escape(link,quote=True)+'">Verify email · Verifikasi email</a></p><p>'+html.escape(note)+'</p><hr><h3>Parent privacy notice / Pemberitahuan orang tua</h3><div style="font-size:13px">'+html.escape(notice).replace('\n','<br>')+'</div></body></html>',subtype='html')

