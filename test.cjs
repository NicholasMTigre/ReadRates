const {chromium}=require('playwright')
const server=require('child_process').spawn(process.env.PYTHON||'python',['server.py'],{env:{...process.env,PORT:'8127',READRATES_DB:'test-'+Date.now()+'.sqlite'}})
;(async()=>{
const browser=await chromium.launch({channel:'msedge'})
try{
const p=await browser.newPage()
p.setDefaultTimeout(3500)
p.on('pageerror',console.error)
const click=s=>p.locator(s).first().click()
await p.goto('http://127.0.0.1:8127')
await p.waitForSelector('.book')
await p.screenshot({path:'screen.png'})
for(const [i,name] of ['testOne','testTwo','testOne'].entries()){
if(i===1)await p.setViewportSize({width:390,height:844})
await click(i===2?'#account .plain':'#account .primary')
await p.fill('[name=username]',name)
await p.fill('[name=password]','sample12345')
await click('[type=submit]')
await p.waitForSelector('#account a')
await click('.logo')
await click('.book')
if(i===0){
await click('[aria-label="4 stars"]')
await p.fill('textarea','Testing review')
await click('[type=submit]')
await p.waitForSelector('article')
}else{
await p.waitForSelector('dialog article')
if(await p.inputValue('textarea')!==(i===1?'':'Testing review'))throw Error('ownership')
await click('.close')
}
await click('#account .plain')
await p.waitForSelector('#account .primary')
console.log(name,'passed')
}
}finally{await browser.close()}
})().finally(()=>server.kill())
