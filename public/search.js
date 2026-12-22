// Nearest-neighbor title retrieval using character TF-IDF vectors.
const candidates=new Map(), lookup=new Map(), cache=new Map()
let popular=[], timer, active, lastRequest=0
const normalize=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
function importBooks(docs){
 const results=[]
 for(const d of docs){
  const title=d.title?.trim(), author=d.author_name?.[0]?.trim()||'Unknown author'
  if(!title||title.length>150||author.length>120)continue
  const key=title+'\n'+author
  if(!lookup.has(key)){
   const b={id:-1-candidates.size,title,author,cover:Number.isSafeInteger(d.cover_i)&&d.cover_i>0?'ol:'+d.cover_i:null}
   lookup.set(key,b)
   candidates.set(b.id,b)
  }
  const b=lookup.get(key)
  if(!b.cover&&Number.isSafeInteger(d.cover_i)&&d.cover_i>0)b.cover="ol:"+d.cover_i
  results.push(b)
 }
 return results
}
function grams(s){
 const terms=new Set()
 for(let i=0;i<s.length-1;i++)for(const n of [2,3])if(i+n<=s.length)terms.add(s.slice(i,i+n))
 return terms
}
function predict(query,remote){
 const q=normalize(query)
 if(!q)return []
 const terms=grams(q), frequency=new Map(), seen=new Set(), rows=[]
 for(const b of [...state.books,...popular,...remote]){
  const title=normalize(b.title),author=normalize(b.author)
  const key=title+'|'+author.replaceAll(' ','')
  if(seen.has(key))continue
  seen.add(key)
  const features=grams(title)
  for(const t of features)frequency.set(t,1+(frequency.get(t)||0))
  rows.push({b,title,author,features})
 }
 const weight=t=>(1+Math.log((rows.length+1)/(1+(frequency.get(t)||0))))**2
 const norm=set=>Math.sqrt([...set].reduce((a,t)=>a+weight(t),0))
 const size=norm(terms)
 for(const row of rows){
  const {title,author,features,b}=row
  const dot=[...terms].reduce((a,t)=>a+(features.has(t)?weight(t):0),0)
  const similarity=dot/(size*norm(features)||1)
  row.score=title===q?10:title.startsWith(q)?8:title.includes(q)?6:author.includes(q)?5:
   remote.includes(b)?3:q.length>=5&&similarity>.46?1:0
  if(row.score)row.score+=similarity+(b.id>0?.1:0)
 }
 return rows.filter(r=>r.score).sort((a,b)=>b.score-a.score).map(r=>r.b)
}
let searchMode='auto'
function runSearch(q){
 clearTimeout(timer)
 active?.abort()
 const pane=$('#matches')
 const term=normalize(q)
 const digits=q.replace(/[- ]/g,'')
 const isbn=/^(\d{9}[\dx]|\d{13})$/i.test(digits)
 const mode=searchMode==='auto'?(isbn?'isbn':'title'):searchMode
 const key=mode+':'+term
 const batch=cache.get(key)||{docs:[],page:0,more:true}
 pane.innerHTML='<div class="tools"><label>Search by <select id="scope">'+
 Object.entries({title:'Title',author:'Author',isbn:'ISBN',subject:'Genre',q:'All fields'}).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label></div><div id="results"></div>'
 $('#scope').value=mode
 $('#scope').onchange=e=>{searchMode=e.target.value;runSearch(q)}
 const draw=(message='',busy=false)=>{
  if(!pane.isConnected)return
  const results=mode==='title'?predict(q,batch.docs):[...new Set(batch.docs)]
  const info=message||(!results.length?'No matches. Try All fields or add this book manually.':'')
  pane.querySelector('#results').innerHTML=grid(results)+'<p role="status">'+esc(info)+'</p>'+
   (!busy&&batch.more&&term?'<button class="outline more">'+(message?'Retry search':'Load more results')+'</button>':'')
  const more=pane.querySelector('.more')
  if(more)more.onclick=load
 }
 function load(){
  draw('Searching Open Library?',true)
  timer=setTimeout(async()=>{
   if(!pane.isConnected)return
   const request=active=new AbortController()
   lastRequest=Date.now()
   const timeout=setTimeout(()=>request.abort(),20000)
   try{
    const query=mode==='isbn'?digits:term+(mode==='title'&&term.length>2?'*':'')
    const params=new URLSearchParams({[mode]:query,limit:24,page:batch.page+1,fields:'title,author_name,cover_i'})
    const res=await fetch('https://openlibrary.org/search.json?'+params,{signal:request.signal})
    if(!res.ok)throw Error()
    const data=await res.json()
    batch.docs.push(...importBooks(data.docs))
    batch.page++
    batch.more=data.docs.length>0&&batch.page*24<data.numFound
    cache.set(key,batch)
    draw()
   }catch{
    draw('Open Library is unavailable. Try again or add a book manually.')
   }finally{clearTimeout(timeout)}
  },Math.max(480,lastRequest+1100-Date.now()))
 }
 if(!term)return draw('Enter a title, author, genre or ISBN.',true)
 if(cache.has(key))draw()
 else load()
}
fetch('popular.json').then(r=>r.json()).then(data=>{
 popular=importBooks(data)
 if(document.querySelector('#matches')||location.hash==='#books')render()
}).catch(()=>{})
function missingCover(img){
 const div=document.createElement('div')
 div.className='cover custom'
 div.textContent=img.alt
 img.replaceWith(div)
}
