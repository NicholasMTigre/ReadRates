import hashlib, secrets, sqlite3, json, re, time, os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from http.cookies import SimpleCookie
from pathlib import Path
from contextlib import closing

os.chdir(Path(__file__).parent)
database = os.getenv("READRATES_DB","readrates.sqlite")
with closing(sqlite3.connect(database)) as db:
    db.executescript("""
    CREATE TABLE IF NOT EXISTS bios(name TEXT PRIMARY KEY,bio TEXT);
    CREATE TABLE IF NOT EXISTS follows(reader TEXT,target TEXT,PRIMARY KEY(reader,target));
    CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY COLLATE NOCASE, salt BLOB, digest BLOB);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,name TEXT,expires INTEGER);
    CREATE TABLE IF NOT EXISTS books(id INTEGER PRIMARY KEY,title TEXT COLLATE NOCASE,author TEXT COLLATE NOCASE,cover INTEGER,UNIQUE(title,author));
    CREATE TABLE IF NOT EXISTS logs(name TEXT,book INTEGER,rating INTEGER,review TEXT,updated REAL,PRIMARY KEY(name,book));
    """)
    for i,title,author in [
        (3,'The Midnight Library','Matt Haig'),(13,'The Alchemist','Paulo Coelho'),
        (0,'Everything I Never Told You','Celeste Ng'),(14,'Dune','Frank Herbert'),
        (1,'The Creative Act','Rick Rubin'),(7,'Project Hail Mary','Andy Weir'),
        (6,'Little Fires Everywhere','Celeste Ng'),(9,'Beloved','Toni Morrison'),
        (16,'Pride and Prejudice','Jane Austen'),(8,'Brave New World','Aldous Huxley'),
        (12,'Harlem Shuffle','Colson Whitehead'),(15,'Gone Girl','Gillian Flynn'),
        (2,'The Personal Librarian','Marie Benedict & Victoria Christopher Murray'),
        (5,'Tomorrow, and Tomorrow, and Tomorrow','Gabrielle Zevin')]:
        db.execute("INSERT OR IGNORE INTO books(title,author,cover) VALUES(?,?,?)",(title,author,i))
    db.commit()

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args):
        super().__init__(*args,directory='public')

    def reply(self,data,status=200):
        self.send_response(status)
        self.send_header('Content-Type','application/json')
        self.send_header('Cache-Control','no-store')
        if self.cookie is not None:
            secure='; Secure' if os.getenv('SECURE_COOKIE')=='1' else ''
            self.send_header('Set-Cookie',f'sid={self.cookie}; HttpOnly; SameSite=Strict; Path=/; Max-Age={2592000 if self.cookie else 0}{secure}')
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())

    def do_POST(self):
        self.cookie=None
        try:
            size=int(self.headers.get('Content-Length',0))
            if self.headers.get('Content-Type')!='application/json' or not 0<size<=40000:
                raise ValueError('Invalid request')
            data=json.loads(self.rfile.read(size))
            if not isinstance(data,dict):
                raise ValueError('Invalid request')
            with closing(sqlite3.connect(database)) as db, db:
                db.row_factory=sqlite3.Row
                result=self.process(db.execute,data)
            self.reply(result)
        except (ValueError,TypeError,OverflowError) as e:
            self.cookie=None
            self.reply({'error':str(e)},400)
        except sqlite3.IntegrityError:
            self.cookie=None
            self.reply({'error':'That username is taken.'},409)

    def process(self,q,d):
        def field(key,limit,optional=False):
            v=d.get(key,'')
            if not isinstance(v,str) or len(v)>limit or (not optional and not v.strip()):
                raise ValueError('Check your '+key)
            return v.strip() if key!='password' else v
        sid=SimpleCookie(self.headers.get('Cookie','')).get('sid')
        token=sid.value if sid else ''
        if self.path not in ('/state',):
            q('BEGIN IMMEDIATE')
        session=q('SELECT name FROM sessions WHERE token=? AND expires>?',(token,time.time())).fetchone()
        me=session[0] if session else None
        if self.path in ('/signup','/login'):
            name=field('username',24)
            password=field('password',256)
            if not re.fullmatch('[a-zA-Z0-9_]{3,24}',name) or len(password)<8:
                raise ValueError('Use 3–24 letters, numbers or underscores and a password of at least 8 characters.')
            user=q('SELECT * FROM users WHERE name=?',(name,)).fetchone()
            salt=user['salt'] if user else secrets.token_bytes(16)
            digest=hashlib.pbkdf2_hmac('sha256',password.encode(),salt,600000)
            if self.path=='/signup':
                q('INSERT INTO users VALUES(?,?,?)',(name,salt,digest))
            elif not user or not secrets.compare_digest(user['digest'],digest):
                raise ValueError('Incorrect username or password.')
            else:
                name=user['name']
            self.cookie=secrets.token_urlsafe()
            q('INSERT INTO sessions VALUES(?,?,?)',(self.cookie,name,time.time()+2592000))
            me=name
        elif self.path in ('/username','/password'):
            if not me:
                raise ValueError('Please sign in again.')
            user=q('SELECT * FROM users WHERE name=?',(me,)).fetchone()
            current=field('password',256)
            digest=hashlib.pbkdf2_hmac('sha256',current.encode(),user['salt'],600000)
            if not secrets.compare_digest(user['digest'],digest):
                raise ValueError('Incorrect current password.')
            if self.path=='/username':
                name=field('username',24)
                if not re.fullmatch('[a-zA-Z0-9_]{3,24}',name):
                    raise ValueError('Use 3–24 letters, numbers or underscores.')
                for table,column in [('users','name'),('logs','name'),('bios','name'),
                                     ('sessions','name'),('follows','reader'),('follows','target')]:
                    q(f'UPDATE {table} SET {column}=? WHERE {column}=?',(name,me))
                me=name
            else:
                new=d.get('newPassword')
                if not isinstance(new,str) or not new.strip() or not 8<=len(new)<=256 or new==current:
                    raise ValueError('Choose a different password of 8–256 characters.')
                if new!=d.get('confirm'):
                    raise ValueError('Passwords do not match.')
                salt=secrets.token_bytes(16)
                digest=hashlib.pbkdf2_hmac('sha256',new.encode(),salt,600000)
                q('UPDATE users SET salt=?,digest=? WHERE name=?',(salt,digest,me))
                q('DELETE FROM sessions WHERE name=?',(me,))
                self.cookie=secrets.token_urlsafe()
                q('INSERT INTO sessions VALUES(?,?,?)',(self.cookie,me,time.time()+2592000))
        elif self.path=='/logout':
            q('DELETE FROM sessions WHERE token=?',(token,))
            self.cookie=''
            me=None
        elif self.path in ('/save','/remove'):
            if not me:
                raise ValueError('Please sign in again.')
            def number(key):
                value=str(d.get(key,''))
                if not re.fullmatch('[0-9]{1,15}',value):
                    raise ValueError('Invalid '+key)
                return int(value)
            book=number('book')
            if self.path=='/remove':
                if not q('DELETE FROM logs WHERE name=? AND book=?',(me,book)).rowcount:
                    raise ValueError('No matching reading entry')
            else:
                rating=number('rating')
                if not 0<=rating<=5:
                    raise ValueError('Invalid rating')
                if not book:
                    pair=(field('title',150),field('author',120) if d.get('author','')!='' else 'Unknown author')
                    cover=d.get('cover')
                    if cover is not None and not re.fullmatch(r'ol:[1-9]\d{0,11}',str(cover)):
                        raise ValueError('Invalid cover')
                    q('INSERT OR IGNORE INTO books(title,author,cover) VALUES(?,?,?)',(*pair,cover))
                    if cover:
                        q('UPDATE books SET cover=? WHERE title=? AND author=? AND cover IS NULL',(cover,*pair))
                    book=q('SELECT id FROM books WHERE title=? AND author=?',pair).fetchone()[0]
                if not q('SELECT id FROM books WHERE id=?',(book,)).fetchone():
                    raise ValueError('Unknown book')
                q('INSERT OR REPLACE INTO logs VALUES(?,?,?,?,?)',(me,book,rating,field('review',3000,True),time.time()))
        elif self.path in ('/bio','/follow','/unfollow'):
            if not me:
                raise ValueError('Please sign in again.')
            if self.path=='/bio':
                if 'bio' not in d:
                    raise ValueError('Missing bio')
                q('INSERT OR REPLACE INTO bios VALUES(?,?)',(me,field('bio',280,True)))
            else:
                target=field('target',24)
                if target==me or not q('SELECT name FROM users WHERE name=? COLLATE BINARY',(target,)).fetchone():
                    raise ValueError('Choose another reader.')
                if self.path=='/follow':
                    q('INSERT OR IGNORE INTO follows VALUES(?,?)',(me,target))
                else:
                    q('DELETE FROM follows WHERE reader=? AND target=?',(me,target))
        elif self.path!='/state':
            raise ValueError('Unknown request')
        return dict(me=me,books=list(map(dict,q('SELECT * FROM books ORDER BY id'))),
                    logs=list(map(dict,q('SELECT * FROM logs ORDER BY updated DESC'))),
                    bios=dict(q('SELECT name,bio FROM bios')),
                    follows=[list(r) for r in q('SELECT reader,target FROM follows')],
                    users=[r[0] for r in q('SELECT name FROM users')])

if __name__=='__main__':
    ThreadingHTTPServer((os.getenv('HOST_BIND','127.0.0.1'),int(os.getenv('PORT',8000))),Handler).serve_forever()
