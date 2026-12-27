// Hearing instead of reading: any card, or a whole topic from top to bottom. Arabic and the Quran are recordings of people;
// Pashto comes from the recorded narration in data/voice.json, when it is there.
'use strict';
const VOICES={ps:'data/voice.json',prs:'data/voice-prs.json',ur:'data/voice-ur.json',en:'data/voice-en.json'};
let PACK=null;const voiceReady=(VOICES[LANG]?load(VOICES[LANG]):Promise.reject()).then(o=>{PACK=o},()=>{});
// a natural Pashto voice that the phone or browser itself has (never the mechanical ones)
const natural=()=>{try{return speechSynthesis.getVoices().find(v=>({ps:/^ps/i,prs:/^(fa|prs)/i,ur:/^ur/i,en:/^en/i})[LANG].test(v.lang)&&/natural|neural|online|premium|enhanced/i.test(v.name))}catch(e){}};
try{speechSynthesis.getVoices()}catch(e){}
const HISN='https://www.hisnmuslim.com/audio/ar/';
// clips: {u:[addresses],a:from,z:to} or {t:text}
// `mine`: the same narration in the voice of the maker of the app, cut at the same moments; the other voice stands in when one does not come
const byWhom=i=>{const l=[PACK.mine?.[i],PACK.files[i]].filter(Boolean);return S.gv==='old'?l.reverse():l};
const told_=(key,t)=>{const v=PACK?.clips[key];return v?[{u:byWhom(v[0]),a:v[1],z:v[2]}]:t&&natural()?[{t}]:[]};
const guideVoice=v=>{S.gv=v;keep();quiet();under()==='topic'?topicAgain():under()==='home'&&home();tellAll(told_('ui/M',''),'لارښود')};
const ayahClips=(s,a,b)=>{const o=[];for(let i=a;i<=b;i++)o.push({u:files({s,a:i})},{u:files({s,a:i,m:1})});return o};
const duaClips=(k,d)=>[...d.h?[{u:[HISN+d.h+'.mp3']}]:[],...told_('d/'+k,d.p)];

const G={q:[],i:-1,on:false,el:new Audio,name:'',n:0,t:0};
G.el.preload='auto';G.el.preservesPitch=true;
G.el.onended=()=>{if(!G.on)return;G.len=G.el.duration-(G.q[G.i]?.a||0);hear(G.i+1)};
G.el.onerror=()=>{if(!G.on||!G.el.src)return;const c=G.q[G.i];if(c?.u&&++G.n<c.u.length)return sound_(c);if(!G.bad)says('ځینې غږونه رانغلل. انټرنېټ وګورئ.',4e3);G.bad=1;hear(G.i+1)};
G.el.ontimeupdate=()=>{const c=G.q[G.i];if(G.on&&c?.z&&!c.wait&&G.el.currentTime>=c.z-.08){G.len=c.z-(c.a||0);G.el.pause();hear(G.i+1)}};
G.el.onplaying=()=>{const c=G.q[G.i];if(!c?.z)return;clearTimeout(G.t);G.t=setTimeout(()=>G.el.ontimeupdate(),Math.max(15,(c.z-G.el.currentTime)*1e3-70))};
function sound_(c){
  if(c.wait){G.el.pause();G.t=setTimeout(()=>G.on&&G.q[G.i]===c&&hear(G.i+1),Math.min(c.long?6e4:9e3,(G.len||1.2)*1250+700));return}      // the listener's turn
  try{speechSynthesis.cancel()}catch(e){}
  if(c.t){G.el.pause();const u=new SpeechSynthesisUtterance(c.t);u.voice=natural();u.lang=u.voice?.lang||TONGUE[LANG][2];u.rate=.95;u.onend=()=>G.on&&G.q[G.i]===c&&hear(G.i+1);speechSynthesis.speak(u);return}
  const e=G.el,src=c.u[G.n],go_=()=>{if(c.a!==undefined&&Math.abs(e.currentTime-c.a)>.05)e.currentTime=c.a};
  if(e.dataset.u!==src){e.dataset.u=src;e.src=src+(c.a?'#t='+c.a:'');if(c.a)e.addEventListener('loadedmetadata',go_,{once:true})}else e.currentTime=c.a||0;
  const p=e.play();if(p)p.catch(x=>{if(x.name==='NotAllowedError'){G.on=false;guide_()}});
}
function hear(i){
  clearTimeout(G.t);if(i>=G.q.length||i<0)return quiet();
  const was=G.q[G.i]?.card;G.i=i;G.n=0;G.on=true;const c=G.q[i];
  if(c.card!==was){for(const x of document.querySelectorAll('.now'))x.classList.remove('now');c.card?.classList.add('now');c.card?.scrollIntoView({behavior:'smooth',block:c.card.offsetHeight>innerHeight*.6?'start':'center'})}
  sound_(c);guide_();
}
// say a list of clips; each may name the card it belongs to
function tellAll(q,name){if(!q.length)return;if(P.on)pause();G.q=q;G.i=-1;G.bad=0;G.name=name;G.el.dataset.u='';hear(0)}
function quiet(){clearTimeout(G.t);G.on=false;G.i=-1;G.q=[];G.el.pause();try{speechSynthesis.cancel()}catch(e){}for(const x of document.querySelectorAll('.now'))x.classList.remove('now');guide_()}
function hush(){if(G.i<0)return;G.on=!G.on;const c=G.q[G.i];if(c.wait){clearTimeout(G.t);if(G.on)sound_(c)}else if(c.t){G.on?sound_(c):speechSynthesis.cancel()}else if(G.on)G.el.play().catch(()=>{});else G.el.pause();guide_()}
function skip(d){ // to the next or the previous card
  const card=G.q[G.i]?.card;let i=G.i;while(G.q[i]&&G.q[i].card===card)i+=d;
  if(d<0){if(!G.q[i])return hear(0);const c=G.q[i].card;while(G.q[i-1]&&G.q[i-1].card===c)i--}
  if(G.q[i])hear(i);else quiet();
}
function guide_(){
  const g=$('guide'),live=G.i>=0;g.hidden=!live;stayOn(G.on||P.on);
  if(live){const cards=[...new Set(G.q.map(c=>c.card))];$('gName').textContent=G.name;const mine=!!G.q[G.i].wait;g.classList.toggle('mine',mine);$('gAt').textContent=mine?'اوس تاسو ووایئ':cards.length>1?`${fa(cards.indexOf(G.q[G.i].card)+1)} له ${fa(cards.length)}`:'';put_('gPlay',ic(G.on?'pause':'play',!G.on));$('gPlay').setAttribute('aria-label',G.on?'ودروئ':'دوام ورکړئ')}
  $('mini').hidden=P.i<0||live;$('tBar').hidden=P.i<0&&!live;
}
put_('gPrev',ic('prev'));put_('gNext',ic('next'));put_('gStop',ic('x'));
$('gPrev').onclick=()=>skip(-1);$('gNext').onclick=()=>skip(1);$('gPlay').onclick=hush;$('gStop').onclick=quiet;
// a speaker button for one card
const speaker=(card,name,big_)=>el('button',{className:'ear'+(big_?' big':''),'aria-label':`${name||''} واورئ`,on:e=>{e.stopPropagation();tellAll(card.say.map(c=>({...c,card:c.card||card})),name)}},el('span',{svg:['sound']}));
