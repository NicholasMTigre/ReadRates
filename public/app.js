const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog'), search=$('#query')
let state, offset=0
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const book=id=>id<0?candidates.get(id):state.books.find(b=>b.id===id)
const profile=name=>'<a href="#user/'+name+'">@'+name+'</a>'
const btn=(text,fn,cls='primary')=>'<button class="'+cls+'" onclick="'+fn+'">'+text+'</button>'
function cover(b){
 const remote=/^ol:[1-9]\d{0,11}$/.test(b.cover)
 const src=remote?'https://covers.openlibrary.org/b/id/'+b.cover.slice(3)+'-M.jpg?default=false':Number.isInteger(b.cover)?b.cover+'.jpg':''
 return src?'<img class="cover" loading="lazy" referrerpolicy="no-referrer" alt="'+esc(b.title)+'" onerror="missingCover(this)" src="'+src+'">':'<div class="cover custom">'+esc(b.title)+'</div>'
}
const stars=n=>'<span class="stars">'+'★'.repeat(n)+'</span>'
async function api(path,data={}){
 if(location.hostname.endsWith('.github.io')){
 state=await (await import('./demo.js?v=pages1')).demo(path,data)
 return
 }
 const res=await fetch('/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 const payload=await res.json()
 if(!res.ok)throw Error(payload.error)
 state=payload
}
function grid(list,row=false,reader){
 return '<div class="grid '+(row?'row':'')+'">'+list.map(b=>{
 const ratings=state.logs.filter(l=>l.book===b.id&&l.rating&&(!reader||l.name===reader))
 return '<button class="book" onclick="edit('+b.id+')">'+cover(b)+'<strong>'+esc(b.title)+'</strong><small>'+esc(b.author)+'</small>'+(ratings.length?stars(1)+' '+(ratings.reduce((a,l)=>a+l.rating,0)/ratings.length).toFixed(1):'')+'</button>'
 }).join('')+'</div>'
}
function reviews(logs){
 return logs.filter(l=>l.review).map(l=>{
 const b=book(l.book)
 return '<article><button onclick="edit('+b.id+')">'+cover(b)+'</button><div>'+profile(l.name)+' · '+new Date(l.updated*1000).toLocaleDateString()+'<h3>'+esc(b.title)+' '+stars(l.rating)+'</h3><div class="text">'+esc(l.review)+'</div></div></article>'
 }).join('')||'<p>No reviews yet. Pick a book to share your thoughts.</p><a href="#books">Browse books →</a>'
}
function turn(n){
 const count=innerWidth<=600?2:innerWidth<=900?4:6
 offset=(offset+n*count+state.books.length)%state.books.length
 render()
}
function render(){
 if(!state)return
 const {me,books,logs}=state, [page,user]=(location.hash.slice(1)||defaultPage).split('/'), q=search.value.trim().toLowerCase()
 const current=q?'books':page
 document.title=({home:'Discover',library:'My Library',books:'Books',reviews:'Reviews',readers:'Readers',settings:'Settings',user:'Profile'}[current]||'Discover')+' · ReadRates'
 $('#account').innerHTML=me?profile(me)+btn('Sign out','logout()','plain'):btn('Sign in','auth(false)','plain')+btn('Sign up','auth(true)')
 document.querySelectorAll('#links a').forEach(a=>a.classList.toggle('active',a.hash==='#'+current||a.getAttribute('href')===current+'.html'))
 if(q||page==='books'){
 main.innerHTML='<div class="heading"><h2>'+(q?'Search results':'Explore books')+'</h2>'+btn('+ Add a book','edit(0)')+'</div>'+(q?'<section id="matches"></section>':browseBooks())
 if(q)runSearch(q)
 }else if(page==='settings'){
 settingsPage()
 }else if(page==='library'){
 libraryPage()
 }else if(page==='reviews'){
 main.innerHTML='<h2>Recent reviews</h2>'+reviews(logs)
 }else if(page==='readers'){
 main.innerHTML=directory()
 }else if(page==='user'&&state.users.includes(user)){
 const list=location.hash.split('/')[2]
 if(['followers','following'].includes(list)){main.innerHTML=directory(user,list);return}
 const reads=logs.filter(l=>l.name===user)
 main.innerHTML=readerHeader(user,reads)+'<div class="heading"><h2>Recent reads</h2>'+(me===user?'<a class="primary" href="#books">+ Log a book</a>':'')+'</div>'+grid(reads.map(l=>book(l.book)),false,user)+'<h2>Reviews</h2>'+reviews(reads)
 }else{
 main.innerHTML='<section class="hero"><div><h1>Your reading life,<br><em>all in one place.</em></h1><p>Track what you read, rate your favorites, and share reviews with fellow book lovers.</p>'+(me?'<a class="primary" href="#books">Log a book　→</a>':btn('Get started　→','auth(true)'))+'</div><img alt="A cat sleeping on a stack of books" src="cat.png"></section><div class="heading"><h2>Featured books</h2><a href="#books">View all</a>'+btn('‹','turn(-1)','circle prev')+btn('›','turn(1)','circle next')+'</div>'+grid(books.concat(books).slice(offset,offset+6),true)+'<h2>Recent reviews</h2>'+reviews(logs.slice(0,30))
 }
}
function show(html,path,after){
 $('dialog section').innerHTML='<form>'+html+'<div role="alert"></div></form>'
 if(!modal.open)modal.showModal()
 $('form').onsubmit=async e=>{
 e.preventDefault()
 const form=e.target, data=Object.fromEntries(new FormData(form))
 form.querySelector('[type=submit]').disabled=true
 try{
 await api(path,data)
 modal.close()
 render()
 after?.()
 }catch(err){form.querySelector('[role=alert]').textContent=err.message;form.querySelector('[type=submit]').disabled=false}
 }
}
const submit=t=>'<button type="submit" class="primary">'+t+'</button>'
function auth(join,id){
 const title=join?'Create your account':'Sign in'
 show('<h2>'+title+'</h2><label>Username<input name="username" required minlength="3" maxlength="24" pattern="[a-zA-Z0-9_]{3,24}" placeholder="Letters, numbers or underscores"></label><label>Password<input type="password" required name="password" minlength="8" maxlength="256" placeholder="At least 8 characters"></label>'+submit(title)+'<button type="button" onclick="auth('+!join+','+id+')">'+(join?'Already a member? Sign in':'New here? Sign up')+'</button>',join?'signup':'login',()=>{if(id!==undefined)edit(id)})
}
async function logout(){await api('logout');location.hash='home';render()}
async function removeLog(id){
 if(confirm('Remove this book and your review from your profile?')){
 await api('remove',{book:id});modal.close();render()
 }
}
function rate(n){
 const input=$('[name=rating]')
 input.value=+input.value===n?0:n
 document.querySelectorAll('.rating button').forEach((b,i)=>b.classList.toggle('on',i<input.value))
}
function edit(id){
 const b=book(id), logs=state.logs.filter(l=>l.book===id), mine=logs.find(l=>l.name===state.me)
 const heading=b?'<div class="detail">'+cover(b)+'<div><h2>'+esc(b.title)+'</h2>'+esc(b.author)+'</div></div>':'<h2>Add a book</h2>'
 if(!state.me){
 if(!id)return auth(false,0)
 $('dialog section').innerHTML=heading+btn('Sign in to rate or review','auth(false,'+id+')')+reviews(logs)
 modal.showModal();return
 }
 show(heading+'<input type="hidden" name="book" value="'+id+'">'+(!id?'<label>Title<input required name="title" maxlength="150"></label><label>Author (optional)<input name="author" maxlength="120"></label>':'')+'Your rating<input type="hidden" name="rating" value="0"><div class="rating">'+[1,2,3,4,5].map(n=>'<button type="button" aria-label="'+n+' stars" onclick="rate('+n+')">★</button>').join('')+'</div><label>Public review<textarea name="review" maxlength="3000" placeholder="What did you think? (optional)">'+esc(mine?.review||'')+'</textarea></label>'+submit(mine?'Save changes':'Add to recent reads')+(mine?'<button type="button" onclick="removeLog('+id+')">Remove from profile</button>':'')+(logs.some(l=>l.review)?reviews(logs):''),'save',()=>{search.value='';location.hash='user/'+state.me;render()})
 if(id<0){
  $('[name=book]').value=0
  for(const key of ['title','author','cover']){
   if(!b[key])continue
   const input=document.createElement('input')
   input.type='hidden';input.name=key;input.value=b[key]
   $('form').append(input)
  }
 }
 rate(mine?.rating||0)
 document.querySelectorAll('form article button').forEach(button=>{button.type='button';button.disabled=true})
}
search.oninput=()=>{searchMode='auto';render()}
window.onhashchange=()=>{modal.close();search.value='';if(state)render();scrollTo(0,0)}
window.addEventListener('focus',async()=>{if(state&&!modal.open){await api('state');if(!modal.open)render()}})
document.addEventListener('click',e=>{if(e.target.closest('a')?.hash===location.hash&&e.target.closest('a')){modal.close();search.value='';render()}})
if(location.hostname.endsWith('.github.io'))document.querySelector('header').insertAdjacentHTML('afterend','<aside style="text-align:center;padding:8px;background:#f7efdd;font-size:14px">Browser demo · Data stays in this browser. Use a demo password.</aside>')
api('state').then(render).catch(()=>main.textContent='Could not load books. Refresh to retry.')
