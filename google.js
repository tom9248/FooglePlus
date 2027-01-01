const googleTools=(()=>{
 const clientId='334324628816-hogu724jgho19h4lug7qas48135oba9d.apps.googleusercontent.com'
 const service='https://orbit-plus-api.nurturingtomato512.chatgpt.site'
 const session='orbit:google-session'
 async function mobile(action,fields={}){
  const response=await fetch(service+'/api/mobile',{method:'POST',credentials:'omit',redirect:'error',
   headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...fields})})
  const data=await response.json()
  if(!response.ok)throw Error(data.error||'Google sign-in failed.')
  return data
 }
 let loading
 function library(){
  if(window.google?.accounts)return Promise.resolve(google.accounts)
  if(!loading)loading=new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src='https://accounts.google.com/gsi/client'
   script.onload=()=>resolve(google.accounts)
   script.onerror=()=>{loading=null;reject(Error('Could not load Google. Please retry.'))}
   document.head.append(script)
  })
  return loading
 }
 async function signIn(section){
  if(!clientId)return
  const slot=document.createElement('div'),error=document.createElement('div')
  error.setAttribute('role','alert')
  const note=document.createElement('p')
  note.className='muted'
  note.textContent='Google opens a separate Orbit+ profile and feed. Existing accounts and posts stay separate.'
  section.prepend(slot,error,note,document.createElement('hr'))
  try{
   const [accounts,{nonce}]=await Promise.all([library(),mobile('googleChallenge')])
   if(!slot.isConnected)return
   if(typeof nonce!=='string'||nonce.length<32)throw Error('Invalid sign-in challenge.')
   accounts.id.initialize({client_id:clientId,nonce,callback:async({credential})=>{
    if(!slot.isConnected)return
    try{
     const {token}=await mobile('googleLogin',{credential,nonce})
     if(!slot.isConnected)return
     if(!/^[a-f0-9]{64}$/.test(token))throw Error('Invalid session.')
     sessionStorage.setItem(session,token)
     location.assign('google.html')
    }catch(e){error.textContent=e.message}
   }})
   accounts.id.renderButton(slot,{theme:'outline',size:'large'})
  }catch(e){error.textContent=e.message}
 }
 function authorize(button,error,scope,url,show){
  button.disabled=true
  library().then(accounts=>{
   if(!button.isConnected)return
   const fail=message=>{button.disabled=false;error.textContent=message}
   const oauth=accounts.oauth2.initTokenClient({
    client_id:clientId,scope,include_granted_scopes:false,
    error_callback:()=>fail('Google authorization cancelled or blocked.'),
    callback:async result=>{
     if(!button.isConnected)return
     if(!result.access_token||!accounts.oauth2.hasGrantedAllScopes(result,scope)){
      fail('Google permission was not granted.');return
     }
     try{
      const response=await fetch(url,{headers:{Authorization:'Bearer '+result.access_token},credentials:'omit',redirect:'error',cache:'no-store'})
      if(!response.ok)throw Error('Check your Google permissions and API settings.')
      const json=await response.json()
      if(button.isConnected)show(json)
     }catch(e){fail(e.message)}
     finally{button.disabled=false}
    }
   })
   button.disabled=false
   button.onclick=()=>{
    button.disabled=true
    error.textContent=''
    try{oauth.requestAccessToken()}catch(e){fail(e.message)}
   }
  }).catch(e=>{error.textContent=e.message})
 }
 function people(form){
  if(!clientId)return
  const button=document.createElement('button')
  button.type='button'
  button.textContent='Use my Google display name'
  form.querySelector('label').after(button)
  authorize(button,form.querySelector('[role=alert]'),'https://www.googleapis.com/auth/userinfo.profile',
   'https://people.googleapis.com/v1/people/me?personFields=names',person=>{
    const name=person.names?.[0]?.displayName
    if(!name)throw Error('No Google display name found.')
    form.elements.label.value=Array.from(name).slice(0,48).join('')
    form.elements.label.focus()
   })
 }
 function videoId(raw){
  try{
   const url=new URL(raw)
   if(!['https:','http:'].includes(url.protocol))return
   let id
   if(url.hostname==='youtu.be')id=url.pathname.slice(1)
   else if(['youtube.com','www.youtube.com','m.youtube.com'].includes(url.hostname)){
    id=url.pathname==='/watch'?url.searchParams.get('v'):url.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)$/)?.[1]
   }
   if(/^[\w-]{11}$/.test(id||''))return id
  }catch{}
 }
 function videoLink(text){
  const id=String(text).split(/\s+/).map(videoId).find(Boolean)
  return id?'<div class="pad"><a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v='+id+'">▶ Watch on YouTube</a></div>':''
 }
 function youtube(){
  const draft=$('draft')
  if(!draft)return
  dialog('Share a YouTube video','<form id="youtubeForm"><label>Video or Shorts link<input required type="url" placeholder="https://youtu.be/…"></label><div role="alert"></div><div class="row"><button class="primary">Add to draft</button></div><div class="videoResults"></div></form>')
  const form=$('youtubeForm'),input=form.querySelector('input'),error=form.querySelector('[role=alert]')
  input.focus()
  function add(id){
   if(!draft.isConnected){error.textContent='Reopen the composer and try again.';return}
   draft.value+=(draft.value?'\n':'')+'https://www.youtube.com/watch?v='+id
   draft.dispatchEvent(new Event('input',{bubbles:true}))
   closeDialog()
   draft.focus()
  }
  form.onsubmit=e=>{
   e.preventDefault()
   const id=videoId(input.value.trim())
   if(id)add(id)
   else error.textContent='Enter a valid YouTube video or Shorts URL.'
  }
  if(!clientId)return
  const button=document.createElement('button')
  button.type='button'
  button.textContent='Browse my liked videos'
  form.querySelector('.row').append(button)
  authorize(button,error,'https://www.googleapis.com/auth/youtube.readonly',
   'https://www.googleapis.com/youtube/v3/videos?part=snippet&myRating=like&maxResults=20&fields=items(id,snippet(title,channelTitle))',json=>{
    const list=form.querySelector('.videoResults')
    list.replaceChildren()
    for(const video of json.items||[]){
     if(!/^[\w-]{11}$/.test(video.id||''))continue
     const pick=document.createElement('button')
     pick.type='button'
     pick.style.cssText='display:block;width:100%;white-space:normal;text-align:start;margin-top:8px'
     pick.textContent=video.snippet.title+' · '+video.snippet.channelTitle
     pick.onclick=()=>add(video.id)
     list.append(pick)
    }
    if(!list.childElementCount)list.textContent='No liked videos found.'
   })
 }
 return {service,session,mobile,signIn,people,youtube,videoLink}
})()
