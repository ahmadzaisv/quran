// The meaning of the Quran as a page to read: ayah after ayah, the Arabic and under it the meaning in one, two or three languages at once.
// A touch on an ayah opens what can be done with it: hear it, word by word, the explanation, a mark, sharing.
'use strict';
// the written meanings, a file for each part of thirty
const FOLDER={en:'en',prs:'fa',ur:'ur'},far={};
const page__=(l,j,x='')=>{const f=`data/${FOLDER[l]}/${x}${String(j).padStart(2,'0')}.json`;return far[f]??=load(f).catch(e=>{delete far[f];throw e})};
async function written(l,s,a){ // {ww, tx, tf, no: notes, he: the words of the recording, when they are others}
  const j=juzOf(s,a),k=s+':'+a,[m,o]=await Promise.all([l==='ps'||l==='en'?text(j):0,l==='ps'?0:page__(l,j)]);
  if(l==='ps'){const p=m[k];return{ww:p[0],tx:p[1].trim(),tf:p[2].trim(),no:p[4]}}
  const x=o[k];return l==='en'?{ww:x[0],tx:m[k][3].trim(),tf:x[2],no:m[k][5]}:{ww:x[0],tx:x[1],tf:x[2],no:'',he:x[3]};
}
async function longTaf(s,a){const o=await page__('ur',juzOf(s,a),'t');let k=s+':'+a,t=o[k];if(t?.[0]==='='){k=t.slice(1);t=o[k]}return[t||'',k]}   // Ibn Kathir in Urdu: one passage may stand for several ayahs

let dict=null,onWord=null;
const latin_=(t,tag='bdi')=>el(tag,{lang:'en',dir:'ltr'},t);
ICON.dots='M5 12h.01M12 12h.01M19 12h.01';ICON.words='M4 7h6M14 7h6M4 12h6M14 12h6M4 17h6M14 17h6';ICON.lines='M5 5h14M5 9.500h14M5 14h14M5 18.500h8';ICON.ribbon='M7.500 3.500h9V21L12 16.800 7.500 21z';ICON.up='M12 19V5M6 11l6-6 6 6';

// ---- the languages that are shown. For a reader of Pashto, Pashto and English stand together from the start
if(!Array.isArray(S.tls)||!S.tls.length)S.tls=S.xo?[S.xo]:LANG==='ps'?['ps','en']:[S.tl];
S.nv=S.nv||'qm';delete S.xo;
const tong=l=>TONGUE[l]?{n:TONGUE[l][0],d:TONGUE[l][1],c:TONGUE[l][2]}:{n:XT(l)?.[1]||l,d:XT(l)?.[2]||'ltr',c:l};
const textIn=(l,s,a)=>TONGUE[l]?written(l,s,a):foreign(l,s,a).then(t=>({tx:t}));
const sayLangs=()=>{const l=S.tls.filter(k=>TALKS[k]);return l.length?l:[S.tl]};        // of these there is a recording
const deepLangs=()=>{const l=S.tls.filter(k=>TONGUE[k]);return l.length?l:[S.tl]};     // of these there is an explanation, and the words one by one

// ---- the page. at: the ayah that is being read; first, last: what stands on the page now
const MN={at:null,first:null,last:null,t:0,busy:0,follow:false,run:''};
const ayBox=k=>$('y'+k.replace(':','-')),keyOf=k=>k.split(':').map(Number);
const before_=(s,a)=>a>1?[s,a-1]:s>1?[s-1,ix.surahs[s-2][2]]:null;
async function meaning(s,a,o={}){ // o.go: read on from here, with the mark of the meaning; o.quiet: do not open the buttons of the ayah
  while(isSheet(top_()))stack.pop();ret='';if(under()==='reader')touch();
  if(stack.includes('mean'))stack.length=stack.indexOf('mean')+1;else stack.push('mean');
  RB.ses=o.go?'m':'';paint();await mnOpen(s,a,!o.go&&!o.quiet);
}
async function mnOpen(s,a,act){
  const t=++MN.t,p=$('mBody'),l=$('nList');MN.at=[s,a];MN.first=MN.last=null;MN.busy=1;wordShut();mnHead();
  l.replaceChildren(el('p',{className:'none'},'…'));
  const from=[];for(let x=[s,a],n=0;x&&n<4&&x[0]===s;x=before_(...x),n++)from.unshift(x);for(let x=after(s,a),n=0;x&&n<5;x=after(...x),n++)from.push(x);
  try{
    const b=await ayBlocks(from);if(t!==MN.t)return;
    l.replaceChildren(...b);MN.first=from[0];MN.last=from[from.length-1];MN.busy=0;
    const A=ayBox(s+':'+a);if(act)ayOpen(A);p.scrollTop=(a===1&&A.previousElementSibling||A).offsetTop-6;if(a===1&&s===1)p.scrollTop=0;
    mnSeen();mnNeed();meanState();
  }catch(e){if(t===MN.t){MN.busy=0;l.replaceChildren(el('div',{className:'none'},el('p',{},'معنا رانغله. انټرنېټ وګورئ او بیا هڅه وکړئ.'),el('button',{className:'pill',on:()=>mnOpen(s,a,act)},'بیا هڅه وکړئ')))}}
}
const mnAgain=()=>{if(under()==='mean'&&MN.at){const k=$('nList').querySelector('.ay.act')?.dataset.k;return mnOpen(...MN.at,k===MN.at.join(':'))}};
async function mnMore(d){ // more ayahs, below or above
  if(MN.busy||!MN.last)return;const step_=d>0?after:before_,keys=[];for(let x=step_(...d>0?MN.last:MN.first);x&&keys.length<6;x=step_(...x))keys.push(x);if(!keys.length)return;
  if(d<0)keys.reverse();MN.busy=1;const t=MN.t;
  try{
    const b=await ayBlocks(keys);if(t!==MN.t)return;const p=$('mBody'),l=$('nList');
    if(d>0){l.append(...b);MN.last=keys[keys.length-1]}else{const h=p.scrollHeight,y=p.scrollTop;l.prepend(...b);MN.first=keys[0];p.scrollTop=y+p.scrollHeight-h}
    MN.busy=0;if(d>0)mnNeed();
  }catch(e){if(t===MN.t)setTimeout(()=>{if(t===MN.t)MN.busy=0},3000)}
}
const mnNeed=()=>{const p=$('mBody');if(p.clientHeight&&p.scrollHeight-p.scrollTop-p.clientHeight<p.clientHeight*2)mnMore(1)};

// ---- one ayah
const ayBlocks=async keys=>(await Promise.all(keys.map(k=>ayBlock(...k)))).flat();
async function ayBlock(s,a){
  const[all,...m]=await Promise.all([pieces(s,a),...S.tls.map(l=>textIn(l,s,a).catch(()=>null))]);if(m.every(x=>!x))throw Error('texts');
  const A=el('article',{className:'ay',id:`y${s}-${a}`,'data-k':s+':'+a},el('header',{},el('i',{className:'num'},fa(a)),el('span',{className:'rbs'}),el('button',{className:'dots','aria-label':`د آیت ${fa(a)} کارونه`,'aria-expanded':'false',svg:'dots',on:()=>ayAct(A)})),
    ...S.ar!==0?[el('div',{className:'ar',role:'img','aria-label':aName(s,a)})]:[],...S.tls.map((l,i)=>trBox(l,m[i])),el('div',{className:'xt'}));
  A.all=all;A.onclick=e=>{if(e.target.closest('button,summary,a,.xt,.nt'))return;const w=e.target.closest('.w');if(w)return word(w);if(String(getSelection()))return;ayAct(A)};
  if(S.nw)await ayWords(A,1);else ayDraw(A);ayMark(A);mnEye.observe(A);
  return real([a===1&&suHead(s),A,a===ix.surahs[s-1][2]&&suEnd(s)]);
}
function trBox(l,m){
  const g=tong(l),dic=l==='en'&&(LANG==='ps'||LANG==='prs'),own=TONGUE[l];
  const d=el('div',{className:'tr',lang:g.c,dir:g.d,'data-l':l},S.tls.length>1&&el('small',{},g.n));
  if(!m){d.append(el('p',{className:'from'},'دا ژباړه رانغله.'));return d}
  const p=el('p',{className:'tx'},...own?marked(m.tx,dic?tapped:undefined):m.tx.split(/(\[[^\]\s]{1,3}\])/).map((t,i)=>i%2?el('sup',{},t):t));p.no=m.no;d.append(p);return d;
}
// the Arabic, in the colours of the page; with the meaning under each word when that is wanted
function ayDraw(A){
  const b=A.querySelector('.ar');if(!b)return;const g=A.g,m=A.all.reduce((t,x)=>t+x[2].length-6,0),k=(g?1.4:m>70?1.14:m>38?1.24:m>18?1.36:1.5)*Math.min(1.35,Math.max(.9,S.z)),out=[];let n=0;   // a long ayah in somewhat smaller writing
  for(const[,p,h]of A.all)for(let i=0;i<h.length-6;i++){const c=h[1]>50?wordCanvas(p,h,i,k*.86):wordCanvas(p,h,i,k);if(h[1]>50)c.style.marginBlock='-7px';out.push(g?el('div',{},c,g[2][n]!==undefined&&el('span',{lang:g[0],dir:g[1]},g[2][n])):c);n++}
  b.className='ar'+(g?' ww_':'');b.style.height='';b.replaceChildren(...out);A.drawn=1;
}
async function ayWords(A,on){
  if(on&&!A.g){const l=deepLangs()[0],m=await written(l,...keyOf(A.dataset.k));A.g=[tong(l).c,tong(l).d,m.ww?m.ww.split('|'):[]]}else if(!on)A.g=null;
  ayDraw(A);
}
// what is far away gives its drawings back, and keeps its height
const mnEye=new IntersectionObserver(es=>{for(const e of es){const A=e.target;if(e.isIntersecting){if(!A.drawn)ayDraw(A)}else if(A.drawn&&A.offsetHeight){const b=A.querySelector('.ar');if(b){b.style.height=b.offsetHeight+'px';b.replaceChildren();A.drawn=0}}}},{root:$('mBody'),rootMargin:'1500px 0px'});
function suHead(s){
  const h=el('header',{className:'su'});h.innerHTML='<svg aria-hidden="true"><rect width="100%" height="100%" fill="url(#girih)"/></svg>';
  h.append(el('div',{},el('small',{},`سورت ${fa(s)}`),el('h2',{},sName(s)),el('small',{},`${fa(ix.surahs[s-1][2])} آیتونه، سپاره ${fa(juzOf(s,1))}`)));
  const b=el('div',{className:'bis',role:'img','aria-label':'بسم الله الرحمن الرحیم'});if(s!==1&&s!==9)pieces(1,1).then(x=>{const[,p,h]=x[0];for(let i=0;i<h.length-7;i++)b.append(wordCanvas(p,h,i,1.35))},()=>{});
  return el('div',{className:'suh'},h,s!==1&&s!==9&&b,s===1&&LANG==='ps'&&quiet__('د الفاتحې په مصحف کې د آیتونو نښې له «الحمد لله» پیلېږي. دلته «بسم الله» لومړی آیت شمېرل شوی، ځکه ترجمه او تشریح همداسې وېشل شوې دي.'));
}
const suEnd=s=>el('footer',{className:'sue'},el('b',{},`د سورت ${sName(s)} پای`),...S.tls.map(l=>quiet__(fromOf(l))));
const quiet__=(...k)=>el('p',{className:'from'},...k);

// ---- the buttons of one ayah
function ayAct(A){
  const p=$('mBody'),was=$('nList').querySelector('.ay.act'),y=A.getBoundingClientRect().top;wordShut();
  if(was){was.classList.remove('act');was.querySelector('.acts')?.remove();was.querySelector('.dots').setAttribute('aria-expanded','false')}
  if(was!==A)ayOpen(A);p.scrollTop+=A.getBoundingClientRect().top-y;
}
function ayOpen(A){
  const[s,a]=keyOf(A.dataset.k),b=(i,t,f,o={})=>el('button',{on:f,...o},el('span',{svg:i}),t);A.classList.add('act');A.querySelector('.dots').setAttribute('aria-expanded','true');
  const tf=b('lines','تشریح',()=>ayTaf(A),{'data-t':'tf'}),ww=b('words','کلمې',async()=>{await ayWords(A,!A.g).catch(lost);ayState(A)},{'data-t':'ww'});
  A.querySelector('.xt').before(el('div',{className:'acts'},b(['play',1],'واورئ',()=>{wake();MN.follow=true;play_([[s,a]],aName(s,a),'one',S.nv,sayLangs())}),ww,tf,b('ribbon','نښه',()=>markSheet(s,a)),b('share','شریکول',()=>shareAyah(s,a,S.tls)),b('book','مصحف',()=>{goAyah(s,a)})));ayState(A);
}
const ayState=A=>{for(const[t,on]of[['ww',!!A.g],['tf',!!A.querySelector('.taf')]])A.querySelector(`.acts [data-t=${t}]`)?.setAttribute('aria-pressed',on)};
async function ayTaf(A,l){ // the explanation, under the ayah
  const x=A.querySelector('.xt'),old=x.querySelector('.taf');if(old&&!l){old.remove();ayState(A);const r=A.getBoundingClientRect(),q=$('mBody').getBoundingClientRect();if(r.bottom<q.top+q.height*.5)$('mBody').scrollBy({top:r.bottom-q.bottom+90,behavior:'smooth'});return}
  const[s,a]=keyOf(A.dataset.k),ls=deepLangs(),k=l||ls[0],g=tong(k),p=el('p',{className:'tx',lang:g.c,dir:g.d},'…'),of_=quiet__('');of_.hidden=true;
  const t=el('section',{className:'taf','aria-label':'تشریح'},el('header',{},el('h3',{},'تشریح'),ls.length>1&&el('div',{className:'langs',role:'radiogroup','aria-label':'د تشریح ژبه'},...ls.map(c=>el('button',{role:'radio','aria-checked':String(c===k),lang:tong(c).c,on:()=>ayTaf(A,c)},tong(c).n))),el('button',{className:'sq_','aria-label':'تشریح بنده کړئ',svg:'x',on:()=>ayTaf(A)})),of_,p,quiet__(FROM.tf[k]),(k==='ps'||k==='prs')&&talked(s,a,k));
  old?old.replaceWith(t):x.append(t);ayState(A);const see=()=>{if(!old&&t.isConnected){const r=t.getBoundingClientRect(),q=$('mBody').getBoundingClientRect();if(r.top>q.top+q.height*.3)$('mBody').scrollBy({top:r.top-q.top-8,behavior:'smooth'})}};
  try{if(k==='ur'){const[tx,from]=await longTaf(s,a);p.textContent=tx||'د دې آیت تشریح نشته.';if(from!==s+':'+a){of_.hidden=false;of_.textContent=`دا تشریح د څو آیتونو لپاره ګډه ده او له آیت ${fa(from.split(':')[1])} څخه پیلېږي.`}}else p.textContent=(await written(k,s,a)).tf||'د دې آیت تشریح نشته.'}catch(e){p.textContent='تشریح رانغله. انټرنېټ وګورئ.'}
  requestAnimationFrame(see);
}
const talked=(s,a,l)=>{ // the words of the recorded meaning
  const d=el('details',{className:'fold'},el('summary',{},'هغه متن چې په غږ کې لوستل کېږي'),el('p',{lang:TONGUE[l][2]},'…'));
  d.ontoggle=()=>{if(d.open)spoken(s,a,l).then(t=>d.lastChild.textContent=t,()=>d.lastChild.textContent='متن رانغی.')};return d;
};
// where each text comes from
const FROM={
  tx:{ps:'ژباړه: د رواد الترجمة مرکز (پښتو ۱.۰.۱). له QuranEnc.com څخه، پرته له بدلونه.',prs:'دري ژباړه: مولوي محمد انور بدخشاني. له QuranEnc.com څخه، پرته له بدلونه. غږ د اسلام هاوس فارسي ژباړه لولي.',ur:'اردو ژباړه: مولانا فتح محمد جالندهري. له Tanzil.net څخه. شمشاد علي خان همدا ژباړه لولي.',en:'انګلیسي ژباړه: د رواد الترجمة مرکز (۱.۰.۲۱). له QuranEnc.com څخه، پرته له بدلونه.'},
  ww:{ps:'ټکی په ټکی معنا Claude برابره کړې ده، خو لا کوم عالم نه ده کتلې. د آیت د مطلب لپاره روانه معنا او تشریح معیار وبولئ.',x:'ټکی په ټکی معنا: QuranWBW.com. د آیت د مطلب لپاره روانه معنا او تشریح معیار وبولئ.'},
  tf:{ps:'المختصر في تفسیر القرآن الکریم، پښتو ژباړه ۱.۰.۰، د قرآني تفسیر مرکز. له QuranEnc.com څخه، پرته له بدلونه.',prs:'المختصر في تفسیر القرآن الکریم، فارسي ژباړه، د قرآني تفسیر مرکز.',ur:'تفسیر ابن کثیر، اردو ژباړه.',en:'المختصر في تفسیر القرآن الکریم، انګلیسي ژباړه، د قرآني تفسیر مرکز.'}
};
const iso=t=>'\u2068'+t+'\u2069',fromOf=l=>TONGUE[l]?FROM.tx[l]:`${iso(XT(l)[1])}: ${iso(XT(l)[3])}. له ${XT(l)[4]} څخه، پرته له بدلونه.`;
// [12] in a translation becomes a small number; a touch shows its note right there
const marked=(t,f=x=>[x])=>t.split(/(\[\d+\])/).flatMap(x=>/^\[\d+\]$/.test(x)?[el('button',{className:'fn','aria-label':'لمنلیک '+x.slice(1,-1),'aria-expanded':'false',on:e=>noteOn(e.currentTarget,f)},x.slice(1,-1))]:x?f(x):[]);
function noteOn(b,f){
  const p=b.closest('.tx'),n=b.textContent,was=p.parentNode.querySelector(`.nt[data-n="${n}"]`);b.setAttribute('aria-expanded',String(!was));if(was)return was.remove();
  const t=(p.no||'').split(/\n?(?=\[\d+\])/).map(x=>/^\[(\d+)\]\s*([^]*)$/.exec(x.trim())).find(m=>m&&m[1]===n);if(!t)return;
  const at=[...p.parentNode.querySelectorAll('.nt')].filter(x=>+x.dataset.n<+n).pop()||p;at.after(el('div',{className:'nt','data-n':n},el('i',{},n),el('span',{},...f(t[2].trim()))));
}

// ---- where we are
const turnTo=(s,a)=>{const n=ix.ap[s-1][a-1];if(n!==now)jump(n,Math.abs(n-now)===1)};   // the page of the Quran with this ayah
function mnHead(){
  const[s,a]=MN.at,n=ix.surahs[s-1][2],[b,t]=$('nWhere').children;b.textContent=sName(s);t.textContent=`آیت ${fa(a)} له ${fa(n)}، سپاره ${fa(juzOf(s,a))}`;$('nBar').firstElementChild.style.width=a/n*100+'%';
}
let seenT=0,ribT=0;
function mnSeen(){
  const p=$('mBody'),y=p.scrollTop+Math.min(130,p.clientHeight*.2);let A=null;for(const x of $('nList').children){if(x.offsetTop>y)break;if(x.className.startsWith('ay'))A=x;else if(x.className==='suh')A=x.nextElementSibling}
  A??=$('nList').querySelector('.ay');if(!A)return;const k=keyOf(A.dataset.k),same_=MN.at&&k.join()===MN.at.join();MN.at=k;mnHead();
  if(!same_){clearTimeout(seenT);seenT=setTimeout(()=>{S.nl=k;keep()},900)}
  clearTimeout(ribT);if(RB.ses==='m')ribT=setTimeout(()=>{if(under()==='mean'&&RB.ses==='m')rbAhead('m',...MN.at)},2500);
  $('nHere').hidden=!(MN.run&&!MN.follow&&P.i>=0&&k.join(':')!==MN.run);
}
{let r=0,up=0;const p=$('mBody');
  p.addEventListener('scroll',()=>{if(!r)r=requestAnimationFrame(()=>{r=0;if(under()!=='mean'||!MN.last)return;mnSeen();mnNeed()});clearTimeout(up);up=setTimeout(()=>{if(under()==='mean'&&p.scrollTop<60)mnMore(-1)},170)},{passive:true});
  for(const e of['touchmove','wheel'])p.addEventListener(e,()=>{if(MN.run)MN.follow=false},{passive:true})}
function mnLeave(){ // back to the page of the Quran, or home
  wordShut();RB.ses='';clearTimeout(ribT);if(!stack.includes('mean')){MN.t++;MN.last=null;mnEye.disconnect();$('nList').replaceChildren()}
}

// ---- hearing it
const MODE=[['q','تلاوت'],['qm','تلاوت او معنا'],['m','یوازې معنا']];
function mnPlay(){
  const A=$('nList').querySelector('.ay.act'),[s,a]=A?keyOf(A.dataset.k):MN.at||[1,1];wake();
  if(S.nv==='q'&&stack.includes('edn')&&ED.B){const k=edBack(ED.B,s,a);close_();return epPlay(...k)}   // an edition with another reading has reciters of its own
  MN.follow=true;play_(run(s,a,s,ix.surahs[s-1][2]),`سورت ${sName(s)}`,'surah',S.nv,sayLangs());
}
function meanState(){ // called whenever something about the sound changes
  const it=P.q[P.i],k=it?it.s+':'+Math.max(1,it.a):'';$('nGo').hidden=!!it||G.i>=0;if(under()!=='mean'||!MN.last)return;
  const id=it?k+(it.m?it.l||S.tl:''):'';if(id===MN.id&&$('nList').querySelector('.now'))return;MN.id=id;MN.run=k;
  for(const x of $('nList').querySelectorAll('.now,.say,.ar .on'))x.classList.remove('now','say','on');$('nHere').hidden=true;
  if(!k)return;const A=ayBox(k);if(!A)return mnCatch(k);A.classList.add('now');const d=it.m&&A.querySelector(`.tr[data-l="${it.l||S.tl}"]`);if(d)d.classList.add('say');
  if(MN.follow)mnShow(A,d);else mnSeen();
}
async function mnCatch(k){ // the sound has gone past what stands on the page
  if(!MN.follow)return mnSeen();if(MN.last&&after(...MN.last)?.join(':')===k){await mnMore(1);if(ayBox(k)){MN.id='';meanState()}else setTimeout(()=>{MN.id='';if(MN.run===k)meanState()},600)}else{await mnOpen(...keyOf(k));MN.id='';meanState()}
}
function mnShow(A,d){
  const p=$('mBody'),q=p.getBoundingClientRect(),r=A.getBoundingClientRect(),x=d&&d.getBoundingClientRect();
  if(d?x.bottom>q.bottom-12||x.top<q.top+4:r.top>q.top+q.height*.35||r.top<q.top-4)p.scrollBy({top:(d&&x.bottom-r.top>q.height-24?x.top-16:r.top)-q.top-10,behavior:'smooth'});
}
function mnWord(){ // the word that is recited
  if(under()!=='mean')return;const A=ayBox(MN.run||'0:0'),b=A?.querySelector('.ar');if(!b)return;b.querySelector('.on')?.classList.remove('on');const c=lit.word>=0&&b.children[lit.word];if(!c)return;c.classList.add('on');
  if(MN.follow){const p=$('mBody'),q=p.getBoundingClientRect(),r=c.getBoundingClientRect();if(r.bottom>q.top+q.height*.78||r.top<q.top)p.scrollBy({top:r.top-q.top-q.height*.25,behavior:'smooth'})}
}

// ---- the languages, and what the page shows
function mnLook(){
  const box=el('div',{}),base=[...new Set([LANG,'ps','en','prs'])],again=()=>{keep();packAsk();draw_l();mnAgain()};
  const flip=l=>{const h=S.tls.includes(l);if(h&&S.tls.length===1)return says('لږ تر لږه یوه ژبه پکار ده.');if(!h&&S.tls.length>2)return says('په یوه وخت کې تر درېیو ژبو پورې.');S.tls=h?S.tls.filter(x=>x!==l):[...S.tls,l];again()};
  const draw_l=()=>{const l=[...base,...S.tls.filter(x=>!base.includes(x))];box.replaceChildren(...real([el('div',{className:'lks',role:'group','aria-label':'د معنا ژبې'},...l.map(x=>{const i=S.tls.indexOf(x);return el('button',{'aria-pressed':String(i>=0),lang:tong(x).c,on:()=>flip(x)},el('i',{},i>=0?S.tls.length>1?fa(i+1):el('span',{svg:'check'}):''),el('b',{},tong(x).n))}),el('button',{className:'all_',on:()=>tongueList(l=>{if(!S.tls.includes(l)){if(S.tls.length>2)S.tls.pop();S.tls=[...S.tls,l];keep();mnAgain()}mnLook()})},el('span',{svg:'globe'}),el('b',{},'نورې ژبې'))),
    S.tls.length>1&&el('p',{className:'hint'},'شمېره د ژبو ترتیب ښيي: کومه لومړی او کومه وروسته راځي.')]))};draw_l();
  notice('د معنا ژبې او بڼه',opt('ژبې، تر درېیو پورې په یوه وخت',box),
    toggle('د قرآن عربي متن','',S.ar!==0,v=>{S.ar=v?1:0;again()}),toggle('ټکی په ټکی معنا','د هر ټکي معنا تر هغه لاندې',!!S.nw,v=>{S.nw=v?1:0;again()}),
    opt('د لیک اندازه',seg([[.9,'کوچنی'],[1,'منځنی'],[1.2,'لوی'],[1.45,'ډېر لوی']],S.z,v=>{S.z=v;keep();sized()},'د لیک اندازه')),
    el('button',{className:'line_',on:eyeSheet},el('span',{svg:'eye'}),'د مخ رنګ او رڼا'),
    fold('د ژباړو سرچینې',...S.tls.map(l=>el('p',{},fromOf(l))),el('p',{},FROM.ww[deepLangs()[0]]||FROM.ww.x),S.tls.includes('en')&&(LANG==='ps'||LANG==='prs')&&el('p',{},'د انګلیسي کلمو پښتو او دري معنا Claude لیکلې ده، خو لا کوم عالم نه ده کتلې.')));
}
// ---- going to another ayah or surah
function mnJump(){
  let s=MN.at[0],q='';const box=el('div',{className:'jmp'});
  const go_=a=>meaning(s,a,{quiet:1}),rib=MK.rb.m;
  const show_=v=>box.replaceChildren(seg([['a','آیت'],['s','سورت']],v,show_,'څه ټاکئ؟'),v==='a'?el('div',{},el('h3',{className:'grp'},`سورت ${sName(s)}`),el('div',{className:'nums'},...Array.from({length:ix.surahs[s-1][2]},(_,i)=>el('button',{className:rib&&rib[0]===s&&rib[1]===i+1?'rb':isMarked(['a',s,i+1])?'mk':'','aria-current':s===MN.at[0]&&i+1===MN.at[1]?'true':'false',on:()=>go_(i+1)},fa(i+1))))):surahs_());
  const surahs_=()=>{const ul=el('ul',{className:'rows'}),fill=()=>{const w=plain(q);ul.replaceChildren(...ix.surahs.map((x,i)=>i+1).filter(n=>!w||/^\d+$/.test(latin(q.trim()))&&String(n).startsWith(latin(q.trim()))||plain(ix.surahs[n-1][0]).includes(w)||ALIAS[n]&&plain(ALIAS[n]).includes(w)||LAT[n-1].includes(w.replace(/^al/,''))).map(n=>el('li',{},el('button',{on:()=>{s=n;show_('a')}},el('i',{className:'num'},fa(n)),el('span',{className:'x'},el('b',{},sName(n)),el('small',{},`${fa(ix.surahs[n-1][2])} آیتونه`)),el('span',{className:'go',svg:'left'})))))};
    const f=el('label',{id:'find',className:'in_'},el('input',{type:'search',value:q,placeholder:'سورت ولټوئ','aria-label':'سورت ولټوئ',oninput:e=>{q=e.target.value;fill()}}));f.insertAdjacentHTML('afterbegin',ic('find'));fill();return el('div',{},f,ul)};
  show_('a');notice('چیرته ځئ؟',box);box.querySelector('[aria-current=true]')?.scrollIntoView({block:'center'});
}

// ---- English and its dictionary
const LET='A-Za-zÀ-ÖØ-öø-ÿĀ-žḀ-ỿ\u0300-\u036f',TOKEN=new RegExp(`\\b(?:i\\.e\\.|e\\.g\\.)|\\d+(?:st|nd|rd|th)\\b|[${LET}]+(?:[’'‘ʿʾ][${LET}]+)*(?:-[‘’'ʿʾ]?[${LET}]+(?:[’'‘ʿʾ][${LET}]+)*)*`,'g');
const low_=w=>w.toLowerCase().replace(/[’‘ʿʾ]/g,"'");
function tapped(t){ // every word on its own, so that a finger can find it
  const out=[];let at=0;for(const m of t.matchAll(TOKEN)){if(m.index>at)out.push(t.slice(at,m.index));out.push(el('span',{className:'w',tabIndex:-1,role:'button'},m[0]));at=m.index+m[0].length}
  if(at<t.length)out.push(t.slice(at));return out;
}
const lexicon=()=>dict?Promise.resolve(dict):load('data/words.json').then(d=>{d.at=new Map(d.h.map((h,i)=>[h,i]));return dict=d});
const KIND={n:'نوم',v:'فعل',a:'صفت',d:'قید',r:'ضمیر',p:'سربل',c:'تړونکې کلمه',t:'ټاکونکې کلمه',m:'شمېره',i:'د غږ کلمه'};
const SHAPE={p:'تېره بڼه',g:'د ‎-ing بڼه',s:'د he یا she بڼه',n:'جمع',c:'پرتلیزه بڼه',u:'تر ټولو لوړه بڼه',o:'ملکیت'};
function wordShut(){$('wCard').hidden=true;$('mean').classList.remove('open');onWord?.classList.remove('on');onWord=null}
async function word(w){
  if(onWord===w)return wordShut();
  let d;try{d=await lexicon()}catch(e){return says('قاموس رانغی. انټرنېټ وګورئ او بیا هڅه وکړئ.')}
  if(!w.isConnected)return;
  onWord?.classList.remove('on');onWord=w;w.classList.add('on');
  const t=w.textContent,k=low_(t),here=w.closest('.ay').dataset.k,f=d.x[(w.closest('.nt')?'n':'')+here]?.[k]??d.f[k],c=$('wCard');
  if(!f){c.replaceChildren(top__(t,''),el('p',{className:'wn'},'دا کلمه لا په قاموس کې نشته.'))}
  else{
    const[i,x]=f.split(' '),[sh,po]=x.split('.'),h=d.h[i],[cap,ps,da,note,n,refs]=d.w[i].split('|'),base=cap||h;
    const sub=[KIND[po],sh&&SHAPE[sh]].filter(Boolean).join('، '),places=refs.split(' ').filter(r=>r&&r!==here).slice(0,4);
    c.replaceChildren(...real([top__(t,sub,sh&&base),
      el('div',{className:'wm'},...RAW([['پښتو',ps,'ps'],['دری',da,'prs']]).map(([l,v,g])=>el('div',{},el('small',{},l),el('b',{lang:g},...bits(v))))),
      note&&el('p',{className:'wn'},...bits(note)),
      n&&el('div',{className:'wr'},el('span',{},+n===1?'په ټوله ترجمه کې یوازې دلته راغلې.':`په ټوله ترجمه کې ${fa(n)} ځله.`),places.length>0&&+n>1&&el('span',{},'دلته هم:'),...+n>1?places.map(r=>{const[s,a]=r.split(':').map(Number);return el('button',{on:()=>meetWord(s,a,h)},`${sName(s)} ${fa(a)}`)}):[])]));
  }
  c.hidden=false;$('mean').classList.add('open');c.scrollTop=0;
  requestAnimationFrame(()=>{const b=$('mBody'),r=w.getBoundingClientRect(),q=b.getBoundingClientRect();if(r.bottom>q.bottom-10||r.top<q.top+10)b.scrollBy({top:r.top-q.top-q.height*.4,behavior:'smooth'})});
}
// Latin words inside Pashto text keep their own direction
const bits=t=>t.split(/([A-Za-z][A-Za-z.'’-]*(?:[ :,]+[A-Za-z][A-Za-z.'’-]*)*)/).map((x,i)=>i%2?latin_(x):x).filter(x=>x!=='');
const canSay=()=>'speechSynthesis'in window&&typeof SpeechSynthesisUtterance==='function';
function top__(t,sub,base){
  return el('header',{},canSay()&&/^[\x00-\x7f’‘-]+$/.test(t)&&el('button',{className:'ear','aria-label':'د کلمې تلفظ واورئ',svg:'sound',on:()=>sayWord(t)}),
    el('div',{},latin_(t,'b'),(sub||base)&&el('small',{},sub,base&&base!==t&&el('span',{},'، له ',latin_(base),' څخه'))),el('button',{className:'cl','aria-label':'د کلمې تړل',svg:'x',on:()=>{const w=onWord;wordShut();w?.focus({preventScroll:true})}}));
}
function sayWord(t){
  if(P.on)pause();
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t),v=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));u.lang='en-US';const best=v.find(x=>/en.US/i.test(x.lang)&&x.localService)||v.find(x=>/en.US/i.test(x.lang))||v[0];if(best)u.voice=best;u.rate=.85;
    u.onerror=e=>{if(!/cancel|interrupt/.test(e.error||''))says('دا موبایل د انګلیسي غږ نه لري.')};speechSynthesis.speak(u)}catch(e){says('دا موبایل د انګلیسي غږ نه لري.')}
}
async function meetWord(s,a,h){ // the same word in another ayah
  await meaning(s,a,{quiet:1});const A=ayBox(s+':'+a);if(!A)return;
  const o=dict.x[s+':'+a],i=String(dict.at.get(h)),w=[...A.querySelectorAll('.tr[data-l=en]>.tx .w')].find(w=>{const k=low_(w.textContent);return(o?.[k]??dict.f[k])?.split(' ')[0]===i});
  if(w)word(w);
}


// ---- its buttons
put_('nBack',ic('right'));$('nBack').onclick=close_;put_('nMarks',ic('ribbon'));$('nMarks').onclick=()=>topic('+marks');put_('nLook',ic('globe'));$('nLook').append(el('b',{},'ژبې'));$('nLook').onclick=mnLook;$('nWhere').onclick=()=>MN.at&&mnJump();
lab('nHere','up','د تلاوت ځای ته');$('nHere').onclick=()=>{MN.follow=true;MN.id='';meanState()};put_('nPlay',ic('play',1));$('nPlay').onclick=mnPlay;
$('nMode').append(seg(MODE,S.nv,v=>{S.nv=v;keep()},'د اورېدو ډول'));
addEventListener('keydown',e=>{if(e.key==='Escape'&&onWord){e.stopImmediatePropagation();const w=onWord;wordShut();w.focus({preventScroll:true})}},true);
