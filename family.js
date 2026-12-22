(()=>{
 const send=typeof foogleFetch==='function'?foogleFetch:fetch.bind(window)
 const base='/api/family',size=4194304
 let access=false,dispose=()=>{},checking=false
 async function call(action,values={},signal){
  const r=await send(base+(action==='check'?'?check=1':''),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...values}),signal})
  if(!r.ok)throw Error((await r.json().catch(()=>null))?.error||'Video unavailable.')
  return action==='read'?r.blob():r.json()
 }
 const before=render
 let direct=new URLSearchParams(location.search).get('videos')==='1'
 function shortcut(){
  if(page!=='Circles'||!access)return
  const card=[...document.querySelectorAll('.circle-card')].find(c=>c.querySelector('.orbit strong')?.textContent==='Family')
  if(!card||card.querySelector('.familyOpen'))return
  const b=document.createElement('button')
  b.type='button'
  b.className='primary familyOpen'
  b.textContent='Open videos'
  b.style.marginTop='8px'
  b.onclick=e=>{e.stopPropagation();nav('Videos')}
  card.append(b)
 }
 function message(text){
  const panel=document.createElement('div')
  panel.className='panel pad'
  panel.textContent=text+' '
  const retry=document.createElement('button')
  retry.textContent='Retry'
  retry.onclick=()=>check()
  panel.append(retry)
  $('app').replaceChildren(panel)
 }
 render=function(){
  dispose()
  if(direct&&accountKey){direct=false;page='Videos'}
  before()
  if(page==='Videos'&&accountKey){
   if(access)library()
   else message('Checking Family access…')
  }
  shortcut()
  if(accountKey&&!access)check()
 }
 async function check(){
  if(!accountKey||checking||document.hidden)return
  checking=true
  const key=accountKey
  try{
   const result=await call('check')
   if(key!==accountKey||!result.allowed)return
   if(!access){
    access=true
    navs.splice(1,0,['Videos','▤'])
    if(page==='Videos')render()
    else{
     const b=document.createElement('button')
     b.innerHTML='<span class="ico">▤</span>Videos'
     b.onclick=()=>nav('Videos')
     $('nav').firstElementChild?.after(b)
     shortcut()
    }
   }
  }catch(e){
   if(access){
    access=false
    const i=navs.findIndex(x=>x[0]==='Videos')
    if(i>=0)navs.splice(i,1)
    render()
   }
   if(page==='Videos')message(e.message+' Check that you’re signed in with the library owner or a Family member account.')
  }finally{checking=false}
 }
 setInterval(check,30000)
 document.addEventListener('visibilitychange',check)
 if(accountKey&&direct)render()
 else check()
 function library(){
  const app=$('app')
  app.innerHTML=`<section id="family"><div class="fbar"><div><h1>Videos</h1><small>🔒 Family library</small></div><button class="primary">+ Upload</button></div><div role="alert"></div><div class="fbody"></div></section>`
  const root=$('family'),body=root.querySelector('.fbody'),alert=root.querySelector('[role=alert]'),upload=root.querySelector('button')
  let controller,src,observer,query='',later=false,admin=false
  const reset=()=>{
   controller?.abort();observer?.disconnect()
   body.querySelector('video')?.pause()
   if(src)URL.revokeObjectURL(src)
   src=null;alert.textContent='';body.replaceChildren()
   controller=new AbortController()
   return controller.signal
  }
  dispose=reset
  const fail=e=>{if(root.isConnected&&e.name!=='AbortError')alert.textContent=e.message}
  const act=(b,fn)=>{b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){fail(e)}finally{b.disabled=false}}}
  async function list(){
   const signal=reset()
   upload.hidden=false
   body.textContent='Loading videos…'
   const {items,admin:owner}=await call('list',{},signal)
   if(signal.aborted)return
   admin=owner
   body.innerHTML='<div class="fbar"><input type="search" placeholder="Search videos or creators" aria-label="Search videos"><button>Watch Later</button></div><div class="fgrid"></div>'
   const search=body.querySelector('input'),saved=body.querySelector('button'),grid=body.lastChild
   search.value=query
   observer=new IntersectionObserver(entries=>entries.forEach(async entry=>{
    if(!entry.isIntersecting)return
    const el=entry.target
    observer.unobserve(el)
    try{
     const {poster}=await call('poster',{id:el.dataset.id},signal)
     if(poster){const img=new Image();img.src=poster;img.alt='';el.prepend(img)}
    }catch{}
   }))
   function draw(){
    observer.disconnect()
    grid.replaceChildren()
    saved.setAttribute('aria-pressed',later)
    for(const film of items){
     if(later&&!film.saved||!(film.title+' '+film.name).toLowerCase().includes(query.toLowerCase()))continue
     const card=document.createElement('button')
     card.className='fcard'
     card.innerHTML=`<span class="fthumb"><b>▶</b><small>${Math.floor(film.duration/60)}:${String(film.duration%60).padStart(2,'0')}</small></span><strong>${esc(film.title)}</strong><small>${esc(display13(film.name))} · ${film.views} viewers · ${film.shared?'Family':'Only me'}</small>`
     card.firstChild.dataset.id=film.id
     grid.append(card)
     observer.observe(card.firstChild)
     act(card,()=>watch(film))
    }
    if(!grid.childElementCount)grid.textContent=items.length?'No matching videos.':'Your family library is empty. Choose Upload to add a video.'
   }
   search.oninput=()=>{query=search.value;draw()}
   saved.onclick=()=>{later=!later;draw()}
   draw()
  }
  function editor(){
   const signal=reset()
   upload.hidden=true
   body.innerHTML=`<form class="panel pad"><h2>Upload video</h2><label>MP4 · up to 30 minutes and 512 MB<input type="file" accept="video/mp4,.mp4" required></label>
    <video playsinline controls hidden></video><label>Title<input name="title" maxlength="120" required></label>
    <label>Description<textarea name="description" maxlength="2000"></textarea></label>
    <label>Thumbnail (optional)<input type="file" accept="image/*"></label>
    <label>Who can watch?<select name="visibility"><option value="private">Only me</option><option value="family">Family circle</option></select></label>
    <small>Family includes current and future members of the library owner’s Family circle.</small>
    <div role="status"></div><div><button type="button">Cancel</button> <button class="primary">Upload</button></div></form>`
   const f=body.firstChild,[file,title,description,art,visibility,cancel,submit]=f.elements,video=f.querySelector('video'),progress=f.querySelector('[role=status]')
   act(cancel,list)
   file.onchange=()=>{
    if(src)URL.revokeObjectURL(src)
    const v=file.files[0]
    if(!v)return
    video.src=src=URL.createObjectURL(v);video.hidden=false
    if(!title.value)title.value=v.name.replace(/\.mp4$/i,'').slice(0,120)
   }
   f.onsubmit=async e=>{
    e.preventDefault()
    const v=file.files[0]
    if(v.size>512*1024*1024||!(video.duration>0&&video.duration<=1800)||video.readyState<2){alert.textContent='Wait for the preview or choose a playable MP4 up to 30 minutes and 512 MB.';return}
    submit.disabled=true;alert.textContent='';video.pause()
    let id
    try{
     const canvas=document.createElement('canvas')
     canvas.width=400;canvas.height=225
     const ctx=canvas.getContext('2d'),img=art.files[0]?await createImageBitmap(art.files[0]):video
     const w=img.videoWidth||img.width,h=img.videoHeight||img.height,r=Math.min(400/w,225/h)
     ctx.fillRect(0,0,400,225);ctx.drawImage(img,(400-w*r)/2,(225-h*r)/2,w*r,h*r)
     if(img!==video)img.close()
     const poster=canvas.toDataURL('image/jpeg',0.65)
     const start=await call('start',{title:title.value,description:description.value,poster,bytes:v.size,duration:Math.ceil(video.duration),shared:visibility.value==='family'},signal)
     id=start.id
     for(let i=0;i*size<v.size;i++){
      progress.textContent='Uploading '+Math.floor(100*i*size/v.size)+'%'
      const res=await send(base+'?id='+encodeURIComponent(id)+'&part='+i,{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:v.slice(i*size,(i+1)*size),signal})
      if(!res.ok)throw Error('Upload failed. Check your connection and MP4 file.')
     }
     id=null;later=false;query='';await list()
    }catch(e){if(id)call('delete',{id}).catch(()=>{});fail(e);submit.disabled=false;progress.textContent=''}
   }
  }
  async function watch(f){
   const signal=reset(),id=f.id
   upload.hidden=true
   body.innerHTML=`<button>Back to videos</button><p role="status"></p><video controls playsinline hidden></video>
   <h2>${esc(f.title)}</h2><small>${esc(display13(f.name))} · ${f.views} viewers · ${f.shared?'Family':'Only me'}</small><p dir="auto">${esc(f.description)}</p>
   <div class="ftools"></div><h3>Comments</h3><form><input required maxlength="1000" placeholder="Add a comment"><button>Post</button></form><div class="notes"></div>`
   act(body.firstChild,list)
   const tools=body.querySelector('.ftools'),v=body.querySelector('video'),progress=body.querySelector('[role=status]'),notes=body.querySelector('.notes'),form=body.querySelector('form')
   function tool(label,fn){
    const b=document.createElement('button')
    b.textContent=label;tools.append(b);act(b,()=>fn(b))
   }
   const label=()=> (f.liked?'Unlike':'Like')+' · '+f.likes
   tool(label(),async b=>{await call('liked',{id,value:!f.liked},signal);f.likes+=f.liked?-1:1;f.liked=!f.liked;b.textContent=label()})
   tool(f.saved?'Remove from Later':'Watch Later',async b=>{await call('saved',{id,value:!f.saved},signal);f.saved=!f.saved;b.textContent=f.saved?'Remove from Later':'Watch Later'})
   if(f.own)tool(f.shared?'Make private':'Share with Family',async()=>{
    if(!f.shared&&!confirm('Share with current and future members of the Family circle?'))return
    await call('share',{id,shared:!f.shared},signal);await list()
   })
   if(f.own||admin)tool('Delete',async()=>{if(confirm('Delete this video and its comments?')){await call('delete',{id},signal);await list()}})
   const show=r=>{notes.innerHTML=r.notes.map(n=>'<p><strong>'+esc(display13(n.name))+'</strong> '+esc(n.body)+'</p>').join('')}
   form.onsubmit=async e=>{e.preventDefault();try{show(await call('comment',{id,text:form.elements[0].value},signal));form.reset()}catch(e){fail(e)}}
   show(await call('detail',{id},signal))
   const parts=[]
   for(let part=0;part*size<f.bytes;part++){
    progress.textContent='Loading video '+Math.floor(100*part*size/f.bytes)+'%'
    parts.push(await call('read',{id,part},signal))
   }
   if(signal.aborted)return
   v.src=src=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}))
   v.hidden=false;progress.textContent=''
   v.onplay=()=>{v.onplay=null;call('watched',{id,value:true},signal).catch(fail)}
   // Wait for a fresh user gesture after downloading the video.
   const sound=document.createElement('button')
   sound.className='primary'
   sound.textContent='Play with sound'
   progress.append(sound)
   const hint=document.createElement('span')
   progress.append(hint)
   function explain(){
    if(hint.childElementCount)return
    hint.textContent=' No audio detected. Try opening the original in another player. '
    const download=document.createElement('a')
    download.href=v.src
    download.download='Family video.mp4'
    download.textContent='Download original'
    hint.append(download)
   }
   function updateSound(){
    sound.textContent=v.paused?'Play with sound':v.muted||v.volume===0?'Unmute':'Mute'
   }
   sound.onclick=async()=>{
    if(!v.paused&&!v.muted&&v.volume>0){v.muted=true;return}
    v.defaultMuted=false
    v.muted=false
    if(v.volume===0)try{v.volume=1}catch{}
    if(v.audioTracks?.length&&!Array.from(v.audioTracks).some(t=>t.enabled))v.audioTracks[0].enabled=true
    try{await v.play();updateSound()}catch{hint.textContent=' Playback failed. Try the video controls or an MP4 with H.264 video and AAC audio.'}
   }
   for(const event of ['playing','pause','volumechange','ended'])v.addEventListener(event,updateSound)
   v.addEventListener('error',()=>{hint.textContent=' Unable to decode this video. Try an H.264 MP4 with AAC audio.'})
   v.addEventListener('timeupdate',()=>{
    if(v.currentTime>2&&!v.muted&&!v.seeking&&(v.audioTracks?.length===0||v.mozHasAudio===false||v.webkitAudioDecodedByteCount===0))explain()
   })
  }
  upload.onclick=editor
  list().catch(fail)
 }
})()
