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
   const {items,controls=[],admin:owner}=await call('list',{},signal)
   if(signal.aborted)return
   admin=owner
   body.innerHTML='<div class="fbar"><input type="search" placeholder="Search videos or creators" aria-label="Search videos"><button>Watch Later</button></div><div class="fgrid"></div>'
   const search=body.querySelector('input'),saved=body.querySelector('button'),grid=body.lastChild
   const stats=document.createElement('details'),mine=items.filter(f=>f.own)
   stats.className='panel pad'
   stats.innerHTML='<summary>Creator analytics · '+mine.length+' videos</summary><p>'+mine.reduce((n,f)=>n+f.views,0)+' total views · '+mine.reduce((n,f)=>n+f.likes,0)+' likes</p>'+mine.map(f=>'<p>'+esc(f.title)+' · '+f.views+' views · '+f.likes+' likes</p>').join('')
   grid.before(stats)
   if(admin){
    const panel=document.createElement('details')
    panel.className='panel pad';panel.innerHTML='<summary>Family controls</summary><p>Watch-only disables uploads, sharing and comments. Verification badges apply to the Family library.</p>'
    for(const c of controls){
     const row=document.createElement('p');row.textContent='@'+c.name+' '
     for(const field of ['verified','limited']){
      const b=document.createElement('button');b.textContent=field==='limited'?(c.limited?'Allow contributions':'Set watch-only'):(c.verified?'Remove verification':'Verify')
      act(b,async()=>{await call('control',{name:c.name,field,value:!c[field]},signal);await list()});row.append(b)
     }
     panel.append(row)
    }
    grid.before(panel)
   }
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
   if(f.verified)body.querySelector('small').append(' · ✓ Family verified')
   if(f.own)tool('Edit video',async()=>{
    const d=document.createElement('dialog')
    d.innerHTML='<form class="panel pad"><h2>Edit video</h2><label>Title<input required maxlength="120"></label><label>Description<textarea maxlength="2000"></textarea></label><p>Playback trim in seconds. Original file retained.</p><label>Start<input type=number min=0 required></label><label>End<input type=number required></label><button type=button>Cancel</button> <button class=primary>Save</button><p></p></form>'
    const form=d.firstChild,[title,desc,start,end]=form.elements
    title.value=f.title;desc.value=f.description;start.value=f.cutStart||0;end.value=f.cutEnd||f.duration;end.max=f.duration
    form.querySelector('button').onclick=()=>d.close()
    form.onsubmit=async e=>{e.preventDefault();try{await call('edit',{id,title:title.value,description:desc.value,begin:+start.value,end:+end.value},signal);d.close();await list()}catch(e){form.lastChild.textContent=e.message}}
    document.body.append(d);d.onclose=()=>d.remove();d.showModal()
   })
   if(f.cutEnd){
    v.onloadedmetadata=()=>v.currentTime=f.cutStart
    v.ontimeupdate=()=>{if(v.currentTime>=f.cutEnd){v.pause();v.currentTime=f.cutStart}}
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

;(()=>{
 navs.splice(2,0,['Live','◉'])
 const previous=render
 let cancel=()=>{}
 render=function(){
  cancel()
  previous()
  if(!accountKey)return
  if(page==='Live')live()
  if(page==='Messages'&&$('threadForm'))voice(thread)
 }
 window.addEventListener('pagehide',()=>cancel())
 function live(){
  $('app').innerHTML=title('Live')+'<section class="panel pad"><h2>Stream to a circle</h2><p>Up to three viewers. Only the host shares camera and audio.</p><form id="broadcast14" style="display:flex;gap:10px;flex-wrap:wrap"><input maxlength="70" placeholder="Stream title" name="caption"><select name="audience" required><option value="">Choose a circle</option></select><button class="primary">Go live</button></form></section><section class="panel pad"><button id="refresh14">Refresh streams</button><div id="streams14"></div></section>'
  const local=document.createElement('section')
  local.className='panel pad';local.innerHTML='<h3>My replays · this device</h3><button>Refresh replays</button>'
  $('app').append(local)
  local.querySelector('button').onclick=()=>{local.querySelectorAll('p').forEach(p=>p.remove());replays15(local).catch(()=>notify('Storage unavailable'))}
  local.querySelector('button').click()
  const form=$('broadcast14'),list=$('streams14')
  for(const c of network.circles)form.audience.add(new Option(c.name+' · '+c.members.length,c.id))
  form.onsubmit=async e=>{
   e.preventDefault()
   const b=form.querySelector('button')
   b.disabled=true
   try{const r=await callApi('','broadcast',{circle:form.audience.value,title:form.caption.value});if(form.isConnected)await startVideo(r.room,'host')}
   catch(e){notify(e.message)}finally{b.disabled=false}
  }
  async function refresh(){
   try{
    const {items}=await callApi('','streams')
    list.textContent=items.length?'':'No streams available.'
    for(const s of items){
     const b=document.createElement('button')
     b.textContent='Watch · '+s.title+' · @'+s.name
     b.onclick=()=>startVideo(s.room,'viewer')
     list.append(b)
    }
   }catch(e){list.textContent=e.message}
  }
  $('refresh14').onclick=refresh
  refresh()
 }
 async function update(){
  const selected=thread,n=await net()
  if(thread!==selected||!$('threadMessages'))return
  network.messages=n.messages
  if(!playing14())$('threadMessages').innerHTML=threadContents()
 }
 document.addEventListener('click',async e=>{
  const b=e.target.closest('button[data-dm14]')
  if(!b)return
  b.disabled=true
  try{
   const id=b.dataset.dm14
   if(b.dataset.emoji){await net('react',{id,text:b.dataset.emoji});await update();return}
   const {data}=await net('listen',{id})
   const a=document.createElement('audio')
   a.style.maxWidth='100%'
   a.controls=true
   a.src='data:audio/wav;base64,'+data
   if(b.isConnected){b.replaceWith(a);a.play().catch(()=>{})}
  }catch(e){notify(e.message)}finally{b.disabled=false}
 })
 function voice(person){
  lock15(person)
  const bar=document.createElement('div')
  $('threadForm').before(bar)
  bar.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin:10px 0'
  let stream,rec,timer,ctx,closed=false
  const stop=()=>{clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop())}
  cancel=()=>{closed=true;stop();ctx?.close().catch(()=>{})}
  function button(text,action){
   const b=document.createElement('button')
   b.textContent=text;b.onclick=action;bar.append(b)
   return b
  }
  function reset(){bar.replaceChildren();button('Record voice · 30s max',record)}
  async function record(){
   bar.textContent='Opening microphone…'
   try{
    ctx=new AudioContext()
    stream=await navigator.mediaDevices.getUserMedia({audio:true})
    if(closed){stop();return}
    rec=new MediaRecorder(stream)
    const chunks=[]
    rec.ondataavailable=e=>chunks.push(e.data)
    rec.onstop=async()=>{
     stop()
     if(closed)return
     bar.textContent='Preparing voice note…'
     try{
      const decoded=await ctx.decodeAudioData(await new Blob(chunks).arrayBuffer())
      await ctx.close();ctx=null
      const offline=new OfflineAudioContext(1,Math.min(480000,Math.ceil(decoded.duration*16000)),16000)
      const source=offline.createBufferSource()
      source.buffer=decoded;source.connect(offline.destination);source.start()
      const samples=(await offline.startRendering()).getChannelData(0)
      const buf=new ArrayBuffer(44+2*samples.length),v=new DataView(buf)
      const put=(i,s)=>[...s].forEach((c,k)=>v.setUint8(i+k,c.charCodeAt(0)))
      put(0,'RIFF');v.setUint32(4,buf.byteLength-8,true);put(8,'WAVEfmt ')
      ;[16,65537,16000,32000,1048578].forEach((n,i)=>v.setUint32(16+i*4,n,true))
      put(36,'data');v.setUint32(40,buf.byteLength-44,true)
      samples.forEach((x,i)=>v.setInt16(44+2*i,32767*Math.max(-1,Math.min(1,x)),true))
      const reader=new FileReader()
      reader.onload=()=>{
       if(closed)return
       const a=document.createElement('audio')
       a.src=reader.result;a.controls=true;a.style.maxWidth='100%';bar.replaceChildren(a)
       const send=button('Send voice',async()=>{
        send.disabled=discard.disabled=true
        try{await net('voice',{person,data:a.src.split(',')[1]});reset();await update()}
        catch(e){notify(e.message);send.disabled=discard.disabled=false}
       })
       const discard=button('Discard',reset)
      }
      reader.readAsDataURL(new Blob([buf],{type:'audio/wav'}))
     }catch(e){notify('Could not decode recording. Please try again.');reset()}
    }
    rec.start();bar.replaceChildren()
    const finish=()=>{if(rec.state==='recording')rec.stop();stop()}
    button('● Stop recording',finish);timer=setTimeout(finish,30000)
   }catch(e){stop();ctx?.close().catch(()=>{});notify(e.message);reset()}
  }
  reset()
 }
})()
function playing14(){return Array.from(document.querySelectorAll('#threadMessages audio')).some(a=>!a.paused)}
function tools14(m){
 const tag=' type="button" data-dm14="'+esc(m.id)+'"'
 return '<div>'+(m.voice?'<button'+tag+'>▶ Play</button> ':'')+esc(m.reactions||'')+'<details><summary style="cursor:pointer">React</summary>'+['❤️','😂','👍','🎉','🌈','🏳️‍🌈','💚','💙'].map(e=>'<button'+tag+' data-emoji="'+e+'">'+e+'</button>').join('')+'</details></div>'
}

function bytes15(s){return Uint8Array.from(atob(s.trim()),c=>c.charCodeAt(0))}
function base15(x){return btoa(String.fromCharCode(...x))}
async function key15(s){
 const bytes=bytes15(s)
 if(bytes.length!==32)throw Error('Use a generated key')
 return crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['encrypt','decrypt'])
}
function lock15(person){
 const box=document.createElement('details')
 box.innerHTML='<summary>End-to-end encrypted text</summary><p>Share your generated key outside Foogle+. Save it securely. Only text sent here is encrypted.</p><button>Generate key</button> <button>Copy key</button><form><label>Shared key<input type=password autocomplete=off required></label><label>Private text<textarea required maxlength=1466 autocomplete=off></textarea></label><button>Send encrypted</button><p></p></form>'
 $('threadForm').before(box)
 const [gen,copy,send]=box.querySelectorAll('button'),input=box.querySelector('input'),draft=box.querySelector('textarea'),f=box.querySelector('form')
 gen.onclick=()=>input.value=base15(crypto.getRandomValues(new Uint8Array(32)))
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(input.value);notify('Key copied')}catch{input.type='text';input.select()}}
 f.onsubmit=async e=>{
  e.preventDefault();send.disabled=true
  try{
   const iv=crypto.getRandomValues(new Uint8Array(12)),raw=new TextEncoder().encode(draft.value)
   if(raw.length>1466)throw Error('Message too long.')
   const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key15(input.value),raw)
   await net('dm',{person,text:'FP15.'+base15([...iv,...new Uint8Array(encrypted)])})
   draft.value='';f.lastChild.textContent='Sent'
   const n=await net()
   if(f.isConnected){network.messages=n.messages;$('threadMessages').innerHTML=threadContents()}
  }catch(e){f.lastChild.textContent=e.message}finally{send.disabled=false}
 }
}
function bubble15(m){
 if(!m.body.startsWith('FP15.'))return esc(m.body)
 return '<details><summary>🔒 Encrypted text</summary><input type=password autocomplete=off placeholder="Shared key"><button data-locked="'+esc(m.body.slice(5))+'">Unlock</button><p></p></details>'
}
document.addEventListener('click',async e=>{
 const b=e.target
 if(!b.dataset?.locked)return
 const input=b.previousElementSibling
 try{
  const raw=bytes15(b.dataset.locked)
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12)},await key15(input.value),raw.slice(12))
  b.nextElementSibling.textContent=new TextDecoder().decode(plain)
 }catch{b.nextElementSibling.textContent='Could not unlock this message.'}
 input.value=''
})
function db15(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('FoogleReplays15',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('clips')
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 })
}
function record15(c){
 const b=document.createElement('button')
 $('leaveCall').before(b);b.textContent='Record replay'
 b.onclick=()=>{
  if(c.rec?.state==='recording'){c.rec.stop();return}
  if(!window.MediaRecorder)return notify('Recording unavailable')
  if(!confirm('Save your camera and microphone locally on this device for up to 10 minutes? Anyone using this browser account can access local files.'))return
  const chunks=[],key=accountKey+':'+Date.now(),rec=c.rec=new MediaRecorder(c.stream)
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
  rec.onstop=async()=>{
   clearTimeout(c.cutoff);b.textContent='Record replay'
   try{
    const db=await db15(),tx=db.transaction('clips','readwrite')
    tx.oncomplete=()=>notify('Replay saved · open Live to watch')
    tx.onabort=()=>notify('Replay could not be saved')
    tx.objectStore('clips').put(new Blob(chunks,{type:rec.mimeType}),key)
   }catch{notify('Recording storage unavailable')}
  }
  rec.start(1000);b.textContent='Stop recording'
  c.cutoff=setTimeout(()=>{if(rec.state==='recording')rec.stop()},600000)
 }
}
async function replays15(root){
 const db=await db15(),req=db.transaction('clips').objectStore('clips').getAllKeys()
 req.onsuccess=()=>{
  for(const key of req.result.reverse().filter(k=>k.startsWith(accountKey+':'))){
   const row=document.createElement('p')
   row.innerHTML='<button>Play</button> <button>Delete</button>'
   row.prepend(new Date(+key.split(':').pop()).toLocaleString()+' ')
   const [play,del]=row.querySelectorAll('button')
   play.onclick=()=>{
    const r=db.transaction('clips').objectStore('clips').get(key)
    r.onsuccess=()=>{
     const v=document.createElement('video');v.controls=true;v.style.width='100%';v.src=URL.createObjectURL(r.result)
     v.onloadeddata=()=>URL.revokeObjectURL(v.src);play.replaceWith(v);v.play().catch(()=>{})
    }
   }
   del.onclick=()=>{if(confirm('Delete this local replay?'))db.transaction('clips','readwrite').objectStore('clips').delete(key).onsuccess=()=>row.remove()}
   root.append(row)
  }
 }
}
