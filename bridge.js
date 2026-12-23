const foogleBase='https://foogle-plus.knitcurl257.chatgpt.site';
const foogleFetch=(()=>{
  let token='', pairing=null;
  // Keep pairing in this tab only. GitHub Pages shares its origin with other projects.
  const sessionKey='FooglePlus:approved-device'
  function remember(value){
    try{
      if(value)sessionStorage.setItem(sessionKey,value)
      else sessionStorage.removeItem(sessionKey)
    }catch{}
  }
  try{
    const saved=sessionStorage.getItem(sessionKey)
    if(/^[a-f0-9]{64}$/.test(saved||''))token=saved
  }catch{}
  const images=new Map();
  async function api(path,opts={}){
    const u=new URL(path,foogleBase);
    if(u.origin!==foogleBase||!['/api/family','/api/style','/api/shorts','/api/stories','/api/social','/api/network','/api/call','/api/mobile','/api/media'].includes(u.pathname))throw Error('Invalid API path');
    if(u.pathname!=='/api/mobile'&&!token)return new Response(JSON.stringify({error:'Sign in first'}),{status:401,headers:{'Content-Type':'application/json'}});
    const h=new Headers(opts.headers);
    if(token&&(u.pathname!=='/api/mobile'||['resetCode','changePassword'].includes(JSON.parse(opts.body||'{}').action)))h.set('X-Foogle-Token',token);
    return fetch(u,{...opts,headers:h,credentials:'omit',cache:'no-store',redirect:'error'});
  }
  async function device(action,args={}){
    const r=await api('/api/mobile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...args})});
    const d=await r.json();if(!r.ok)throw Error(d.error||'Sign-in failed');return d;
  }
  window.acceptLogin13=async value=>{
    if(!/^[a-f0-9]{64}$/.test(value))throw Error('Invalid sign-in response')
    pairing=null;token=value;remember(token)
    await refreshFeed()
  }
  window.showPairing=()=>{
    remember('');token='';accountKey='';closeDialog();
    for(const id of ['userTop','shareTop','bell','globalSearch'])$(id).classList.add('hidden');
    $('headName').textContent='';$('nav').innerHTML='';
    $('app').innerHTML='<div class="panel pad" style="max-width:460px;margin:45px auto"><h1>Welcome to Foogle+</h1><p>Connect your existing account to the GitHub Pages website.</p><button id="startPair" class="primary">Sign in</button><div id="pairSteps"></div><p id="pairError" role="alert"></p></div>';
    emailForm13();
    $('startPair').onclick=async()=>{
      $('startPair').disabled=true;
      try{
        pairing=await device('start');
        if(!/^[A-Z2-9]{10}$/.test(pairing.code)||!/^[a-f0-9]{64}$/.test(pairing.token))throw Error('Invalid link response');
        $('pairSteps').innerHTML='<p>1. Copy this device code:</p><h2 id="pairCode" style="letter-spacing:2px"></h2><p>2. Open the account approval page and enter the code.</p><a href="'+foogleBase+'/link-device.html" target="_blank" rel="noopener noreferrer">Approve on Foogle+</a><p>3. Return here after approval.</p><button class="primary" id="continuePair">Continue</button>';
        $('pairCode').textContent=pairing.code;
        $('continuePair').onclick=async()=>{
          try{const d=await device('status',{token:pairing.token});if(d.status!=='approved')throw Error('Approve your code first.');token=pairing.token;remember(token);pairing=null;await refreshFeed()}
          catch(e){$('pairError').textContent=e.message}
        };
      }catch(e){$('pairError').textContent=e.message}
      finally {$('startPair').disabled=false}
    };
  };
  window.signOutPages=async()=>{
    remember('');
    try{if(token)await device('logout',{token})}catch(e){console.warn('Unable to revoke session',e.message)}
    token='';pairing=null;for(const url of images.values())if(typeof url==='string')URL.revokeObjectURL(url);images.clear();location.reload();
  };
  function media(){
    if(!token)return;
    for(const img of document.querySelectorAll('img[src^="/api/media?"],img[data-foogle-media]')){
      const path=img.dataset.foogleMedia||img.getAttribute('src');
      if(!/^\/api\/media\?id=[a-f0-9-]{36}$/.test(path))continue;
      if(img.dataset.foogleMedia&&img.getAttribute('src')?.startsWith('blob:'))continue;
      img.dataset.foogleMedia=path;img.removeAttribute('src');
      if(!images.has(path)) {
        const p=api(path).then(r=>{if(!r.ok)throw Error('Media unavailable');return r.blob()}).then(b=>{if(!token)throw Error('Signed out');const url=URL.createObjectURL(b);images.set(path,url);return url}).catch(()=>{images.delete(path);return ''});
        images.set(path,p);
      }
      const result=images.get(path);
      Promise.resolve(result).then(url=>{if(url&&img.isConnected&&token&&img.dataset.foogleMedia===path&&img.getAttribute('src')!==url)img.src=url});
    }
  }
  // Watch renders, not src mutations, to avoid reprocessing the object URLs.
  new MutationObserver(media).observe(document.documentElement,{childList:true,subtree:true});
  addEventListener('pagehide',()=>{for(const u of images.values())if(typeof u==='string')URL.revokeObjectURL(u)});
  return api;
})();
