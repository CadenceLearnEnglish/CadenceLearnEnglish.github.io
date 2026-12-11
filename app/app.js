/* Cadence app: tabs, today's episode, daily goal, lessons, shadowing, profile, install. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const day=()=>new Date().toISOString().slice(0,10);
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2600)}
window.toast=toast;
let D=null,au=$('#au'),stopAt=null,cur=-1;
/* tabs */
function go(s){$$('nav.tabs button').forEach(b=>b.toggleAttribute('aria-current',b.dataset.s===s));$$('nav.tabs button[aria-current]').forEach(b=>b.setAttribute('aria-current','page'));$$('main section').forEach(x=>x.hidden=x.id!=='s-'+s);window.scrollTo(0,0);history.replaceState(null,'','?tab='+s)}
$$('nav.tabs button').forEach(b=>b.onclick=()=>go(b.dataset.s));
window.goTab=go;
/* streak, xp, daily goal */
function markDay(){const s=store.get('streak',{n:0,last:''}),t=day();if(s.last!==t){const y=new Date(Date.now()-864e5).toISOString().slice(0,10);s.n=(s.last===y)?s.n+1:1;s.last=t;store.set('streak',s)}paint()}
function addXP(n){store.set('xp',store.get('xp',0)+n)}
function today(){const t=store.get('today',{});if(t.d!==day())return {d:day()};return t}
function tick(k){const t=today();if(!t[k]){t[k]=1;store.set('today',t);addXP(5);if(t.listen&&t.shadow&&(t.lesson||t.talk)){markDay();toast('Daily goal complete! 🔥')}}paint()}
window.cadenceTick=tick;window.cadenceMarkDay=markDay;
function paint(){const s=store.get('streak',{n:0,last:''});const alive=s.last===day()||s.last===new Date(Date.now()-864e5).toISOString().slice(0,10);const n=alive?s.n:0;
 $('#streak').textContent=`🔥 ${n}`;const t=today();const L=store.get('lessons',{});if(Object.values(L).includes(day()))t.lesson=1;
 const items=[['listen',"Listen to today's episode"],['shadow','Shadow 3 phrases'],['lesson','Finish a lesson or a tutor call']];const done=items.filter(([k])=>k==='lesson'?(t.lesson||t.talk):t[k]).length;
 $('#tasks').innerHTML=items.map(([k,l])=>`<li class="${(k==='lesson'?(t.lesson||t.talk):t[k])?'ok':''}"><i>${(k==='lesson'?(t.lesson||t.talk):t[k])?'✓':''}</i>${l}</li>`).join('');
 $('#grg').style.strokeDashoffset=150.8*(1-done/3);$('#grt').textContent=done+'/3';
 const p=store.get('profile',{});$('#hello').textContent=p.name?`Hi, ${p.name}`:'Cadence';
 $('#stS').textContent=n;$('#stL').textContent=Object.keys(L).length;$('#stX').textContent=store.get('xp',0);
 $('#meName').textContent=p.name?`Hi, ${p.name}!`:'Hi there!';$('#meLvl').textContent=p.level?`Level ${p.level}${p.goal?' · English for '+p.goal.toLowerCase():''}`:'Set your level below, or take the level test.';
 if(D)renderLearn();}
/* today's episode */
const IP='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',IS='<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
$('#play').innerHTML=IP;
au.onplay=()=>$('#play').innerHTML=IS;au.onpause=()=>$('#play').innerHTML=IP;
$('#play').onclick=()=>{stopAt=null;au.paused?au.play():au.pause()};
const speeds=[1,.85,.7];let si=0;$('#slow').onclick=()=>{si=(si+1)%speeds.length;au.playbackRate=speeds[si];$('#slow').textContent=speeds[si]+'×'};
$('#seek').onclick=e=>{const r=e.currentTarget.getBoundingClientRect();if(au.duration)au.currentTime=(e.clientX-r.left)/r.width*au.duration};
function playRange(a,b){stopAt=b;au.currentTime=a;au.play()}
window.playRange=playRange;
let heard=0,lastT=0;
au.ontimeupdate=()=>{if(stopAt!==null&&au.currentTime>=stopAt){au.pause();stopAt=null}
 const d=au.duration||0;$('#prog').style.width=(d?au.currentTime/d*100:0)+'%';$('#tm').textContent=fmt(au.currentTime)+(d?' / '+fmt(d):'');
 if(stopAt===null&&!au.paused){const dt=au.currentTime-lastT;if(dt>0&&dt<2)heard+=dt;if(d&&heard>d*.6)tick('listen')}lastT=au.currentTime;
 const i=D.today.lines.findIndex(l=>au.currentTime>=l.a&&au.currentTime<l.b);if(i!==cur){cur=i;$$('.ln').forEach((e,k)=>e.classList.toggle('on',k===i));const e=$('#ln'+i);if(e&&!au.paused&&stopAt===null)e.scrollIntoView({block:'center',behavior:'smooth'})}};
const av=w=>(w==='Mila'||w==='Leo')?`<img class="av" src="../media/${w.toLowerCase()}.jpg" alt="${w}">`:`<span class="av">${esc(w[0])}</span>`;
function renderToday(){const t=D.today;$('#epImg').src=t.img;$('#epImg').alt=t.title;$('#epK').textContent=`Practise with Episode ${t.n} · ${t.hosts}`;if(D.latest){$('#ltT').textContent=`Episode ${D.latest.n}: ${D.latest.title}`;$('#ltD').textContent=D.latest.desc+' Tap for the phrases.';$('#latest').href='..'+D.latest.path+'?app=1'}$('#epT').textContent=t.title;
 $('#epH').innerHTML=`About ${t.mins} minutes · <a href="../podcast/${t.n}/?app=1">Phrases and transcript</a>`;au.src=t.audio;
 $('#lines').innerHTML=t.lines.map((l,i)=>`<button class="ln" id="ln${i}" data-i="${i}">${av(l.who)}<span>${esc(l.t)}</span></button>`).join('');
 $$('.ln').forEach(b=>b.onclick=()=>{const l=t.lines[b.dataset.i];playRange(l.a,l.b)})}
/* learn */
let lvSel=null;
function renderLearn(){const P=store.get('profile',{}),L=store.get('lessons',{});const lv=lvSel||P.level||'A1';
 $('#lvtabs').innerHTML=['A1','A2','B1','B2'].map(c=>`<button aria-pressed="${c===lv}" data-l="${c}">${c} · ${D.levels[c]}</button>`).join('');
 $$('#lvtabs button').forEach(b=>b.onclick=()=>{lvSel=b.dataset.l;renderLearn()});
 const ls=D.lessons.filter(l=>l.level===lv),n=ls.filter(l=>L[l.id]).length;$('#lvbar').style.width=(n/ls.length*100)+'%';$('#lvc').textContent=`${n} of ${ls.length} done in ${lv}`;
 $('#lesList').innerHTML=ls.map((l,i)=>`<a class="les ${L[l.id]?'done':''}" href="..${l.path}?app=1"><span class="n">${L[l.id]?'✓':i+1}</span><span>${esc(l.title)}${l.plus?' <b style="color:var(--gold);font-size:12px">PLUS</b>':''}<small>${esc(l.goal)}</small></span></a>`).join('');
 const next=D.lessons.filter(l=>l.level===(P.level||'A1')).find(l=>!L[l.id])||D.lessons.find(l=>!L[l.id])||D.lessons[0];
 $('#nlT').textContent=next.title;$('#nlD').textContent=`${next.level} · ${next.goal}`;$('#nlGo').href=`..${next.path}?app=1`}
/* shadow */
let rec=null;
async function record(btn,onDone){if(rec&&rec.state==='recording'){rec.stop();return}
 try{const st=await navigator.mediaDevices.getUserMedia({audio:true});const ch=[];rec=new MediaRecorder(st);rec.ondataavailable=e=>ch.push(e.data);
  rec.onstop=()=>{st.getTracks().forEach(x=>x.stop());btn.classList.remove('rec');btn.textContent='Record again';onDone(URL.createObjectURL(new Blob(ch,{type:rec.mimeType})))};
  rec.start();btn.classList.add('rec');btn.textContent='Stop';setTimeout(()=>{if(rec&&rec.state==='recording')rec.stop()},15000)}catch(e){btn.textContent='Mic blocked';toast('Please allow the microphone to record.')}}
let voices=[];const lv=()=>voices=(speechSynthesis.getVoices()||[]).filter(v=>/^en[-_]/i.test(v.lang));if('speechSynthesis' in window){lv();speechSynthesis.onvoiceschanged=lv}
function speak(t,rate){if(!('speechSynthesis' in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);const v=voices.find(v=>/samantha|karen|serena|female|zira|aria|jenny|sonia|libby/i.test(v.name))||voices[0];if(v)u.voice=v;u.lang=v?v.lang:'en-US';u.rate=rate||.95;speechSynthesis.speak(u)}
function renderShadow(){const S=D.shadow,i=Math.floor(Date.now()/864e5)%S.length,q=S[i];$('#sq').textContent='“'+q+'”';
 $('#sqL').onclick=()=>speak(q);$('#sqS').onclick=()=>speak(q,.7);let me=null;$('#sqR').onclick=e=>record(e.currentTarget,u=>{me=new Audio(u);$('#sqM').disabled=false;me.play();store.set('shadowed',store.get('shadowed',0)+1);addXP(2)});$('#sqM').onclick=()=>me&&me.play();
 const t=D.today,key='sh'+t.n+day(),done=store.get(key,[]);
 $('#shadow').innerHTML=t.phrases.map((pi,k)=>{const l=t.lines[pi];return `<div class="card"><div class="ph"><div class="dot ${done.includes(k)?'ok':''}" id="d${k}">${done.includes(k)?'✓':k+1}</div><div class="txt">${esc(l.t.replace(/^(And )?(One|Two|Three|Four|Five):\s*/i,'').replace(/^["“]|["”]$/g,''))}</div></div><div class="steps"><button class="btn" data-a="listen" data-k="${k}">Listen</button><button class="btn" data-a="rec" data-k="${k}">Record</button><button class="btn" data-a="me" data-k="${k}" disabled>Hear me</button></div></div>`}).join('');
 const mine={};$$('#shadow [data-a]').forEach(b=>b.onclick=()=>{const k=+b.dataset.k,l=t.lines[t.phrases[k]];
  if(b.dataset.a==='listen')playRange(l.a,l.b);if(b.dataset.a==='me'&&mine[k])mine[k].play();
  if(b.dataset.a==='rec')record(b,u=>{mine[k]=new Audio(u);b.nextElementSibling.disabled=false;mine[k].play();const d=store.get(key,[]);if(!d.includes(k)){d.push(k);store.set(key,d);addXP(2)}const dd=$('#d'+k);dd.classList.add('ok');dd.textContent='✓';if(d.length>=3)tick('shadow')})})}
/* profile */
function loadProfile(){const p=store.get('profile',{});$('#pName').value=p.name||'';$('#pLvl').value=p.level||'';$('#pMin').value=p.mins||'10'}
$('#pSave').onclick=()=>{const p=store.get('profile',{});p.name=$('#pName').value.trim();p.level=$('#pLvl').value;p.mins=$('#pMin').value;store.set('profile',p);lvSel=null;paint();toast('Saved')};
/* install */
let deferred=null;const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const ua=navigator.userAgent,isIOS=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&'ontouchend' in document),isMobile=isIOS||/Android|Mobi/.test(ua);
const SH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7.5 7.5L12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
$('#isteps').innerHTML=(isIOS?[`Tap the Share button ${SH} in Safari`,'Scroll down and tap <b>Add to Home Screen</b>','Tap <b>Add</b>. Cadence is on your home screen']:['Tap the <b>⋮</b> menu at the top right of Chrome','Tap <b>Install app</b> or <b>Add to Home screen</b>','Tap <b>Install</b>. Cadence is on your home screen']).map((t,i)=>`<li><i>${i+1}</i><span>${t}</span></li>`).join('');
const sheet=on=>$('#isheet').classList.toggle('on',on);
async function install(){if(deferred){deferred.prompt();const r=await deferred.userChoice.catch(()=>({}));deferred=null;if(r.outcome==='accepted')$('#ibar').classList.remove('on')}else sheet(true)}
const snoozed=()=>Date.now()<+(localStorage.getItem('ibarSnooze')||0);
if(standalone)$('#instCard').style.display='none';else{if(isMobile&&!snoozed())$('#ibar').classList.add('on');if(/[?&]install=1/.test(location.search))setTimeout(install,500)}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;if(!standalone&&!snoozed())$('#ibar').classList.add('on')});
addEventListener('appinstalled',()=>{$('#ibar').classList.remove('on');sheet(false)});
$('#inst').onclick=install;$('#ibtn').onclick=install;$('#iok').onclick=()=>sheet(false);$('#isheet').onclick=e=>{if(e.target.id==='isheet')sheet(false)};
$('#ix').onclick=()=>{$('#ibar').classList.remove('on');localStorage.setItem('ibarSnooze',Date.now()+3*864e5)};
/* boot */
fetch('data.json').then(r=>r.json()).then(d=>{D=d;renderToday();renderShadow();loadProfile();paint();const m=location.search.match(/tab=(\w+)/);if(m&&['today','learn','shadow','talk','me'].includes(m[1]))go(m[1])})
 .catch(()=>{$('#epT').textContent="Couldn't load today's episode. Check your connection."});
addEventListener('pageshow',()=>D&&paint());
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js',{scope:'../'}).catch(()=>{});
