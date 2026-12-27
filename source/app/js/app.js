// The app around the mushaf: screens, reading, choosing, listening, meaning, bookmarks and settings.
'use strict';
const ICON={
  list:'M4 6h16M4 12h16M4 18h10',paint:'M12 3a9 9 0 1 0 0 18c1.500 0 2-1 1.500-2.200-.6-1.500.3-2.800 2-2.800H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10zM7.500 12.500h.01M9.500 8h.01M14.500 7.500h.01M17.500 11h.01',select:'M8 4H6a2 2 0 0 0-2 2v2M16 4h2a2 2 0 0 1 2 2v2M8 20H6a2 2 0 0 1-2-2v-2M16 20h2a2 2 0 0 0 2-2v-2M8.500 12l2.500 2.500 4.500-5',
  play:'M8 5.500v13a.6.6 0 0 0 .9.5l10.400-6.500a.6.6 0 0 0 0-1L8.900 5a.6.6 0 0 0-.9.5z',pause:'M8.500 5v14M15.500 5v14',
  prev:'M18 6l-8 6 8 6zM6.500 6v12',next:'M6 6l8 6-8 6zM17.500 6v12',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',x:'M6 6l12 12M18 6L6 18',
  save:'M7 4h10a1 1 0 0 1 1 1v15l-6-4.500L6 20V5a1 1 0 0 1 1-1z',book:'M12 6.500C10 5 7 4.500 3.500 4.500v13c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2v-13C17 4.500 14 5 12 6.500zM12 6.500v13',
  moon:'M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z',sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400',
  find:'M11 4.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM16 16l4.500 4.500',again:'M4 11V9.500A3.500 3.500 0 0 1 7.500 6H19M16 3l3 3-3 3M20 13v1.500a3.500 3.500 0 0 1-3.500 3.500H5M8 21l-3-3 3-3',
  check:'M5 12.500l4.500 4.500L19 7.500',bin:'M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7',on:'M4 6v12l8-6zM13 6v12l8-6z',wait:'M12 3a9 9 0 1 0 9 9',
  home:'M4 11l8-7 8 7v8a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19zM9.500 20.500V14h5v6.500',sound:'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11',
  gear:'M4 8h9M17 8h3M4 16h3M11 16h9M15 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM9 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',whole:'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5',size:'M3 18L8 6l5 12M4.700 14h6.600M14.500 18l3.200-8 3.300 8M15.600 15.500h4.300',info:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5.500M12 7.500v.2',
  eye:'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',ear:'M7 9a5 5 0 0 1 10 0c0 3.500-3.500 4-3.500 7a3 3 0 0 1-5.500 1.600M9.800 9.500a2.300 2.300 0 0 1 4.500 0c0 1.500-1.600 1.700-1.600 3',
  mosque:'M4 20.500V12c0-3.500 5-4.500 8-8 3 3.500 8 4.500 8 8v8.500zM9.500 20.500V17a2.500 2.500 0 0 1 5 0v3.500M12 4V2.500',hands:'M11 20v-6.500L8.500 9.800V5a1.300 1.300 0 0 0-2.600 0v5.500L4 15l3.500 5M13 20v-6.500l2.500-3.700V5a1.300 1.300 0 0 1 2.600 0v5.500L20 15l-3.500 5',grid:'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z',
  drop:'M12 3.500c3.500 4 6 7 6 10.300a6 6 0 0 1-12 0C6 10.500 8.500 7.500 12 3.500zM9.200 14.500a3 3 0 0 0 2.300 2.500',bath:'M4 12h16v2.500a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM7 12V6.500a2 2 0 0 1 4 0M7.500 19.500L6.500 21M16.500 19.500l1 1.500',sand:'M3 18.500c3-6 6-8 9-8s6 2 9 8zM12 7.500V5M7.500 8.500L6 7M16.500 8.500L18 7',
  boot:'M8 4h6v8l5.500 2.500a2 2 0 0 1 1 1.800V19H8zM8 15.500h4',clock:'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM12 7.500V12l3 2',table:'M4 5h16v14H4zM4 10h16M4 14.500h16M10 5v14',call:'M4 10v4l9 4V6zM13 9.500a2.500 2.500 0 0 1 0 5M17 7.500a6.500 6.500 0 0 1 0 9M6 15v3.500h2.500V16',
  pray:'M5 20h14M7.500 17c0-2 3-2.500 5-3.500L15.500 9M15.500 9l1.500 8M10 7.500a1.800 1.800 0 1 0 0-.1',cross:'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM9 9l6 6M15 9l-6 6',bead:'M12 4a1.800 1.800 0 1 0 0 .1M17.200 6.700a1.800 1.800 0 1 0 0 .1M19 12a1.800 1.800 0 1 0 0 .1M6.800 6.700a1.800 1.800 0 1 0 0 .1M5 12a1.800 1.800 0 1 0 0 .1M8 16.700a1.800 1.800 0 1 0 0 .1M16 16.700a1.800 1.800 0 1 0 0 .1M12 18v3.500',
  star:'M12 3.500l2.600 5.500 6 .8-4.400 4.200 1.100 6L12 17l-5.300 3 1.100-6L3.400 9.800l6-.8z',road:'M8 4L4 20.500M16 4l4 16.500M12 5v2.500M12 11v2.500M12 17v3',tree:'M12 3.500v5M12 8.500H6v4M12 8.500h6v4M12 8.500v4M4 12.500h4v4H4zM10 12.500h4v4h-4zM16 12.500h4v4h-4z',home2:'M8.500 5a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM16.500 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM3.500 19c0-3.500 2-6 5-6s5 2.500 5 6M15 13.500c3 0 5 2 5 5.500',
  heart:'M12 20C6 16 3.500 12.800 3.500 9.300A4.300 4.300 0 0 1 12 7.500a4.300 4.300 0 0 1 8.500 1.800C20.500 12.800 18 16 12 20z',names:'M12 3l2.600 2.600h3.800v3.800L21 12l-2.600 2.600v3.800h-3.800L12 21l-2.600-2.600H5.600v-3.800L3 12l2.600-2.600V5.600h3.800zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',soap:'M5 12.500h14a1.500 1.500 0 0 1 1.500 1.500v3a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3v-3A1.500 1.500 0 0 1 5 12.500zM9 7a1.800 1.800 0 1 0 0 .1M14.500 5a2.200 2.200 0 1 0 0 .1',
  pl:'M15 5l-7 7 7 7',pr:'M9 5l7 7-7 7',chev:'M5 9l7 7 7-7',down:'M12 4v11M7 10.500l5 5 5-5M5 20h14',ear2:'M4 14v-2a8 8 0 0 1 16 0v2M4 14.500a1.500 1.500 0 0 1 1.500-1.500H7v6H5.500A1.500 1.500 0 0 1 4 17.500zM20 14.500a1.500 1.500 0 0 0-1.500-1.500H17v6h1.500a1.500 1.500 0 0 0 1.500-1.500z',speed:'M4.500 17a8.500 8.500 0 1 1 15 0M12 14l4-5M12 12.700a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3z',globe:'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM3.500 12h17M12 3.500c2.500 2.500 3.500 5.300 3.500 8.500s-1 6-3.500 8.500c-2.500-2.500-3.500-5.300-3.500-8.500s1-6 3.500-8.500z',share:'M12 15V4M8 7.500L12 3.500l4 4M6 11.500H5v9h14v-9h-1',flag:'M6 21V4M6 4.500h11l-2.500 4 2.500 4H6',
  mic:'M12 3.500a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0v-5a3 3 0 0 0-3-3zM5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M8.500 21h7',
  touch:'M9 12.500V5.800a1.700 1.700 0 0 1 3.400 0v5.200l5 1a2.200 2.200 0 0 1 1.700 2.500l-.7 3.500a3.600 3.600 0 0 1-3.500 3h-2.600a4 4 0 0 1-3.200-1.600L5.500 14.800a1.500 1.500 0 0 1 2.200-2zM5.500 7.500a5.300 5.300 0 0 1 10.300-1.400',
  flower:'M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM12 9.500c-3-3-1.500-6 0-6s3 3 0 6M12 14.500c3 3 1.500 6 0 6s-3-3 0-6M9.500 12c-3 3-6 1.500-6 0s3-3 6 0M14.500 12c3-3 6-1.500 6 0s-3 3-6 0',people:'M12 5a2.600 2.600 0 1 0 0 5.200A2.600 2.600 0 0 0 12 5zM6 7.500a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM18 7.500a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7.500 19c0-3.500 1.800-5.800 4.500-5.800s4.500 2.300 4.500 5.800M2.500 18c0-2.500 1.300-4 3.500-4M21.500 18c0-2.500-1.300-4-3.500-4',
  qibla:'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM15.500 8.500l-2 5-5 2 2-5z',pin:'M12 21c4.500-5 6.500-8.200 6.500-11a6.500 6.500 0 0 0-13 0c0 2.800 2 6 6.500 11zM12 7.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',
};
const WAY={left:'right',right:'left'};
const ic=(n,full)=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"${full?' style="fill:currentColor"':''}><path d="${ICON[!RTL&&WAY[n]||n]||ICON.info}"/></svg>`;
const real=k=>k.filter(x=>x!==null&&x!==undefined&&x!==false);
const put_=(id,html)=>{$(id).innerHTML=html};               // fixed markup only, never text from data
const el=(tag,o={},...kids)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(o))if(k==='on')e.onclick=v;else if(k==='svg')e.innerHTML=ic(...[].concat(v));else if(k==='css')e.style.cssText=v;else if(k in e&&k!=='role')e[k]=v;else e.setAttribute(k,v);e.append(...real(kids));return e};
const lab=(id,icon,t,full)=>{$(id).innerHTML=ic(icon,full);$(id).append(t)};

// ---- settings and bookmarks, kept in this browser
const S=Object.assign({theme:store.get('tq-night')==='1'?'night':'auto',rec:'afasy',rate:1,each:1,all:1,follow:true,word:true,z:1,voice:'q',tl:LANG,big:0,dim:0,rest:true,ww:true,mt:'tx',onward:false,city:'',method:''},(()=>{try{return JSON.parse(store.get('tq-set'))||{}}catch(e){return{}}})());
const keep=()=>store.set('tq-set',JSON.stringify(S));
let marks=(()=>{try{return JSON.parse(store.get('tq-marks'))||[]}catch(e){return[]}})();   // ['p',page] or ['a',surah,ayah]
const isMarked=m=>marks.some(x=>x.join()===m.join());
Object.assign(P,{rec:qari(S.rec),rate:S.rate,each:S.each,all:S.all,voice:S.voice});

let toastT=0;
function says(t,ms=2600){const s=under();$('toast').style.bottom=(s==='reader'?$('foot'):s==='home'?$('tabs').parentNode:s==='edn'?$('eFoot'):s==='mean'?$('nFoot'):$('tBar')).offsetHeight+14+'px';$('toast').textContent=t;$('toast').hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').hidden=true,ms)}

// ---- names
const sName=s=>LANG==='en'?EN_S[s-1]:ix.surahs[s-1][0],aName=(s,a)=>a?`${sName(s)}، آیت ${fa(a)}`:'بسم الله الرحمن الرحیم';
const keyCmp=(x,y)=>{const[a,b]=x.split(':'),[c,d]=y.split(':');return a-c||b-d};
const after=(s,a)=>a<ix.surahs[s-1][2]?[s,a+1]:s<114?[s+1,1]:null;
const run=(s,a,s2,a2)=>{const o=[];for(let k=[s,a];k&&(k[0]<s2||k[0]===s2&&k[1]<=a2);k=after(...k))o.push(k);return o};
const paraEnd=j=>{if(j===30)return[114,6];const[s,a]=ix.ps[j];return a>1?[s,a-1]:[s-1,ix.surahs[s-2][2]]};
function spans(keys){ // 'البقرة ۴۴–۴۶، ۵۰'
  const out=[];for(const k of keys){const[s,a]=k.split(':').map(Number),l=out[out.length-1];if(l&&l[0]===s&&l[2]===a-1)l[2]=a;else out.push([s,a,a])}
  let was=0;return out.map(([s,a,b])=>{const t=(s!==was?sName(s)+' ':'')+fa(a)+(b>a?'–'+fa(b):'');was=s;return t}).join('، ');
}

// ---- screens. The back button of the phone closes what is on top
const SHEET=['play','qari','pick','opts','tongue','more','notice','eye','hear'],SCREEN=['home','topic','edn','mean'];
let stack=['home'],deep=0,want=null,wasOn='home';
const top_=()=>stack[stack.length-1],isSheet=x=>SHEET.includes(x);
const under=()=>isSheet(top_())?stack[stack.length-2]:top_();          // the screen in use, beneath a sheet
function paint(){
  const t=top_(),s=under();
  for(const x of SHEET){$(x).hidden=x!==t;if(x!==t)$(x).style.transform=''}
  for(const x of SCREEN)$(x).hidden=x!==s;
  $('scrim').hidden=!isSheet(t);document.body.classList.toggle('side',isSheet(t)&&s==='reader');if(t!=='hear'&&EAR.stop)hearStop();if(s!==wasOn){const w=wasOn;wasOn=s;if(w==='mean')mnLeave();if(s==='home')RB.ses='';if(G.i>=0)quiet();if(s!=='reader'&&HZ.on)hzOff()}
  const m=$('mini'),bar=s==='home'?$('tabs').parentNode:s==='topic'?$('tBar'):s==='edn'?$('eFoot'):s==='mean'?$('nFoot'):$('foot');if(m.parentNode!==bar)s==='reader'?bar.insertBefore(m,$('dock')):bar.prepend(m);const g=$('guide');if(s!=='reader')bar.prepend(g);
  {const r=$('rBar');if(r)(s==='home'?$('tabs').parentNode:s==='edn'?$('eFoot'):s==='reader'?$('foot'):s==='mean'?$('nFoot'):$('tBar')).prepend(r)}$('tBar').hidden=P.i<0&&G.i<0&&!RA.on;$('toast').hidden=true;setTimeout(history_,0);backState();
}
function history_(){ // keep the browser's own history as deep as the stack
  const n=stack.length-1;if(want!==null||n===deep)return;
  try{if(n>deep)while(deep<n)history.pushState({n:++deep},'',location.href);else{want=n;history.go(n-deep)}}catch(e){want=null;deep=n}
}
addEventListener('popstate',e=>{
  if(!e.state)return;const n=e.state.n;if(want!==null){want=null;deep=n;history_();return}
  if(n<deep&&(choosing||foc)&&top_()==='reader'){deep=n;choosing?choose(false):touch();return history_()}
  deep=n;if(n<stack.length-1){stack.length=n+1;arrive()}else history_();
});
function arrive(){const at=wasOn==='mean'&&!stack.includes('mean')&&MN.at;paint();const s=under();if(s==='home')home();else if(s==='topic')topicBack();else if(s==='reader'&&at)turnTo(...at);else if(s==='mean'){MN.last?meanState():mnOpen(...MN.at||[1,1])}}
function lift(id){if(!['qari','opts','pick'].includes(id))ret='';if(isSheet(top_()))stack[stack.length-1]=id;else stack.push(id);paint()}
function shut(){const r=ret,t=top_();ret='';if(r&&r!==t&&isSheet(t)&&(r!=='play'||P.i>=0))return r==='play'?playSheet():pickSheet();if(isSheet(t)){stack.pop();paint()}}
function close_(){if(stack.length>1){stack.pop();arrive()}}
function reader(){shut();if(top_()!=='reader'){if(stack.includes('reader'))stack.length=stack.indexOf('reader')+1;else stack.push('reader')}paint();fitNow()}
function toHome(t){stack.length=1;if(t)setTab(t);arrive()}

// ---- what to recite
const firstOn=async n=>{const h=(await pageData(Math.min(LAST,Math.max(2,n)))).h[0];return[h[2],h[3]]};
const play_=(list,scope,kind,voice,langs)=>{quiet();P.kind=kind;begin(list,scope,voice,langs)};
const lost=()=>says('صفحه رانغله. انټرنېټ وګورئ او بیا هڅه وکړئ.');
async function playFrom(n){let s,a;try{[s,a]=await firstOn(n)}catch(e){return lost()}play_(run(s,a,...paraEnd(juzOf(s,a))),`سپاره ${fa(juzOf(s,a))}، له دې ځایه`,'on')}   // straight on from the top of this page
async function playPage(n){
  if(n<2||n>LAST)n=2;
  const seen=new Set;let p;try{p=await pageData(n)}catch(e){return lost()}for(const h of p.h)seen.add(h[2]+':'+h[3]);
  play_([...seen].map(k=>k.split(':').map(Number)),`صفحه ${fa(n)}`,'page');
}
const playPara=j=>play_(run(...ix.ps[j-1],...paraEnd(j)),`سپاره ${fa(j)}`,'para');
const playSurah=s=>play_(run(s,1,s,ix.surahs[s-1][2]),`سورت ${sName(s)}`,'surah');
const playOn=(s,a)=>play_(run(s,a,...paraEnd(juzOf(s,a))),`سپاره ${fa(juzOf(s,a))}، له دې ځایه`,'on');
const playOne=(s,a)=>play_([[s,a]],aName(s,a),'one');
const playKeys=keys=>play_(keys.map(k=>k.split(':').map(Number)),`${fa(keys.length)} ټاکلي آیتونه`,'keys');

// ---- moving through the book
let settling=0,held=false,runPage=0,runBits=[];
function show(n){
  if(Z.box&&Z.n!==n)zOff();now=n;const j=ix.where[n];held=P.i>=0&&n!==runPage;
  const[b,s]=$('where').children;b.textContent=j?sName(surahAt(n)+1):'قرآن کریم';s.textContent=j?`سپاره ${fa(j)}، صفحه ${fa(n)}`:`صفحه ${fa(n)}`;
  tint();for(const m of[n,n+1,n-1,n+2])draw(m);
  leaves.forEach((l,m)=>{if(l&&Math.abs(m-n)>3&&l.key){l.el.replaceChildren();l.key='';l.ov=l.cv=l.p=null}});
  relight();store.set('tq-page',n);saveState();backState();readPage(n);
  try{history.replaceState(history.state,'','#page-'+n)}catch(e){}
}
const tint=()=>root.style.setProperty('--page',pal[ix.tint[now]]);
function jump(n,smooth){
  n=Math.max(1,Math.min(leaves.length-1,n|0));
  if(Z.box&&n!==now)zOff();leaves[n].el.scrollIntoView({behavior:smooth&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant',inline:'center',block:'nearest'});
  if(!smooth)show(n);
}
const turnRow=n=>el('div',{className:'turn'},n>2&&el('button',{className:'pill lite',on:()=>jump(n-1)},el('span',{svg:'pr'}),'مخکینی مخ'),n<LAST&&el('button',{className:'pill',on:()=>jump(n+1)},'بل مخ',el('span',{svg:'pl'})));
// in large writing, keep the word that is read in sight
function inSight(){
  const l=leaves[now];if(!l||!l.cells||now!==runPage||under()!=='reader')return;
  const c=l.cells.find(c=>c[4]+':'+c[5]===lit.run&&(lit.word<0||c[6]===lit.word));if(!c)return;
  const t=l.el.scrollTop,h=l.el.clientHeight,y=c[1]*(l.cv.clientHeight/l.size[1]);if(y<t+h*.08||y>t+h*.62)l.el.scrollTo({top:Math.max(0,y-h*.25),behavior:'smooth'});
}
const fitNow=()=>{if(ix&&leaves[now])requestAnimationFrame(()=>{const l=leaves[now].el;if(Math.abs(l.getBoundingClientRect().left-book.getBoundingClientRect().left)>4)jump(now)})};
let told=store.get('tq-told');
const goTo=n=>{reader();jump(n);if(!told){told='1';store.set('tq-told','1');setTimeout(()=>$('toast').hidden&&top_()==='reader'&&says('پر هر آیت ګوته کېږدئ: معنا، غږ یا نښه'),900)}};
const goAyah=(s,a)=>{goTo(ix.ap[s-1][a-1]);touch(s,a)};
function saveState(){const r=rbOn(now),m=isMarked(['p',now])||!!r;put_('bSave',ic('save',m));$('bSave').setAttribute('aria-pressed',m);$('bSave').className='sq'+(r?' rb_'+r:'');if(foc){const k=isMarked(['a',...foc])||['t','m'].some(x=>MK.rb[x]?.slice(0,2).join()===foc.join());lab('aSave','ribbon',k?'نښه ده':'نښه',k)}}

// ---- touching the page
let foc=null,choosing=false,anchor=null;
function touchPage(cv,p,leaf){
  let t=0,x0=0,y0=0,skip=false;const cells=leaf.cells;
  const inBig=(x,y)=>{const r=cells.filter(c=>y>=c[1]&&y<c[1]+c[3]),c=r.find(c=>x>=c[0]&&x<=c[0]+c[2])||r.sort((a,b)=>Math.abs(a[0]+a[2]/2-x)-Math.abs(b[0]+b[2]/2-x))[0];return c&&[0,0,c[4],c[5]]},find_=(x,y)=>cells?inBig(x,y):hitAt(p,x,y);
  const at=e=>{const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;return cells?[x*leaf.size[0],y*leaf.size[1]]:[x*ix.w,ix.h-y*ix.h]};
  const off=()=>clearTimeout(t);
  cv.oncontextmenu=e=>e.preventDefault();
  cv.onpointerdown=e=>{skip=false;x0=e.clientX;y0=e.clientY;const q=at(e);off();t=setTimeout(()=>{const h=find_(...q);if(!h)return;skip=true;if(HZ.on)return hzHold(p,cells,...q);navigator.vibrate?.(15);hold(h[2],h[3])},430)};
  cv.onpointermove=e=>{if(Math.hypot(e.clientX-x0,e.clientY-y0)>9)off()};
  cv.onpointerup=cv.onpointercancel=cv.onpointerleave=off;
  cv.onclick=e=>{
    if(skip){skip=false;return}
    const[x,y]=at(e),l=!cells&&p.l.find(l=>x>=l[0]&&x<=l[0]+l[2]&&y>=l[1]&&y<=l[1]+l[3]);if(l)return jump(l[4]);if(HZ.on)return hzTap(p,cells,x,y);
    const h=find_(x,y);if(!h)return choosing||touch();
    if(choosing)pick(h[2],h[3]);else if(foc&&foc[0]===h[2]&&foc[1]===h[3])touch();else touch(h[2],h[3]);
  };
}
function touch(s,a){
  foc=s?[s,a]:null;lit.foc=foc?foc.join(':'):'';$('ayahCard').hidden=!foc;dockState();relight();
  if(foc){$('ayahCard').querySelector('b').textContent=aName(s,a);saveState()}
}
// the bar at the bottom changes its buttons with what is being done
const dockState=()=>{const free=$('ayahCard').hidden&&$('selCard').hidden;$('dock').hidden=!free||HZ.on;$('hbar').hidden=!free||!HZ.on;backState()};
function choose(on){choosing=on;if(!on){lit.sel.clear();anchor=null}touch();$('selCard').hidden=!on;dockState();chosen()}
function pick(s,a){const k=s+':'+a;if(lit.sel.has(k))lit.sel.delete(k);else{lit.sel.add(k);anchor=[s,a]}chosen()}
function hold(s,a){ // a long press starts choosing, or takes everything from the last chosen ayah to here
  if(!choosing){choose(true);return pick(s,a)}
  const[from,to]=[anchor||[s,a],[s,a]].sort((x,y)=>x[0]-y[0]||x[1]-y[1]);for(const k of run(...from,...to))lit.sel.add(k.join(':'));anchor=[s,a];chosen();
}
const selKeys=()=>[...lit.sel].sort(keyCmp);
function chosen(){
  const k=selKeys();relight();
  $('selCard').querySelector('b').textContent=k.length?spans(k):'پر آیتونو ګوته کېږدئ';
  for(const i of['sGo','sClear'])$(i).disabled=!k.length;
  lab('sGo','play',k.length>1?`${fa(k.length)} آیتونه واورئ`:'واورئ',1);
}

// ---- pull a sheet down by its head to close it
for(const s of document.querySelectorAll('.sheet')){
  const h=s.querySelector(':scope>header');let y=null;
  h.onpointerdown=e=>{if(!e.target.closest('button')){y=e.clientY;h.setPointerCapture(e.pointerId)}};
  h.onpointermove=e=>{if(y!==null)s.style.transform=`translateY(${Math.max(0,e.clientY-y)}px)`};
  h.onpointerup=h.onpointercancel=e=>{if(y===null)return;const d=e.clientY-y;y=null;if(d>90)shut();else s.style.transform=''};
}
const inOf=id=>$(id).querySelector('.in');
const star=q=>el('i',{className:'star',css:`--c:${['#6a1620','#24507a','#55348c','#3d6b32','#8a5a12','#1f6b66','#7a2f63'][QARI.indexOf(q)%7]}`},q.name[0]);
const seg=(o,cur,f,aria)=>{const d=el('div',{className:'seg',role:'group','aria-label':aria});for(const[v,t]of o)d.append(el('button',{'aria-pressed':String(v===cur),on:e=>{for(const b of d.children)b.setAttribute('aria-pressed',b===e.currentTarget);f(v)}},t));return d};
const opt=(t,...k)=>el('div',{className:'opt'},el('b',{},t),...k);
const fold=(t,...k)=>el('details',{className:'more'},el('summary',{},t),...k);
const toggle=(t,sub,v,f)=>el('button',{className:'sw',role:'switch','aria-checked':String(v),on:e=>{v=!v;e.currentTarget.setAttribute('aria-checked',v);f(v)}},el('span',{},t,sub&&el('small',{},sub)),el('i'));
const talkStar=()=>el('i',{className:'star',css:'--c:#1f6b66'},talk().mark);
const link=(u,t,cls='')=>el('a',{href:u,target:'_blank',rel:'noopener',className:cls},t);
const VOICE=[['q','تلاوت'],['qm','تلاوت او معنا'],['m','یوازې معنا']];
const EN_S=["Al-Fatihah","Al-Baqarah","Ali 'Imran","An-Nisa","Al-Ma'idah","Al-An'am","Al-A'raf","Al-Anfal","At-Tawbah","Yunus","Hud","Yusuf","Ar-Ra'd","Ibrahim","Al-Hijr","An-Nahl","Al-Isra","Al-Kahf","Maryam","Taha","Al-Anbiya","Al-Hajj","Al-Mu'minun","An-Nur","Al-Furqan","Ash-Shu'ara","An-Naml","Al-Qasas","Al-'Ankabut","Ar-Rum","Luqman","As-Sajdah","Al-Ahzab","Saba","Fatir","Ya-Sin","As-Saffat","Sad","Az-Zumar","Ghafir","Fussilat","Ash-Shuraa","Az-Zukhruf","Ad-Dukhan","Al-Jathiyah","Al-Ahqaf","Muhammad","Al-Fath","Al-Hujurat","Qaf","Adh-Dhariyat","At-Tur","An-Najm","Al-Qamar","Ar-Rahman","Al-Waqi'ah","Al-Hadid","Al-Mujadila","Al-Hashr","Al-Mumtahanah","As-Saf","Al-Jumu'ah","Al-Munafiqun","At-Taghabun","At-Talaq","At-Tahrim","Al-Mulk","Al-Qalam","Al-Haqqah","Al-Ma'arij","Nuh","Al-Jinn","Al-Muzzammil","Al-Muddaththir","Al-Qiyamah","Al-Insan","Al-Mursalat","An-Naba","An-Nazi'at","'Abasa","At-Takwir","Al-Infitar","Al-Mutaffifin","Al-Inshiqaq","Al-Buruj","At-Tariq","Al-A'la","Al-Ghashiyah","Al-Fajr","Al-Balad","Ash-Shams","Al-Layl","Ad-Duhaa","Ash-Sharh","At-Tin","Al-'Alaq","Al-Qadr","Al-Bayyinah","Az-Zalzalah","Al-'Adiyat","Al-Qari'ah","At-Takathur","Al-'Asr","Al-Humazah","Al-Fil","Quraysh","Al-Ma'un","Al-Kawthar","Al-Kafirun","An-Nasr","Al-Masad","Al-Ikhlas","Al-Falaq","An-Nas"];
const whoRow=()=>el('button',{className:'who',on:()=>qariSheet()},star(P.rec),el('span',{},el('b',{},P.rec.name),el('small',{},STYLE[P.rec.style]+'، '+P.rec.from)),el('u',{},'بدلول'));

// ---- home and its tabs
const TABS=[['H','home','کور'],['Q','book','قرآن'],['L','ear2','اورېدل'],['N','mosque','لمونځ'],['M','grid','نور']];
let tab='H',part_=store.get('tq-tab')||'S';if(!'SPM'.includes(part_))part_='S';
for(const[k,i,t]of TABS)$('tabs').append(el('button',{role:'tab',id:'tab'+k,on:()=>{setTab(k);home()}},el('span',{svg:i}),t));
function setTab(k){tab=k;for(const[x]of TABS)$('tab'+x).setAttribute('aria-selected',x===k)}
const picture=(k,cls)=>{const e=el('span',{className:cls});e.innerHTML=pic(k);return e};
const tile=(p,c,t,sub,f)=>{const e=el('div',{className:'tile',css:`--c:var(--${c})`},el('button',{className:'go_',on:f},picture(p,'pic'),el('b',{},t),sub&&el('small',{},sub)));e.say=PACK?told_('tile/'+p,''):[];if(e.say.length)e.append(speaker(e,t));return e};
const rows=(...l)=>el('ul',{className:'rows'},...l.map(([icon,c,t,sub,f,p])=>el('li',{},el('button',{on:f},p?picture(p,'chip pic'):el('span',{className:'chip',css:`--c:var(--${c})`,svg:icon}),el('span',{className:'x'},el('b',{},t),sub&&el('small',{},sub)),el('span',{className:'go',svg:'left'})))));
const grp=t=>el('h2',{className:'grp'},t);
const guideOf=k=>{const q=PACK?told_('ui/'+k,''):[];return q.length?el('button',{className:'ear big','aria-label':'لارښود واورئ',on:()=>tellAll(q,'لارښود'),svg:['sound']}):null};
const headOf=(t,k)=>el('header',{className:'head'},...real([el('h1',{},t),guideOf(k)]));
function home(focus){
  if(!ix)return;const p=$('pane');p.scrollTop=0;
  if(tab==='Q')return quranTab(focus);
  if(tab==='H')return homeTab();
  if(tab==='L')return listenTab();
  p.replaceChildren(...deenTab(tab));
}
function homeTab(){
  const saved=+store.get('tq-page'),n=Math.max(2,saved||2),j=ix.where[n],thumb=el('span',{className:'thumb'}),hr=heard();
  const hero=el('div',{id:'hero'});hero.innerHTML='<svg aria-hidden="true"><rect width="100%" height="100%" fill="url(#girih)"/></svg>';
  hero.append(el('div',{},el('div',{className:'t'},...real([el('h1',{},'قرآن کریم'),guideOf('H')]),el('button',{'aria-label':'ژبه بدله کړئ',svg:'globe',on:()=>tongueSheet()}),el('button',{'aria-label':night?'د ورځې بڼه':'د شپې بڼه',svg:night?'sun':'moon',on:()=>{S.theme=night?'calm':'night';keep();theme()}}),el('button',{'aria-label':'تنظیمات',svg:'gear',on:moreSheet})),
    el('p',{className:'when'},dates()),
    el('div',{id:'cont'},el('button',{'aria-label':'لوستل ته دوام ورکړئ',on:()=>goTo(n)},thumb),el('div',{className:'d'},el('span',{},saved?'له هماغه ځایه':'له پیله'),el('b',{},j?sName(surahAt(n)+1):'قرآن کریم'),el('span',{},j?`سپاره ${fa(j)}، صفحه ${fa(n)}`:`صفحه ${fa(n)}`),
      el('div',{className:'two'},el('button',{className:'r',on:()=>goTo(n)},el('span',{svg:'book'}),'لوستل'),el('button',{className:'a',on:()=>{wake();goTo(n);playFrom(n)}},el('span',{svg:['play',1]}),'اورېدل'))))));
  $('pane').replaceChildren(hero,el('div',{className:'wrap'},el('div',{id:'ask'},el('button',{className:'t',on:()=>{setTab('Q');home(1)}},el('span',{svg:'find'}),'آیت یا سورت ولټوئ'),el('button',{className:'mic','aria-label':'مایک: آیت ووایئ، اپ یې پیدا کوي',on:hearSheet},el('span',{svg:'mic'}),'ووایئ')),placeCard(),nextPrayer(),
    el('button',{className:'card_ ear_',on:()=>{setTab('L');home()}},el('span',{className:'chip',css:'--c:var(--b)',svg:'ear2'}),el('span',{className:'x'},el('b',{},hr?'اورېدلو ته دوام ورکړئ':'تلاوت واورئ'),el('small',{},hr?`${aName(hr.s,hr.a)}، ${qari(hr.rec).name}`:'شل قاریان، او معنا په څلورو ژبو')),el('span',{className:'go',svg:'left'})),
    ...real([hifzCard()]),el('div',{className:'tiles big2'},tile('hifz','g','د حافظانو برخه','سبق، دور، ازموینه',()=>topic('+hifz')),tile('hadith','l','احادیث','شپږ معتبر کتابونه',()=>topic('+hadith')),tile('eds','y','د قرآن نسخې','د بېلابېلو هېوادونو',()=>topic('+ed')),tile('radio','o','د قرآن راډیو','شپه او ورځ',()=>topic('+radio'))),planCard(),dayCard(),
    el('div',{className:'tiles'},tile('salah','g','لمونځ زده کړئ','ګام په ګام',()=>topic('salah')),tile('wudu','b','اودس','ګام په ګام',()=>topic('wudu')),
      tile('letter','p','تجوید زده کړئ','دولس لنډ درسونه',()=>topic('+tajwid')),tile('dua','l','دعاګانې','د هرې ورځې',()=>{nPart='D';setTab('N');home()}),tile('sun','o','سهار او ماښام','اذکار',()=>topic('morning')),
      tile('tasbih','p','تسبیح','شمېرونکی',()=>topic('+tasbih')),tile('kaaba','b','قبله','د کعبې لوری',()=>topic('+qibla')),tile('names','g','د الله ۹۹ نومونه','له معنا سره',()=>topic('names')),
      tile('track','g','زما لمونځونه','نننۍ او قضايي',()=>topic('+track')),tile('cal','l','هجري کلیزه','مهمې ورځې',()=>topic('+cal')),tile('dome','y','د رسول الله ﷺ نسب','تر عدنان پورې',()=>topic('nasab')),tile('qmic','o','آیت پیدا کړئ','په مایک کې یې ووایئ',hearSheet))));
  pageCanvas(n,92).then(x=>thumb.replaceChildren(x[0]),()=>{});
}
const plain=s=>String(s).normalize('NFKD').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200c]/g,'').replace(/[إأآٱ]/g,'ا').replace(/[ىيیېۍئ]/g,'ی').replace(/[كک]/g,'ک').replace(/[ةهہۂۃە]/g,'ه').replace(/ں/g,'ن').replace(/ؤ/g,'و').replace(/[^\p{L}\p{N}]/gu,'').toLowerCase();
const LAT=RAW('fatiha baqarah imran nisa maidah anam araf anfal tawbah yunus hud yusuf rad ibrahim hijr nahl isra kahf maryam taha anbiya hajj muminun nur furqan shuara naml qasas ankabut rum luqman sajdah ahzab saba fatir yasin saffat sad zumar ghafir fussilat shura zukhruf dukhan jathiyah ahqaf muhammad fath hujurat qaf dhariyat tur najm qamar rahman waqiah hadid mujadila hashr mumtahanah saff jumuah munafiqun taghabun talaq tahrim mulk qalam haqqah maarij nuh jinn muzzammil muddaththir qiyamah insan mursalat naba naziat abasa takwir infitar mutaffifin inshiqaq buruj tariq ala ghashiyah fajr balad shams layl duha sharh tin alaq qadr bayyinah zalzalah adiyat qariah takathur asr humazah fil quraysh maun kawthar kafirun nasr masad ikhlas falaq nas').split(' ');
const ALIAS=RAW({55:'رحمان',36:'یاسین یسین',38:'صاد',50:'قاف',20:'طاها',9:'برائت',17:'بنیاسراییل',40:'مومن',41:'حمسجده',76:'دهر',111:'لهب',94:'المنشرح'});
const row=(n,t,sub,go,play,plabel)=>el('li',{},el('div',{className:'row'},el('button',{className:'a',on:go},el('i',{className:'star'},n),el('span',{},el('b',{},t),el('small',{},sub))),play&&el('button',{className:'p','aria-label':plabel,on:play,svg:['play',1]})));
const surahRow=s=>row(fa(s),sName(s),`${fa(ix.surahs[s-1][2])} آیتونه، صفحه ${fa(ix.surahs[s-1][1])}`,()=>goTo(ix.surahs[s-1][1]),()=>{goTo(ix.surahs[s-1][1]);playSurah(s)},`سورت ${sName(s)} واورئ`);
function paraRow(j){
  const p=ix.paras[j-1],li=row(fa(j),p[0],`سپاره ${fa(j)}، صفحه ${fa(p[1])}`,()=>goTo(p[1]),()=>{goTo(p[1]);playPara(j)},`${fa(j)} سپاره واورئ`);
  li.append(el('div',{className:'qs'},...['الربع','النصف','الثلثة'].map((t,k)=>el('button',{on:()=>goTo(ix.q[j-1][k]),'aria-label':`${t}، صفحه ${fa(ix.q[j-1][k])}`},`${t}  ${fa(ix.q[j-1][k])}`))));return li;
}
const pageRow=n=>row(fa(n),'صفحه '+fa(n),ix.where[n]?`${sName(surahAt(n)+1)}، سپاره ${fa(ix.where[n])}`:'',()=>goTo(n),n>1&&n<=LAST&&(()=>{goTo(n);playPage(n)}),`صفحه ${fa(n)} واورئ`);
const ayahRow=(s,a)=>row(fa(a),aName(s,a),`صفحه ${fa(ix.ap[s-1][a-1])}`,()=>goAyah(s,a),()=>{goAyah(s,a);playOne(s,a)},`${aName(s,a)} واورئ`);
const PLACE=/^(?:(juz|para|sipara|سپاره|سیپاره|پاره|پارہ|جزء|جز)|(page|صفحه|صفحہ|صفحة|مخ)|(?:surah|sura|surat|سورت|سوره|سورہ|سورة|سورۃ))\s*(\d+)$/i;
function search(q){
  const d=latin(q).trim(),m=/^(\d+)\s*[:٫،,.\s-]\s*(\d+)$/.exec(d);
  if(m){const s=+m[1],a=+m[2];return s>=1&&s<=114&&a>=1&&a<=ix.surahs[s-1][2]?[ayahRow(s,a)]:[]}
  if(/^\d+$/.test(d)){const n=+d;return[n>=1&&n<leaves.length&&pageRow(n),n>=1&&n<=30&&paraRow(n),n>=1&&n<=114&&surahRow(n)].filter(Boolean)}
  // "juz 30", "سپاره ۳۰", "page 5", "surah 36"; and the word "surah" before a name
  const k=PLACE.exec(d.replace(/\u200c/g,''));
  if(k){const n=+k[3];return[k[1]?n>=1&&n<=30&&paraRow(n):k[2]?n>=1&&n<leaves.length&&pageRow(n):n>=1&&n<=114&&surahRow(n)].filter(Boolean)}
  const w=plain(q.trim().replace(/^(?:surah|sura|surat|سورت|سوره|سورہ|سورة|سورۃ)[ae]?\s+/i,''));if(!w)return[];
  const bare=t=>t.replace(/^ال/,'');
  return[...ix.surahs.map((x,i)=>[i+1,plain(x[0])]).filter(([s,t])=>t.includes(w)||bare(t).includes(bare(w))||(ALIAS[s]&&plain(ALIAS[s]).includes(w))||LAT[s-1].includes(w.replace(/^al/,''))||LAT[s-1].includes(w)).map(([s])=>surahRow(s)),
    ...ix.paras.map((x,i)=>[i+1,plain(x[0])]).filter(([,t])=>t.includes(w)).map(([j])=>paraRow(j))].slice(0,30);
}
function quranTab(focus){
  const q=el('input',{id:'q',type:'search',autocomplete:'off',enterkeyhint:'search',placeholder:'آیت، سورت یا صفحه ولیکئ','aria-label':'لټون',oninput:list}),find=el('label',{id:'find'},q);find.insertAdjacentHTML('afterbegin',ic('find'));find.append(el('button',{className:'mic','aria-label':'مایک: آیت ووایئ',on:e=>{e.preventDefault();hearSheet()},svg:['mic']}));const g=guideOf('Q');if(g)find.append(g);
  const parts=el('div',{className:'seg',id:'qTabs',role:'tablist'},...[['S','سورتونه'],['P','سپارې'],['M','نښې']].map(([k,t])=>el('button',{role:'tab',id:'part'+k,on:()=>{part_=k;store.set('tq-tab',k);$('q').value='';list()}},t)));
  $('pane').replaceChildren(el('div',{id:'qHead'},find,parts),el('ul',{id:'list'}));list();if(focus)q.focus();
}
let asked='';
function list(more){
  const q=$('q').value,list_=$('list');if(more!==1&&q!==asked)shownHits=40;asked=q;for(const t of'SPM')$('part'+t).setAttribute('aria-selected',!q.trim()&&t===part_);
  const found=q.trim()?search(q):[],inside=q.trim()&&!/^[\d\s:٫،,.-]+$/.test(latin(q))&&!PLACE.test(latin(q).trim())?ayahRows(q.trim()):[];
  const rows=q.trim()?[...found.length&&inside.length?[gh('سورتونه او سپارې')]:[],...found,...inside]:part_==='S'?ix.surahs.map((_,i)=>surahRow(i+1)):part_==='P'?ix.paras.map((_,i)=>paraRow(i+1)):[(()=>{const b=el('div',{});marksView(b);return el('li',{className:'all__'},b)})()];
  list_.replaceChildren(...rows.length?rows:[el('li',{className:'none'},q.trim()?'څه ونه موندل شول. د آیت څو نورې کلمې ولیکئ، یا د مایک تڼۍ ووهئ او ویې وایئ.':'')]);$('pane').scrollTop=0;
}

// ---- the recitation while it runs
let shown='',at_=0;
const placed=()=>P.list.length>1?`${fa(at_+1)} له ${fa(P.list.length)}`:'';
const nowName=it=>(it.m?'معنا: ':'')+aName(it.s,it.a);
function tell(){
  const it=P.q[P.i],live=!!it;$('mini').hidden=!live||G.i>=0;$('tBar').hidden=!live&&G.i<0&&!RA.on;
  if(live)at_=Math.max(0,P.list.findIndex(x=>x[0]===it.s&&x[1]===Math.max(1,it.a)));
  const icon=P.busy?'wait':P.on?'pause':'play';
  lab('dPlay',icon,'',icon==='play');$('dPlay').firstChild.classList.toggle('spin',P.busy);$('dPlay').setAttribute('aria-label',P.on?'ودروئ':live?'دوام ورکړئ':'له دې مخه واورئ');
  put_('mPlay',ic(icon,icon==='play'));$('mPlay').firstChild.classList.toggle('spin',P.busy);$('mPlay').setAttribute('aria-label',P.on?'ودروئ':'دوام ورکړئ');
  stayOn(P.on||G.on);
  meanState();
  if(!live){if(lit.run){lit.run='';lit.word=-1;relight()}shown='';if(P.kind==='try'&&P.rec.id!==S.rec)P.rec=qari(S.rec);backState();if(top_()==='play')shut();listenNow();return}
  const m=$('mOpen');m.firstElementChild.replaceWith(it.m?talkStar():star(P.rec));const[b,s]=m.lastElementChild.children;
  b.textContent=nowName(it);s.textContent=[it.m?talk().name:P.rec.name,placed()].filter(Boolean).join('، ');
  const id=[P.i,it.s,it.a,it.m].join();
  if(id!==shown){shown=id;heardNow(it);moved(it)}
  if(top_()==='play')playState();listenNow();
  lockScreen(nowName(it));if(P.on)tick();
}
async function moved(it){
  lit.run=it.a?it.s+':'+it.a:'';lit.word=-1;runBits=[];const away=under()!=='reader',stay=held||away,mine=shown;
  if(!(it.m&&P.voice==='qm'&&runPage))runPage=ix.ap[it.s-1][Math.max(0,it.a-1)];   // the meaning stays on the page where the ayah ended
  if(S.follow&&!stay&&runPage!==now)jump(runPage,Math.abs(runPage-now)===1);
  held=stay&&runPage!==now;relight();backState();inSight();
  if(it.a)try{const b=await pieces(it.s,it.a);if(shown===mine)runBits=b}catch(e){}
  if(top_()==='play')nowCard();
}
let raf=0;
function tick(){
  cancelAnimationFrame(raf);
  const it=P.q[P.i];if(!P.on||!it)return;
  const[t,d]=pos();$('mini').querySelector('.bar i').style.width=((at_+(d?t/d:0))/Math.max(1,P.list.length)*100)+'%';
  if(it.a&&!it.m&&runBits.length){
    const last=runBits[runBits.length-1][2],count=last[4]-1+last.length-6;let[w,exact]=wordNow();if(!exact)w=Math.floor(w*count);
    const bit=runBits.find(([,,h])=>w>=h[4]-1&&w<h[4]-1+h.length-6);
    if(bit&&bit[0]!==runPage){const with_=now===runPage&&under()==='reader';runPage=bit[0];if(S.follow&&with_)jump(runPage,true);backState()}
    const word=exact&&S.word?w:-1;if(word!==lit.word){lit.word=word;mnWord();highlight(runPage);inSight();zFollow();if(top_()==='play')wordCard()}
  }
  if(top_()==='play'&&!seeking)seekState();
  raf=requestAnimationFrame(tick);
}
const back=el('button',{className:'pill',id:'back',hidden:true,on:()=>{held=false;jump(runPage)}},'د تلاوت صفحې ته');$('foot').prepend(back);
function backState(){back.hidden=!(P.i>=0&&held&&now!==runPage&&!foc&&!choosing&&P.kind!=='try')}


// ---- settings and help
function moreSheet(){
  const set=(k,f)=>v=>{S[k]=v;keep();f&&f(v)};
  inOf('more').replaceChildren(
    el('button',{className:'sw',on:()=>tongueSheet()},el('span',{},'ژبه',el('small',{},TONGUE[LANG][0]))),
    el('button',{className:'sw',on:eyeSheet},el('span',{},'د سترګو ارام',el('small',{},'رنګ، رڼا او د لیک لویوالی'))),
    opt('د معنا او لارښود د لیک اندازه',seg([[.9,'کوچنی'],[1,'منځنی'],[1.2,'لوی'],[1.45,'ډېر لوی']],S.z,set('z',sized),'د لیک اندازه')),
    ...real([PACK?.mine&&opt('د لارښود غږ',seg([['me','د اپ د جوړوونکي'],['old','پخوانی غږ']],S.gv==='old'?'old':'me',guideVoice,'د لارښود غږ'))]),
    toggle('صفحه دې له تلاوت سره واوړي','',S.follow,set('follow')),
    toggle('هغه کلمه دې روښانه شي چې لوستل کېږي','د هغو قاریانو لپاره چې «کلمه په کلمه» ورسره لیکل شوي دي',S.word,set('word',()=>{lit.word=-1;relight()})),
    toggle('د دعاګانو ټکی په ټکی معنا','',S.ww,set('ww')),
    el('button',{className:'sw',on:help},el('span',{},'د اپ کارول')),el('button',{className:'sw',on:sources},el('span',{},'سرچینې او مننه')),el('button',{className:'sw',on:PRIVACY},el('span',{},'ستاسو محرمیت')));
  lift('more');
}
const sized=()=>{for(const x of['body','mean'])$(x).style.setProperty('--z',S.z);if(ix)mnAgain()},sizeOn=()=>{const o=[.9,1,1.2,1.45];S.z=o[(o.indexOf(S.z)+1)%4];keep();sized()};
function notice(t,...k){$('notice').querySelector('h2').textContent=t;inOf('notice').replaceChildren(...real(k));lift('notice')}
const paras=l=>l.flatMap(([a,...b])=>[el('h3',{},a),el('p',{},...b)]);
const PRIVACY=()=>notice('ستاسو محرمیت',...paras([
  ['موږ ستاسو معلومات نه ټولوو','په دې اپ کې حساب، اعلانونه او څارنه نشته. نښې، تنظیمات، د ختم پلان او ساتل شوي غږونه یوازې ستاسو په موبایل کې دي.'],
  ['حفظ','ستاسو د حفظ پلان، تېروتنې او ثبت شوی غږ یوازې په همدې موبایل کې دي.'],
  ['ځای','د لمانځه وختونو او قبلې لپاره ستاسو ځای یوازې په موبایل کې حسابېږي او چا ته نه لېږل کېږي.'],
  ['مایک','د تلاوت د مایک غږ په خپله موبایل کې پېژندل کېږي. که «بې ډاونلوډه» مایک وټاکئ، غږ د موبایل یا براوزر د غږپېژندنې خدمت ته ځي.'],
  ['غږونه','تلاوت او د معنا غږ له انټرنېټه راځي، له هغو سایټونو چې په سرچینو کې لیکل شوي. دا سایټونه د هر ویب سایټ په څېر ستاسو د انټرنېټ پته ویني.']]));
function sources(){
  notice('سرچینې او مننه',...paras([
    ['تلاوتونه','د نوموړو قاریانو تلاوتونه پرته له بدلونه غږېږي. سرچینې: ',link('https://mp3quran.net','mp3quran.net'),' · ',link('https://quran.com','quran.com'),' · ',link('https://everyayah.com/','everyayah.com'),'. د کلمو وختونه: ',link('https://github.com/cpfair/quran-align','quran-align'),' (CC BY 4.0).'],
    ['د معنا غږونه','پښتو: عمر خطاب، د قیام الدین کشاف ژباړه. فارسي او انګلیسي: QuranEnc.com. اردو: شمشاد علي خان. سرچینې: ',link('https://pushtodictionary.com','Pushto Dictionary'),' · ',link('https://quranenc.com','QuranEnc.com'),' · ',link('https://everyayah.com/','everyayah.com'),'.'],
    ['لیکلې معناوې','پښتو او انګلیسي: د رواد الترجمة مرکز. دري: مولوي محمد انور بدخشاني. اردو: مولانا فتح محمد جالندهري. سرچینې: ',link('https://quranenc.com','QuranEnc.com'),' · ',link('https://tanzil.net','Tanzil.net'),' · ',link('https://github.com/fawazahmed0/quran-api','quran-api'),'.'],
    ['د قرآن نسخې','د مدینې، ورش، قالون، دوري او شعبه مصحفونه د مدینې منورې د ملک فهد د قرآن کریم د چاپ مرکز دي او وړیا خپرول یې اجازه لري. د مخونو کرښې او د آیتونو ځایونه: ',link('https://github.com/quran-ws/quran-svg','quran-svg'),' (CC BY 4.0). د آیتونو متن او شمېر: ',link('https://github.com/thetruetruth/quran-data-kfgqpc','quran-data-kfgqpc'),'. تلاوتونه او راډیو: ',link('https://mp3quran.net','mp3quran.net'),'.'],
    ['د معنا نورې ژبې','د هرې ژباړې د ژباړن نوم او سرچینه د معنا لاندې لیکل شوي دي. متنونه پرته له بدلونه دي: ',link('https://quranenc.com','QuranEnc.com'),' · ',link('https://tanzil.net','Tanzil.net'),' · ',link('https://github.com/fawazahmed0/quran-api','quran-api'),'.'],
    ['تشریح','المختصر في التفسیر، د قرآني تفسیر مرکز. په اردو کې تفسیر ابن کثیر. سرچینې: ',link('https://quranenc.com','QuranEnc.com'),' · ',link('https://github.com/spa5k/tafsir_api','tafsir_api'),'.'],
    ['ټکی په ټکی','پښتو معنا او د انګلیسي کلمو قاموس Claude برابر کړي دي، خو لا کوم عالم نه دي کتلي. فارسي، اردو او انګلیسي: ',link('https://quranwbw.com','QuranWBW.com'),' · ',link('https://qul.tarteel.ai','QUL'),'.'],
    ['د لارښود غږ','په پښتو، دري او انګلیسي کې د دې اپ د جوړوونکي غږ دی. کمپیوټر د هغه له خپل ثبت شوي غږ څخه جوړ کړی، د هغه په اجازه: ',link('https://github.com/bshall/knn-vc','kNN-VC'),' (MIT). اصلي ویل هم د کمپیوټر دي. پښتو: ',link('https://elevenlabs.io','ElevenLabs'),'. انګلیسي او اردو: ',link('https://huggingface.co/hexgrad/Kokoro-82M','Kokoro'),'. دري: ',link('https://huggingface.co/mah92/Musa-FA_EN-Matcha-TTS-Model','Musa'),'. متن یې Claude لیکلی دی.'],
    ['د دعاګانو غږ','د حصن المسلم عربي دعاګانې یوه انسان ویلې دي. سرچینه: ',link('https://www.hisnmuslim.com','hisnmuslim.com'),'.'],
    ['د تجوید درسونه','قاعدې د تحفة الاطفال او المقدمة الجزریة له مخې دي. د کلمو غږ د محمود خلیل الحصري له ښوونیز مصحف څخه دی. د قاعدو پرتله: ',link('https://tajweed.quranpedia.net','quranpedia.net'),'.'],
    ['د آیت مایک','تلاوت په خپله په موبایل کې پېژندل کېږي. وسیله: ',link('https://github.com/yazinsai/tilawa','Tilawa'),' (MIT). د لټون متن: ',link('https://tanzil.net','Tanzil.net'),'.'],
    ['لمونځ، اودس او نور احکام','د حنفي مذهب له دوو کتابونو څخه: نور الایضاح او مختصر القدوري. نسب له صحیح البخاري څخه. د دعاګانو عربي متن له حصن المسلم څخه. لیکنه او ژباړې Claude برابرې کړې دي، خو لا کوم عالم نه دي کتلې. د خپل ځانګړي حالت لپاره له عالم وپوښتئ. عربي متنونه: ',link('https://github.com/OpenITI','OpenITI'),'.'],
    ['احادیث','عربي متن، بابونه او انګلیسي ژباړه د Sunnah.com متن دی: ',link('https://www.npmjs.com/package/hadith-collections','hadith-collections'),'. اردو ژباړه او د محدثینو حکمونه: ',link('https://github.com/fawazahmed0/hadith-api','hadith-api'),'. عربي متن له دې نسخې سره پرتله شوی: ',link('https://github.com/mhashim6/Open-Hadith-Data','Open-Hadith-Data'),' (ODbL). پښتو ژباړه، معنا او درسونه د Claude (مصنوعي ځیرکتیا) کار دی، له عربي متن څخه، عالم لا نه دي کتلي. د برخو نومونه هم Claude ژباړلي دي. دري ژباړه، شرحه او درسونه، او د موضوعاتو د احادیثو عربي متن: ',link('https://hadeethenc.com','HadeethEnc.com'),' (دري 1.30.0)، پرته له بدلونه.'],
    ['ورته آیتونه','د حافظانو لپاره راټول شوي دي، د قاري ادریس العاصم د کار پر بنسټ: ',link('https://github.com/Waqar144/Quran_Mutashabihat_Data','Quran_Mutashabihat_Data'),' (CC0).'],
    ['د لمانځه وختونه','د خپل جومات له وخت سره یې پرتله کړئ. وسیله: ',link('https://github.com/batoulapps/adhan-js','adhan-js'),' (MIT).'],
    ['لیکبڼې','Vazirmatn، Amiri، Noto Nastaliq Urdu (SIL Open Font License).']]));
}
function help(){
  notice('د اپ کارول',...paras([
    ['لوستل','صفحه په ګوته واړوئ. په دوو ګوتو، یا دوه ځله پرله‌پسې په ټکولو، صفحه لویه کړئ. د سورت پر نوم ګوته کېږدئ چې بل سورت یا صفحه ولټوئ.'],
    ['یو آیت','پر آیت ګوته کېږدئ: معنا، هماغه یو آیت، له هماغه ځایه روان تلاوت، یا نښه.'],
    ['اورېدل','د «اورېدل» په برخه کې قاري وټاکئ او پر سورت ګوته کېږدئ. د زړه په تڼۍ سورت خوښولی شئ. د ښکته غشي په تڼۍ یې په موبایل کې ساتلی شئ، چې بې انټرنېټه هم وغږېږي.'],
    ['پلېر','د لاندې غږ پر کرښه ګوته کېږدئ: آیت، معنا، ۱۰ ثانیې شاته او مخکې، تکرار، چټکتیا او د خوب ټایمر.'],
    ['ژبې','د اپ ژبه په تنظیماتو کې بدلوئ: پښتو، دري، اردو او انګلیسي. د معنا ژبه په «معنا» او «غږ» کې جلا هم ټاکلی شئ.'],
    ['معنا','د «معنا» مخ د سورت ټول آیتونه پرله پسې ښيي. د «ژبې» په تڼۍ کې تر درېیو ژبو پورې یوځای وټاکئ، لکه پښتو او انګلیسي. پر آیت ګوته کېږدئ: غږ، کلمې، تشریح، نښه او شریکول.'],
    ['نښې','دوې نښې درته یادوي چې تر کومه ځایه مو لوستلي: یوه د تلاوت، بله د ترجمې. له «زما نښې» چې دوام ورکړئ، نښه پخپله درسره مخکې ځي. نور آیتونه او صفحې په رنګ او یادښت ساتلی شئ.'],
    ['د حافظانو برخه','حفظ شوې سپارې او د ورځې سبق وټاکئ. اپ هره ورځ نوی سبق، د تېرو ورځو سبق او دور درته راوړي. ټکي پټوي، تاسو یې له یاده وایئ، او اپ یې درسره ګوري.'],
    ['احادیث','په شپږو کتابونو کې هره کلمه یا شمېره ولټوئ. د حدیث پر حکم ګوته کېږدئ چې د محدثینو نظر وګورئ.'],
    ['د ختم پلان','ورځې وټاکئ. اپ هره ورځ ستاسو برخه ښيي او لوستل شوی مخ پخپله شمېري.'],
    ['شریکول','د آیت د معنا په پاڼه کې د شریکولو تڼۍ ووهئ، نو آیت او معنا یې په ښکلي انځور کې لېږلی شئ.'],
    ['د آیت لټون','په لټون کې د آیت یوه یا څو کلمې په عادي لیک ولیکئ. زور او زېر ته اړتیا نشته، او د املا وړې تېروتنې هم پروا نه لري.'],
    ['د تجوید درسونه','په کور کې «تجوید زده کړئ» ووهئ. پر کلمه ګوته کېږدئ چې قاري یې ووایي. «په ما پسې ووایئ» ستاسو د ویلو لپاره وخت پرېږدي.'],
    ['مایک','د مایک تڼۍ ووهئ او تلاوت وکړئ، یا د قاري غږ ورته ونیسئ. اپ هماغه آیت پرانیزي.'],
    ['د سترګو ارام','د سترګې په تڼۍ کې د مخ رنګ، رڼا او لوی لیک وټاکئ.'],
    ['اورېدل پر ځای د لوستلو','د غږ تڼۍ هماغه برخه درته لولي. «ټول واورئ» ټوله موضوع له پیله تر پایه لولي.'],
    ['ټاکلي آیتونه','«ټاکل» ووهئ او پر یوه یا ډېرو آیتونو ګوته کېږدئ. که پر یوه آیت ګوته ونیسئ، له وروستي ټاکلي آیت څخه تر هغه پورې ټول ټاکل کېږي.'],
    ['بې انټرنېټه','لوستل، معنا، لمونځ او دعاګانې له لومړي ځل وروسته بې انټرنېټه هم کار کوي. غږ انټرنېټ غواړي، که مو سورت په موبایل کې نه وي ساتلی.']]));
}

// ---- light that is easy on the eyes: a calm cream page, the original colours, or night; and a veil that dims the screen
const dusk=matchMedia('(prefers-color-scheme:dark)');
const LOOK=[['auto','اتومات','ورځ ارام، شپه تیاره'],['calm','ارام','کریم کاغذ، نرم رنګونه'],['day','اصلي','د کتاب روښانه رنګونه'],['night','شپه','تور مخ']];
function theme(){
  night=S.theme==='night'||S.theme==='auto'&&dusk.matches;const calm=!night&&S.theme!=='day';pal=night?NIGHT:calm?CALM:DAY;
  root.dataset.theme=night?'dark':calm?'calm':'light';store.set('tq-night',night?1:0);
  if(ix){tint();for(const n of[now,now+1,now-1])draw(n);if(ED.B){EZ.off();edShow(ED.now)}if(under()==='home')home();else if(under()==='topic')topicAgain();else mnAgain();if(top_()==='play'&&P.i>=0)nowCard()}
}
dusk.addEventListener('change',()=>{if(S.theme==='auto')theme()});
const veil=()=>{$('veil').style.opacity=S.dim/100;$('veil').hidden=!S.dim};
function setBig(v){S.big=big=v;keep();if(!ix)return;for(const l of leaves)if(l){l.key='';l.cells=null}fit();show(now);jump(now)}
function eyeSheet(){
  const look=el('div',{className:'looks',role:'radiogroup','aria-label':'د مخ رنګ'},...LOOK.map(([k,t,sub])=>el('button',{role:'radio','aria-checked':String(S.theme===k),on:e=>{for(const b of look.children)b.setAttribute('aria-checked',b===e.currentTarget);S.theme=k;keep();theme()}},el('i',{className:'k-'+k},'الٓمّٓ'),el('b',{},t),el('small',{},sub))));
  const size=el('div',{className:'sizes',role:'radiogroup','aria-label':'د لیک لویوالی'},...[[0,'ټول مخ'],[1,'لوی لیک'],[2,'ډېر لوی']].map(([v,t],i)=>el('button',{role:'radio','aria-checked':String(big===v),on:e=>{for(const b of size.children)b.setAttribute('aria-checked',b===e.currentTarget);setBig(v)}},el('i',{css:`font-size:${[20,30,42][i]}px`},'بِسْمِ'),el('b',{},t))));
  const dim=el('input',{type:'range',min:0,max:60,step:5,value:60-S.dim,'aria-label':'رڼا',oninput:e=>{S.dim=60-e.target.value;keep();veil()}});
  inOf('eye').replaceChildren(opt('د مخ رنګ',look),opt('د لیک لویوالی',size),opt('رڼا',el('div',{className:'light'},el('span',{svg:'moon'}),dim,el('span',{svg:'sun'}))),
    toggle('د سترګو د ارام یادونه','په هرو ۲۰ دقیقو کې: ۲۰ ثانیې لرې وګورئ',S.rest,v=>{S.rest=v;keep();readFor=0}));
  lift('eye');
}
// after twenty minutes of reading, remind to look away for a moment
let readFor=0;setInterval(()=>{if($('mini')&&P.sleep&&top_()==='play')playState();if(document.hidden||under()!=='reader')return;readFor+=30;if(S.rest&&readFor>=1200){readFor=0;says('سترګې مو ستړې دي؟ ۲۰ ثانیې لرې وګورئ.',7000)}},3e4);
// the screen stays on while something is recited
let lamp=null;async function stayOn(on){try{if(on&&!lamp&&!document.hidden){lamp=await navigator.wakeLock?.request('screen');lamp?.addEventListener('release',()=>lamp=null)}else if(!on&&lamp){const l=lamp;lamp=null;await l.release()}}catch(e){}}

// ---- buttons
for(const b of document.querySelectorAll('[data-x]')){b.innerHTML=ic('x')}
for(const b of document.querySelectorAll('.sheet [data-x]'))b.onclick=shut;
$('ayahCard').querySelector('[data-x]').onclick=()=>touch();$('selCard').querySelector('[data-x]').onclick=()=>choose(false);
put_('bBack',ic('right'));put_('tBack',ic('right'));for(const b of document.querySelectorAll('[data-down]'))b.innerHTML=ic('chev');put_('tSize',ic('size'));put_('bEye',ic('eye'));$('bEye').onclick=eyeSheet;put_('mX',ic('x'));put_('mNext',ic('next'));
lab('dHome','home','کور');lab('dSel','select','ټاکل');lab('dMean','book','معنا');lab('dSound','sound','غږ');
lab('aMean','book','معنا');lab('aOne','play','دا آیت',1);lab('aOn','on','له دې ځایه',1);lab('aSel','select','ټاکل');lab('sClear','bin','پاکول');timesState();
$('bBack').onclick=$('tBack').onclick=close_;$('dHome').onclick=()=>toHome('H');$('where').onclick=()=>{toHome('Q');home(true)};$('bSave').onclick=()=>{if(now<2||now>LAST)return says('په دې صفحه کې آیت نشته');firstOn(now).then(k=>markSheet(...k,now),lost)};
$('tSize').onclick=sizeOn;
$('dSel').onclick=()=>choose(!choosing);$('dSound').onclick=()=>P.i>=0?playSheet():pickSheet();
$('dMean').onclick=async()=>{if(now<2||now>LAST)return says('په دې صفحه کې آیت نشته');const it=P.q[P.i];let h;try{h=(await pageData(now)).h}catch(e){return lost()}if(it&&it.a&&h.some(x=>x[2]===it.s&&x[3]===it.a))meaning(it.s,it.a);else meaning(h[0][2],h[0][3],{quiet:1})};
$('dPlay').onclick=()=>{if(P.on)return pause();if(P.i>=0)return resume();wake();held=false;playFrom(now)};
$('mPlay').onclick=()=>P.on?pause():resume();$('mX').onclick=halt;$('mNext').onclick=()=>hop(1);$('mOpen').onclick=()=>playSheet();
$('aOne').onclick=()=>{const f=foc;touch();playOne(...f)};$('aOn').onclick=()=>{const f=foc;touch();playOn(...f)};$('aMean').onclick=()=>meaning(...foc);$('aSel').onclick=()=>{const f=foc;choose(true);pick(...f)};$('aSave').onclick=()=>markSheet(...foc);
$('sGo').onclick=()=>playKeys(selKeys());$('sTimes').onclick=()=>{const o=[1,2,3,5,0];P.all=S.all=o[(o.indexOf(P.all)+1)%o.length];keep();timesState()};$('sClear').onclick=()=>{lit.sel.clear();anchor=null;chosen()};
$('scrim').onclick=shut;
book.addEventListener('scroll',()=>{clearTimeout(settling);settling=setTimeout(()=>{if(!ix||under()!=='reader')return;const n=Math.round(Math.abs(book.scrollLeft)/book.clientWidth)+1;if(n!==now&&leaves[n])show(n)},70)},{passive:true});
addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(top_()==='reader'&&foc)touch();else if(top_()==='reader'&&choosing)choose(false);else close_();return}
  if(top_()!=='reader'||/INPUT|SELECT/.test(e.target.tagName))return;
  if(e.key==='ArrowLeft'){e.preventDefault();jump(now+1,true)}else if(e.key==='ArrowRight'){e.preventDefault();jump(now-1,true)}
  else if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();$('dPlay').click()}
});
let turnT=0;new ResizeObserver(()=>{if(!leaves.length)return;clearTimeout(turnT);turnT=setTimeout(()=>{zOff();jump(now)},90)}).observe(book);
addEventListener('hashchange',()=>{if(history.state)return;try{history.replaceState({n:++deep},'',location.href)}catch(e){}const m=/^#page-(\d+)$/.exec(location.hash);if(m&&+m[1]!==now)goTo(+m[1])});

// ---- start
async function start_(){
  const fresh=!history.state;try{history.replaceState({n:0},'',location.href)}catch(e){}
  big=+S.big||0;theme();sized();veil();tell();setTab('H');
  const bar=$('load').querySelector('i');
  try{
    ix=await load('data/index.json');bar.style.width='30%';glyph=await load('data/glyphs.json');bar.style.width='100%';
    const f=document.createDocumentFragment();
    for(let n=1;n<ix.where.length;n++){const d=el('div',{className:'leaf'});leaves[n]={el:d,key:''};f.append(d)}
    book.classList.remove('wait');book.replaceChildren(f);
    const m=/^#page-(\d+)$/.exec(location.hash),was=+store.get('tq-page');
    jump(m&&fresh?+m[1]:was||2);if(!was&&!(m&&fresh))store.set('tq-page','');
    if(m&&fresh){stack=['home','reader'];paint()}else{stack=['home'];arrive()}
    if(!window.LANG_)tongueSheet(1);setTimeout(()=>{packAsk();if(S.bell)bells()},4e3);
  }catch(e){$('load').replaceChildren('قرآن کریم رانغی. ',el('button',{className:'pill',on:()=>location.reload()},'بیا هڅه وکړئ'))}
}
