// This page runs independently of the original device-pairing bridge.
const sessionToken=sessionStorage.getItem(googleTools.session)
async function foogleFetch(path,options={}){
 if(path!=='/api/social')throw Error('Unsupported endpoint')
 const headers=new Headers(options.headers)
 headers.set('X-Foogle-Token',sessionToken)
 return fetch(googleTools.service+path,{...options,headers,credentials:'omit',redirect:'error',cache:'no-store'})
}
function returnToLogin(){
 sessionStorage.removeItem(googleTools.session)
 location.replace('./')
}
async function leaveOrbit(){
 try{await googleTools.mobile('logout',{token:sessionToken})}
 catch{alert('Could not revoke the session on the server. Signing out of this tab.')}
 returnToLogin()
}
window.signOutPages=leaveOrbit
signInScreen=returnToLogin
window.addEventListener('pageshow',e=>{
 if(e.persisted&&sessionStorage.getItem(googleTools.session)!==sessionToken)location.reload()
})
document.documentElement.dataset.theme=localStorage.getItem('foogle-theme')||'classic'
document.documentElement.dataset.flag=localStorage.getItem('foogle-flag16')||'rainbow'
for(const id of ['globalSearch','shareTop','userTop','bell'])$(id).classList.add('hidden')
$('bell').style.display='none'
$('globalQuery').placeholder='Search posts'
$('userTop').onclick=()=>nav('Profile')
const exitButton=document.createElement('button')
exitButton.textContent='Sign out'
exitButton.onclick=leaveOrbit
document.querySelector('.head-right').append(exitButton)
const standardPost=post
post=p=>standardPost(p).replace('<div class="actions">',googleTools.videoLink(p.text)+'<div class="actions">')
render=function(){
 const user=data.profile
 $('headName').textContent=user.label||user.name
 $('userTop').textContent=user.name[0]
 $('nav').innerHTML=[['Home','⌂'],['Profile','◉']].map(([n,i])=>button(i+' '+n,"nav('"+n+"')",page===n?'active':'')).join('')+button('Refresh','refreshFeed()')
 let posts=data.posts,html=''
 if(page==='Profile'){
  posts=posts.filter(p=>p.own)
  html=title('Profile',button('Edit profile','editProfile()'))+'<div class="panel pad"><h2>@'+esc(user.name)+'</h2><p>'+esc(user.bio)+'</p></div><div id="myStyle"></div>'
 }else if(page==='Search'){
  html=title('Search results')
  posts=posts.filter(p=>(p.author+' '+p.text).toLowerCase().includes(query.toLowerCase()))
 }else{
  html=title('Home')+composer().replace(/<button title="Attach photo".*?<\/button>/,button('YouTube','googleTools.youtube()'))
 }
 $('app').innerHTML=html+(posts.map(post).join('')||'<div class="panel empty">No posts yet.</div>')
 if(page==='Profile')identity13()
}
if(!sessionToken)returnToLogin()
else refreshFeed()
