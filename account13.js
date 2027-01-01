const accountHost='https://foogle-plus.knitcurl257.chatgpt.site'
const pairedClient=typeof foogleFetch==='function'
let labels13=new Map()
function display13(name){
 const label=labels13.get(name)
 return label?label+' · @'+name:name
}
async function credentials13(action,fields={}){
 const send=pairedClient?foogleFetch:window.fetch.bind(window)
 const r=await send('/api/mobile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...fields})})
 const d=await r.json()
 if(!r.ok)throw Error(d.error||'Account request failed.')
 return d
}
async function logout13(){
 try{
  if(pairedClient)return await signOutPages()
  await credentials13('webLogout')
  location.assign('/signout-with-chatgpt?return_to=%2Fsocial')
 }catch(e){notify(e.message)}
}
function emailForm13(){
 const host=$('app').querySelector('.panel')
 if(!host||$('email13'))return
 const section=document.createElement('section')
 section.className='access13'
 section.innerHTML=`<div class="choice13"><button type="button" aria-pressed="true">Sign in</button><button type="button">Create account</button></div>
 <form id="email13"><label>Email<input type="email" name="email" required maxlength="320" autocomplete="username" autocapitalize="none"></label>
 <label>Password<input type="password" name="password" autocomplete="current-password" required maxlength="256"></label>
 <label hidden>Confirm password<input type="password" name="repeat" disabled autocomplete="new-password"></label>
 <small hidden>Use 15–256 characters. Save your password. Email is a login ID only, with no verification or reset emails. This creates a separate profile.</small>
 <div role="alert"></div><button class="primary">Sign in with email</button></form><hr>`
 googleTools.signIn(section)
 security15(section,false)
 const heading=host.querySelector('h1')
 if(heading)heading.after(section)
 else host.prepend(section)
 const [login,create]=section.querySelectorAll('.choice13 button')
 const form=section.querySelector('form'),{email,password,repeat}=form.elements,submit=form.querySelector('button'),error=form.querySelector('[role=alert]')
 let signup=false
 function toggle(value){
  signup=value
  login.setAttribute('aria-pressed',!signup)
  create.setAttribute('aria-pressed',signup)
  repeat.disabled=repeat.parentElement.hidden=section.querySelector('small').hidden=!signup
  password.autocomplete=signup?'new-password':'current-password'
  submit.textContent=signup?'Create account':'Sign in with email'
  error.textContent=''
 }
 login.onclick=()=>toggle(false)
 create.onclick=()=>toggle(true)
 form.onsubmit=async e=>{
  e.preventDefault()
  if(signup&&password.value!==repeat.value){error.textContent='Passwords must match.';return}
  if(signup&&password.value.length<15){error.textContent='Use at least 15 characters.';return}
  submit.disabled=true
  try{
   const r=await credentials13(signup?'signup':'login',{email:email.value.trim(),password:password.value})
   form.reset()
   if(pairedClient)await acceptLogin13(r.token)
   else location.reload()
  }catch(e){error.textContent=e.message}
  finally{submit.disabled=false}
 }
}
function identity13(){
 const profile=page==='Profile'
 if(!profile&&page!=='Settings')return
 const box=document.createElement('section')
 box.className='panel pad access13'
 const name=data.profile.name
 box.innerHTML=`<form><label>Display name<input dir="auto" name="label" placeholder="Your name" autocomplete="nickname"></label>
 <small>Up to 48 characters. Your username stays @${esc(name)}. Clear this field to show just your username.</small>
 <div role="alert"></div><button>Save display name</button></form>`
 const form=box.firstChild
 form.elements.label.value=labels13.get(name)||''
 googleTools.people(form)
 form.onsubmit=async e=>{
  e.preventDefault()
  const label=form.elements.label.value.trim()
  try{
   await api('displayName',{label})
   await refreshFeed()
   notify('Display name saved')
  }catch(e){form.querySelector('[role=alert]').textContent=e.message}
 }
 if(profile){$('myStyle').after(box);return}
 $('app').append(box)
 const googleSection=document.createElement('section')
 googleSection.className='panel pad'
 box.after(googleSection)
 googleTools.signIn(googleSection)
 const management=document.createElement('div')
 security15(box,true)
 box.append(management)
 management.innerHTML=`<h3>Email sign-in</h3><div class="link13"></div>
 <details><summary>Change existing password</summary>
 <form><label>Email<input type="email" autocomplete="username" required></label>
 <label>Current password<input type="password" required autocomplete="current-password"></label>
 <label>New password<input type="password" required autocomplete="new-password" minlength="15" maxlength="256"></label>
 <small>This signs out password sessions.</small><button>Change password</button></form></details><p role="alert"></p>`
 const error=management.querySelector('[role=alert]'),link=management.querySelector('.link13')
 const change=management.querySelector('form')
 change.onsubmit=async e=>{
  e.preventDefault()
  const [email,password,next]=change.elements
  try{
   await credentials13('changePassword',{email:email.value,password:password.value,next:next.value})
   change.reset()
   if(pairedClient)await signOutPages()
   else location.reload()
  }catch(e){error.textContent=e.message}
 }
 if(pairedClient){
  link.innerHTML='<p><a href="'+accountHost+'/social?security=1">Enable email for your existing ChatGPT account</a></p>'
  return
 }
 credentials13('emailInfo').then(info=>{
  link.innerHTML=`<form><p>ChatGPT account · ${esc(info.email)}</p><label>New password<input type="password" required minlength="15" maxlength="256" autocomplete="new-password"></label>
  <label>Confirm password<input type="password" required autocomplete="new-password"></label>
  <small>15–256 characters. Changing or disabling this signs out password sessions.</small>
  <button>${info.enabled?'Reset password':'Enable email sign-in'}</button></form>`
  link.firstChild.onsubmit=async e=>{
   e.preventDefault()
   const [a,b]=e.target.elements
   if(a.value!==b.value){error.textContent='Passwords must match.';return}
   try{await credentials13('enableEmail',{password:a.value});render();notify('Email sign-in enabled')}catch(e){error.textContent=e.message}
  }
  if(info.enabled){
   const off=document.createElement('button')
   off.textContent='Disable email sign-in'
   off.onclick=async()=>{if(confirm('Disable email sign-in?'))try{await credentials13('disableEmail');render()}catch(e){error.textContent=e.message}}
   link.append(off)
  }
  if(location.search.includes('security=1'))management.scrollIntoView()
 }).catch(()=>{link.textContent='To link a ChatGPT account, sign in with ChatGPT first.'})
}

function security15(host,setup){
 const box=document.createElement('details')
 box.innerHTML='<summary>'+(setup?'Set up password recovery':'Forgot password?')+'</summary><form><p>'+(setup?'Save this one-time code securely. A new code or password change invalidates it.':'Use a previously saved recovery code. This signs out linked devices.')+'</p><label>Account email<input type=email required name=email></label>'+(setup?'':'<label>Recovery code<input type=password required name=code></label>')+'<label>'+(setup?'Current':'New')+' password<input name=password required type=password minlength=15 maxlength=256></label><button>'+(setup?'Generate code':'Reset password')+'</button><p style="overflow-wrap:anywhere"></p></form>'
 host.append(box)
 const f=box.querySelector('form')
 f.onsubmit=async e=>{
  e.preventDefault()
  const b=f.querySelector('button');b.disabled=true
  try{const r=await credentials13(setup?'resetCode':'recover',Object.fromEntries(new FormData(f)));f.reset();f.lastChild.textContent=r.code||'Password reset. Sign in above.'}
  catch(e){f.lastChild.textContent=e.message}finally{b.disabled=false}
 }
 if(setup){
  const save=document.createElement('button')
  save.textContent='Save public posts for offline reading'
  save.onclick=()=>{
   if(!confirm('Anyone on this device can read the snapshot even after sign-out or post deletion. Continue?'))return
   const text=data.posts.filter(p=>p.audience==='Public').slice(0,50).map(p=>'@'+p.author+'\n'+p.text).join('\n\n')
   if(!text)return notify('No public posts to save')
   localStorage.setItem('fpPublic15',text)
   if(!window.Phone){
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download='Foogle-public-posts.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
   }
   location.hash='reading';reading15()
  }
  host.append(save)
 }
}
function reading15(){
 const text=localStorage.getItem('fpPublic15')
 let b=document.getElementById('reading15')
 if(!text){b?.remove();return}
 if(!b){
  b=document.createElement('button');b.id='reading15';b.textContent='Offline reading'
  b.style.cssText='position:fixed;bottom:10px;right:10px;z-index:30'
  document.body.append(b)
 }
 b.onclick=()=>{
  const d=document.createElement('dialog')
  d.style.cssText='max-width:min(88vw,640px);max-height:75vh'
  d.innerHTML='<button>Close</button> <button>Clear snapshot</button><h2>Saved public posts</h2><p style="white-space:pre-wrap;overflow-wrap:anywhere"></p>'
  d.lastChild.textContent=text;d.firstChild.onclick=()=>d.close()
  d.querySelectorAll('button')[1].onclick=()=>{localStorage.removeItem('fpPublic15');d.close();b.remove()}
  d.onclose=()=>d.remove();document.body.append(d);d.showModal()
 }
 if(location.hash==='#reading')b.click()
}
window.addEventListener('DOMContentLoaded',reading15)
