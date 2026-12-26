// The Quran as it is printed for other countries: five mushafs of the King Fahd Complex, drawn from their own outlines, each with reciters of the same reading.
'use strict';
const EDS=[ // id, name, the reading, where it is read, colour, reciters [timing id, folder, name]
  {id:'afg',n:'افغان مصحف',r:'حفص له عاصم څخه',w:'افغانستان، پاکستان، هند، بنګله دېش',c:'g'},
  {id:'hafs',n:'مدني مصحف',r:'حفص له عاصم څخه',w:'سعودي عربستان، مصر، شام، عراق، ترکیه او د نړۍ ډېر هېوادونه',c:'y'},
  {id:'warsh',n:'د ورش مصحف',r:'ورش له نافع څخه',w:'مراکش، الجزایر، موریتانیا، سینیګال، مالي، نایجر',c:'b',q:RAW([[120,'mahmoud-husary/r3','محمود خلیل الحصري'],[52,'abdulbasit-abdulsamad/r2','عبدالباسط عبدالصمد'],[80,'omar-kazabri/r1','عمر القزابري'],[16,'laayoun-kouchi/r1','العیون الکوشي'],[14,'yassen-jazairi/r1','یاسین الجزائري'],[27,'rachid-belalia/r1','رشید بلعالیة']])},
  {id:'qalon',n:'د قالون مصحف',r:'قالون له نافع څخه',w:'لیبیا، تونس',c:'l',q:RAW([[270,'mahmoud-husary/r5','محمود خلیل الحصري'],[75,'ali-hudhaifi/r2','علي الحذیفي'],[208,'dokali-alim/r1','الدوکالي محمد العالم'],[212,'tareq-daawob/r1','طارق دعوب'],[274,'muhammad-abusnaina/r1','محمد ابو سنینة'],[199,'ahmad-tarabulsi/r1','احمد الطرابلسي']])},
  {id:'douri',n:'د دوري مصحف',r:'دوري له ابو عمرو څخه',w:'سوډان، چاډ او د ختیځې افریقا ځینې سیمې',c:'o',q:RAW([[269,'mahmoud-husary/r4','محمود خلیل الحصري'],[138,'noreen-siddiq/r1','نورین محمد صدیق'],[211,'fateh-zubair/r1','الفاتح محمد الزبیر'],[129,'muftah-saltani/r1','مفتاح السلطني']])},
  {id:'shubah',n:'د شعبه مصحف',r:'شعبه له عاصم څخه',w:'د قراءتونو زده کوونکو ته',c:'p',q:RAW([[305,'ali-hudhaifi/r3','علي الحذیفي'],[276,'ahmad-deeban/r2','احمد دیبان']])}
];
const edOf=id=>EDS.find(e=>e.id===id),edQ=e=>e.q||QARI.filter(q=>q.style!=='t').map(q=>[q.mp[0],q.mp[1],q.name,q.style]);
const arD=n=>String(n).replace(/\d/g,d=>RAW('٠١٢٣٤٥٦٧٨٩')[d]);
// ---- files that never change: kept on the phone after the first time
const FARV='?1',farBase=()=>window.Capacitor?.isNativePlatform?.()?'https://ahmadzaisv.github.io/quran/':'';
const farUrl=p=>new URL(farBase()+p+FARV,location.href).href;
async function farGet(p){
  const u=farUrl(p);let c=null;try{c=await caches.open('quran-ed-1');const r=await c.match(u);if(r)return r}catch(e){c=null}
  const r=await fetch(u);if(!r.ok)throw Error(r.status);if(c)try{await c.put(u,r.clone())}catch(e){}return r;
}
const inflate=async r=>new Response((await r.blob()).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
// ---- the outlines
function edPath(v,o,U){
  const P=new Path2D;let x=0,y=0;const d=()=>{const b=v.getInt8(o++);if(b!==-128)return b;const w=v.getInt16(o,true);o+=2;return w};
  for(;;){
    const h=v.getUint8(o++),k=h>>6,n=h&63;if(k===3){if(!n)return[P,o];P.closePath();continue}
    for(let i=0;i<n;i++)if(k===1){const a=x+=d(),b=y+=d(),c=x+=d(),e=y+=d(),f=x+=d(),g=y+=d();P.bezierCurveTo(a/U,b/U,c/U,e/U,f/U,g/U)}else{x+=d();y+=d();k?P.lineTo(x/U,y/U):P.moveTo(x/U,y/U)}
  }
}
function edSyms(b){const v=new DataView(b),out=[];let o=1;for(let i=v.getUint8(0);i;i--){const U=v.getInt16(o,true),f=v.getUint8(o+2);const[p,e]=edPath(v,o+3,U);out.push([p,f]);o=e}return out}
function edInk(b){ // {m: ayah marks [sign, a,b,c,d,e,f], w: writing [path, rule]}
  const v=new DataView(b),m=[],w=[];let o=1;for(let i=v.getUint8(0);i;i--){const k=v.getUint8(o++),t=[];for(let j=0;j<6;j++,o+=4)t.push(v.getFloat32(o,true));m.push([k,t])}
  for(let f;f=v.getUint8(o++);){const[p,e]=edPath(v,o,12);w.push([p,f]);o=e}return{m,w};
}
const edBooks={};
const edBook=id=>edBooks[id]??=Promise.all([farGet(`data/ed/${id}/ix.json`).then(r=>r.json()),farGet(`data/ed/${id}/sym.bin`).then(r=>r.arrayBuffer())]).then(([x,s])=>({...x,id,sy:edSyms(s),ink:new Map}),e=>{delete edBooks[id];throw e});
function edPage(B,n){ // the outlines of a page; a few are kept at hand
  let p=B.ink.get(n);if(p)return p;p=farGet(`data/ed/${B.id}/${String(n).padStart(3,'0')}.gz`).then(inflate).then(edInk);B.ink.set(n,p);p.catch(()=>B.ink.delete(n));
  if(B.ink.size>7)B.ink.delete(B.ink.keys().next().value);return p;
}
const EW=369,EH=606,EPAGES=604;
// where the writing lies on the paper: the first two pages stand large in the middle
function edLay(B,n){if(n>2)return[1,12,30];const[x,y,X,Y]=B.b[n-1],f=Math.min(300/(X-x),480/(Y-y));return[f,EW/2-(x+X)/2*f,EH/2-(y+Y)/2*f]}
const edSurahs=(B,n)=>[...new Set(B.p[n-1].map(r=>r[0]))],edJuz=(B,n)=>{let k=0;B.j.forEach((x,i)=>{if(x[2]<n||x[2]===n)k=i});return k+1};
async function edCanvas(B,n,w,d=ratio()){
  const I=await edPage(B,n),h=w*EH/EW,cv=document.createElement('canvas'),k=w/EW*d,P=pal,c=cv.getContext('2d'),[f,dx,dy]=edLay(B,n);
  cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv.style.width=w+'px';cv.style.height=h+'px';cv.setAttribute('role','img');cv.setAttribute('aria-label','صفحه '+fa(n));
  c.fillStyle=P.cream;c.fillRect(0,0,cv.width,cv.height);c.scale(k,k);
  c.strokeStyle=P.gold;c.lineWidth=1.6;round(c,4,22,EW-8,EH-44,7);c.stroke();c.lineWidth=.6;round(c,7,25,EW-14,EH-50,5);c.stroke();
  const band=(y,h)=>{c.fillStyle=P.hl;round(c,12,y,EW-24,h,9);c.fill();c.strokeStyle=P.gold;c.lineWidth=.8;c.stroke()};if(n<3)band(dy+(B.b[n-1][1]-6)*f,38*f);for(const[,l]of B.h[n]||[]){const y=dy+(l-1)*550/15+10;band(y,Math.min(36,EH-28-y))}       // the band behind the name of a surah
  c.fillStyle=P.mid;c.textBaseline='middle';c.direction='rtl';c.font='12.5px Amiri,serif';c.textAlign='right';c.fillText(RAW('سورة ')+ix.surahs[edSurahs(B,n)[0]-1][0],EW-12,11.5);c.textAlign='left';c.fillText(RAW('الجزء ')+arD(edJuz(B,n)),12,11.5);
  c.textAlign='center';c.font='13px Amiri,serif';c.fillText(arD(n),EW/2,EH-9.500);
  c.translate(dx,dy);c.scale(f,f);c.fillStyle=P.c0;for(const[p,r]of I.w)c.fill(p,r===1?'evenodd':'nonzero');
  for(const[k_,t]of I.m){c.save();c.transform(...t);const[p,r]=B.sy[k_];c.fillStyle=P.c1;c.fill(p,r===1?'evenodd':'nonzero');c.restore()}
  return cv;
}
// ---- what is remembered: the edition in use, the page of each, marks and reciters
const edMem=Object.assign({id:'',at:{},marks:[],q:{}},(()=>{try{return JSON.parse(store.get('tq-ed'))||{}}catch(e){return{}}})()),edKeep=()=>store.set('tq-ed',JSON.stringify(edMem));

// ---- the reader
const EB=$('eBook'),ED={B:null,now:1,L:[],foc:null,key:'',t:0};
const edFit=()=>Math.floor(EB.clientHeight<430&&EB.clientWidth>EB.clientHeight?Math.min(EB.clientWidth-24,640):Math.min(EB.clientWidth,EB.clientHeight*EW/EH)),edKey=()=>ED.B?.id+edFit()+pal.cream;
async function edOpen(id,n,mark_){
  if(id==='afg')return goTo(n||+store.get('tq-page')||2);
  shut();const E=edOf(id);if(top_()!=='edn')stack.includes('edn')?stack.length=stack.indexOf('edn')+1:stack.push('edn');paint();
  if(ED.B?.id!==id){epStop();ED.B=null;ED.foc=null;EB.replaceChildren(el('p',{className:'none'},'لوستل کېږي…'));$('eWhere').replaceChildren(el('b',{},E.n),el('span',{},E.r))}
  try{const B=await edBook(id);if(under()!=='edn')return;
    if(ED.B!==B){ED.B=B;ED.L=[];const f=document.createDocumentFragment();for(let i=1;i<=EPAGES;i++){const d=el('div',{className:'leaf'});ED.L[i]={el:d,key:''};f.append(d)}EB.replaceChildren(f)}
    edMem.id=id;edKeep();edJump(n||edMem.at[id]||1);if(mark_)edTouch(...mark_);
  }catch(e){if(under()==='edn')EB.replaceChildren(el('p',{className:'none'},'دا نسخه رانغله. انټرنېټ وګورئ او بیا هڅه وکړئ.'),el('button',{className:'pill',css:'margin:0 auto',on:()=>edOpen(id,n,mark_)},'بیا هڅه وکړئ'))}
}
async function edDraw(n){
  const l=ED.L[n],B=ED.B;if(!l||l.busy||l.key===edKey())return;const k=edKey();l.busy=1;
  try{const cv=await edCanvas(B,n,edFit());if(ED.B!==B)return;const ov=el('div',{className:'over'}),box=el('div',{className:'page'},cv,ov);if(EZ.at===l)EZ.off();l.el.replaceChildren(box);l.key=k;l.cv=cv;l.ov=ov;l.box=box;cv.onclick=e=>edTap(n,e);edLight(n)}
  catch(e){if(ED.B===B){l.el.replaceChildren(el('p',{className:'none'},'صفحه رانغله.'),el('button',{className:'pill',on:()=>edDraw(n)},'بیا هڅه وکړئ'));l.key=''}}
  l.busy=0;if(l.key&&l.key!==edKey())edDraw(n);
}
function edShow(n){
  const B=ED.B;if(!B)return;if(EZ.at&&EZ.at!==ED.L[n])EZ.off();ED.now=n;edMem.at[B.id]=n;clearTimeout(ED.t);ED.t=setTimeout(edKeep,400);
  $('eWhere').replaceChildren(el('b',{},sName(edSurahs(B,n)[0])),el('span',{},`${edOf(B.id).n}، سپاره ${fa(edJuz(B,n))}، صفحه ${fa(n)}`));edMarkState();
  for(const m of[n,n+1,n-1,n+2])if(m>0&&m<=EPAGES)edDraw(m);
  ED.L.forEach((l,m)=>{if(l&&Math.abs(m-n)>3&&l.key){l.el.replaceChildren();l.key='';l.cv=l.ov=l.box=null}});
}
function edJump(n,soft){n=Math.max(1,Math.min(EPAGES,n|0));if(EZ.at&&n!==ED.now)EZ.off();ED.L[n].el.scrollIntoView({behavior:soft&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant',inline:'center',block:'nearest'});if(!soft)edShow(n)}
{let t=0;EB.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(()=>{if(!ED.B||!EB.clientWidth)return;const n=Math.round(Math.abs(EB.scrollLeft)/EB.clientWidth)+1;if(n!==ED.now)edShow(n)},90)},{passive:true})}
new ResizeObserver(()=>{if(ED.B&&EB.clientWidth&&under()==='edn'){EZ.off();edJump(ED.now)}}).observe(EB);
EB.addEventListener('keydown',e=>{const d={ArrowLeft:1,ArrowRight:-1,PageDown:1,PageUp:-1}[e.key];if(d&&ED.B){e.preventDefault();edJump(ED.now+d,1)}});
// the lines of an ayah on this page, in parts of the paper
const edBits=(B,n,s,a)=>{const r=B.p[n-1].find(r=>r[0]===s&&r[1]===a),[f,dx,dy]=edLay(B,n),o=[];if(r)for(let i=2;i<r.length;i+=4){const x=Math.max(-3,r[i]/2),e=Math.min(348,(r[i]+r[i+2])/2);o.push([(x*f+dx)/EW,(r[i+1]/2*f+dy)/EH,(e-x)*f/EW,r[i+3]/2*f/EH])}return o};
function edLight(n){
  const l=ED.L[n],B=ED.B;if(!l?.ov)return;const out=[],put=(cls,k)=>{if(k)for(const[x,y,w,h]of edBits(B,n,...k))out.push(el('i',{className:cls,css:`left:${x*100}%;top:${y*100}%;width:${w*100}%;height:${h*100}%`}))};
  put('foc',ED.foc);if(EP.now&&EP.id===B.id)put('run',EP.now);l.ov.replaceChildren(...out);
}
const edRelight=()=>{for(const n of[ED.now-1,ED.now,ED.now+1])edLight(n)};
function edTap(n,e){
  if(Date.now()-EZ.quiet<250)return;const r=ED.L[n].cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,B=ED.B;
  const h=B.p[n-1].find(q=>edBits(B,n,q[0],q[1]).some(b=>x>=b[0]-.01&&x<=b[0]+b[2]+.01&&y>=b[1]&&y<=b[1]+b[3]));
  h&&!(ED.foc&&ED.foc[0]===h[0]&&ED.foc[1]===h[1])?edTouch(h[0],h[1]):edTouch();
}
function edTouch(s,a){ED.foc=s?[s,a]:null;$('eCard').hidden=!s;$('eDock').hidden=!!s;if(s)$('eCard').querySelector('b').textContent=aName(s,a);edRelight()}
const edPageOf=(B,s,a)=>{for(let n=B.s[s-1];n<=EPAGES;n++)if(B.p[n-1].some(r=>r[0]===s&&r[1]===a))return n;return B.s[s-1]};
const edCommon=(B,s,a)=>B.m[s]?.[a-1]||[a,a];                       // the same ayah in the count of the meanings
function edMean(k){const B=ED.B;if(!B)return;const r=B.p[ED.now-1][0],[s,a]=k||ED.foc||[r[0],r[1]];epPause();meaning(s,edCommon(B,s,a)[0])}
const edBack=(B,s,a)=>{const i=(B.m[s]||[]).findIndex(r=>a>=r[0]&&a<=r[1]);return[s,i<0?Math.min(a,B.n[s-1]):i+1]};   // and back again
const edMarked=(id,n)=>edMem.marks.some(m=>m[0]===id&&m[1]===n);
function edMarkState(){const on=ED.B&&edMarked(ED.B.id,ED.now);put_('eSave',ic('save',on));$('eSave').setAttribute('aria-pressed',!!on)}
function edMark(){const id=ED.B?.id,n=ED.now;if(!id)return;const had=edMarked(id,n);edMem.marks=had?edMem.marks.filter(m=>!(m[0]===id&&m[1]===n)):[[id,n],...edMem.marks].slice(0,60);edKeep();edMarkState();says(had?'نښه لرې شوه':'په نښو کې وساتل شو')}
// ---- surahs, parts, marks
function edList(k='S'){
  const B=ED.B;if(!B)return;const go=n=>{shut();edJump(n)},ul=el('ul',{className:'rows'}),li=(i,t,sub,f)=>el('li',{},el('button',{on:f},el('i',{className:'star'},i),el('span',{className:'x'},el('b',{},t),el('small',{},sub))));
  const fill=v=>ul.replaceChildren(...v==='S'?B.s.map((p,i)=>li(fa(i+1),sName(i+1),`${fa(B.n[i])} آیتونه، صفحه ${fa(p)}`,()=>go(p))):v==='P'?B.j.map((x,i)=>li(fa(i+1),`سپاره ${fa(i+1)}`,`${sName(x[0])}، صفحه ${fa(x[2])}`,()=>go(x[2]))):edMem.marks.filter(m=>m[0]===B.id).map(m=>li(fa(m[1]),`صفحه ${fa(m[1])}`,sName(edSurahs(B,m[1])[0]),()=>go(m[1]))));
  const num=el('input',{type:'number',min:1,max:EPAGES,inputMode:'numeric',placeholder:'د صفحې شمېره','aria-label':'د صفحې شمېره'}),f=el('form',{className:'pgno',onsubmit:e=>{e.preventDefault();const n=+latin(num.value);if(n>=1&&n<=EPAGES)go(n)}},num,el('button',{className:'pill'},'ورشئ'));
  fill(k);notice(edOf(B.id).n,seg([['S','سورتونه'],['P','سپارې'],['M','نښې']],k,v=>{fill(v);if(v==='M'&&!ul.children.length)ul.replaceChildren(el('li',{className:'none'},'لا نښه نشته.'))},'برخې'),f,ul);
}
// ---- the shelf: all editions
function edShelf(b){
  b.append(el('p',{},'قرآن کریم یو دی. په بېلابېلو هېوادونو کې د هغو قراءتونو له مخې چاپېږي چې له رسول الله ﷺ څخه په متواتر ډول رارسېدلي دي. د خپل هېواد نسخه وټاکئ.'));
  const last=edMem.id&&edMem.at[edMem.id];if(last)b.append(el('button',{className:'card_ ear_',css:'margin:0 0 14px',on:()=>edOpen(edMem.id)},el('span',{className:'chip',css:'--c:var(--y)',svg:'book'}),el('span',{className:'x'},el('b',{},'له هماغه ځایه'),el('small',{},`${edOf(edMem.id).n}، صفحه ${fa(last)}`)),el('span',{className:'go',svg:'left'})));
  b.append(el('div',{className:'eds'},...EDS.map(E=>{
    const im=el('span',{className:'thumb',css:`--c:var(--${E.c})`}),c=el('button',{className:'edc',on:()=>edOpen(E.id)},im,el('span',{className:'x'},el('b',{},E.n),el('em',{},E.r),el('small',{},E.w)));
    (E.id==='afg'?pageCanvas(3,84).then(x=>x[0]):edBook(E.id).then(B=>edCanvas(B,3,84))).then(x=>im.replaceChildren(x),()=>{});return c})),
    el('p',{className:'src'},'د مدینې، ورش، قالون، دوري او شعبه نسخې د مدینې منورې د ملک فهد د قرآن کریم د چاپ مرکز دي، پرته له بدلونه.'));
}
async function edSaveAll(id,btn){ // the whole edition on the phone, for reading without internet
  if(btn.dataset.on)return;btn.dataset.on=1;const t=btn.querySelector('small');let n=0,bad=0;
  const step=async k=>{for(;k<=EPAGES;k+=4){try{await farGet(`data/ed/${id}/${String(k).padStart(3,'0')}.gz`)}catch(e){if(++bad>5)return}n++;if(n%8===0)t.textContent=`${fa(Math.round(n/EPAGES*100))}٪`}};
  await Promise.all([1,2,3,4].map(step));delete btn.dataset.on;if(bad)t.textContent='پوره نه شو. بیا هڅه وکړئ.';else{edMem.all={...edMem.all,[id]:1};edKeep();t.textContent='ساتل شوې ده'}
}
function edInfo(){
  const B=ED.B;if(!B)return;const E=edOf(B.id),q=edQ(E),cur=epQari(E);
  notice(E.n,el('p',{},`${E.r}. ${E.w}.`),
    el('button',{className:'sw',on:e=>edSaveAll(B.id,e.currentTarget)},el('span',{},'په موبایل کې یې وساتئ',el('small',{},edMem.all?.[B.id]?'ساتل شوې ده':'۲۸ میګابایټه. بیا بې انټرنېټه هم لوستل کېږي.'))),
    el('button',{className:'sw',on:eyeSheet},el('span',{},'د سترګو ارام',el('small',{},'رنګ، رڼا او د لیک لویوالی'))),
    el('button',{className:'sw',on:()=>{shut();topic('+ed')}},el('span',{},'نورې نسخې')),
    el('h3',{},'قاریان'),el('ul',{className:'rows'},...q.map((r,i)=>el('li',{},el('button',{'aria-pressed':String(r===cur),on:()=>{edMem.q[B.id]=r[0];edKeep();shut();epPlay(...EP.now||ED.foc||epFirst())}},el('i',{className:'star',css:`--c:${['#6a1620','#24507a','#55348c','#3d6b32','#8a5a12','#1f6b66'][i%6]}`},r[2][0]),el('span',{className:'x'},el('b',{},r[2]),(r===cur||r[3])&&el('small',{},[r[3]&&STYLE[r[3]],r===cur&&'ټاکل شوی'].filter(Boolean).join('، '))))))));
}

// ---- recitation in the reading of this edition: whole surahs, with the mark on the ayah that is read
const EP={a:new Audio,id:'',on:false,busy:false,s:0,k:-1,t:null,now:null,n:0,want:0};
const epQari=E=>edQ(E).find(r=>r[0]===edMem.q[E.id])||edQ(E).find(r=>E.id==='hafs'&&r[0]===qari(S.rec).mp[0])||edQ(E)[0];
const epFirst=()=>{const B=ED.B,r=B.p[ED.now-1].find(r=>r[2]!==undefined);return[r[0],r[1]]};
function epKeys(on){if(!('mediaSession'in navigator))return;const M=navigator.mediaSession,set=(k,f)=>{try{M.setActionHandler(k,f)}catch(e){}};
  if(on){set('play',()=>epToggle());set('pause',()=>epPause());set('nexttrack',()=>epHop(1));set('previoustrack',()=>epHop(-1));set('stop',epStop)}
  else{set('play',()=>resume());set('pause',()=>pause());set('nexttrack',()=>hop(1));set('previoustrack',()=>hop(-1));set('stop',()=>halt())}}
async function epPlay(s,a=1){
  const B=ED.B;if(!B)return;if(P.i>=0)halt();if(RA.on)raStop();quiet();const E=edOf(B.id),r=epQari(E),t=++EP.n,A=EP.a;
  Object.assign(EP,{id:B.id,s,k:-1,t:null,now:[s,a],on:true,busy:true,want:a,r});A.muted=a>1;A.src=`https://cdn.mp3quran.net/audio/${r[1]}/${code(s,0).slice(0,3)}.mp3`;A.playbackRate=1;A.play().catch(()=>{});epTell();epKeys(1);
  let T=null;try{T=(await ask(`https://mp3quran.net/api/v3/ayat_timing?surah=${s}&read=${r[0]}`)).filter(x=>x.ayah>0).sort((x,y)=>x.ayah-y.ayah).map(x=>[x.start_time/1e3,x.end_time/1e3]);if(T.length!==B.n[s-1]||!T.every((x,i)=>x[1]>x[0]&&(!i||x[0]>=T[i-1][0])))T=null}catch(e){}
  if(t!==EP.n)return;EP.t=T;
  const to=()=>{if(t!==EP.n)return;if(a>1&&T)A.currentTime=Math.max(0,T[a-1][0]-.05);A.muted=false;EP.want=0;if(a>1&&!T){EP.now=[s,1];says('د دې سورت غږ له پیله لوستل کېږي')}epTell()};
  A.readyState?to():A.addEventListener('loadedmetadata',to,{once:true});
}
function epTick(){
  if(!EP.t||EP.want||!EP.now)return;const c=EP.a.currentTime;let k=0;while(k+1<EP.t.length&&EP.t[k+1][0]<=c+.02)k++;
  if(EP.now[1]!==k+1||EP.now[0]!==EP.s){EP.now=[EP.s,k+1];epTell()}
}
function epTell(){
  const it=EP.now,m=$('eMini');m.hidden=!it;if(!it){edRelight();return}
  $('emT').replaceChildren(el('b',{},aName(...it)),el('small',{},EP.r[2]));put_('emP',ic(EP.busy?'wait':EP.on?'pause':'play',!EP.busy));$('emP').setAttribute('aria-label',EP.on?'ودروئ':'واورئ');put_('ePlay',ic(EP.on?'pause':'play',1));
  if('mediaSession'in navigator)try{navigator.mediaSession.metadata=new MediaMetadata({title:aName(...it),artist:EP.r[2],album:'قرآن کریم',artwork:[{src:new URL('icons/512.png',location.href).href,sizes:'512x512',type:'image/png'}]});navigator.mediaSession.playbackState=EP.on?'playing':'paused'}catch(e){}
  if(ED.B?.id===EP.id&&under()==='edn'){const n=edPageOf(ED.B,...it);if(EP.on&&n!==ED.now&&!EZ.at&&!document.hidden)edJump(n,Math.abs(n-ED.now)===1);edRelight()}stayOn(EP.on);
}
const epPause=()=>{if(EP.on){EP.on=EP.busy=false;EP.a.pause();epTell()}};
function epToggle(){if(!ED.B)return;if(!EP.now||EP.id!==ED.B.id)return epPlay(...ED.foc||epFirst());if(EP.on)return epPause();if(P.i>=0)halt();EP.on=true;epKeys(1);EP.a.play().catch(()=>epPlay(...EP.now));epTell()}
function epHop(d){if(!EP.now)return;const[s,a]=EP.now,B=ED.B,n=a+d;if(EP.t&&n>=1&&n<=EP.t.length){EP.now=[s,n];EP.a.currentTime=EP.t[n-1][0];epTell()}else if(n<1&&s>1)epPlay(s-1,1);else if(s<114)epPlay(s+1,1)}
function epStop(){EP.n++;EP.a.pause();if(EP.now)epKeys(0);EP.on=EP.busy=false;EP.now=null;put_('ePlay',ic('play',1));epTell()}
EP.a.preload='auto';EP.a.ontimeupdate=epTick;EP.a.onplaying=()=>{EP.busy=false;epTell()};EP.a.onwaiting=()=>{if(EP.on){EP.busy=true;epTell()}};
EP.a.onended=()=>{if(EP.s<114&&EP.on)epPlay(EP.s+1,1);else epStop()};EP.a.onerror=()=>{if(EP.now&&EP.a.src){epStop();says('غږ رانغی. انټرنېټ وګورئ او بیا هڅه وکړئ.')}};
EP.a.onpause=()=>{if(EP.on&&!EP.a.ended){const t=EP.n;setTimeout(()=>{if(t===EP.n&&EP.on&&EP.a.paused&&!EP.a.ended){EP.on=EP.busy=false;epTell()}},400)}};

// ---- a large page: two fingers or two quick touches. A finger then moves this page only
const EZ=(()=>{
  const Z={s:1,x:0,y:0,at:null,quiet:0,hi:null};let w=0,h=0,ox=0,oy=0,W=0,H=0,t=0,mode='',d0=0,s0=1,lx=0,ly=0,moved=0,tT=0,tX=0,tY=0,hold=null;const on=()=>Z.s>1.01;
  const grab=()=>{const l=ED.L[ED.now];if(!l?.box)return false;if(Z.at!==l||!on()){if(Z.at&&Z.at!==l)Z.off();Z.at=l;w=l.box.offsetWidth;h=l.box.offsetHeight;W=l.el.clientWidth;H=l.el.clientHeight;const r=l.el.getBoundingClientRect(),q=l.box.getBoundingClientRect();ox=q.left-r.left;oy=q.top-r.top;Z.x=Z.y=0;Z.s=1}return true};
  const lim=(size,off,len,v)=>{const b=size*Z.s;return b<=len?(len-b)/2-off:Math.min(-off,Math.max(len-off-b,v))};
  const put=soft=>{if(!Z.at)return;Z.x=lim(w,ox,W,Z.x);Z.y=lim(h,oy,H,Z.y);const b=Z.at.box;b.style.transition=soft?'transform .22s ease-out':'';b.style.transformOrigin='0 0';b.style.transform=`translate(${Z.x}px,${Z.y}px) scale(${Z.s})`;EB.classList.toggle('zoomed',on());$('eOut').hidden=!on();clearTimeout(t);if(on())t=setTimeout(sharp,220)};
  Z.off=soft=>{const l=Z.at;clearTimeout(t);Z.s=1;Z.x=Z.y=0;Z.at=null;Z.hi?.remove();Z.hi=null;EB.classList.remove('zoomed');$('eOut').hidden=true;if(l?.box){l.box.style.transition=soft?'transform .22s ease-out':'';l.box.style.transform=''}};
  const to=(s,px,py,soft)=>{if(!grab())return;const r=Z.at.el.getBoundingClientRect(),a=px-r.left-ox,b=py-r.top-oy,k=(s=Math.min(4.5,Math.max(1,s)))/Z.s;Z.x=a-(a-Z.x)*k;Z.y=b-(b-Z.y)*k;Z.s=s;on()?put(soft):Z.off(soft)};
  const sharp=async()=>{const l=Z.at,n=ED.now,d=ratio(),k=Math.min(Z.s,Math.sqrt(12e6/(w*h*d*d)));if(!l||k<1.15||Z.hi&&Z.hi.k>=k*.95)return;try{const cv=await edCanvas(ED.B,n,w*k);if(Z.at!==l||!on())return;cv.k=k;cv.className='sharp';cv.setAttribute('aria-hidden','true');Z.hi?.remove();Z.hi=cv;l.cv.after(cv)}catch(e){}};
  const gap=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY),mid=t=>[(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2];
  const begin=t=>{if(t.length>1){mode='pinch';d0=gap(t)||1;s0=Z.s;[lx,ly]=mid(t)}else if(on()){mode='pan';lx=t[0].clientX;ly=t[0].clientY}else mode='';moved=0};
  EB.addEventListener('touchstart',e=>{if(!ED.B||e.touches.length>1&&!grab())return;begin(e.touches);if(mode==='pinch')e.preventDefault()},{passive:false});
  EB.addEventListener('touchmove',e=>{if(!mode)return;e.preventDefault();const t=e.touches;if(mode==='pinch'&&t.length>1){const[x,y]=mid(t);Z.x+=x-lx;Z.y+=y-ly;lx=x;ly=y;moved=9;to(Math.max(1.0101,s0*gap(t)/d0),x,y)}else if(mode==='pan'){const x=t[0].clientX,y=t[0].clientY;moved+=Math.abs(x-lx)+Math.abs(y-ly);Z.x+=x-lx;Z.y+=y-ly;lx=x;ly=y;put()}},{passive:false});
  const end=e=>{if(!mode)return;const was=mode;if(e.touches.length){begin(e.touches);if(was==='pinch')moved=9;return}if(was==='pinch'&&Z.s<1.08)Z.off(true);if(moved>9)Z.quiet=Date.now();mode=''};EB.addEventListener('touchend',end);EB.addEventListener('touchcancel',end);
  EB.addEventListener('click',e=>{if(Date.now()-Z.quiet<250){e.stopPropagation();return}if(e.target.closest('button'))return;const n=Date.now(),near=Math.hypot(e.clientX-tX,e.clientY-tY)<34;if(n-tT<330&&near){tT=0;e.stopPropagation();edTouch();on()?Z.off(true):to(2.2,e.clientX,e.clientY,true);return}tT=n;tX=e.clientX;tY=e.clientY},true);
  for(const g of['gesturestart','gesturechange'])EB.addEventListener(g,e=>e.preventDefault(),{passive:false});
  EB.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();to(Z.s*Math.exp(-e.deltaY/180),e.clientX,e.clientY)}else if(on()){e.preventDefault();Z.x-=e.deltaX;Z.y-=e.deltaY;put()}},{passive:false});
  EB.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&on()&&e.button===0)hold=[e.clientX,e.clientY,0]});addEventListener('pointermove',e=>{if(!hold||e.pointerType!=='mouse')return;const x=e.clientX-hold[0],y=e.clientY-hold[1];hold=[e.clientX,e.clientY,hold[2]+Math.abs(x)+Math.abs(y)];Z.x+=x;Z.y+=y;put()});addEventListener('pointerup',()=>{if(hold&&hold[2]>9)Z.quiet=Date.now();hold=null});
  put_('eOut',ic('whole'));$('eOut').onclick=()=>Z.off(true);return Z;
})();

// ---- buttons
put_('eBack',ic('right'));$('eBack').onclick=()=>{epStop();close_()};$('eWhere').onclick=()=>edList();put_('eMore',ic('gear'));$('eMore').onclick=edInfo;$('eSave').onclick=edMark;put_('emX',ic('x'));$('emX').onclick=epStop;put_('emN',ic('next'));$('emN').onclick=()=>epHop(1);$('emP').onclick=epToggle;$('emT').onclick=edInfo;
lab('eShelf','globe','نسخې');$('eShelf').onclick=()=>topic('+ed');lab('eGo','list','سورتونه');$('eGo').onclick=()=>edList();put_('ePlay',ic('play',1));$('ePlay').setAttribute('aria-label','واورئ');$('ePlay').onclick=epToggle;lab('eMean','book','معنا');$('eMean').onclick=()=>edMean();lab('eWho','ear2','قاري');$('eWho').onclick=edInfo;
lab('ecM','book','معنا');$('ecM').onclick=()=>edMean(ED.foc);lab('ecP','play','له دې ځایه',1);$('ecP').onclick=()=>{const k=ED.foc;edTouch();epPlay(...k)};lab('ecS','save','نښه');$('ecS').onclick=()=>{edMark();edTouch()};$('eCard').querySelector('[data-x]').onclick=()=>edTouch();
Object.assign(TOOL,{'+ed':['د قرآن نسخې',edShelf]});
