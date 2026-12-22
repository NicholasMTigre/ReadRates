// Static GitHub Pages edition. Data belongs to this browser profile.
const key='ReadRates.demo.v1'
async function digest(password,salt){
 const bytes=new TextEncoder()
 const material=await crypto.subtle.importKey('raw',bytes.encode(password),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes.encode(salt),iterations:600000},material,256)
 return btoa(String.fromCharCode(...new Uint8Array(bits)))
}
export async function demo(route,d){
 return navigator.locks.request(key,async()=>{
 const db=JSON.parse(localStorage.getItem(key))||{books:await (await fetch('catalog.json')).json(),logs:[],accounts:[]}
 let me=sessionStorage.getItem(key)
 db.follows??=[]
 if(!db.accounts.some(a=>a.name===me&&(!a.version||a.version===sessionStorage.getItem(key+'.version'))))me=null
 const field=(k,max)=>{
 const v=d[k]?.trim()
 if(!v||v.length>max)throw Error('Check your '+k)
 return v
 }
 if(route==='signup'||route==='login'){
 const name=field('username',24)
 if(!/^[a-zA-Z0-9_]{3,24}$/.test(name)||!d.password.trim()||d.password.length<8||d.password.length>256)throw Error('Check your username and password.')
 let user=db.accounts.find(a=>a.name.toLowerCase()===name.toLowerCase())
 if(route==='signup'){
 if(user)throw Error('That username is taken.')
 const salt=crypto.randomUUID()
 user={name,salt,hash:await digest(d.password,salt)}
 db.accounts.push(user)
 }else if(!user||user.hash!==await digest(d.password,user.salt))throw Error('Incorrect username or password.')
 me=user.name
 }else if(route==='username'||route==='password'){
 const user=db.accounts.find(a=>a.name===me)
 if(!user)throw Error('Please sign in again.')
 if(user.hash!==await digest(d.password,user.salt))throw Error('Incorrect current password.')
 if(route==='username'){
 const name=field('username',24)
 if(!/^[a-zA-Z0-9_]{3,24}$/.test(name))throw Error('Use 3–24 letters, numbers or underscores.')
 if(db.accounts.some(a=>a!==user&&a.name.toLowerCase()===name.toLowerCase()))throw Error('That username is taken.')
 db.logs.forEach(l=>{if(l.name===me)l.name=name})
 db.follows=db.follows.map(pair=>pair.map(n=>n===me?name:n))
 user.name=me=name
 }else{
 const next=d.newPassword
 if(!next?.trim()||next.length<8||next.length>256||next===d.password)throw Error('Choose a different password of 8–256 characters.')
 if(next!==d.confirm)throw Error('Passwords do not match.')
 user.salt=crypto.randomUUID()
 user.hash=await digest(next,user.salt)
 }
 user.version=crypto.randomUUID()
 }else if(route==='logout')me=null
 else if(['bio','follow','unfollow'].includes(route)){
 if(!me)throw Error('Please sign in again.')
 if(route==='bio'){
 if(typeof d.bio!=='string'||d.bio.length>280)throw Error('Check your bio')
 db.accounts.find(a=>a.name===me).bio=d.bio.trim()
 }else{
 if(d.target===me||!db.accounts.some(a=>a.name===d.target))throw Error('Choose another reader.')
 db.follows=db.follows.filter(([a,b])=>a!==me||b!==d.target)
 if(route==='follow')db.follows.push([me,d.target])
 }
 }
 else if(route==='save'||route==='remove'){
 if(!me)throw Error('Please sign in again.')
 let book=Number(d.book)
 if(route==='save'&&book===0){
 const title=field('title',150),author=d.author===''?'Unknown author':field('author',120)
 if(d.cover&&!/^ol:[1-9]\d{0,11}$/.test(d.cover))throw Error('Invalid cover')
 const match=db.books.find(b=>b.title.toLowerCase()===title.toLowerCase()&&b.author.toLowerCase()===author.toLowerCase())
 book=match?.id||db.books.length+1
 if(!match)db.books.push({id:book,title,author,cover:d.cover})
 else if(d.cover&&!match.cover)match.cover=d.cover
 }
 if(!db.books.some(b=>b.id===book))throw Error('Unknown book')
 const logs=db.logs.filter(l=>l.name!==me||l.book!==book)
 if(route==='save'){
 const rating=Number(d.rating),review=d.review.trim()
 if(!Number.isInteger(rating)||rating<0||rating>5||review.length>3000)throw Error('Check your rating and review.')
 logs.unshift({book,rating,review,name:me,updated:Date.now()/1000})
 }else if(logs.length===db.logs.length)throw Error('No matching reading entry')
 db.logs=logs
 }
 localStorage.setItem(key,JSON.stringify(db))
 if(me){
 const user=db.accounts.find(a=>a.name===me)
 sessionStorage.setItem(key+'.version',user.version||'')
 sessionStorage.setItem(key,me)
 }
 else sessionStorage.removeItem(key)
 return {me,books:db.books,logs:db.logs,users:db.accounts.map(a=>a.name),
 follows:db.follows,bios:Object.fromEntries(db.accounts.map(a=>[a.name,a.bio||'']))}
 })
}
