(()=>{
 navs.splice(1,0,['Shorts','▶'])
 const send=typeof foogleFetch==='function'?foogleFetch:fetch.bind(window)
 async function api(action,id='',form,signal){
  const r=await send('/api/shorts?action='+action+'&id='+encodeURIComponent(id),{
   method:'POST',body:form||'{}',headers:form?{}:{'Content-Type':'application/json'},signal
  })
  if(!r.ok)throw Error((await r.json().catch(()=>null))?.error||'Unable to load Shorts.')
  return action==='watch'?r.blob():r.json()
 }
 let dispose=()=>{}
 const previous=render
 render=function(){
  dispose()
  previous()
  if(page!=='Shorts'||!accountKey)return
  const app=$('app')
  app.innerHTML=title('Shorts','<button class="primary" id="newClip">+ Upload</button>')+
   '<div id="clipFeed" class="panel" aria-live="polite">Loading Shorts…</div>'
  const feed=$('clipFeed')
  let clips=[],index=0,controller,url
  function clear(){
   controller?.abort()
   feed.querySelector('video')?.pause()
   if(url)URL.revokeObjectURL(url)
   url=null
  }
  dispose=clear
  async function show(i){
   if(!feed.isConnected)return
   clear()
   if(!clips.length){
    feed.innerHTML='<div class="pad"><h2>Share the first Short</h2><p>Upload a video up to 60 seconds long.</p><button>Choose video</button></div>'
    feed.querySelector('button').onclick=upload
    return
   }
   index=i
   const c=clips[i]
   controller=new AbortController()
   const {signal}=controller
   feed.innerHTML=`<div class="clipStage"><video playsinline muted loop controls aria-label="Short by ${esc(display13(c.name))}"></video><span>Loading…</span></div>
   <div class="clipInfo"><strong dir="auto">${esc(display13(c.name))}</strong><div dir="auto">${esc(c.caption)}</div></div>
   <div class="clipActions"><button id="plusClip"></button>${c.own?'<button class="danger" id="removeClip">Delete</button>':''}
   <button id="prevClip" ${i?'':'disabled'}>Previous</button>${i+1} / ${clips.length}<button id="nextClip" ${i+1===clips.length?'disabled':''}>Next</button></div>`
   const video=feed.querySelector('video'),status=feed.querySelector('span'),like=$('plusClip')
   function count(){
    like.textContent='+1 · '+c.likes
    like.setAttribute('aria-pressed',!!c.liked)
   }
   count()
   like.onclick=async()=>{
    like.disabled=true
    try{Object.assign(c,await api(c.liked?'unlike':'like',c.id));count()}
    catch(e){notify(e.message)}finally{like.disabled=false}
   }
   if(c.own)$('removeClip').onclick=async()=>{
    if(!confirm('Delete this Short?'))return
    try{await api('delete',c.id);if(feed.isConnected)render()}catch(e){notify(e.message)}
   }
   $('prevClip').onclick=()=>show(i-1)
   $('nextClip').onclick=()=>show(i+1)
   let start
   feed.ontouchstart=e=>{start=e.touches[0].clientY}
   feed.ontouchend=e=>{
    const dy=e.changedTouches[0].clientY-start
    if(Math.abs(dy)>55)$(dy<0?'nextClip':'prevClip').click()
   }
   feed.onwheel=e=>{
    if(clips.length>1&&!e.ctrlKey)e.preventDefault()
    if(e.ctrlKey)return
    if(Math.abs(e.deltaY)>35&&Date.now()-(feed.lastMove||0)>600){
     feed.lastMove=Date.now()
     $(e.deltaY>0?'nextClip':'prevClip').click()
    }
   }
   video.onerror=()=>{status.textContent='This browser cannot play the video.'}
   try{
    const blob=await api('watch',c.id,null,signal)
    if(signal.aborted)return
    video.src=url=URL.createObjectURL(blob)
    status.textContent=''
    video.muted=true
    video.play().catch(()=>{})
   }catch(e){if(!signal.aborted)status.textContent=e.message}
  }
  function upload(){
   feed.querySelector('video')?.pause()
   const box=document.createElement('dialog')
   box.className='clipUpload'
   box.innerHTML=`<form><h2>New Short</h2><p>Visible to signed-in members. MP4 · 60 seconds · 15 MB max.</p>
   <input required type="file" name="video" accept="video/mp4,.mp4" aria-label="MP4 video">
   <video controls muted playsinline hidden></video>
   <textarea name="caption" maxlength="280" placeholder="Add a caption" aria-label="Caption"></textarea>
   <div role="alert"></div><button type="button">Cancel</button> <button class="primary">Publish</button></form>`
   document.body.append(box)
   const form=box.querySelector('form'),preview=form.querySelector('video'),submit=form.querySelector('.primary'),error=form.querySelector('[role=alert]')
   let src
   form.querySelector('button').onclick=()=>box.close()
   box.onclose=()=>{if(src)URL.revokeObjectURL(src);box.remove()}
   form.elements.video.onchange=()=>{
    if(src)URL.revokeObjectURL(src)
    const f=form.elements.video.files[0]
    submit.disabled=true
    preview.hidden=true
    if(!f||f.size>15*1024*1024){error.textContent='Choose a video up to 15 MB.';return}
    error.textContent=''
    preview.hidden=false
    preview.src=src=URL.createObjectURL(f)
   }
   preview.onerror=()=>{error.textContent='Choose a playable MP4.'}
   preview.onloadedmetadata=()=>{
    submit.disabled=!(preview.duration>0&&preview.duration<=60)
    if(submit.disabled)error.textContent='Choose a video up to 60 seconds.'
   }
   form.onsubmit=async e=>{
    e.preventDefault()
    submit.disabled=true
    form.querySelector('button').disabled=true
    box.oncancel=e=>e.preventDefault()
    preview.pause()
    error.textContent='Uploading…'
    try{
     await api('upload','',new FormData(form))
     box.close()
     if(page==='Shorts')render()
     notify('Short published')
    }catch(e){error.textContent=e.message}
    finally{box.oncancel=null;submit.disabled=false;form.querySelector('button').disabled=false}
   }
   box.showModal()
  }
  $('newClip').onclick=upload
  api('list').then(r=>{clips=r.items;show(0)}).catch(e=>{feed.textContent=e.message})
 }
})()
