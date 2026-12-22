const {chromium}=require('playwright')
const fs=require('node:fs')
const url='https://nicholasmtigre.github.io/ReadRates/'
const rows=[]
const routes=[]
function check(item,steps,expected,actual){
 const pass=String(expected)===String(actual)
 rows.push(['WEB-'+String(rows.length+1).padStart(2,'0'),item,steps,expected,actual,pass?'Pass':'FAIL'])
 if(!pass){console.error(rows.at(-1));process.exitCode=1}
}
async function run(){
 const browser=await chromium.launch(process.env.BROWSER_CHANNEL==='chromium'?{}:{channel:process.env.BROWSER_CHANNEL||'msedge'})
 try{
 const p=await browser.newPage({viewport:{width:390,height:844}})
 p.setDefaultTimeout(8000)
 p.on('pageerror',console.error)
 p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 const el=s=>p.locator(s).first()
 const click=s=>el(s).click()
 const fill=(key,value)=>el('[name='+key+']').fill(value)
 const submit=async()=>{await click('[type=submit]');await p.waitForSelector('dialog',{state:'hidden'})}
 const phone=async(item,selector)=>{
 await p.waitForSelector(selector)
 const width=await p.evaluate(()=>Math.max(document.documentElement.scrollWidth,...Array.from(document.querySelectorAll('dialog[open]'),d=>d.scrollWidth-d.clientWidth+innerWidth)))
 check(item,'Open at 390 × 844 and measure page and dialog overflow','390 px',width+' px')
 }
 const search=term=>p.fill('#query',term)
 const invalid=async(field,value)=>{
 await fill(field,value)
 check(field,'Enter '+(value||'empty text')+' and check browser validity',false,await el('[name='+field+']').evaluate(e=>e.checkValidity()))
 }
 async function error(item,steps,expected){
 await click('[type=submit]')
 await p.waitForSelector('[role=alert]:not(:empty)')
 check(item,steps,expected,await el('[role=alert]').textContent())
 }
 const password=require('node:crypto').randomUUID()
 const root=await p.goto(url)
 await p.waitForURL(url+'public/')
 check('GET /ReadRates/','Open published URL',200,root.status())
 await phone('Discover','.hero')
 const base=url+'public/'
 const assets=await p.evaluate(()=>Array.from(document.images,i=>i.getAttribute('src')))
 for(const file of ['', 'index.html','style.css','app.js','demo.js','catalog.json','missing.html','missing.jpg']){
 const res=await p.request.get(base+file)
 check('GET public/'+file,'Request resource directly',file.startsWith('missing')?404:200,res.status())
 }
 const catalog=await (await p.request.get(base+'catalog.json')).json()
 const paths=new Set([...assets,...catalog.map(b=>b.cover+'.jpg')])
 const loaded=await Promise.all([...paths].map(async name=>(await p.request.get(base+name)).status()))
 check('Images','Fetch hero and each catalog cover',paths.size,loaded.filter(n=>n===200).length)
 const first=()=>el('.book strong').textContent()
 const original=await first()
 await click('.next')
 const changed=await first()!==original
 await click('.prev')
 check('Carousel','Advance then go back',true,changed&&await first()===original)
 for(const term of ['Dune','Frank Herbert','no_such_title','']){
 await search(term)
 check('Search','Search for '+(term||'empty text')+' and count rendered cards',term===''?6:term==='no_such_title'?0:1,await p.locator('.book').count())
 }
 await search('Dune')
 await phone('Search results','.book')
 await click('.book')
 await phone('Book details','dialog .detail')
 await click('.close')
 await search('')
 async function account(join,name){
 await click(join?'#account .primary':'#account .plain')
 await phone(join?'Signup':'Sign in','dialog form')
 await invalid('username','a!')
 await invalid('password','short')
 await fill('username',name)
 if(!join){
 await fill('password','wrong-password')
 await error('Login','Submit a wrong password','Incorrect username or password.')
 }
 await fill('password',password)
 await submit()
 check(join?'Signup':'Sign in','Submit '+name+' and valid password','@'+name,await el('#account a').textContent())
 }
 const logout=async()=>{
 await click('#account .plain')
 await p.waitForSelector('#account .primary')
 check('Sign out','End current session','Sign in',await el('#account .plain').textContent())
 }
 await account(true,'ReaderA')
 await click('[href="#books"]')
 await phone('Books','.heading .primary')
 await click('.heading .primary')
 await phone('Add a book','[name=title]')
 await invalid('title','')
 await invalid('author','')
 await fill('title','   ')
 await fill('author','Jane Writer')
 await error('Title','Submit spaces with valid author','Check your title')
 await fill('title','The Test Book')
 await fill('author','   ')
 await error('Author','Submit spaces with valid title','Check your author')
 await fill('author','Jane Writer')
 await submit()
 await phone('Profile','main .book')
 check('Recent reads','Add The Test Book by Jane Writer with blank rating and review','The Test Book',await first())
 await click('.book')
 await phone('Edit review','textarea')
 const stars=n=>click('[aria-label="'+n+' stars"]')
 await stars(5)
 await stars(5)
 check('Rating','Select five stars twice to clear','0',await el('[name=rating]').inputValue())
 check('Rating range','Count selectable star options, excluding invalid scores',5,await p.locator('.rating button').count())
 await stars(4)
 await fill('review','x'.repeat(3001))
 check('Review boundary','Paste 3001 characters',3000,(await el('textarea').inputValue()).length)
 const review='Great read! <b>text</b>'
 await fill('review',review)
 await submit()
 await p.reload()
 await phone('Saved profile','article')
 check('Review and escaping','Reload after saving markup as text',review,await el('.text').textContent())
 check('Rating persistence','Reload and count stars','★★★★',await el('article .stars').textContent())
 await click('[href="#reviews"]')
 await phone('Reviews','article')
 await click('article a')
 await phone('Reader link','main .book')
 await logout()
 await click('#account .primary')
 await fill('username','readera')
 await fill('password',password)
 await error('Duplicate signup','Submit same name with different case','That username is taken.')
 await click('.close')
 await account(true,'ReaderB')
 await search('The Test Book')
 await click('.book')
 check('Ownership','Open ReaderA’s book as ReaderB and inspect review input','empty',(await el('textarea').inputValue())||'empty')
 await stars(2)
 await submit()
 await search('The Test Book')
 check('Mean rating','Search after ratings of four and two','3.0',(await el('.book').innerText()).trim().slice(-3))
 await click('.book')
 p.once('dialog',d=>d.accept())
 await click('form button:has-text("Remove from profile")')
 await p.waitForSelector('dialog',{state:'hidden'})
 await search('')
 check('Remove entry','Confirm removal and count ReaderB books',0,await p.locator('main .book').count())
 await logout()
 await account(false,'ReaderA')
 await click('#account a')
 check('Account isolation','Reopen original reader’s profile after removal',review,await el('article .text').textContent())
 await logout()
 const sample={username:'qa'+Date.now(),password}
 for(const [route,valid] of Object.entries({state:{},signup:sample,login:sample,save:{book:1,rating:4,review:'Test'},remove:{book:1},logout:{}})){
 for(const data of [valid,[]]){
 const res=await p.request.post(url+route,{data})
 const expected=data===valid?200:400
 const steps=data!==valid?'Send invalid JSON array []':valid.username?'Send unique QA username and same random password':JSON.stringify(data)
 routes.push(['API-'+(routes.length+1),'POST /ReadRates/'+route,steps,'HTTP '+expected,'HTTP '+res.status(),res.status()===expected?'Pass':'Blocked'])
 }
 }
 }finally{await browser.close()}
}
run().then(()=>{
const intro='# ReadRates deployment tests\n\nTarget '+url+'  \nExecuted '+new Date().toISOString()+'  \nMicrosoft Edge, fresh context, 390 × 844 CSS pixels. Cases run in order.\n\n'+rows.filter(r=>r[5]==='Pass').length+' of '+rows.length+' browser and static resource checks passed. The 12 server requests are reported separately below.\n\nGitHub Pages serves static files. The browser demo runs the account and review actions in browser storage. Python POST routes are **not deployed** here. See [local server tests](LOCAL-TESTING.md) for separate valid and invalid route checks.\n\n'
fs.writeFileSync('TESTING.md',intro+'| ID | Item under test | Steps | Expected result | Actual result | Status |\n|---|---|---|---|---|---|\n'+rows.map(r=>'| '+r.map(s=>String(s).replaceAll('<','&lt;')).join(' | ')+' |').join('\n')+'\n')
 fs.appendFileSync('TESTING.md','\n## Live server route checks\n\nThese requests target the published project root in order, sharing cookies. Expected results describe the Python contract. Login, save and remove depend on successful signup. A blocked result indicates the public host did not serve the expected route.\n\n| ID | Item under test | Steps | Expected result | Actual result | Status |\n|---|---|---|---|---|---|\n'+routes.map(r=>'| '+r.join(' | ')+' |').join('\n')+'\n')
 console.log(intro)
}).catch(e=>{console.error(e);process.exitCode=1})
