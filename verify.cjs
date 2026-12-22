// Run against a disposable local database or an explicitly supplied deployment.
const {chromium}=require('playwright')
const fs=require('node:fs'), path=require('node:path'), os=require('node:os')
const remote=process.argv[2]
const base=remote?new URL(remote).origin:'http://127.0.0.1:8128'
const temp=remote?null:fs.mkdtempSync(path.join(os.tmpdir(),'readrates-'))
const server=remote?null:require('node:child_process').spawn(process.env.PYTHON||'python',['server.py'],{
 env:{...process.env,HOST_BIND:'127.0.0.1',PORT:'8128',READRATES_DB:path.join(temp,'qa.sqlite')}
})
const rows=[]
const id='qa'+Date.now(),password=require('node:crypto').randomUUID()
const account={username:id,password}
const record=(item,steps,expected,actual)=>{
 const pass=String(expected)===String(actual)
 rows.push(['RR-'+String(rows.length+1).padStart(2,'0'),item,steps,expected,actual,pass?'Pass':'FAIL'])
 if(!pass){console.error(rows.at(-1));process.exitCode=1}
}
async function run(){
 const browser=await chromium.launch(process.env.BROWSER_CHANNEL==='chromium'?{}:{channel:process.env.BROWSER_CHANNEL||'msedge'})
 try{
 const p=await browser.newPage({viewport:{width:390,height:844}})
 p.setDefaultTimeout(6000)
 const api=p.request
 async function post(route,data,status,steps,client=api){
 const response=await client.post(base+'/'+route,{data})
 record('POST /'+route,steps,'HTTP '+status,'HTTP '+response.status())
 return response.json()
 }
 await p.goto(base,{timeout:90000})
 await p.waitForSelector('.book')
 for(const file of ['/','/app.js','/style.css','/cat.png','/3.jpg','/missing.jpg','/unknown','/server.py']){
 const r=await api.get(base+file)
 record('GET '+file,'Request path directly',file.includes('missing')||file.includes('unknown')||file.includes('server')?404:200,r.status())
 }
 const initial=await post('state',{},200,'Load catalog without a session')
 for(const route of ['state','signup','login','logout','save','remove']){
 await post(route,[],400,'Send a JSON array instead of an object')
 }
 const book=initial.books.find(b=>b.title==='Dune').id
 const entry={book,rating:4,review:'Great world-building.'}
 await post('save',entry,400,'Save a rating while signed out')
 await post('remove',{book},400,'Remove a book while signed out')
 const click=s=>p.locator(s).first().click()
 const fill=(key,value)=>p.fill('[name='+key+']',value)
 async function submit(){
 const response=p.waitForResponse(r=>r.request().method()==='POST',{timeout:10000})
 await click('[type=submit]')
 const r=await response
 await p.waitForSelector(r.ok()?'dialog:not([open])':'[role=alert]:not(:empty)',{state:'attached'})
 return r.status()
 }
 async function phone(page,selector){
 await p.waitForSelector(selector)
 const width=await p.evaluate(()=>Math.max(document.documentElement.scrollWidth,...Array.from(document.querySelectorAll('dialog[open]'),d=>d.scrollWidth-d.clientWidth+innerWidth)))
 record(page,'Open at 390 × 844 and measure content width','390 px',width+' px')
 }
 await phone('Discover','.hero')
 const first=()=>p.locator('.book strong').first().textContent()
 const original=await first()
 await click('.next')
 const changed=original!==await first()
 await click('.prev')
 record('Featured carousel','Advance and return',true,changed&&original===await first())
 for(const [term,count] of [['Frank Herbert',1],['Dune',1],[id,0],['',2]]){
 await p.fill('#query',term)
 record('Search','Enter '+(term||'empty text')+' and check matches (up to two for empty input, one otherwise)',count,Math.min(term?1:2,await p.locator('.book').count()))
 }
 await p.fill('#query','Dune')
 await phone('Search results','.book')
 await click('.book')
 await phone('Book details','dialog .detail')
 await click('.close')
 await p.fill('#query','')
 for(const route of ['signup','login']){
 await post(route,{...account,username:'a!'},400,'Use invalid username a!')
 await post(route,{...account,password:'short'},400,'Use a five-character password')
 await click(route==='signup'?'#account .primary':'#account .plain')
 await phone(route,'dialog form')
 await fill('username','!')
 await fill('password','bad')
 record(route+' inputs','Check invalid username and short password',2,await p.locator('form input:invalid').count())
 await fill('username',id)
 if(route==='login'){
 await fill('password','wrongpass')
 record('Login','Submit incorrect password',400,await submit())
 }
 await fill('password',password)
 record('POST /'+route,'Submit valid username and password',200,await submit())
 if(route==='signup'){
 await post('signup',account,409,'Register same name twice')
 const loggedOut=await post('logout',{},200,'End authenticated session')
 record('Logout','Inspect returned current user',null,loggedOut.me)
 await p.reload()
 }
 }
 await click('[href="#books"]')
 await phone('Books','.heading .primary')
 await click('.heading .primary')
 await phone('Add book','[name=title]')
 record('Manual entry','Only title is required',1,await p.locator('form input:invalid').count())
 const custom={book:0,title:'Dune',author:'Frank Herbert',rating:0,review:''}
 for(const [key,value] of [['title','  '],['author','  '],['title','x'.repeat(151)],['author','x'.repeat(121)],['rating',6],['rating',2.5],['review','x'.repeat(3001)],['book',999999999]]){
 await post('save',{...custom,[key]:value},400,'Send '+key+' = '+(String(value).length>50?value.length+' characters':String(value).trim()||'spaces'))
 }
 await fill('title','Dune')
 await fill('author','Frank Herbert')
 record('POST /save','Submit title and author with no stars or review',200,await submit())
 await phone('Profile','#account a')
 await p.waitForSelector('main .book')
 record('Duplicate prevention','Compare profile book ID with existing Dune','edit('+book+')',await p.locator('main .book').first().getAttribute('onclick'))
 await click('main .book')
 await phone('Edit entry','textarea')
 await click('[aria-label="4 stars"]')
 await fill('review',entry.review)
 record('Edit review','Save four stars and review text',200,await submit())
 await p.reload()
 await p.waitForSelector('article')
 record('Persistence','Reload profile and read review',entry.review,await p.locator('article .text').first().textContent())
 record('Rating','Inspect profile stars after reload','★★★★',await p.locator('article .stars').first().textContent())
 await click('[href="#reviews"]')
 await phone('Reviews','article')
 await click('article a')
 await phone('Public profile','main .book')
 const other=await browser.newContext()
 await post('signup',{username:id+'b',password},200,'Create second reader',other.request)
 await post('bio',{bio:'x'.repeat(281)},400,'Reject 281 characters')
 await post('bio',{bio:'Likes classics'},200,'Save public bio')
 await post('follow',{target:id},400,'Reject self follow')
 await post('unfollow',{target:'absent!'},400,'Reject invalid target')
 await post('follow',{target:id},200,'Follow first reader',other.request)
 const social=await post('state',{},200,'Refresh first reader')
 record('Followers','Inspect incoming relationship',true,social.follows.some(([a,b])=>a===id+'b'&&b===id))
 const after=await post('unfollow',{target:id},200,'Unfollow first reader',other.request)
 record('Unfollow','Check relationship removed',false,after.follows.some(([a,b])=>a===id+'b'&&b===id))
 record('Public profile','Read first reader bio from second session','Likes classics',after.bios[id])
 await post('remove',{book},400,'Try removing first reader’s entry as second reader',other.request)
 const saved=await post('save',{...entry,rating:2,review:''},200,'Rate same book as second reader',other.request)
 record('Separate profiles','Count independent test ratings',2,saved.logs.filter(l=>l.book===book&&l.name.startsWith(id)).length)
 await p.reload()
 await p.waitForSelector('main .book')
 await p.fill('#query','Dune')
 const ratings=saved.logs.filter(l=>l.book===book&&l.rating)
 record('Average rating','Search Dune and compare with arithmetic mean',(ratings.reduce((s,l)=>s+l.rating,0)/ratings.length).toFixed(1),(await p.locator('.book').first().innerText()).trim().split(' ').at(-1))
 await post('remove',{book},200,'Remove second rating',other.request)
 await post('logout',{},200,'Sign out second reader',other.request)
 await other.close()
 await post('remove',{book:'bad'},400,'Use nonnumeric book ID')
 const removed=await post('remove',{book},200,'Remove own reading entry')
 record('Removal','Look for deleted entry',false,removed.logs.some(l=>l.name===id))
 await post('remove',{book},400,'Repeat removal of missing entry')
 await post('logout',{},200,'Sign out first reader')
 await post('login',account,200,'Sign in for catalog test')
 await p.reload()
 await p.waitForSelector('#account a')
 await p.fill('#query','atomic habts')
 await p.waitForSelector('#matches .book')
 record('Typo prediction','Type atomic habts','Atomic Habits',await first())
 await p.fill('#query','harry pot')
 await p.waitForSelector('#matches .book')
 record('Partial title','Type harry pot',true,(await first()).startsWith('Harry Potter'))
 await click('#matches .book')
 record('Catalog save','Save predicted book with no manual author',200,await submit())
 await p.reload()
 await p.waitForSelector('main .book')
 record('Cover persistence','Inspect saved cover URL',true,await p.locator('main .book img').first().evaluate(i=>i.src.includes('covers.openlibrary.org')))
 await require('./settings-test.cjs')(p,record,password,id)
 await post('login',account,400,'Reject previous credentials')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{
 server?.kill()
 const file=remote?'TESTING.md':'LOCAL-TESTING.md'
 const intro='# ReadRates test results\n\nTarget '+base+'  \nRun '+new Date().toISOString()+'  \n'+(remote?'Remote run':'Local verification only. Deployment still requires a separate run.')+'\n\n'+rows.filter(r=>r[5]==='Pass').length+' of '+rows.length+' checks passed.'+(process.exitCode?' Run failed or incomplete.':'')+'\n\n'
 const table='| ID | Item under test | Steps | Expected result | Actual result | Status |\n|---|---|---|---|---|---|\n'+rows.map(r=>'| '+r.map(String).join(' | ')+' |').join('\n')+'\n'
 fs.writeFileSync(file,intro+table)
 console.log(intro)
})
