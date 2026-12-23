let liveCall=null;
const origGroup=openGroup;
openGroup=async function(id){await origGroup(id);const g=network.groups.find(x=>x.id===id);if(g?.kind==='hangout'&&g.joined){const root=document.querySelector('.dialog');if(root){const b=document.createElement('button');b.className='primary';b.textContent='Start / join video call';b.onclick=()=>startVideo(id);root.prepend(b)}}};
communityDetail=openGroup;
async function callApi(room,action,values={}){const r=await foogleFetch('/api/call',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({room,action,...values})});const j=await r.json();if(!r.ok)throw Error(j.error||'Call request failed');return j}
function removePeer(c,id){const p=c.peers.get(id);if(!p)return;c.peers.delete(id);p.pc.close();p.tile.remove()}
async function endVideo(){let c=liveCall;liveCall=null;if(!c)return;if(c.rec?.state==="recording")c.rec.stop();clearTimeout(c.timer);for(const id of c.peers.keys())removePeer(c,id);c.stream?.getTracks().forEach(t=>t.stop());c.overlay?.remove();if(c.peer)try{await callApi(c.room,'leave',{peer:c.peer})}catch{}}
async function startVideo(room,role=""){
 if(liveCall)return;if(!navigator.mediaDevices?.getUserMedia||!window.RTCPeerConnection){notify('This browser does not support video calls.');return}
 const c={room,peer:'',peers:new Map(),cursor:0};liveCall=c;
 const overlay=document.createElement('div');c.overlay=overlay;overlay.style.cssText='position:fixed;inset:0;z-index:999;background:#182731;color:white;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px;gap:12px;overflow:auto';
 overlay.innerHTML='<h2>Foogle+ Hangout</h2><p id="callStatus">Requesting camera and microphone permission…</p><div id="callGrid" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;width:min(900px,100%)"><div><video id="localVideo" autoplay muted playsinline style="width:100%;max-height:32vh;background:#10191e"></video><span>You</span></div></div><div style="display:flex;gap:8px"><button id="micCall">Mute</button><button id="camCall">Camera off</button><button id="leaveCall" class="primary">End call</button></div><small>Up to four compatible participants. Some networks may require a relay.</small>';
 document.body.append(overlay);const status=$('callStatus');$('leaveCall').onclick=endVideo;
 try{
 if(role){
  overlay.querySelector('h2').textContent='Foogle+ Live'
  $('leaveCall').textContent=role==='host'?'End stream':'Leave'
  if(role==='viewer'){
   $('callGrid').style.gridTemplateColumns='1fr'
   $('localVideo').parentNode.style.display=$('micCall').style.display=$('camCall').style.display='none'
   status.textContent='Connecting…'
  }
 }
 c.stream=role==='viewer'?new MediaStream():await navigator.mediaDevices.getUserMedia({video:{width:640,height:480},audio:true});if(liveCall!==c){c.stream.getTracks().forEach(t=>t.stop());return}
 $('localVideo').srcObject=c.stream;if(role==='host')record15(c);
 $('micCall').onclick=e=>{const t=c.stream.getAudioTracks()[0];t.enabled=!t.enabled;e.target.textContent=t.enabled?'Mute':'Unmute'};
 $('camCall').onclick=e=>{const t=c.stream.getVideoTracks()[0];t.enabled=!t.enabled;e.target.textContent=t.enabled?'Camera off':'Camera on'};
 const j=await callApi(room,'join',{multi:true});c.peer=j.peer;if(liveCall!==c){await callApi(room,'leave',{peer:c.peer});return}
 async function send(id,kind,payload){if(liveCall!==c||!c.peers.has(id))return;try{await callApi(room,'signal',{peer:c.peer,to:id,kind,payload:JSON.stringify(payload)})}catch(e){status.textContent=e.message}}
 async function addPeer(remote){const tile=document.createElement('div'),v=document.createElement('video'),label=document.createElement('div');v.autoplay=true;v.playsInline=true;v.style.cssText='width:100%;max-height:32vh;background:#10191e';label.textContent=remote.name;if(role==='viewer'){v.controls=true;v.style.maxHeight='65vh'}if(role!=='host')tile.append(v);tile.append(label);$('callGrid').append(tile);
 const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]}),p={pc,ice:[],tile};c.peers.set(remote.id,p);
 c.stream.getTracks().forEach(t=>pc.addTrack(t,c.stream));pc.ontrack=e=>{if(role==="host")return;v.srcObject=e.streams[0]||new MediaStream([e.track]);v.play().catch(()=>{})};pc.onicecandidate=e=>{if(e.candidate)send(remote.id,'ice',e.candidate.toJSON())};
 pc.onconnectionstatechange=()=>{label.textContent=remote.name+' · '+pc.connectionState};
 if(role==="host"||(!role&&c.peer<remote.id)){await pc.setLocalDescription(await pc.createOffer());await send(remote.id,'offer',pc.localDescription)}}
 async function process(s){const p=c.peers.get(s.sender);if(!p)return;const msg=JSON.parse(s.payload),pc=p.pc;if(s.kind==='ice'){if(pc.remoteDescription)await pc.addIceCandidate(msg);else p.ice.push(msg);return}await pc.setRemoteDescription(msg);for(const i of p.ice)await pc.addIceCandidate(i);p.ice=[];if(s.kind==='offer'){await pc.setLocalDescription(await pc.createAnswer());await send(s.sender,'answer',pc.localDescription)}}
 async function poll(){if(liveCall!==c)return;try{const j=await callApi(room,'poll',{peer:c.peer,after:c.cursor});if(liveCall!==c)return;for(const id of c.peers.keys())if(!j.peers.some(p=>p.id===id))removePeer(c,id);for(const p of j.peers)if(!c.peers.has(p.id))await addPeer(p);status.textContent=j.peers.length?String(j.peers.length+1)+' participants':'Waiting for another person to join…';for(const s of j.signals){c.cursor=Math.max(c.cursor,s.seq);try{await process(s)}catch(e){status.textContent='Connection setup failed for a participant.'}}}catch(e){status.textContent=e.message;if(role&&liveCall===c){await endVideo();notify(e.message)}}if(liveCall===c)c.timer=setTimeout(poll,1500)}
 poll();
 }catch(e){if(liveCall===c){await endVideo();notify(e.message||'Camera or microphone unavailable.')}}
}
window.addEventListener('pagehide',()=>{if(liveCall){const c=liveCall;c.stream?.getTracks().forEach(t=>t.stop());if(c.peer)foogleFetch('/api/call',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({room:c.room,action:'leave',peer:c.peer}),keepalive:true}).catch(()=>{})}});
