/* Cadence shared site script: menu, in-app mode, listen/record, quizzes, progress, streak, waitlist. */
(()=>{
const CFG=Object.assign({formEndpoint:''},window.CADENCE||{});
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const today=()=>new Date().toISOString().slice(0,10);
window.CadenceStore=store;
function toast(t){let e=$('.toast');if(!e){e=document.createElement('div');e.className='toast';e.setAttribute('role','status');document.body.append(e)}e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2800)}
window.cadenceToast=toast;
/* in-app mode: opened from the installed app */
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(/[?&]app=1/.test(location.search))sessionStorage.setItem('inapp','1');
if(standalone||sessionStorage.getItem('inapp')==='1')document.body.classList.add('inapp');
/* menu */
const bg=$('.burger'),mn=$('.menu');if(bg&&mn)bg.onclick=()=>{const on=mn.classList.toggle('on');bg.setAttribute('aria-expanded',on)};
/* streak and xp */
function markDay(){const s=store.get('streak',{n:0,last:''}),t=today();if(s.last===t)return s;const y=new Date(Date.now()-864e5).toISOString().slice(0,10);s.n=(s.last===y)?s.n+1:1;s.last=t;store.set('streak',s);return s}
function addXP(n){const x=store.get('xp',0)+n;store.set('xp',x);return x}
window.CadenceProgress={markDay,addXP};
/* speech */
let voices=[];const loadV=()=>{voices=(speechSynthesis.getVoices()||[]).filter(v=>/^en[-_]/i.test(v.lang))};
if('speechSynthesis' in window){loadV();speechSynthesis.onvoiceschanged=loadV}
const FEM=/samantha|karen|moira|tessa|serena|female|zira|susan|aria|jenny|libby|sonia|natasha|google uk english female|google us english/i,MAL=/daniel|alex|fred|arthur|male|david|mark|guy|ryan|google uk english male|rishi|oliver/i;
function pick(who){if(!voices.length)loadV();const pref=voices.filter(v=>/en[-_](US|GB)/i.test(v.lang));const pool=pref.length?pref:voices;
  if(who==='Leo'||who==='Adam'){return pool.find(v=>MAL.test(v.name))||pool[1]||pool[0]}
  return pool.find(v=>FEM.test(v.name)&&!MAL.test(v.name))||pool[0]}
function speak(text,who,rate){return new Promise(res=>{if(!('speechSynthesis' in window)){toast('Listening is not supported in this browser.');return res()}
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text.replace(/[“”]/g,'"'));const v=pick(who);if(v)u.voice=v;u.lang=v?v.lang:'en-US';u.rate=rate||store.get('rate',0.95);u.onend=u.onerror=()=>res();speechSynthesis.speak(u)})}
window.cadenceSpeak=speak;
$$('[data-say]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();speak(b.dataset.say,b.dataset.who)}));
/* dialogue lines */
$$('.dlg').forEach(d=>{const lines=$$('.say',d);lines.forEach(l=>l.addEventListener('click',async()=>{lines.forEach(x=>x.classList.remove('on'));l.classList.add('on');await speak(l.dataset.text,l.dataset.who);l.classList.remove('on')}));
  const all=d.parentElement.querySelector('[data-playall]');if(all)all.onclick=async()=>{if(all._run){all._run=false;speechSynthesis.cancel();all.textContent='Play the conversation';return}all._run=true;all.textContent='Stop';for(const l of lines){if(!all._run)break;l.classList.add('on');l.scrollIntoView({block:'nearest',behavior:'smooth'});await speak(l.dataset.text,l.dataset.who);l.classList.remove('on')}all._run=false;all.textContent='Play the conversation'}});
/* record and compare */
let rec=null;
$$('[data-rec]').forEach(b=>b.addEventListener('click',async()=>{const me=b.parentElement.querySelector('[data-me]');
  if(rec&&rec.state==='recording'){rec.stop();return}
  try{const st=await navigator.mediaDevices.getUserMedia({audio:true});const ch=[];rec=new MediaRecorder(st);rec.ondataavailable=e=>ch.push(e.data);
    rec.onstop=()=>{st.getTracks().forEach(t=>t.stop());b.classList.remove('rec');const url=URL.createObjectURL(new Blob(ch,{type:rec.mimeType}));if(me){me.disabled=false;me._a=new Audio(url);me._a.play()}
      const n=store.get('shadowed',0)+1;store.set('shadowed',n);addXP(2);markDay()};
    rec.start();b.classList.add('rec');b.setAttribute('aria-label','Stop recording');setTimeout(()=>{if(rec&&rec.state==='recording')rec.stop()},15000)}
  catch(e){toast('Please allow the microphone to record your voice.')}}));
$$('[data-me]').forEach(b=>b.addEventListener('click',()=>{if(b._a){b._a.currentTime=0;b._a.play()}}));
/* quizzes */
$$('.quiz').forEach(qz=>{const qs=$$('.q',qz);let right=0,answered=0;
  qs.forEach(q=>{const ans=+q.dataset.a;$$('.opt',q).forEach((o,i)=>o.onclick=()=>{if(q.dataset.done)return;q.dataset.done=1;answered++;
    if(i===ans){o.classList.add('right');right++}else{o.classList.add('wrong');$$('.opt',q)[ans].classList.add('right')}
    const w=$('.why',q);if(w)w.hidden=false;
    if(answered===qs.length){const s=$('.score',qz);if(s)s.textContent=`You got ${right} of ${qs.length}. ${right===qs.length?'Perfect!':right>=qs.length/2?'Nice work!':'Try the conversation again, then retry.'}`;
      qz.dispatchEvent(new CustomEvent('quizdone',{detail:{right,total:qs.length},bubbles:true}))}})});
  const r=$('[data-retry]',qz);if(r)r.onclick=()=>{right=0;answered=0;qs.forEach(q=>{delete q.dataset.done;$$('.opt',q).forEach(o=>o.classList.remove('right','wrong'));const w=$('.why',q);if(w)w.hidden=true});$('.score',qz).textContent=''}});
/* lesson completion */
const L=document.body.dataset.lesson;
function paintDone(){const done=store.get('lessons',{});$$('[data-done]').forEach(e=>{if(done[e.dataset.done])e.hidden=false});
  $$('[data-lvlprog]').forEach(e=>{const ids=e.dataset.ids.split(',');const n=ids.filter(i=>done[i]).length;const bar=$('i',e);if(bar)bar.style.width=(n/ids.length*100)+'%';const t=e.parentElement.querySelector('[data-lvlcount]');if(t)t.textContent=`${n} of ${ids.length} done`})}
paintDone();
if(L){const btn=$('[data-complete]');const done=store.get('lessons',{});
  const set=()=>{if(btn){btn.textContent='Lesson complete ✓';btn.disabled=true}};if(done[L])set();
  const finish=()=>{const d=store.get('lessons',{});if(!d[L]){d[L]=today();store.set('lessons',d);addXP(10);const s=markDay();toast(`Lesson complete. Streak: ${s.n} day${s.n===1?'':'s'}`)}set();paintDone()};
  if(btn)btn.onclick=finish;document.addEventListener('quizdone',e=>{if(e.detail.right>=Math.ceil(e.detail.total*.75))finish()})}
/* waitlist */
$$('form[data-waitlist]').forEach(f=>f.addEventListener('submit',async e=>{e.preventDefault();const em=$('input[type=email]',f).value.trim();const note=$('.note',f)||f.nextElementSibling;
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){note.textContent='Please enter a valid email.';return}
  const data={email:em,list:f.dataset.waitlist,plan:f.dataset.plan||'',page:location.pathname,at:new Date().toISOString()};
  const l=store.get('waitlist',[]);l.push(data);store.set('waitlist',l);
  if(CFG.formEndpoint){try{await fetch(CFG.formEndpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)});note.textContent="You're on the list. We'll email you when it opens.";f.reset();return}catch(err){}}
  note.textContent="Thanks! Sign-up opens very soon. We've kept your email on this device for now.";f.reset()}));
/* service worker */
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('/sw.js').catch(()=>{});
/* year */
$$('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
})();
