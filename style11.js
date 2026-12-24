(()=>{
 const send=typeof foogleFetch==='function'?foogleFetch:fetch.bind(window)
 const accents={Ocean:'#4285ef',Forest:'#23b67b',Berry:'#f55791',Amber:'#ffb339',Violet:'#ad7bff'}
 const walls={Sky:['#14336b','#206aa9'],Dusk:['#373276','#763395'],Lagoon:['#003d52','#007066'],Rose:['#61153d','#b32e52']}
 const statuses={Online:'#18ac68',Away:'#e69912',Busy:'#de4949'}
 const box=document.createElement('dialog')
 box.className='styleDialog'
 document.body.append(box)
 let mine,byName=new Map(),revision=0,account=''
 const options=keys=>keys.map(k=>'<option>'+k+'</option>').join('')
 function card(el,name,p){
  el.className='memberCard'
  const colors=p.palette?.match(/.{6}/g)
  const code=p.palette?.toLowerCase()
  const preset=code==='078d703d1a7898e8c1'?'#078d70,#26ceaa,#98e8c1,#fff,#7bade2,#5049cc,#3d1a78':code==='e40303750787ffed00'?'#e40303,#ff8c00,#ffed00,#008026,#004dd9,#750787':''
  if(preset)el.style.background='linear-gradient(#0009,#0009),linear-gradient(115deg,'+preset+')'
  else if(colors)el.style.background='linear-gradient(#0007,#0007),linear-gradient(115deg,#'+colors[0]+',#'+colors[1]+')'
  else el.style.background='linear-gradient(115deg,'+walls[p.wall].join(',')+')'
  el.style.borderInlineStart='7px solid '+(p.palette?'#'+p.palette.slice(12):accents[p.accent])
  const title=document.createElement('strong')
  title.textContent=display13(name)
  el.replaceChildren(title)
  if(p.status)el.append(document.createTextNode(p.status))
  if(p.music){
   const a=document.createElement('a')
   a.textContent='♫ Play music'
   a.href=p.music
   a.target='_blank'
   a.rel='noopener noreferrer'
   el.append(a)
  }
 }
 function decorate(){
  const panel=$('myStyle')
  if(panel){
   panel.innerHTML='<div></div><button type="button"></button>'
   const b=panel.querySelector('button')
   b.textContent=mine?'Customize profile · '+mine.mode:'Load profile settings'
   b.onclick=()=>mine?edit():sync().catch(e=>notify(e.message))
   const p=byName.get(data.profile.name)
   if(p)card(panel.firstChild,p.name,p)
   const badges=document.createElement('button')
   badges.textContent='★ Achievements'
   panel.append(badges)
   badges.onclick=async()=>{
    try{
     const response=await send('/api/style',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'badges'})})
     const {items}=await response.json()
     const earned=items.map(x=>x.badge)
     box.innerHTML='<h2>Achievements · '+earned.length+'/4</h2>'+Object.entries({'First message':'Send a direct message','Circle builder':'Add someone to a circle',Designer:'Save custom colors','On the mic':'Send a voice note'}).map(([name,goal])=>'<p><strong>'+(earned.includes(name)?'★ ':'☆ ')+name+'</strong><br>'+goal+'</p>').join('')+'<button>Close</button>'
     box.lastChild.onclick=()=>box.close();box.showModal()
    }catch{notify('Could not load achievements.')}
   }
  }
  for(const author of document.querySelectorAll('.post-head strong[data-member]')){
   const name=author.dataset.member,p=byName.get(name)
   author.replaceChildren(display13(name))
   if(!p)continue
   const b=document.createElement('button')
   b.type='button'
   b.className='memberLink'
   b.textContent=display13(name)
   b.style.borderBottom='2px solid '+(p.palette?'#'+p.palette.slice(12):accents[p.accent])
   b.onclick=()=>{
    box.innerHTML='<div></div><button>Close</button>'
    card(box.firstChild,name,p)
    box.lastChild.onclick=()=>box.close()
    box.showModal()
   }
   author.replaceChildren(b)
   if(p.status){
    const badge=document.createElement('small')
    badge.className='memberStatus'
    badge.style.setProperty('--dot',statuses[p.status])
    badge.textContent=p.status
    author.append(badge)
   }
  }
 }
 async function sync(values={action:'pulse'}){
  if(!accountKey||!data.profile?.name)return
  const key=accountKey
  const ticket=++revision
  const r=await send('/api/style',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values)})
  const result=await r.json()
  if(!r.ok)throw Error(result.error||'Could not load profile styles')
  if(key!==accountKey||ticket!==revision&&values.action!=='save')return
  if(values.action==='save')revision++
  mine=result.mine
  byName=new Map(result.items.map(p=>[p.name,p]))
  decorate()
 }
 function edit(){
  box.innerHTML=`<form><h2>Customize profile</h2><div></div>
  <div class="flag16"><button type="button" data-preset="078d703d1a7898e8c1">${tr('Gay Pride')}</button><button type="button" data-preset="e40303750787ffed00">${tr('Rainbow')}</button></div>
  <label><input type="checkbox" name="custom"> Custom colors</label>
  <div id="colors14" style="gap:8px"><label>Start<input type="color"></label><label>End<input type="color"></label><label>Accent<input type="color"></label></div>
  <label>Wallpaper<select name="wall">${options(Object.keys(walls))}</select></label>
  <label>Accent<select name="accent">${options(Object.keys(accents))}</select></label>
  <label>Status<select name="mode">${options(['Invisible',...Object.keys(statuses)])}</select></label>
  <small>Members see your status while you use Foogle+. Invisible hides it.</small>
  <label>Music link<input type="url" name="music" maxlength="500" placeholder="Spotify, Apple Music or YouTube"></label>
  <small>Members can open your card and music link from your posts.</small>
  <div role="alert"></div><footer><button type="button">Cancel</button> <button class="primary">Save</button></footer></form>`
  const f=box.firstChild
  for(const k of ['accent','wall','music','mode'])f.elements[k].value=mine[k]
  const picks=[...f.querySelectorAll('input[type=color]')]
  f.custom.checked=!!mine.palette
  picks.forEach((el,i)=>el.value='#'+(mine.palette||'1454a9873adcffba22').slice(i*6,i*6+6))
  const values=()=>{
   $('colors14').style.display=f.custom.checked?'flex':'none'
   for(const k of ['accent','wall'])f.elements[k].parentNode.style.display=f.custom.checked?'none':''
   return {...Object.fromEntries(new FormData(f)),palette:f.custom.checked?picks.map(x=>x.value.slice(1)).join(''):''}
  }
  f.oninput=()=>{
   const p=values()
   for(const button of f.querySelectorAll('[data-preset]')){
    button.setAttribute('aria-pressed',button.dataset.preset===p.palette)
   }
   card(f.querySelector('div'),data.profile.name,{...p,music:'',status:p.mode==='Invisible'?'':p.mode})
  }
  f.oninput()
  f.querySelector('footer button').onclick=()=>box.close()
  for(const b of f.querySelectorAll('[data-preset]'))b.onclick=()=>{
   f.custom.checked=true
   picks.forEach((x,i)=>x.value='#'+b.dataset.preset.slice(i*6,i*6+6))
   f.oninput()
  }
  f.onsubmit=async e=>{
   e.preventDefault()
   const b=f.querySelector('.primary')
   b.disabled=true
   try{await sync({...values(),music:values().music.trim(),action:'save'});if(f.isConnected)box.close()}
   catch(err){f.querySelector('[role=alert]').textContent=err.message}
   finally{b.disabled=false}
  }
  box.showModal()
 }
 function pulse(){
  if(!document.hidden&&accountKey)sync().catch(()=>{byName.clear();decorate()})
 }
 const old=render
 render=function(){
  old()
  if(account!==accountKey){
   account=accountKey
   mine=null
   byName.clear()
   box.close()
   pulse()
  }
  decorate()
 }
 document.addEventListener('visibilitychange',pulse)
 setInterval(pulse,30000)
 if(accountKey){account=accountKey;pulse()}
})()
