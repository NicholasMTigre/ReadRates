// Nearest-neighbor title retrieval using character TF-IDF vectors.
const candidates=new Map(), lookup=new Map(), cache=new Map()
let popular=[], timer, active, lastRequest=0
const normalize=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
function importBooks(docs){
 const results=[]
 for(const d of docs){
  const title=d.title?.trim(), author=d.author_name?.[0]?.trim()||'Unknown author'
  if(!title||title.length>150||author.length>120||!Number.isSafeInteger(d.cover_i)||d.cover_i<=0)continue
  const key=title+'\n'+author
  if(!lookup.has(key)){
   const b={id:-1-candidates.size,title,author,cover:'ol:'+d.cover_i}
   lookup.set(key,b)
   candidates.set(b.id,b)
  }
  results.push(lookup.get(key))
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
 return rows.filter(r=>r.score).sort((a,b)=>b.score-a.score).slice(0,18).map(r=>r.b)
}
function runSearch(q){
 clearTimeout(timer)
 active?.abort()
 const pane=$('#matches')
 const showResults=(docs,message)=>{
  if(!pane.isConnected)return
  const results=predict(q,docs)
  pane.innerHTML=grid(results)+'<p role="status">'+esc(message||(!results.length?'No matches. Try another title or add a book manually.':''))+'</p>'
 }
 const term=normalize(q)
 if(cache.has(term))return showResults(cache.get(term),'')
 if(term.length<3)return showResults([],'Type at least three characters to search Open Library.')
 showResults([],'Searching Open Library…')
 timer=setTimeout(async()=>{
  const request=active=new AbortController()
  lastRequest=Date.now()
  const timeout=setTimeout(()=>request.abort(),12000)
  try{
   const params=new URLSearchParams({title:term+'*',limit:12,fields:'title,author_name,cover_i'})
   const res=await fetch('https://openlibrary.org/search.json?'+params,{signal:request.signal})
   if(!res.ok)throw Error()
   const docs=importBooks((await res.json()).docs)
   cache.set(term,docs)
   showResults(docs,'')
  }catch{
   showResults([],'Open Library is unavailable. Showing local suggestions only.')
  }finally{clearTimeout(timeout)}
 },Math.max(450,lastRequest+1100-Date.now()))
}
fetch('popular.json').then(r=>r.json()).then(data=>{
 popular=importBooks(data)
 if(document.querySelector('#matches'))render()
}).catch(()=>{})
function missingCover(img){
 const div=document.createElement('div')
 div.className='cover custom'
 div.textContent=img.alt
 img.replaceWith(div)
}
