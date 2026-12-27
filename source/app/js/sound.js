// Listening: the tab with the surahs, the full player, what to play and how, the reciters, and sound that is kept on the phone.
'use strict';

// ---- sound kept on the phone, so that it plays without internet. 'afasy/36' a recited surah {b,t}, 'm-ur/36' its spoken meaning {l:[...]}
const BOX={db:null,have:new Map((()=>{try{return JSON.parse(store.get('tq-kept'))||[]}catch(e){return[]}})()),busy:new Map,urls:new Map};
const boxDb=()=>BOX.db??=new Promise((ok,no)=>{const r=indexedDB.open('quran-sound',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function box(mode,f){const d=await boxDb();return new Promise((ok,no)=>{const t=d.transaction('f',mode),q=f(t.objectStore('f'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error||Error('box'))})}
const boxNote=()=>store.set('tq-kept',JSON.stringify([...BOX.have]));
const boxGet=async k=>{if(!BOX.have.has(k))return null;try{const v=await box('readonly',f=>f.get(k));if(v)return v}catch(e){return null}BOX.have.delete(k);boxNote();return null};
const soundOf=k=>boxGet(k);
async function talkOf(it){
  const k=`m-${it.l||S.tl}/${it.s}`;if(!BOX.have.has(k))return'';
  const id=k+':'+it.a;if(!BOX.urls.has(id)){const v=await boxGet(k),b=v?.l[Math.max(1,it.a)-1];if(!b)return'';if(BOX.urls.size>40){const[o,u]=BOX.urls.entries().next().value;URL.revokeObjectURL(u);BOX.urls.delete(o)}BOX.urls.set(id,URL.createObjectURL(b))}
  return BOX.urls.get(id);
}
async function grab(u,on){ // one file, telling how far it has come
  const r=await fetch(u);if(!r.ok)throw Error(r.status);const all=+r.headers.get('content-length')||0;if(!r.body||!on)return r.blob();
  const rd=r.body.getReader(),out=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;out.push(value);n+=value.length;on(all?Math.min(1,n/all):.5)}
  return new Blob(out,{type:'audio/mpeg'});
}
const wants=s=>[S.rec+'/'+s,...S.voice==='q'?[]:[`m-${S.tl}/${s}`]];         // what "keep this surah" means with the way of listening now chosen
const isKept=s=>wants(s).every(k=>BOX.have.has(k));
async function keepSurah(s){
  const id=S.rec+'/'+s,r=qari(S.rec),l=S.tl,need=wants(s).filter(k=>!BOX.have.has(k));if(BOX.busy.has(id)||!need.length)return;
  const both=need.length>1,part_=(from,share)=>p=>{BOX.busy.set(id,from+p*share);rowState(s)};BOX.busy.set(id,0);rowState(s);
  try{
    navigator.storage?.persist?.().catch(()=>{});
    if(need.includes(id)){const w=await whole(s,r);if(!w)throw Error('none');const b=w.own?null:await grab(w.url,part_(0,both?.7:1));if(b){await box('readwrite',f=>f.put({b,t:w.t},id));BOX.have.set(id,b.size);known.delete(r.id+s)}}
    const m=need.find(k=>k!==id);if(m){
      const n=ix.surahs[s-1][2],out=Array(n),on=part_(both?.7:0,both?.3:1);let at=0,done=0;
      await Promise.all([0,1,2,3].map(async()=>{while(at<n){const a=++at;let b,t=0;for(;;)try{b=await grab(TALKS[l].url(code(s,a)));break}catch(e){if(++t>2)throw e}out[a-1]=b;on(++done/n)}}));
      await box('readwrite',f=>f.put({l:out},m));BOX.have.set(m,out.reduce((x,b)=>x+b.size,0));
    }
    boxNote();says(`سورت ${sName(s)} په موبایل کې وساتل شو. بې انټرنېټه یې هم اورېدلی شئ.`);
  }catch(e){says(/quota/i.test(e?.name||'')?'په موبایل کې ځای نشته.':'سورت راکښته نه شو. انټرنېټ وګورئ او بیا هڅه وکړئ.')}
  BOX.busy.delete(id);boxNote();rowState(s);if(top_()==='play')playState();
}
async function dropSurah(s){for(const k of wants(s)){try{await box('readwrite',f=>f.delete(k))}catch(e){}BOX.have.delete(k);known.delete(S.rec+s)}boxNote();rowState(s);says('له موبایله پاک شو');if(sFilter==='D'&&tab==='L')surahList()}
async function dropAll(){try{await box('readwrite',f=>f.clear())}catch(e){}BOX.have.clear();known.clear();boxNote();surahList();says('ساتل شوي غږونه له موبایله پاک شول')}
const mb=n=>fa(n>1e9?(n/1e9).toFixed(1):Math.max(1,Math.round(n/1e6)))+(n>1e9?' GB':' MB');

// ---- what was heard last, to go on from there
const heard=()=>{try{return JSON.parse(store.get('tq-heard'))}catch(e){return null}};
const heardNow=it=>{if(P.kind!=='try'&&P.kind!=='one')store.set('tq-heard',JSON.stringify({s:it.s,a:Math.max(1,it.a),kind:P.kind,rec:P.rec.id}))};
function playHeard(){const h=heard()||{s:1,a:1,kind:'surah'};if(h.kind==='surah')play_(run(h.s,h.a,h.s,ix.surahs[h.s-1][2]),`سورت ${sName(h.s)}`,'surah');else playOn(h.s,h.a)}

// ---- the tab
const SETS=[[67,'الملک','له خوبه مخکې','moon','b'],[36,'یٰس','د قرآن زړه','heart','g'],[18,'الکهف','د جمعې ورځ','mosque','y'],[55,'الرحمن','د رب نعمتونه','flower','p'],[56,'الواقعة','د قیامت یاد','sun','o']];
let sFilter='A',sFind='';
const eq=()=>{const e=el('i',{className:'eq','aria-hidden':'true'});e.innerHTML='<b></b><b></b><b></b>';return e};
function listenTab(){
  const p=$('pane'),h=heard(),s=h?.s||1,a=h?.a||1;
  const card=el('section',{id:'lNow'});card.innerHTML='<svg aria-hidden="true"><rect width="100%" height="100%" fill="url(#girih)"/></svg>';
  card.append(el('div',{},el('button',{className:'ply','aria-label':h?'اورېدلو ته دوام ورکړئ':'اورېدل پیل کړئ',id:'lPlay',on:()=>P.i>=0?P.on?pause():resume():(wake(),playHeard())}),el('div',{className:'d'},el('span',{id:'lWhat'}),el('b',{id:'lName'}),el('small',{id:'lWho'})),el('button',{className:'up_','aria-label':'پلېر پرانیزئ',svg:'right',on:()=>P.i>=0?playSheet():playHeard()})));
  const rail=el('div',{className:'rail',role:'radiogroup','aria-label':'قاریان'});
  const more=el('button',{className:'av',on:()=>qariSheet()},el('i',{className:'star all'},el('span',{svg:'grid'})),el('b',{},'ټول'),el('small',{},fa(QARI.length)));
  const mine=qari(S.rec),near=[mine,...QARI.filter(q=>q!==mine)].slice(0,9);
  rail.append(...near.map(q=>el('button',{className:'av',role:'radio','aria-checked':String(q.id===S.rec),on:()=>{takeQari(q);listenTab()}},star(q),el('b',{},q.name),el('small',{},STYLE[q.style]))),more);
  const sets=el('div',{className:'sets'},...SETS.map(([n,t,sub,i,c])=>el('button',{css:`--c:var(--${c})`,on:()=>{wake();playSurah(n)}},el('span',{svg:i}),el('b',{},t),el('small',{},sub))),
    el('button',{css:'--c:var(--l)',on:()=>{wake();play_([[2,255]],'آیة الکرسي','keys')}},el('span',{svg:'star'}),el('b',{},'آیة الکرسي'),el('small',{},'له هر لمانځه وروسته')),
    el('button',{css:'--c:var(--b)',on:()=>{wake();play_(run(112,1,114,6),'وروستي درې سورتونه','keys')}},el('span',{svg:'hands'}),el('b',{},'درې قلونه'),el('small',{},'سهار او ماښام')),
    el('button',{css:'--c:var(--g)',on:()=>{wake();playPara(30)}},el('span',{svg:'book'}),el('b',{},'عم سپاره'),el('small',{},`سپاره ${fa(30)}`)),
    el('button',{css:'--c:var(--y)',on:()=>{wake();play_(run(1,1,114,6),'ټول قرآن کریم','all')}},el('span',{svg:'again'}),el('b',{},'ټول قرآن'),el('small',{},'له پیله تر پایه')));
  const find=el('label',{id:'find',className:'in_'},el('input',{type:'search',id:'lQ',value:sFind,autocomplete:'off',placeholder:'سورت ولټوئ','aria-label':'سورت ولټوئ',oninput:e=>{sFind=e.target.value;surahList()}}));find.insertAdjacentHTML('afterbegin',ic('find'));
  p.replaceChildren(headOf('اورېدل','L'),el('div',{className:'wrap listen'},card,grp('قاري'),rail,grp('څنګه یې اورئ؟'),wayRow(()=>listenTab()),grp('لنډې لارې'),sets,grp('ټول سورتونه'),find,
    seg([['A','ټول'],['F','خوښ مې دي'],['D','په موبایل کې']],sFilter,v=>{sFilter=v;surahList()},'د سورتونو ډول'),el('p',{id:'lHint',className:'hint'}),el('ul',{id:'lList'})));
  surahList();listenNow();
}
// recitation, recitation with the meaning, or the meaning alone; and the language of the meaning
function wayRow(done){
  const w=el('div',{className:'way'},seg(VOICE,P.usual||P.voice,v=>{S.voice=v;keep();setVoice(v);langs.hidden=v==='q';done?.()},'د اورېدو ډول'));
  const langs=el('div',{className:'langs',role:'radiogroup','aria-label':'د معنا ژبه',hidden:S.voice==='q'},...Object.entries(TONGUE).map(([k,[t,d,c]])=>el('button',{role:'radio','aria-checked':String(k===S.tl),lang:c,on:()=>{setTongue(k);done?.()}},t)),el('small',{},'د معنا غږ: '+talk(null).name));
  w.append(langs);return w;
}
function setTongue(k){ // the language of the meaning: read and heard
  if(k===S.tl)return;S.tl=k;keep();packAsk();const it=P.q[P.i];P.langs=null;if(it&&P.voice!=='q'){P.q=queue(P.list);const i=leadOf(it.s,it.a);if(it.m)restart(i+(P.voice==='qm'?1:0));else{P.i=i;tell()}}
}
const favs=()=>S.fav||[];
function toggleFav(s){const h=favs().includes(s);S.fav=h?favs().filter(x=>x!==s):[...favs(),s];keep();rowState(s);says(h?'له خوښو لرې شو':'په خوښو کې وساتل شو');if(sFilter==='F'&&tab==='L'&&under()==='home')surahList()}
function surahList(){
  const L_=$('lList');if(!L_)return;const w=plain(sFind),bare=t=>t.replace(/^ال/,'');
  let l=ix.surahs.map((_,i)=>i+1);if(sFilter==='F')l=l.filter(s=>favs().includes(s));if(sFilter==='D')l=l.filter(s=>BOX.have.has(S.rec+'/'+s));
  if(w)l=/^\d+$/.test(latin(sFind.trim()))?l.filter(s=>String(s).startsWith(latin(sFind.trim()))):l.filter(s=>{const n=plain(ix.surahs[s-1][0]);return n.includes(w)||bare(n).includes(bare(w))||ALIAS[s]&&plain(ALIAS[s]).includes(w)||LAT[s-1].includes(w.replace(/^al/,''))});
  const size=[...BOX.have].reduce((n,[,b])=>n+b,0);$('lHint').hidden=sFilter!=='D';$('lHint').textContent=size?`په موبایل کې ساتل شوی غږ: ${mb(size)}. لاندې هغه سورتونه دي چې د ټاکل شوي قاري په غږ شته.`:'د هر سورت تر څنګ د ښکته غشي تڼۍ ووهئ، نو بې انټرنېټه به یې هم اورئ.';
  if(sFilter==='D'&&size)$('lHint').append(' ',el('button',{className:'link_',css:'display:inline;margin:0;min-height:36px',on:dropAll},'ټول پاک کړئ'));
  L_.replaceChildren(...l.length?l.map(s=>{
    const li=el('li',{className:'sr','data-s':s},el('button',{className:'a',on:()=>{const it=P.q[P.i];if(it&&it.s===s&&P.kind!=='try')return P.on?pause():resume();wake();playSurah(s)}},el('span',{className:'no'}),el('span',{className:'x'},el('b',{},sName(s)),el('small',{},`${fa(ix.surahs[s-1][2])} آیتونه`)),el('span',{className:'go_p'})),el('button',{className:'ib fav',on:()=>toggleFav(s)}),el('button',{className:'ib dl',on:()=>BOX.busy.has(S.rec+'/'+s)?0:isKept(s)?dropSurah(s):keepSurah(s)}));
    return li}):[el('li',{className:'none'},sFilter==='F'&&!w?'لا مو سورت نه دی خوښ کړی. د سورت تر څنګ زړه ووهئ.':sFilter==='D'&&!w?'لا مو سورت نه دی ساتلی.':'دا سورت ونه موندل شو.')]);
  for(const s of l)rowState(s);
}
function rowState(s){
  const r=document.querySelector(`#lList [data-s="${s}"]`);if(!r)return;const it=P.q[P.i],me=!!it&&it.s===s&&P.kind!=='try',no=r.querySelector('.no'),f=r.querySelector('.fav'),d=r.querySelector('.dl'),b=BOX.busy.get(S.rec+'/'+s),k=isKept(s),h=favs().includes(s);
  r.classList.toggle('on',me);no.replaceChildren(me?eq():el('i',{className:'star'},fa(s)));no.classList.toggle('still',me&&!P.on);
  r.querySelector('.go_p').innerHTML=ic(me&&P.on?'pause':'play',!(me&&P.on));
  f.innerHTML=ic('heart',h);f.classList.toggle('on',h);f.setAttribute('aria-label',h?`سورت ${sName(s)} له خوښو لرې کړئ`:`سورت ${sName(s)} خوښ کړئ`);
  d.classList.toggle('on',k);if(b===undefined){d.innerHTML=ic(k?'check':'down');d.setAttribute('aria-label',k?`سورت ${sName(s)} له موبایله پاک کړئ`:`سورت ${sName(s)} په موبایل کې وساتئ`)}
  else d.innerHTML=`<svg class="pr" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="14"/><circle class="v" cx="18" cy="18" r="14" pathLength="100" stroke-dasharray="${Math.max(3,Math.round(b*100))} 100"/></svg>`;
}
let rowOn=0;
function listenNow(){ // the card at the top, and the row that sounds
  if(under()!=='home'||tab!=='L'||!$('lPlay'))return;const it=P.q[P.i],h=heard();
  const i=it&&P.busy?'wait':P.on?'pause':'play';put_('lPlay',ic(i,i==='play'));$('lPlay').firstChild.classList.toggle('spin',i==='wait');
  $('lWhat').textContent=it?P.on?'اوس غږېږي':'درېدلی دی':h?'له هماغه ځایه':'له الفاتحې پیل کړئ';$('lName').textContent=it?nowName(it):aName(h?.s||1,h?.a||1);$('lWho').textContent=it?.m?talk().name:(it?P.rec:qari(S.rec)).name;
  const s=it?it.s:0;if(rowOn&&rowOn!==s)rowState(rowOn);if(s)rowState(s);rowOn=s;
}

// ---- reciters
let style='';
function takeQari(q){const same=P.rec===q;S.rec=q.id;keep();if(P.usual&&P.i>=0&&P.kind==='try')halt();if(!same||P.i<0)setQari(q.id);says('قاري: '+q.name)}
function qariSheet(){
  const b=inOf('qari'),back=()=>shut(),box_=el('div',{role:'radiogroup','aria-label':'قاریان'});ret=top_()==='play'?'play':top_()==='pick'?'pick':'';
  const fill=()=>box_.replaceChildren(...QARI.filter(q=>!style||q.style===style).map(q=>el('div',{className:'q'},
    el('button',{className:'a',role:'radio','aria-checked':String(q.id===S.rec),on:()=>{takeQari(q);back();if(under()==='home'&&tab==='L')listenTab()}},star(q),el('span',{},el('b',{},q.name),el('small',{},`${STYLE[q.style]}، ${q.from}${q.timed?'، کلمه په کلمه':''}`)),q.id===S.rec&&el('span',{css:'flex:none;color:var(--link)',svg:'check'})),
    el('button',{className:'try','aria-label':`د ${q.name} بېلګه`,on:()=>{if(P.i>=0)halt();ret='';P.rec=q;play_([[1,1],[1,2],[1,3]],'بېلګه: الفاتحة','try','q')}},el('span',{svg:['play',1]}),'بېلګه'))));
  fill();b.replaceChildren(seg([['','ټول'],['m','مرتل'],['j','مجود'],['t','ښوونیز']],style,v=>{style=v;fill()},'د تلاوت ډول'),box_);lift('qari');
}

// ---- the full player
// the words that are read in the recording of the meaning
const spoken=async(s,a,l=S.tl)=>{if(l==='ps')return(await load(`data/k${String(juzOf(s,a)).padStart(2,'0')}.json`))[s+':'+a];const x=await written(l,s,a);return(x.he||x.tx).replace(/\[\d+\]/g,'')};
let seeking=false,cells=[],ret='';
const clock=t=>isFinite(t)?`${fa(Math.floor(t/60))}:${fa(String(Math.floor(t%60)).padStart(2,'0'))}`:fa('0:00');
const loopText=n=>n===0?'پرله پسې':fa(n);
function playSheet(){
  if(P.i<0)return pickSheet();ret='';
  const b=inOf('play'),range=el('input',{type:'range',min:0,max:1000,value:0,id:'seek','aria-label':'د تلاوت ځای',oninput:()=>{seeking=true},onchange:e=>{const v=e.target.value/1000,k=P.list.length;seeking=false;if(k>1)leap(Math.min(k-1,Math.floor(v*k)));else if(cur&&!cur.w&&cur.el.duration)cur.el.currentTime=v*cur.el.duration}});
  b.replaceChildren(
    el('div',{id:'now'},el('div',{className:'words',id:'line',dir:'rtl'}),el('p',{id:'nowTx'})),
    el('div',{className:'ttl'},el('div',{},el('b',{id:'pName'}),el('button',{id:'pWho',on:()=>qariSheet()},el('span',{}),el('u',{},'بدلول'))),el('button',{className:'ib',id:'pFav',on:()=>{toggleFav(P.q[P.i].s);playState()}}),el('button',{className:'ib',id:'pKeep',on:()=>{const s=P.q[P.i].s;isKept(s)?says('دا سورت په موبایل کې ساتل شوی.'):keepSurah(s);playState()}})),
    el('div',{},range,el('div',{className:'tms'},el('span',{id:'t0'}),el('span',{id:'t1'}))),
    el('div',{className:'keys'},el('button',{className:'sm',id:'kBack','aria-label':'۱۰ ثانیې شاته',on:()=>nudge(-10)}),el('button',{id:'kPrev','aria-label':'مخکینی آیت',svg:'prev',on:()=>hop(-1)}),el('button',{className:'big',id:'kPlay',on:()=>P.on?pause():resume()}),el('button',{id:'kNext','aria-label':'بل آیت',svg:'next',on:()=>hop(1)}),el('button',{className:'sm',id:'kFwd','aria-label':'۱۰ ثانیې مخکې',on:()=>nudge(10)})),
    wayRow(()=>{nowCard();playState()}),
    el('div',{className:'tools'},...[['oRep','again','تکرار'],['oSpd','speed','چټکتیا'],['oNap','moon','د خوب ټایمر'],['oMore','list','بل څه']].map(([id,i,t])=>el('button',{id,on:()=>id==='oMore'?pickSheet():optSheet(id)},el('span',{svg:i}),el('b',{}),el('small',{},t)))),
    el('button',{className:'line_',on:()=>{const it=P.q[P.i];held=false;goTo(ix.ap[it.s-1][Math.max(0,it.a-1)])}},el('span',{svg:'book'}),'په مصحف کې یې وګورئ'),
    el('button',{className:'line_',on:()=>{shut();halt()}},el('span',{svg:'x'}),'تلاوت بند کړئ'));
  put_('pShare',ic('share'));$('pShare').onclick=()=>{const it=P.q[P.i];if(it)shareAyah(it.s,Math.max(1,it.a))};put_('kBack',tenIcon(-1));put_('kFwd',tenIcon(1));
  if(top_()!=='play')lift('play');playState();nowCard();
}
const tenIcon=d=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><g${d>0?'':' transform="matrix(-1 0 0 1 24 0)"'}><path d="M12 4.500a7.800 7.800 0 1 1-7.200 4.800M12 1.800v5.400l4-2.700z"/></g><text x="12.200" y="15.600" text-anchor="middle" font-size="7.500" font-weight="700" fill="currentColor" stroke="none">${fa(10)}</text></svg>`;
function playState(){
  const it=P.q[P.i];if(!$('kPlay')||!it)return;const i=P.busy?'wait':P.on?'pause':'play',s=it.s,h=favs().includes(s);
  $('play').querySelector('h2').textContent=P.scope;put_('kPlay',ic(i,i==='play'));$('kPlay').firstChild.classList.toggle('spin',P.busy);$('kPlay').setAttribute('aria-label',P.on?'ودروئ':'دوام ورکړئ');
  $('pName').textContent=nowName(it);$('pWho').firstChild.textContent=it.m?talk().name:P.rec.name;
  put_('pFav',ic('heart',h));$('pFav').classList.toggle('on',h);$('pFav').setAttribute('aria-label',h?'له خوښو لرې کړئ':'خوښ کړئ');
  const b=BOX.busy.get(S.rec+'/'+s);put_('pKeep',ic(b!==undefined?'wait':isKept(s)?'check':'down'));$('pKeep').firstChild.classList.toggle('spin',b!==undefined);$('pKeep').classList.toggle('on',isKept(s));$('pKeep').setAttribute('aria-label','سورت په موبایل کې وساتئ');
  $('oRep').children[1].textContent=P.each>1||P.all!==1?`${fa(P.each)}×${P.all===0?'∞':fa(P.all)}`:'بند';$('oSpd').children[1].textContent=fa(P.rate)+'×';$('oNap').children[1].textContent=P.till?'د سورت پای':P.sleep?`${fa(Math.max(1,Math.round((P.napAt-Date.now())/6e4)))} دقیقې`:'بند';$('oMore').children[1].textContent='غوره کړئ';
  $('oRep').classList.toggle('on',P.each>1||P.all!==1);$('oSpd').classList.toggle('on',P.rate!==1);$('oNap').classList.toggle('on',!!(P.till||P.sleep));
  seekState();
}
function seekState(){if(!$('seek'))return;const[t,d]=pos(),k=P.list.length,f=d?t/d:0,v=k>1?(at_+f)/k:f;$('seek').value=v*1000;$('seek').style.setProperty('--v',(v*100).toFixed(2)+'%');$('t0').textContent=clock(t);$('t1').textContent=k>1?`${fa(at_+1)} له ${fa(k)}`:clock(d)}
async function nowCard(){
  const it=P.q[P.i],ln=$('line');if(!it||!ln)return;const mine=shown,tx=$('nowTx');cells=[];
  for(const[,p,h]of runBits)for(let i=0;i<h.length-6;i++)cells.push(el('div',{},wordCanvas(p,h,i,1.7)));
  ln.replaceChildren(...cells);ln.scrollTop=0;wordCard();const l=it.m&&it.l||S.tl;tx.className=it.m?'said':'';tx.lang=TONGUE[l][2];tx.dir=TONGUE[l][1];
  if(!it.a){tx.textContent='';return}
  try{const t=P.voice==='q'?(await written(l,it.s,it.a)).tx.replace(/\[\d+\]/g,''):await spoken(it.s,it.a,l);if(mine===shown&&$('nowTx')===tx){tx.textContent=t;$('now').scrollTop=0}}catch(e){tx.textContent=''}
}
function wordCard(){cells.forEach((c,i)=>c.classList.toggle('on',i===lit.word));if(lit.word>0){const c=cells[lit.word],n=$('now');if(c&&n){const r=c.getBoundingClientRect(),q=n.getBoundingClientRect();if(r.bottom>q.top+q.height*.62||r.top<q.top)n.scrollBy({top:r.top-q.top-q.height*.2,behavior:'smooth'})}}}

// ---- repeat, speed and the sleep timer
function optSheet(at){
  ret=top_()==='play'?'play':top_()==='pick'?'pick':'';const set=(k,f)=>v=>{S[k]=v;keep();f(v)};
  inOf('opts').replaceChildren(
    opt('هر آیت څو ځله',seg([1,2,3,5,10].map(v=>[v,fa(v)]),P.each,set('each',setEach),'د هر آیت تکرار')),
    opt('ټوله برخه څو ځله',seg([1,2,3,5,0].map(v=>[v,loopText(v)]),P.all,set('all',v=>{P.all=v;timesState()}),'د ټولې برخې تکرار')),
    toggle('وروسته دې بل سورت پیل شي','چې یو سورت پای ته ورسېږي',S.onward,v=>{S.onward=v;keep()}),
    opt('چټکتیا',seg([.75,1,1.25,1.5,2].map(v=>[v,fa(v)]),P.rate,set('rate',setRate),'چټکتیا')),
    opt('د خوب ټایمر، په دقیقو',seg([[0,'بند'],[15,fa(15)],[30,fa(30)],[60,fa(60)],[-1,'د سورت پای']],P.till?-1:P.sleep?P.nap:0,sleepIn,'د خوب ټایمر، په دقیقو')),
    el('button',{className:'pill',css:'width:100%;margin-top:14px',on:shut},'سمه ده'));
  lift('opts');
}
function timesState(){lab('sTimes','again',P.all===0?'پرله پسې':`${fa(P.all)} ځله`)}

// ---- what to play
function pickSheet(){
  ret=top_()==='play'?'play':'';
  const live=P.i>=0,n=Math.min(LAST,Math.max(2,now)),j=ix.where[n]||1,at=foc||(lit.sel.size?selKeys()[0].split(':').map(Number):null),s=at?at[0]:surahAt(n)+1,inBook=under()==='reader';
  const go_=f=>{ret='';wake();held=false;shut();f()};
  const what=(k,c,t,sub,f)=>el('button',{css:`--c:var(--${c})`,'aria-pressed':String(live&&P.kind===k),on:()=>go_(f)},el('span',{svg:['play',1]}),el('span',{},el('b',{},t),el('small',{},sub)));
  const su=el('select',{id:'rS'}),fr=el('select',{id:'rA'}),to=el('select',{id:'rB'});
  const fill=(a,z)=>{const c=ix.surahs[su.value-1][2];for(const x of[fr,to]){x.replaceChildren();for(let i=1;i<=c;i++)x.append(new Option(fa(i),i))}fr.value=a;to.value=Math.min(c,z)};
  ix.surahs.forEach((x,i)=>su.append(new Option(`${fa(i+1)}. ${sName(i+1)}`,i+1)));su.value=s;const first=ix.ap[s-1].findIndex(p=>p===n)+1||1;fill(at?at[1]:first,at?at[1]:first+2);
  su.onchange=()=>fill(1,ix.surahs[su.value-1][2]);fr.onchange=()=>{if(+to.value<+fr.value)to.value=fr.value};to.onchange=()=>{if(+to.value<+fr.value)fr.value=to.value};
  inOf('pick').replaceChildren(
    whoRow(),
    opt('څه اورئ؟',el('div',{className:'what'},what('on','y','له دې مخه روان',`صفحه ${fa(n)} او وروسته`,()=>playFrom(n)),what('page','b','یوازې دا مخ',`صفحه ${fa(n)}`,()=>playPage(n)),
      what('surah','g','ټول سورت',sName(s),()=>{if(inBook)jump(ix.surahs[s-1][1]);playSurah(s)}),what('para','p','ټوله سپاره',`سپاره ${fa(j)}`,()=>{if(inBook)jump(ix.paras[j-1][1]);playPara(j)}))),
    opt('له یوه آیت څخه تر بله',el('div',{className:'range'},el('label',{},'سورت',su),el('label',{},'له آیت',fr),el('label',{},'تر آیت',to),
      el('button',{className:'pill',on:()=>{const s=+su.value,k=run(s,+fr.value,s,+to.value);go_(()=>{if(inBook)goTo(ix.ap[s-1][k[0][1]-1]);play_(k,`${sName(s)} ${fa(fr.value)}–${fa(to.value)}`,'keys')})}},el('span',{svg:['play',1]}),'دا آیتونه واورئ'))),
    opt('څنګه؟',wayRow(()=>0)),
    el('button',{className:'line_',on:()=>optSheet()},el('span',{svg:'again'}),'تکرار، چټکتیا او د خوب ټایمر'),
    el('button',{className:'line_',on:()=>{ret='';toHome('L')}},el('span',{svg:'list'}),'ټول سورتونه، خوښ او ساتل شوي'));
  lift('pick');
}
