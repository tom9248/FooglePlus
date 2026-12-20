// Shared, authenticated Foogle+ network. No browser-local social records.
let network={circles:[],groups:[],messages:[],notices:[],chat:[]};
let currentGroup='',currentPerson='';
const oldRefresh=refreshFeed,oldRender=render;
async function net(action,values={},group=''){
 const r=await foogleFetch('/api/network'+(group?'?group='+encodeURIComponent(group):''),action?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...values})}:{cache:'no-store'});
 let j;try{j=await r.json()}catch{throw Error('Foogle+ could not load this room (HTTP '+r.status+'). Please try again.')}if(!r.ok)throw Error(j.error||'Network request failed');return j;
}
function applyNetwork(n){network=n;data.circles=n.circles;data.communities=n.groups.filter(g=>g.kind==='community').map(g=>({...g,color:'#477f91',icon:'✦',members:g.members-(g.joined?1:0)}));data.joined=n.groups.filter(g=>g.joined).map(g=>g.id);data.events=n.groups.filter(g=>g.kind==='event');data.rooms=n.groups.filter(g=>g.kind==='hangout');$('bell').textContent='🔔 '+n.notices.filter(x=>!x.read).length}
refreshFeed=async()=>{await oldRefresh();if(!accountKey)return;try{applyNetwork(await net());render()}catch(e){notify(e.message)}};
save=()=>{}; // legacy local storage no longer used for social records
async function change(action,values,after){try{await net(action,values);applyNetwork(await net());if(after)await after();else{closeDialog();render()}}catch(e){notify(e.message)}}
const safeArg=x=>esc(JSON.stringify(x));
function netBtn(t,fn,val,cls=''){return button(t,fn+'('+safeArg(val)+')',cls)}
navs.push(['Messages','✉'],['Notifications','◈']);
render=()=>{oldRender();if(page==='Messages')$('app').innerHTML=messagePage();if(page==='Notifications')$('app').innerHTML=noticePage()};
newCircle=()=>{dialog('Create circle','<form id="networkForm"><label>Name</label><input name="n" required maxlength="70"><button class="primary">Create circle</button></form>');$('networkForm').onsubmit=e=>{e.preventDefault();change('circleCreate',{name:e.target.elements.n.value})}};
addPerson=(i,n)=>change('circleAdd',{id:data.circles[i].id,person:n});
removePerson=(i,n)=>change('circleRemove',{id:data.circles[i].id,person:n});
function createGroup(kind){dialog('Create '+kind,'<form id="networkForm"><label>Name</label><input name="n" required maxlength="70"><label>Description</label><textarea name="d" maxlength="1000"></textarea>'+(kind==='event'?'<label>Date and time</label><input type="datetime-local" name="date" required><label>Location</label><input name="loc">':kind==='hangout'?'<label>Meeting location or link (optional)</label><input name="loc">':'')+'<button class="primary">Create</button></form>');$('networkForm').onsubmit=e=>{e.preventDefault();let f=e.target.elements;change('groupCreate',{kind,name:f.n.value,desc:f.d.value,date:f.date?.value||'',location:f.loc?.value||''})}};
newCommunity=()=>createGroup('community');newEvent=()=>createGroup('event');newHangout=()=>createGroup('hangout');
joinCommunity=id=>change(data.joined.includes(id)?'leave':'join',{id});
async function openGroup(id){currentGroup=id;try{applyNetwork(await net(null,{},id));const g=network.groups.find(x=>x.id===id);if(!g)return;dialog(g.name,'<p>'+esc(g.desc)+'</p><p class="muted">'+esc(g.creator)+' · '+g.members+' members'+(g.date?' · '+esc(g.date):'')+(g.location?' · '+esc(g.location):'')+'</p><div class="row">'+netBtn(g.joined?'Leave':'Join / attend','toggleGroup',id,'primary')+netBtn('Refresh','openGroup',id)+(g.own?netBtn('Delete','deleteGroup',id,'danger'):'')+'</div>'+(g.joined?'<div style="margin-top:16px;max-height:280px;overflow:auto">'+(network.chat.map(m=>'<p><strong>'+esc(m.author)+'</strong> · '+esc(m.body)+'</p>').join('')||'<p class="muted">No messages yet.</p>')+'</div><form id="groupChat"><input name="m" placeholder="Write a message" required maxlength="2000"><button class="primary">Send</button></form>':'<p>Join to participate in the conversation.</p>'));if($('groupChat'))$('groupChat').onsubmit=e=>{e.preventDefault();change('groupSend',{id,text:e.target.elements.m.value},()=>openGroup(id))}}catch(e){notify(e.message)}}
communityDetail=openGroup;
function toggleGroup(id){const g=network.groups.find(x=>x.id===id);change(g.joined?'leave':'join',{id},()=>openGroup(id))}
function deleteGroup(id){if(confirm('Delete this space and its discussion?'))change('groupDelete',{id})}
function groupPage(kind,label){const groups=network.groups.filter(g=>g.kind===kind);return title(label,button('+ Create '+kind,'createGroup(\''+kind+'\')','primary'))+(groups.map(g=>'<div class="panel pad"><div class="row"><div><h3>'+esc(g.name)+'</h3><p>'+esc(g.desc)+'</p><p class="muted">'+esc(g.date||'')+' '+esc(g.location||'')+' · '+g.members+' '+(kind==='event'?'attending':'members')+'</p></div><div class="spacer"></div>'+netBtn(g.joined?'Open':'View','openGroup',g.id,'primary')+'</div></div>').join('')||'<div class="panel empty">No '+label.toLowerCase()+' yet. Create one.</div>')}
events=()=>groupPage('event','Events');hangouts=()=>groupPage('hangout','Hangouts');
function messagePage(){return title('Messages',button('Refresh','reloadNetwork()'))+'<div class="panel pad"><form id="dmForm" onsubmit="event.preventDefault();sendDM(this)"><label>To</label><select name="person" required><option value="">Choose a person</option>'+people.map(p=>'<option value="'+esc(p.name)+'">'+esc(p.name)+'</option>').join('')+'</select><label>Message</label><textarea name="body" required maxlength="2000"></textarea><button class="primary">Send message</button></form></div>'+network.messages.map(m=>'<div class="panel pad"><strong>'+esc(m.own?'To '+m.recipient:m.sender)+'</strong><p>'+esc(m.body)+'</p><span class="muted">'+esc(new Date(m.created).toLocaleString())+'</span></div>').join('')}
function sendDM(f){change('dm',{person:f.elements.person.value,text:f.elements.body.value})}
function noticePage(){return title('Notifications',button('Mark all read','change(\'read\',{})'))+(network.notices.map(n=>'<div class="panel pad"><strong>'+(!n.read?'● ':'')+esc(n.body)+'</strong><p class="muted">'+esc(new Date(n.created).toLocaleString())+'</p></div>').join('')||'<div class="panel empty">No notifications yet.</div>')}
async function reloadNetwork(){try{applyNetwork(await net());render()}catch(e){notify(e.message)}}
$('bell').onclick=()=>{nav('Notifications');reloadNetwork()};
setInterval(()=>{if(accountKey&&!document.hidden)net().then(n=>{network.notices=n.notices;$('bell').textContent='🔔 '+n.notices.filter(x=>!x.read).length}).catch(()=>{})},20000);

refreshFeed();
