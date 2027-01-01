// Client preferences, translated interface labels, conversation threads.
const he={
'Gay Pride':'גאוות הגייז','Rainbow':'קשת בענן',
'Only you see your theme. Share colors in Customize profile.':'רק אתם רואים את ערכת הנושא שלכם. אפשר לשתף צבעים דרך התאמה אישית של הפרופיל.',
'Home':'בית','Profile':'פרופיל','Hangouts':'שיחות וידאו','Events':'אירועים','Photos':'תמונות','Communities':'קהילות','Circles':'מעגלים','Messages':'הודעות','Notifications':'התראות','Settings':'הגדרות','Search':'חיפוש','Search people, communities, or posts':'חיפוש אנשים, קהילות או פוסטים','+ Share':'+ שיתוף','Share':'שיתוף','Refresh':'רענון','All':'הכול','Family':'משפחה','Friends':'חברים','Acquaintances':'מכרים','Following':'במעקב','Public':'ציבורי','Only me':'רק אני','Audience':'קהל','What’s new?':'מה חדש?','▧ Photo':'▧ תמונה','Photo':'תמונה','Comment':'תגובה','Add a comment...':'הוספת תגובה...','Post':'פרסום','Reshare':'שיתוף מחדש','Delete':'מחיקה','Developer':'מפתח','◆ Developer':'◆ מפתח','Suggested communities':'קהילות מומלצות','Your circles':'המעגלים שלי','Discover communities':'גילוי קהילות','Find a community':'חיפוש קהילה','Edit profile':'עריכת פרופיל','Change cover':'שינוי תמונת שער','Change photo':'שינוי תמונת פרופיל','Posts':'פוסטים','About':'אודות','Collections':'אוספים','Username':'שם משתמש','About you':'עליך','Save changes':'שמירת שינויים','Find people':'חיפוש אנשים','Add':'הוספה','Remove':'הסרה','View':'צפייה','Open':'פתיחה','Join':'הצטרפות','Joined':'הצטרפת','Leave':'עזיבה','Join / attend':'הצטרפות','Name':'שם','Description':'תיאור','Date and time':'תאריך ושעה','Location':'מיקום','Create':'יצירה','+ Create community':'+ יצירת קהילה','+ Create event':'+ יצירת אירוע','+ Create hangout':'+ יצירת שיחה','+ New circle':'+ מעגל חדש','Create community':'יצירת קהילה','Create event':'יצירת אירוע','Create hangout':'יצירת שיחה','Create circle':'יצירת מעגל','Create a circle':'יצירת מעגל','No members yet':'אין חברים עדיין','No members yet.':'אין חברים עדיין.','To':'אל','Message':'הודעה','Choose a person':'בחירת איש קשר','Write a message':'כתיבת הודעה','Send':'שליחה','Send message':'שליחת הודעה','Mark all read':'סימון הכול כנקרא','No notifications yet.':'אין התראות עדיין.','Your account':'החשבון שלי','My profile':'הפרופיל שלי','Sign out':'יציאה','Sign in with ChatGPT':'כניסה עם ChatGPT','Welcome to Orbit+':'ברוכים הבאים ל־Orbit+','Sign in to create an account and share posts.':'היכנסו כדי ליצור חשבון ולשתף פוסטים.','Create your Orbit+ profile':'יצירת פרופיל Orbit+','Choose a username':'בחירת שם משתמש','Create account':'יצירת חשבון','About you (optional)':'עליך (לא חובה)','Start / join video call':'התחלה / הצטרפות לשיחת וידאו','Mute':'השתקה','Unmute':'ביטול השתקה','Camera off':'כיבוי מצלמה','Camera on':'הפעלת מצלמה','End call':'סיום שיחה','You':'אתם','Language':'שפה','Theme':'ערכת נושא','Classic':'קלאסי','Dark':'כהה','Sunset':'שקיעה','Pride':'גאווה','Conversations':'שיחות','Select a conversation':'בחירת שיחה','New conversation':'שיחה חדשה','No messages yet.':'אין הודעות עדיין.','No posts yet. Share your first update!':'אין פוסטים עדיין. שתפו עדכון ראשון!','You haven’t shared anything yet.':'עדיין לא שיתפת דבר.','No biography yet.':'עדיין אין תיאור.','No results found.':'לא נמצאו תוצאות.','People':'אנשים','No communities yet. Create one or check back later.':'אין קהילות עדיין.','Add a little about yourself':'הוסיפו מידע על עצמכם','Try again':'נסו שוב','Loading Orbit+…':'Orbit+ בטעינה…','No messages yet.':'אין הודעות עדיין.'};
let lang=localStorage.getItem('foogle-lang')||'en', theme=localStorage.getItem('foogle-theme')||'classic';
function tr(s){return lang==='he'?(he[s]||s):s}
let flag16=localStorage.getItem('foogle-flag16')||'rainbow'
if(new URLSearchParams(location.search).get('edition')==='pride'){
 theme='pride';flag16='gay'
 localStorage.setItem('foogle-theme',theme);localStorage.setItem('foogle-flag16',flag16)
 const url=new URL(location.href);url.searchParams.delete('edition');history.replaceState(null,'',url)
}
function choose16(flag){flag16=flag;localStorage.setItem('foogle-flag16',flag);setTheme('pride')}
function palette16(){
 return '<div class="flag16">'+['gay','rainbow'].map(flag=>'<button type="button" aria-pressed="'+(theme==='pride'&&flag16===flag)+'" data-flag16="'+flag+'" onclick="choose16(this.dataset.flag16)">'+tr(flag==='gay'?'Gay Pride':'Rainbow')+'</button>').join('')+'</div><small>'+tr('Only you see your theme. Share colors in Customize profile.')+'</small>'
}
function prefs(){document.documentElement.dataset.flag=flag16;document.title=theme==='pride'?'Orbit+ Pride':'Orbit+';document.documentElement.lang=lang;document.documentElement.dir=lang==='he'?'rtl':'ltr';document.documentElement.dataset.theme=theme}
function localize(root){if(lang!=='he')return;for(const e of root.querySelectorAll('button,label,h1,h2,h3,option,a,.empty,.navlabel,.developer-badge')){if(e.closest('[data-user]'))continue;for(const n of e.childNodes)if(n.nodeType===3){let t=n.nodeValue.trim();if(he[t])n.nodeValue=n.nodeValue.replace(t,he[t])}if(e.tagName==='OPTION'&&!e.hasAttribute('value')){ /* retain original form values */ }}for(const e of root.querySelectorAll('input,textarea')){for(const a of ['placeholder','aria-label'])if(he[e.getAttribute(a)])e.setAttribute(a,he[e.getAttribute(a)]);e.dir='auto'}}
const baseRender=render,baseDialog=dialog,baseAccount=accountScreen,baseSign=signInScreen;
render=function(){baseRender();if(page==='Settings')$('app').innerHTML=settingsPage();localize(document.body)};
dialog=function(t,b){baseDialog(t,b);localize($('modal'))};
accountScreen=function(){baseAccount();localize($('app'))};signInScreen=function(){baseSign();localize($('app'))};
navs.push(['Settings','⚙']);
function settingsPage(){return title(tr('Settings'))+'<div class="panel pad"><h3>'+tr('Language')+'</h3><div class="row"><button onclick="setLang(\'en\')" class="'+(lang==='en'?'primary':'')+'">English</button><button onclick="setLang(\'he\')" class="'+(lang==='he'?'primary':'')+'">עברית</button></div><h3>'+tr('Theme')+'</h3><div class="row theme-options">'+['classic','dark','sunset','pride'].map(t=>'<button data-choice="'+t+'" aria-pressed="'+(theme===t)+'" class="'+(theme===t?'primary':'')+'" onclick="setTheme(\''+t+'\')">'+tr(t[0].toUpperCase()+t.slice(1))+'</button>').join('')+'</div>'+palette16()+'<h3>'+tr('Profile')+'</h3><div class="row">'+button('Change cover',"inputFile('cover')")+button('Change photo',"inputFile('avatar')")+button('Edit profile','editProfile()')+'</div></div>'}
function setLang(v){localStorage.setItem('foogle-lang',v);lang=v;prefs();langBtn.textContent=lang==='he'?'EN':'עב';if(accountKey)render();else localize(document.body)}
function setTheme(v){
 theme=v
 localStorage.setItem('foogle-theme',v)
 prefs()
 // Update the controls in place so keyboard focus stays on the chosen button.
 for(const button of document.querySelectorAll('.theme-options [data-choice]')){
  const selected=button.dataset.choice===theme
  button.classList.toggle('primary',selected)
  button.setAttribute('aria-pressed',selected)
 }
 for(const button of document.querySelectorAll('[data-flag16]')){
  button.setAttribute('aria-pressed',theme==='pride'&&button.dataset.flag16===flag16)
 }
}
prefs();const langBtn=document.createElement('button');langBtn.textContent=lang==='he'?'EN':'עב';langBtn.title='Language / שפה';langBtn.onclick=()=>setLang(lang==='he'?'en':'he');document.querySelector('.head-right').append(langBtn);
let thread='';
const counterpart=m=>m.own?m.recipient:m.sender;
function messagePage(){const names=[...new Set([...network.messages.slice().reverse().map(counterpart),...people.map(p=>p.name)])];return title('Messages',button('Refresh','reloadNetwork()'))+'<div class="dm-layout"><div class="panel pad"><h3>'+tr('Conversations')+'</h3>'+names.map(n=>'<button class="dm-person '+(n===thread?'primary':'')+'" onclick="selectThread('+safeArg(n)+')"><span data-user>'+esc(display13(n))+'</span> <b>'+network.messages.filter(m=>!m.own&&!m.read&&m.sender===n).length+'</b></button>').join('')+'</div><div class="panel pad">'+(thread?'<h3 data-user>'+esc(display13(thread))+'</h3><div id="threadMessages">'+threadContents()+'</div><form id="threadForm"><textarea dir="auto" name="body" required maxlength="2000" placeholder="'+tr('Write a message')+'"></textarea><button class="primary" type="submit">'+tr('Send')+'</button></form>':'<p>'+tr('Select a conversation')+'</p>')+'</div></div>'}
function threadContents(){return network.messages.filter(m=>counterpart(m)===thread).map(m=>'<div class="dm-bubble '+(m.own?'own':'')+'"><div dir="auto" data-user>'+bubble15(m)+'</div>'+tools14(m)+'<small>'+esc(new Date(m.created).toLocaleString(lang==='he'?'he-IL':'en-GB'))+'</small></div>').join('')||'<p>'+tr('No messages yet.')+'</p>'}
async function selectThread(n){thread=n;render();try{await net('readThread',{person:n});applyNetwork(await net());if(page==='Messages'&&thread===n)render()}catch(e){notify(e.message)}}
document.addEventListener('submit',async e=>{if(e.target.id!=='threadForm')return;e.preventDefault();const field=e.target.elements.body,person=thread,body=field.value;try{await net('dm',{person,text:body});field.value='';applyNetwork(await net());if(page==='Messages')render()}catch(e){notify(e.message)}});
setInterval(async()=>{if(page!=='Messages'||!accountKey||document.hidden||!thread)return;try{const selected=thread;const n=await net();if(n.messages.some(m=>m.sender===selected&&!m.own&&!m.read))await net('readThread',{person:selected});network.messages=n.messages;if(page==='Messages'&&thread===selected&&!document.querySelector('#threadMessages details[open]')&&!playing14()&&$('threadMessages')){$('threadMessages').innerHTML=threadContents()}}catch{}},8000);

// Orbit+ 9 — shared server-backed features.
const postV8=post, composerV8=composer, renderV8=render;
navs.push(['Collections','▣'],['Trending','#'],['Blocked','⊘']);
function createPoll9(){dialog('Create poll','<form onsubmit="event.preventDefault();let f=this;closeDialog();runMutation(\'poll\',{text:f.q.value,options:[f.a.value,f.b.value,f.c.value,f.d.value].filter(x=>x.trim()),audience:draftAudience})"><label>Question</label><input name="q" required maxlength="4000"><label>Options (two or more)</label><input name="a" required maxlength="120"><input name="b" required maxlength="120"><input name="c" maxlength="120"><input name="d" maxlength="120"><button class="primary">Publish poll</button></form>')}
composer=function(){return composerV8().replace('<div class="composer-actions">','<div class="composer-actions"><button onclick="createPoll9()">Poll</button><button type="button" onclick="googleTools.youtube()">YouTube</button>')};
function postOption9(id,action){const p=data.posts.find(x=>x.id===id);if(!p)return;
 if(action==='block'){if(confirm('Block '+p.author+'?'))runMutation('block',{name:p.author});return}
 if(action==='unsave'){runMutation('save',{id,collection:''});return}
 const label=action==='edit'?'Edit post':action==='report'?'Report post':'Save to collection';
 dialog(label,'<form id="extraForm9"><textarea name="value" required>'+esc(action==='edit'?p.text:action==='save'?p.collection||'':'')+'</textarea><button class="primary">Save</button></form>');
 $('extraForm9').onsubmit=e=>{e.preventDefault();const value=e.target.elements.value.value;closeDialog();runMutation(action,{id,[action==='edit'?'text':action==='report'?'reason':'collection']:value},()=>notify('Saved'))};
}
post=function(p){let html=postV8(p).replace('<div class="actions">',googleTools.videoLink(p.text)+'<div class="actions">');let votes=(p.poll||[]).map(o=>button(o.text+' · '+o.votes+' votes',"runMutation('vote',{id:"+safeArg(p.id)+",choice:"+o.index+"})",p.vote===o.index?'primary':'')).join(' ');
 const options=(p.own?button('Edit',"postOption9('"+p.id+"','edit')"):button('Report',"postOption9('"+p.id+"','report')")+button('Block',"postOption9('"+p.id+"','block')"))+button('Save to collection',"postOption9('"+p.id+"','save')")+(p.collection?button('Unsave',"postOption9('"+p.id+"','unsave')"):'');
 return html.replace('<div class="actions">',(votes?'<div class="actions">'+votes+'</div>':'')+'<div class="actions">'+options+(p.edited?'<small>Edited</small>':'')+(p.collection?'<small>Saved in '+esc(p.collection)+'</small>':'')+'</div><div class="actions">');
}
render=function(){renderV8();if(!accountKey)return;identity13();
 if(page==='Collections')$('app').innerHTML=title('Collections')+(data.posts.filter(p=>p.collection).map(post).join('')||'<p>No saved posts.</p>');
 if(page==='Trending')$('app').innerHTML=title('Trending')+(data.trending||[]).map(t=>'<div class="panel pad">'+button(t.tag+' · '+t.count,'searchTag9('+safeArg(t.tag)+')')+'</div>').join('');
 if(page==='Blocked')$('app').innerHTML=title('Blocked users')+(data.blocked||[]).map(p=>'<div class="panel pad">'+esc(p.name)+' '+button('Unblock','runMutation(\'unblock\',{name:'+safeArg(p.name)+'})')+'</div>').join('');
 if(page==='Settings'&&data.profile.developer)$('app').insertAdjacentHTML('beforeend','<div class="panel pad"><h3>Reported posts</h3>'+(data.reports||[]).map(r=>'<p>'+esc(r.author)+': '+esc(r.body)+' — '+esc(r.reason)+' '+button('Dismiss report',"runMutation('dismissReport',{id:'"+r.post+"'})")+button('Remove post',"if(confirm('Remove this reported post?'))runMutation('moderateRemove',{id:'"+r.post+"'})")+'</p>').join('')+'</div>');
}
function searchTag9(tag){query=tag;page='Search';render()}
