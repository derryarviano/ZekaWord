"""Append a versioned development seed; never overwrite an existing mission version."""
import json,os,secrets,sys,time
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/'backend'))
import server
from seed import seed
if server.MODE!='development':raise SystemExit('Development command is disabled in production')
server.initialize()
with server.connect() as db:
    latest,data=server.content_row(db);fresh=seed()
    if data!=fresh:
        version=db.execute('SELECT max(version)+1 FROM content').fetchone()[0]
        db.execute('INSERT INTO content VALUES(?,?,?,?)',(version,server.encode(fresh),'published-development',time.time()))
        print('Appended development seed version',version)
    else:print('Development content is current')
    if not db.execute("SELECT 1 FROM accounts WHERE role='admin'").fetchone():
        password=secrets.token_urlsafe(22);email='studio@woph.test'
        db.execute('INSERT INTO accounts VALUES(?,?,?,?,?)',(server.uid(),email,server.password_hash(password),'admin',time.time()))
        file=ROOT/'backend/data/development-access.json';file.write_text(json.dumps({'email':email,'password':password,'url':'http://127.0.0.1:4180/'},indent=2))
        print('Local admin created; credentials are in ignored backend/data/development-access.json')
