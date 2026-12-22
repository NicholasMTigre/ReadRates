const defaultPage=location.pathname.endsWith('/settings.html')?'settings':location.pathname.endsWith('/library.html')?'library':'home'
function chooseTheme(mode){
 localStorage.setItem('readrates.theme',mode)
 applyTheme(mode)
 refreshTheme()
}
function refreshTheme(){
 for(const button of document.querySelectorAll('[data-choice]')){
  button.setAttribute('aria-pressed',button.dataset.choice===document.documentElement.dataset.theme)
 }
}
themeButton.addEventListener('click',refreshTheme)
function settingsPage(){
 const setting=(title,description,action,text)=>'<div class="setting"><div><h3>'+title+'</h3><p>'+description+'</p></div>'+btn(text,action,'outline')+'</div>'
 main.innerHTML='<div class="pageTitle"><small>PREFERENCES</small><h1>Settings</h1></div><div class="preferences"><section class="panel"><h2>Account</h2>'+
 (state.me?setting('Username','@'+state.me,'accountEdit(true)','Change username')+
 setting('Password','Verify your current password to change it.','accountEdit(false)','Change password')+
 setting('Public bio','Tell readers about yourself.','editBio()','Edit bio'):'<p>Sign in to manage your profile and password.</p>'+btn('Sign in','auth(false)'))+
 '<p role="status"></p></section><section class="panel"><h2>Appearance</h2><p>Choose a theme for this browser.</p><div class="themes">'+
 ['light','dark'].map(mode=>'<button data-choice="'+mode+'" onclick="chooseTheme(this.dataset.choice)"><span aria-hidden="true">'+(mode==='dark'?'☾':'☀')+'</span>'+ (mode==='dark'?'Dark':'Light')+'</button>').join('')+'</div></section></div>'
 refreshTheme()
}
function accountEdit(rename){
 const title=rename?'Change username':'Change password'
 const password=(label,key)=>'<label>'+label+'<input autocomplete="'+(key==='password'?'current':'new')+'-password" type="password" required minlength="8" maxlength="256" name="'+key+'"></label>'
 const fields=rename?'<label>New username<input name="username" value="'+state.me+'" required minlength="3" maxlength="24" pattern="[a-zA-Z0-9_]{3,24}"></label>':
 password('New password (at least 8 characters)','newPassword')+password('Confirm new password','confirm')
 show('<h2>'+title+'</h2>'+password('Current password','password')+fields+submit(title),rename?'username':'password',()=>{
  const msg=$('.preferences [role=status]')
  if(msg)msg.textContent=rename?'Username updated.':'Password updated.'
 })
}
let shelfOrder='recent',shelfFilter='all'
function libraryPage(){
 main.innerHTML='<div class="pageTitle"><small>READING JOURNAL</small><h1>My Library</h1></div>'
 if(!state.me){
  main.innerHTML+='<p>Sign in to see all your books, ratings, and reviews.</p>'+btn('Sign in','auth(false)')
  return
 }
 const entries=state.logs.filter(l=>l.name===state.me)
 const ratings=entries.filter(l=>l.rating)
 const average=ratings.length?(ratings.reduce((sum,l)=>sum+l.rating,0)/ratings.length).toFixed(1):'—'
 main.innerHTML+='<section class="reader stats"><span><b>'+entries.length+'</b> books read</span><span><b>'+entries.filter(l=>l.review).length+'</b> reviews</span><span><b>'+average+'</b> average rating</span><a class="primary" href="#books">+ Log a book</a></section>'+
 '<div class="tools"><select aria-label="Filter library" id="filter"><option value="all">All books</option><option value="rated">Rated</option><option value="reviewed">Reviewed</option><option value="unrated">Unrated</option></select><select aria-label="Sort library" id="order"><option value="recent">Recently updated</option><option value="best">Highest rated</option><option value="title">Title A–Z</option></select></div>'
 $('#order').value=shelfOrder
 $('#filter').value=shelfFilter
 $('#order').onchange=e=>{shelfOrder=e.target.value;libraryPage()}
 $('#filter').onchange=e=>{shelfFilter=e.target.value;libraryPage()}
 const filtered=entries.filter(l=>({all:true,rated:l.rating,reviewed:l.review,unrated:!l.rating})[shelfFilter])
 if(shelfOrder==='best')filtered.sort((a,b)=>b.rating-a.rating)
 if(shelfOrder==='title')filtered.sort((a,b)=>book(a.book).title.localeCompare(book(b.book).title))
 main.insertAdjacentHTML('beforeend',filtered.length?grid(filtered.map(l=>book(l.book)),false,state.me):'<p>'+(entries.length?'No books match this filter.':'Your library is empty. Log your first book to start your journal.')+'</p>')
}
let browseCount=24
function browseBooks(){
 const seen=new Set()
 const all=[...state.books.slice(14).reverse(),...state.books.slice(0,14),...popular].filter(b=>{
  const key=normalize(b.title)+'|'+normalize(b.author).replaceAll(' ','')
  if(seen.has(key))return false
  seen.add(key)
  return true
 })
 return '<p>Search by title, author, or ISBN. You can also add a missing title yourself.</p><div class="tools">'+
 ['Fantasy','Mystery','Romance','History','Science fiction','Biography'].map(g=>btn(g,"genre('"+g+"')",'outline')).join('')+'</div>'+
 grid(all.slice(0,browseCount))+(all.length>browseCount?btn('Show more books','browseCount+=24;render()','outline more'):'')
}
function genre(name){
 search.value=name
 searchMode='subject'
 render()
}
