const themeButton=document.querySelector('#theme')
function applyTheme(mode){
 document.documentElement.dataset.theme=mode
 const dark=mode==='dark'
 themeButton.title='Switch to '+(dark?'light':'dark')+' mode'
 themeButton.setAttribute('aria-label',themeButton.title)
 themeButton.textContent=dark?'☀ Light mode':'☾ Dark mode'
}
const themeLink=new URL(location.href)
const requestedTheme=themeLink.searchParams.get('theme')
if(['dark','light'].includes(requestedTheme)){
 localStorage.setItem('readrates.theme',requestedTheme)
 themeLink.searchParams.delete('theme')
 history.replaceState(null,'',themeLink)
}
applyTheme(localStorage.getItem('readrates.theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))
themeButton.onclick=()=>{
 const mode=document.documentElement.dataset.theme==='dark'?'light':'dark'
 localStorage.setItem('readrates.theme',mode)
 applyTheme(mode)
}

function connections(name,list){
 const i=list==='followers'?1:0
 return state.follows.filter(pair=>pair[i]===name).map(pair=>pair[1-i])
}
function biography(name){
 return Object.hasOwn(state.bios,name)?esc(state.bios[name]):''
}
function avatar(name){
 return '<span class="avatar" aria-hidden="true">'+name[0].toUpperCase()+'</span>'
}
function readerHeader(name,reads){
 const own=state.me===name
 const following=connections(name,'followers').includes(state.me)
 const action=own?btn('Edit bio','editBio()','outline'):btn(following?'Unfollow':'Follow','changeFollow('+following+')',following?'outline':'primary')
 const stats=['followers','following'].map(list=>'<a href="#user/'+name+'/'+list+'"><b>'+connections(name,list).length+'</b> '+list+'</a>').join('')
 return '<section class="reader"><div class="identity">'+avatar(name)+'<h2>@'+name+'</h2>'+action+'</div><p class="text">'+(biography(name)||(own?'Tell other readers what you love to read.':''))+'</p><div class="stats">'+stats+'<span>'+reads.length+' books read</span><span>'+reads.filter(l=>l.review).length+' reviews</span></div></section>'
}
function directory(name,list){
 const names=name?connections(name,list):state.users
 const title=name?(list==='followers'?'Followers':'Following'):'Readers'
 return (name?profile(name):'')+'<h2>'+title+'</h2><div class="people">'+(names.map(n=>'<a class="person" href="#user/'+n+'">'+avatar(n)+'<div>@'+n+'<small>'+biography(n)+'</small></div></a>').join('')||'<p>No readers here yet.</p>')+'</div>'
}
function editBio(){
 show('<h2>Edit bio</h2><label>Public bio (up to 280 characters)<textarea name="bio" maxlength="280" placeholder="Favorite books, genres, or what you’re reading…">'+biography(state.me)+'</textarea></label>'+submit('Save bio'),'bio')
}
async function changeFollow(remove){
 if(!state.me)return auth(false)
 try{
 await api(remove?'unfollow':'follow',{target:location.hash.split('/')[1]})
 render()
 }catch(err){alert(err.message)}
}
