(()=>{
  const box=document.createElement('dialog')
  box.className='storyBox'
  document.body.append(box)
  let expiry
  box.onclose=()=>{clearTimeout(expiry);box.replaceChildren()}
  function show(title,body){
    box.innerHTML='<header><strong>'+esc(title)+'</strong><button aria-label="Close">×</button></header>'+body+'<div role="alert"></div>'
    box.querySelector('button').onclick=()=>box.close()
    if(!box.open)box.showModal()
  }
  async function request(action,values={}){
    const r=await foogleFetch('/api/stories',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...values})})
    if(!r.ok)throw Error('Stories unavailable. Please try again.')
    return r.json()
  }
  function error(e){
    if(box.open)box.querySelector('[role=alert]').textContent=e.message
    else notify(e.message)
  }
  async function image(file){
    if(!file.size)return ''
    if(file.size>12000000)throw Error('Choose a photo under 12 MB.')
    const bitmap=await createImageBitmap(file)
    const canvas=document.createElement('canvas')
    const scale=Math.min(1,1080/Math.max(bitmap.width,bitmap.height))
    canvas.width=Math.max(1,bitmap.width*scale)
    canvas.height=Math.max(1,bitmap.height*scale)
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
    bitmap.close()
    const result=canvas.toDataURL('image/jpeg',.75)
    if(result.length>800000)throw Error('Choose a smaller photo.')
    return result
  }
  function compose(){
    show('New story',`<form>
      <textarea maxlength="280" placeholder="Share a moment…" aria-label="Story text"></textarea>
      <input type="file" accept="image/*" aria-label="Photo">
      <label>Share with <select required><option value="">Choose audience</option>
      <option value="public">Public</option>${data.circles.map((c,i)=>'<option value="'+i+'">'+esc(c.name)+'</option>').join('')}</select></label>
      <small>Visible for 24 hours</small><button class="primary">Share story</button></form>`)
    const form=box.querySelector('form')
    const circles=data.circles.slice()
    form.onsubmit=async e=>{
      e.preventDefault()
      const [text,file,audience,submit]=form.elements
      submit.disabled=true
      try{
        const caption=text.value.trim()
        const c=circles[audience.value]
        const photo=file.files.length?await image(file.files[0]):''
        if(!caption&&!photo)throw Error('Add text or a photo.')
        if(!form.isConnected)return
        await request('create',{caption,photo,circle:c?String(c.id??c.name):''})
        if(form.isConnected)box.close()
        load()
      }catch(e){error(e)}finally{submit.disabled=false}
    }
  }
  async function view(item){
    try{
      const s=await request('view',{id:item.id})
      if(s.expires<=Date.now())return load()
      show(display13(item.name),`<div class="storyFrame">${s.photo?'<img alt="Story" src="'+esc(s.photo)+'">':''}<div dir="auto">${esc(s.caption)}</div></div>
        <small>Expires ${new Date(s.expires).toLocaleString()}</small>
        ${s.own?'<details><summary>Viewers ('+s.viewers.length+')</summary>'+esc(s.viewers.join(', '))+'</details><button class="danger">Delete story</button>':
        '<form><div>❤️ 😂 😮 👏 🌈 🏳️‍🌈</div><input maxlength="500" required placeholder="Private reply"><button>Send privately</button></form>'}`)
      expiry=setTimeout(()=>box.close(),Math.max(0,s.expires-Date.now()))
      async function finish(action,message){
        try{
          await request(action,{id:item.id,message})
          box.close()
          load()
          if(action==='reply')notify('Private reply sent')
        }catch(e){error(e)}
      }
      if(s.own)box.querySelector('.danger').onclick=()=>{if(confirm('Delete this story?'))finish('delete')}
      else{
        const form=box.querySelector('form')
        const reactions=form.firstChild
        const emojis=reactions.textContent.split(' ')
        reactions.replaceChildren()
        for(const emoji of emojis){
          const b=document.createElement('button')
          b.type='button'
          b.textContent=emoji
          b.onclick=()=>finish('reply',emoji)
          reactions.append(b)
        }
        form.onsubmit=e=>{e.preventDefault();finish('reply',form.querySelector('input').value)}
      }
      load()
    }catch(e){error(e)}
  }
  async function load(){
    const row=$('stories')
    if(!row)return
    try{
      const {items}=await request('list')
      if(!row.isConnected)return
      row.innerHTML='<button><span class="avatar">+</span>Add story</button>'
      row.firstChild.onclick=compose
      for(const item of items){
        if(item.expires<=Date.now())continue
        const b=document.createElement('button')
        b.className=item.seen?'seen':''
        b.innerHTML=avatar(item.name,item.avatar)+esc(item.own?'Your story':display13(item.name))
        b.onclick=()=>view(item)
        row.append(b)
      }
    }catch{row.replaceChildren()}
  }
  const previous=render
  render=function(){previous();load()}
  setInterval(()=>{if(!document.hidden)load()},30000)
  load()
})()
