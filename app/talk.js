/* Tutor calls with Mila and Leo (voice), with an optional camera for a face-to-face feel. */
const T={leo:{id:'agent_0801m7z84mqpezvr7nvf6qt5aspj',name:'Leo',img:'../media/leo.jpg'},mila:{id:'agent_1401m7z84py2ezatx92qjc312pr2',name:'Mila',img:'../media/mila.jpg'}};
const FREE=300,MAXCALL=300; // free seconds per week; seconds per call
const q=s=>document.querySelector(s);
const TOPICS=["Just chat","Today's episode","Job interview","Small talk","Travel","Ordering food","Pronunciation"];let topic=TOPICS[0];
q('#topics').innerHTML=TOPICS.map((t,i)=>`<button aria-pressed="${i===0}">${t}</button>`).join('');
document.querySelectorAll('#topics button').forEach(b=>b.onclick=()=>{topic=b.textContent;document.querySelectorAll('#topics button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
const wk=()=>{const d=new Date();d.setUTCHours(0,0,0,0);d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return d.toISOString().slice(0,10)};
const used=()=>{try{const u=JSON.parse(localStorage.getItem('talk')||'{}');return u.w===wk()?u.s:0}catch(e){return 0}};
const add=n=>{try{localStorage.setItem('talk',JSON.stringify({w:wk(),s:used()+n}))}catch(e){}};
const left=()=>Math.max(0,FREE-used());const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const showLeft=()=>{const l=left();q('#mins').textContent=l>0?`Free practice left this week: ${fmt(l)}`:'You have used your free practice this week. It resets on Monday.'};showLeft();
let conv=null,t0=0,tick=null,raf=null,cam=null,muted=false;
function stopCam(){if(cam){cam.getTracks().forEach(t=>t.stop());cam=null}q('#selfv').style.display='none';q('#ccam').setAttribute('aria-pressed','false')}
function stop(){cancelAnimationFrame(raf);clearInterval(tick);if(t0){const s=Math.round((Date.now()-t0)/1000);add(s);if(s>=60&&window.cadenceTick)cadenceTick('talk');t0=0}stopCam();showLeft();q('#callv').classList.remove('on');document.body.style.overflow=''}
async function end(){const c=conv;conv=null;try{await c?.endSession()}catch(e){}stop()}
q('#cend').onclick=end;
q('#cmute').onclick=()=>{muted=!muted;q('#cmute').setAttribute('aria-pressed',muted);try{conv?.setMicMuted?.(muted)}catch(e){}};
q('#ccam').onclick=async()=>{if(cam){stopCam();return}try{cam=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'}});const v=q('#selfv');v.srcObject=cam;v.style.display='block';q('#ccam').setAttribute('aria-pressed','true')}catch(e){window.toast&&toast('Camera not available.')}};
function animate(){const img=q('#cimg');let v=0;try{v=conv?.getOutputVolume?.()||0}catch(e){}const k=Math.min(1,v*2.2);img.style.transform=`scale(${1+k*.05})`;
 q('#r1').style.opacity=k*.7;q('#r1').style.transform=`scale(${1.06+k*.18})`;q('#r2').style.opacity=k*.35;q('#r2').style.transform=`scale(${1.12+k*.32})`;raf=requestAnimationFrame(animate)}
function context(){let p={};try{p=JSON.parse(localStorage.getItem('profile')||'{}')}catch(e){}
 const parts=[`The learner wants to practise: ${topic}.`];if(p.name)parts.push(`Their first name is ${p.name}.`);if(p.level)parts.push(`Their English level is about ${p.level}; adjust your language to it.`);
 if(topic==="Today's episode")parts.push("Today's Cadence Talk episode is about small talk at work: How's your week going? How about you? Any plans for the weekend?");return parts.join(' ')}
document.querySelectorAll('button.call').forEach(a=>a.addEventListener('click',async()=>{
 if(left()<=0){showLeft();window.toast&&toast('Free minutes reset on Monday. Plus is coming soon.');return}
 const t=T[a.dataset.t];q('#cimg').src=t.img;q('#cname').textContent=t.name;q('#cstat').textContent='Connecting…';q('#ctime').textContent='0:00';q('#face').className='face breath';q('#callv').classList.add('on');document.body.style.overflow='hidden';
 try{await navigator.mediaDevices.getUserMedia({audio:true});const {Conversation}=await import('https://cdn.jsdelivr.net/npm/@elevenlabs/client@1.34.0/+esm');
  conv=await Conversation.startSession({agentId:t.id,connectionType:'websocket',
   onConnect:()=>{try{conv&&conv.sendContextualUpdate&&conv.sendContextualUpdate(context())}catch(e){}},
   onModeChange:({mode})=>{q('#face').className='face '+(mode==='speaking'?'':'breath');q('#cstat').textContent=mode==='speaking'?`${t.name} is speaking`:'Your turn, speak now'},
   onDisconnect:()=>{if(conv){conv=null;stop()}},onError:()=>{q('#cstat').textContent='Connection problem. Please try again.'}});
  try{conv.sendContextualUpdate&&conv.sendContextualUpdate(context())}catch(e){}
  t0=Date.now();const cap=Math.min(left(),MAXCALL);tick=setInterval(()=>{const s=(Date.now()-t0)/1000;q('#ctime').textContent=fmt(s);if(s>=cap)end()},500);animate()}
 catch(err){q('#cstat').textContent=err&&err.name==='NotAllowedError'?'Please allow the microphone to talk.':'Could not connect. Please try again in a moment.';setTimeout(stop,2200)}}));
