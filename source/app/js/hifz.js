// For those who learn the Quran by heart: the day's lesson and revision, reciting from memory on the page itself with the words hidden,
// a listener on the phone that follows and tells the mistakes, tests, similar ayahs, a map of what is known, and the plan for Taraweeh.
'use strict';
const HF=Object.assign({on:0,pg:{},per:16,from:'end',cur:null,les:[],dd:30,man:0,miss:{},day:null,days:[],rep:3},(()=>{try{return JSON.parse(store.get('tq-hifz'))||{}}catch(e){return{}}})());
const hfKeep=()=>store.set('tq-hifz',JSON.stringify(HF));
// pg: page -> [strength 1 to 5, last day]; les: [day, surah, ayah, surah, ayah]; miss: 'surah:ayah:word' -> [times, last day, kind]
const hfPages=()=>Object.keys(HF.pg).map(Number).sort((a,b)=>a-b),juzPages=j=>{const o=[];for(let n=FIRST;n<=LAST;n++)if(ix.where[n]===j)o.push(n);return o};
const hfDays=()=>{const d=HF.days;let n=0,k=d[0]===today()?0:1;while(d[n]===today(-(n+k)))n++;return n};
const dayGap=(a,b=today())=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
const later=(x,y)=>x[0]-y[0]||x[1]-y[1];                   // the order of two ayahs
const onPage=async n=>{const o=[],s=new Set;for(const h of(await pageData(n)).h){const k=h[2]+':'+h[3];if(!s.has(k)){s.add(k);o.push([h[2],h[3]])}}return o};
const pagesOf=l=>[...new Set(l.map(([s,a])=>ix.ap[s-1][a-1]))];
const rangeName=l=>{const[a,z]=[l[0],l[l.length-1]];return a[0]===z[0]?`${sName(a[0])} ${fa(a[1])}${z[1]>a[1]?'–'+fa(z[1]):''}`:`${sName(a[0])} ${fa(a[1])} – ${sName(z[0])} ${fa(z[1])}`};

// ---- the day
async function hfLesson(){ // from where the last lesson ended, as many whole ayahs as fill the chosen number of lines
  if(!HF.per||!HF.cur)return null;const end=paraEnd(juzOf(...HF.cur)),rows_=new Set,out=[];
  for(let k=HF.cur;k;k=after(...k)){for(const[n,,h]of await pieces(...k))rows_.add(n+'/'+h[0]);if(out.length&&rows_.size>HF.per+1)break;out.push(k);if(rows_.size>=HF.per-1||!later(k,end))break}
  return out;
}
function hfNextJuz(j){const known=j_=>juzPages(j_).every(n=>HF.pg[n]);for(let i=0,k=j;i<30;i++){k=HF.from==='end'?(k===1?30:k-1):k%30+1;if(!known(k))return k}return 0}
const hfStartAt=j=>j===1?[1,1]:[...ix.ps[j-1]];
function hfDay(){
  if(HF.day?.d===today())return HF.day;
  const fresh_=new Set(HF.les.filter(l=>dayGap(l[0])<=7).flatMap(l=>pagesOf(run(l[1],l[2],l[3],l[4])))),K=hfPages().filter(n=>!fresh_.has(n)),n=Math.ceil(K.length/HF.dd),from=K.length?HF.man%K.length:0,man=[];
  for(let i=0;i<Math.min(n,K.length);i++)man.push(K[(from+i)%K.length]);
  HF.day={d:today(),done:{},man,step:n,weak:hfPages().filter(p=>HF.pg[p][0]<=1&&!man.includes(p)).slice(0,3)};hfKeep();return HF.day;
}
const hfRecent=()=>{const l=HF.les.filter(x=>{const g=dayGap(x[0]);return g>=1&&g<=7});return l.length?l:HF.les.slice(-7,-1).filter(x=>dayGap(x[0])>=1)};
function hfDone(k){const d=hfDay();if(k==='man'&&!d.done.man)HF.man=(HF.man+d.step)%Math.max(1,hfPages().length);d.done[k]=1;if(HF.days[0]!==today())HF.days=[today(),...HF.days].slice(0,400);hfKeep()}
function hfGrade(pages,g){ // 3 fluent, 2 a little stuck, 1 weak
  const n={};for(const k of HZ.bad.keys()){const[s,a]=k.split(':').map(Number),p=ix.ap[s-1][a-1];n[p]=(n[p]||0)+1}
  for(const p of pages){const was=HF.pg[p];if(!was)continue;let v=was[0];v=g===3?Math.min(5,v+1):g===2?Math.max(2,Math.min(3,v)):1;if(n[p]>1)v=1;else if(n[p])v=Math.min(v,2);HF.pg[p]=[v,today()]}
  hfKeep();
}
async function hfLearned(l){ // the lesson is known: move on, and count the pages that are now whole
  const z=l[l.length-1],first=ix.ap[l[0][0]-1][l[0][1]-1];
  for(let n=first;n<=LAST&&n<=ix.ap[z[0]-1][z[1]-1]+1;n++){const p=await onPage(n).catch(()=>[]);if(p.length&&later(p[p.length-1],z)<=0)HF.pg[n]=[2,today()]}
  HF.les.push([today(),...l[0],...z]);HF.les=HF.les.slice(-60);
  const j=juzOf(...z);if(!later(z,paraEnd(j))){for(const n of juzPages(j))if(!HF.pg[n]&&later((await onPage(n).catch(()=>[[115,1]])).at(-1),z)<=0)HF.pg[n]=[2,today()];const k=hfNextJuz(j);HF.cur=k?hfStartAt(k):null;says(`مبارک! سپاره ${fa(j)} بشپړه شوه.`,6000)}else HF.cur=after(...z);
  hfDone('new');
}

// ---- the first page
function hifzView(b){
  if(!HF.on)return hfBegin(b);
  const again=()=>{if(topicId==='+hifz'){b.replaceChildren();hifzView(b)}},K=hfPages(),d=hfDay(),juzs=[...Array(30)].filter((_,j)=>juzPages(j+1).every(n=>HF.pg[n])).length,streak_=hfDays();
  const step_=(k,t,sub,f,icon)=>el('li',{className:d.done[k]?'done':''},el('button',{on:f},el('span',{className:'chip',css:'--c:var(--'+({new:'g',rec:'b',man:'y',weak:'p'})[k]+')',svg:d.done[k]?'check':icon}),el('span',{className:'x'},el('b',{},t),el('small',{},sub)),el('span',{className:'go',svg:'left'})));
  const list_=el('ul',{className:'rows hday_'}),tasks=[];
  const rec=hfRecent(),recL=rec.flatMap(l=>run(l[1],l[2],l[3],l[4])),lessonRow=el('li',{});
  if(HF.per&&HF.cur){tasks.push('new');list_.append(lessonRow);hfLesson().then(l=>{if(lessonRow.isConnected&&l)lessonRow.replaceWith(step_('new',d.done.new?'نن نوی سبق زده شو':'نوی سبق',d.done.new?`بل سبق: ${rangeName(l)}`:rangeName(l),()=>topic('+hlearn',1),'book'))},()=>{})}
  if(rec.length){tasks.push('rec');list_.append(step_('rec','د تېرو ورځو سبق',`${fa(rec.length)} سبقونه، ${fa(pagesOf(recL).length)} مخونه`,()=>hzStart(recL,{k:'rec',t:'د تېرو ورځو سبق'}),'again'))}
  if(d.man.length){tasks.push('man');list_.append(step_('man','دور',`صفحه ${fa(d.man[0])}${d.man.length>1?' تر '+fa(d.man[d.man.length-1]):''}، ${fa(d.man.length)} مخونه`,()=>hzPages(d.man,{k:'man',t:'دور'}),'road'))}
  if(d.weak.length){tasks.push('weak');list_.append(step_('weak','کمزوري مخونه','صفحه '+d.weak.map(fa).join('، '),()=>hzPages(d.weak,{k:'weak',t:'کمزوري مخونه'}),'heart'))}
  const done=tasks.filter(k=>d.done[k]).length;
  b.append(...guideRow('Z'),el('div',{className:'card hfh'},ringOf(K.length/PAGES),el('div',{},el('b',{},`${fa(K.length)} له ${fa(PAGES)} مخونو حفظ`),el('small',{},[`${fa(juzs)} بشپړې سپارې`,streak_>1&&`${fa(streak_)} ورځې پرله پسې`].filter(Boolean).join('، ')))),
    el('h3',{},el('span',{},tasks.length?`د نن کار: ${fa(done)} له ${fa(tasks.length)}`:'د نن کار')),...real([tasks.length?list_:el('p',{className:'note'},'لا مو سبق نه دی ټاکلی. په تنظیماتو کې یې وټاکئ، یا پر نقشه خپل حفظ شوي مخونه په نښه کړئ.'),done===tasks.length&&tasks.length>0&&el('p',{className:'note good'},'شاباس! د نن ورځې ټول کار مو بشپړ دی.')]),
    el('h3',{},el('span',{},'وسیلې')),
    rows(['eye','g','ټکي پټ کړئ','هر مخ چې غواړئ، ټکي یې پټ کړئ او له یاده یې ووایئ',()=>topic('+hpick',1)],['check','b','ازموینه','بل آیت، ورک ټکی، کوم سورت',()=>topic('+htest',1)],['cross','p','زما تېروتنې',Object.keys(HF.miss).length?`${fa(Object.keys(HF.miss).length)} ټکي`:'لا څه نشته',()=>topic('+hmiss',1)],['star','y','ورته آیتونه','هغه آیتونه چې حافظان یې سره ګډوي',()=>topic('+halike',1)],['table','l','د حفظ نقشه','هر مخ څومره پوخ دی',()=>topic('+hmap',1)],['moon','o','د تراویحو پلان','د هر رکعت پیل او پای',()=>topic('+htar',1)],['gear','b','د حفظ تنظیمات','د سبق اندازه، دور',()=>topic('+hset',1)]));
  hfAgain=again;
}
let hfAgain=()=>{};
const guideRow=k=>{const q=PACK?told_('ui/'+k,''):[];return q.length?[el('button',{className:'hearall two_',on:()=>tellAll(q,'لارښود')},el('span',{svg:['sound']}),el('span',{},el('b',{},'لارښود واورئ')))]:[]};
const PER=[[4,'۴ کرښې'],[8,'نیم مخ'],[16,'یو مخ'],[32,'دوه مخونه'],[0,'یوازې دور']];
function hfForm(b,first){
  const juz_=new Set([...Array(30)].map((_,i)=>i+1).filter(j=>juzPages(j).every(n=>HF.pg[n]))),had=new Set(juz_);let per=HF.per,from=HF.from,dd=HF.dd,at=HF.cur?juzOf(...HF.cur):0;
  const grid=el('div',{className:'juzg',role:'group','aria-label':'حفظ شوې سپارې'}),draw__=()=>grid.replaceChildren(...[...Array(30)].map((_,i)=>el('button',{'aria-pressed':String(juz_.has(i+1)),on:()=>{juz_.has(i+1)?juz_.delete(i+1):juz_.add(i+1);draw__()}},fa(i+1))));draw__();
  const where__=el('select',{'aria-label':'سبق له کومې سپارې'},new Option('اپ دې یې پخپله وټاکي','0'),...[...Array(30)].map((_,i)=>new Option(`سپاره ${fa(i+1)}`,i+1)));where__.value=first?'0':String(at);
  b.append(el('div',{className:'card'},el('h4',{},'کومې سپارې مو حفظ دي؟'),el('p',{className:'hint'},'پر هرې سپارې ګوته کېږدئ. که لا مو نه وي حفظ کړې، تشې یې پرېږدئ.'),grid,el('button',{className:'link_',on:()=>{juz_.size===30?juz_.clear():[...Array(30)].forEach((_,i)=>juz_.add(i+1));draw__()}},'ټول قرآن')),
    el('div',{className:'card'},opt('هره ورځ نوی سبق',el('div',{className:'segw'},seg(PER,per,v=>per=v,'د سبق اندازه'))),opt('په کوم ترتیب؟',seg([['end','له ۳۰مې سپارې'],['start','له لومړۍ سپارې']],from,v=>from=v,'ترتیب')),opt('سبق له کومې سپارې',where__),opt('ټول حفظ په څو ورځو کې دور کوئ؟',seg([7,10,15,30,60].map(v=>[v,fa(v)]),dd,v=>dd=v,'د دور ورځې'))),
    el('button',{className:'pill wide',on:()=>{
      for(let j=1;j<=30;j++){if(juz_.has(j)&&!had.has(j))juzPages(j).forEach(n=>HF.pg[n]??=[3,today()]);if(!juz_.has(j)&&had.has(j))juzPages(j).forEach(n=>delete HF.pg[n])}
      const w=+where__.value;Object.assign(HF,{on:1,per,from,dd,day:null});
      if(w&&(first||w!==at))HF.cur=hfStartAt(w);else if(first||!HF.cur||juz_.has(juzOf(...HF.cur))){const j=hfNextJuz(from==='end'?1:30);HF.cur=j?hfStartAt(j):null}
      hfKeep();says(first?'پلان جوړ شو. نن پیل وکړئ.':'وساتل شو');if(first){b.replaceChildren();hifzView(b);$('tPane').scrollTop=0}else close_()}},first?'پیل کړئ':'وساتئ'));
}
function hfBegin(b){b.append(...guideRow('Z'),el('p',{},'دلته د حفظ هره ورځ منظمه کېږي: نوی سبق، د تېرو ورځو سبق، او دور. اپ به په یاد ساتي چې کوم مخ پوخ دی او کوم کمزوری.'));hfForm(b,1)}

// ---- the lesson, in four steps
function learnView(b){
  b.append(el('p',{className:'none'},'لوستل کېږي…'));
  hfLesson().then(l=>{if(topicId!=='+hlearn')return;if(!l)return b.replaceChildren(picture('hifz','art_'),el('p',{className:'none'},'اوس نوی سبق نشته. په تنظیماتو کې د نوي سبق اندازه او سپاره وټاکئ.'),el('button',{className:'pill wide',on:()=>topic('+hset',1)},'د حفظ تنظیمات'));
    const name=rangeName(l),rep_=el('div',{}),text_=el('div',{className:'card les'});let n=HF.rep;
    for(const[s,a]of l){const w=el('div',{className:'words',dir:'rtl'}),r=el('button',{className:'ln_','aria-label':`${aName(s,a)} واورئ`,on:()=>{wake();play_([[s,a]],aName(s,a),'one','q')}},w);pieces(s,a).then(all=>{for(const[,p,h]of all)for(let i=0;i<h.length-6;i++)w.append(wordCanvas(p,h,i,1.35))});text_.append(r)}
    const stepc=(k,t,sub,...x)=>el('section',{className:'step hs'},el('header',{},el('i',{className:'star'},fa(k)),el('h4',{},t)),el('p',{},sub),...x);
    const chain=()=>{const o=[];l.forEach((x,i)=>{for(let k=0;k<n;k++)o.push(x);if(i)for(let k=0;k<Math.ceil(n/2);k++)o.push(...l.slice(0,i+1))});return o};
    b.replaceChildren(el('p',{className:'mid hbn'},`${name}، صفحه ${pagesOf(l).map(fa).join('، ')}`),text_,
      stepc(1,'واورئ','سبق دوه درې ځله په غور واورئ او سترګې پر ټکو وساتئ.',el('button',{className:'pill',on:()=>{wake();play_(l,name,'keys','q')}},el('span',{svg:['play',1]}),'ټول سبق'),whoRow()),
      stepc(2,'په ما پسې ووایئ','قاري یو آیت وایي، بیا ستاسو وار دی.',el('button',{className:'pill',on:()=>tellAll(l.flatMap(([s,a],i)=>[{u:files({s,a}),card:text_.children[i]},{wait:1,long:1,card:text_.children[i]}]),name)},el('span',{svg:'mic'}),'پیل')),
      stepc(3,'ځنځیري تکرار','لومړی آیت، بیا دویم، بیا دواړه یوځای، او همداسې تر پایه.',seg([2,3,5,7,10].map(v=>[v,fa(v)]),n,v=>{n=HF.rep=v;hfKeep()},'هر آیت څو ځله'),el('button',{className:'pill',on:()=>{wake();play_(chain(),`${name}، تکرار`,'keys','q')}},el('span',{svg:'again'}),'تکرار')),
      stepc(4,'له یاده یې ووایئ','ټکي پټېږي. تاسو یې ووایئ، اپ غوږ درته نیسي.',el('button',{className:'pill',on:()=>hzStart(l,{k:'new',t:'نوی سبق'})},el('span',{svg:'eye'}),'پټ یې کړئ')),
      recBox(l,name),
      el('button',{className:'hearall',on:async()=>{quiet();if(P.on)halt();await hfLearned(l);says('سبق مو زده کړ. سبا یې بیا درته راوړو.',4000);close_()}},el('span',{svg:'check'}),el('span',{},el('b',{},'سبق مې زده شو'),el('small',{},'بل سبق به له دې ځایه پیل شي'))));
  }).catch(()=>topicId==='+hlearn'&&b.replaceChildren(el('p',{className:'none'},'سبق رانغی. انټرنېټ وګورئ او بیا هڅه وکړئ.')));
}
// the learner's own voice beside the reciter's; it stays in this page only
function recBox(l,name){
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return el('div',{});
  let r=null,url='',s_;const me=new Audio,b1=el('button',{className:'pill lite',on:async()=>{
      if(r){r.stop();return}
      try{if(P.on)pause();quiet();s_=await navigator.mediaDevices.getUserMedia({audio:true});const bits_=[];r=new MediaRecorder(s_);r.ondataavailable=e=>bits_.push(e.data);r.onstop=()=>{s_.getTracks().forEach(t=>t.stop());if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob(bits_,{type:r.mimeType}));r=null;say(b1,'mic','بیا ثبت');b2.hidden=false;me.src=url;me.play().catch(()=>{})};r.start();say(b1,'pause','بس')}catch(e){r=null;says('مایک ته اجازه نه ده ورکړل شوې.')}}}),
    b2=el('button',{className:'pill lite',hidden:true,on:()=>{if(P.on)pause();me.currentTime=0;me.play().catch(()=>{})}}),b3=el('button',{className:'pill lite',on:()=>{me.pause();wake();play_(l,name,'keys','q')}}),say=(e,i,t)=>{e.innerHTML=ic(i);e.append(t)};
  say(b1,'mic','خپل غږ ثبت کړئ');say(b2,'play','زما غږ');say(b3,'ear2','د قاري غږ');
  return el('div',{className:'card recb'},el('h4',{},'خپل غږ له قاري سره پرتله کړئ'),el('div',{className:'two_b'},b1,b2,b3));
}

// ---- reciting from memory, on the page
const HZ={on:false,list:[],set:new Set,len:{},how:3,open:new Set,bad:new Map,task:null,at:0,flat:[],help:0,mic:null,said:0};
const HOWN=['ښکاره','نیم پټ','لومړی توری','ټول پټ'];
async function hzPages(pages,task){const l=[],s=new Set;try{for(const n of pages)for(const x of await onPage(n)){const k=x.join(':');if(!s.has(k)){s.add(k);l.push(x)}}}catch(e){return lost()}hzStart(l,{...task,pages})}
async function hzStart(list,task){
  if(!list.length)return;quiet();if(P.i>=0)halt();says('چمتو کېږي…');
  const len={},flat=[];
  try{await Promise.all(list.map(async([s,a])=>{len[s+':'+a]=(await pieces(s,a)).reduce((n,x)=>n+x[2].length-6,0)-1}))}catch(e){return lost()}
  for(const[s,a]of list)for(let w=0;w<len[s+':'+a];w++)flat.push(`${s}:${a}:${w}`);
  Object.assign(HZ,{list,len,flat,set:new Set(list.map(x=>x.join(':'))),open:new Set,bad:new Map,task,at:0,help:0,said:0,how:HZ.how||3,began:Date.now()});
  goTo(ix.ap[list[0][0]-1][list[0][1]-1]);HZ.on=true;touch();dockState();relight();hzTell();$('toast').hidden=true;
  if(!store.get('tq-hzt')){store.set('tq-hzt','1');says('پر ټکي ګوته کېږدئ چې ښکاره شي. که غلط شوئ، ګوته لږه شېبه پرې ونیسئ.',6000)}
}
function hzOff(){hzMicStop();HZ.on=false;HZ.set.clear();$('hbar').hidden=true;dockState();relight()}
const hzHid=(k,w)=>HZ.set.has(k)&&w<HZ.len[k]&&!HZ.open.has(k+':'+w)&&(HZ.how===3||HZ.how===2||HZ.how===1&&w%2===1);
function hzCover(leaf,out){
  const put=(cls,x,y,w,h,W,H)=>{const m=document.createElement('i');m.className=cls;m.style.cssText=`left:${x/W*100}%;top:${y/H*100}%;width:${w/W*100}%;height:${h/H*100}%`;out.push(m)};
  const one=(k,w,x,y,wide,h,W,H)=>{const id=k+':'+w;if(hzHid(k,w)){const part=HZ.how===2?.66:1;put('cov',x-1.5,y+h*.02,wide*part+3,h*.96,W,H)}else if(HZ.bad.has(id))put('bad',x-1,y+1,wide+2,h-2,W,H);else if(HF.miss[id]&&HZ.set.has(k))put('old',x-1,y+1,wide+2,h-2,W,H);if(HZ.flat[HZ.at-1]===id&&!HZ.bad.has(id))put('word',x-1,y+1,wide+2,h-2,W,H)};
  if(leaf.cells){const[W,H]=leaf.size;for(const[x,y,w,h,s,a,i]of leaf.cells)one(s+':'+a,i,x,y,w,h,W,H);return}
  for(const h of leaf.p.h){const k=h[2]+':'+h[3];if(!HZ.set.has(k))continue;for(let i=0;i<h.length-6;i++)one(k,h[4]-1+i,h[6+i],ix.h-h[0]-h[1],h[5+i]-h[6+i],h[1],ix.w,ix.h)}
}
// which word is under the finger
function hzWord(p,cells,x,y){
  if(cells){const c=cells.find(c=>y>=c[1]&&y<c[1]+c[3]&&x>=c[0]-2&&x<=c[0]+c[2]+2);return c&&[c[4]+':'+c[5],c[6]]}
  for(const h of p.h)if(y>=h[0]&&y<h[0]+h[1]&&x<=h[5]&&x>=h[h.length-1])for(let i=0;i<h.length-6;i++)if(x<=h[5+i]&&x>=h[6+i])return[h[2]+':'+h[3],h[4]-1+i];
}
function hzTap(p,cells,x,y){
  const q=hzWord(p,cells,x,y);if(!q||!HZ.set.has(q[0]))return;const[k,w]=q,n=HZ.len[k];
  if(w>=n){const all=[...Array(n)].map((_,i)=>k+':'+i),hid=all.some(i=>!HZ.open.has(i));for(const i of all)hid?HZ.open.add(i):HZ.open.delete(i)}      // its number: the whole ayah, or hidden again
  else{const id=k+':'+w;if(HZ.open.has(id)&&!HZ.bad.has(id))HZ.open.delete(id);else HZ.open.add(id);HZ.at=HZ.flat.indexOf(id)+1}
  relight();hzTell();
}
function hzHold(p,cells,x,y){const q=hzWord(p,cells,x,y);if(!q||!HZ.set.has(q[0])||q[1]>=HZ.len[q[0]])return;const id=q[0]+':'+q[1];if(HZ.bad.has(id)){HZ.bad.delete(id);hzForgive(id)}else hzMiss(id,'x');HZ.open.add(id);relight();hzTell()}
const hzForgive=id=>{const m=HF.miss[id];if(m&&m[1]===today()&&m[0]<=1)delete HF.miss[id];hfKeep()};
function hzMiss(id,kind){if(HZ.bad.has(id))return;HZ.bad.set(id,kind);const m=HF.miss[id];HF.miss[id]=[(m?.[0]||0)+1,today(),kind];hfKeep();try{navigator.vibrate?.([40,60,40])}catch(e){}}
function hzNext(){ // one word of help
  let i=HZ.at;while(i<HZ.flat.length&&HZ.open.has(HZ.flat[i]))i++;if(i>=HZ.flat.length)i=HZ.flat.findIndex(x=>!HZ.open.has(x));if(i<0)return hzEnd();
  HZ.open.add(HZ.flat[i]);HZ.at=i+1;HZ.help++;hzSee();relight();hzTell();
}
const hzHere=()=>{const x=HZ.flat[Math.min(HZ.at,HZ.flat.length-1)].split(':').map(Number);return[x[0],x[1]]};
function hzSee(){const[s,a]=hzHere();pieces(s,a).then(l=>{const w=+(HZ.flat[Math.max(0,HZ.at-1)].split(':')[2]);const q=l.find(x=>w<x[2][4]-1+x[2].length-6)||l[0];if(q&&q[0]!==now&&HZ.on&&under()==='reader')jump(q[0],1)}).catch(()=>{})}
function hzTell(){
  if(!HZ.on)return;const hid=HZ.flat.reduce((n,x)=>n+!HZ.open.has(x),0);
  $('hzMsg').textContent=HZ.say||`${HZ.task.t}: ${rangeName(HZ.list)}`;$('hzMsg').classList.toggle('live',!!HZ.mic);$('hzBar').style.width=(1-hid/Math.max(1,HZ.flat.length))*100+'%';
  lab('hHow','eye',HOWN[HZ.how]);lab('hHelp','touch','یو ټکی');put_('hMic',ic(HZ.mic?'pause':'mic'));$('hMic').setAttribute('aria-label',HZ.mic?'مایک بند کړئ':'له یاده یې ووایئ، اپ غوږ نیسي');$('hMic').classList.toggle('on',!!HZ.mic);lab('hEar','ear2','آیت');lab('hEnd','check','بس');
}
const canStrict=()=>canOwn();
async function hzMic(){
  if(HZ.mic)return hzMicStop(1);if(!canStrict())return says('دا براوزر مایک ته اجازه نه ورکوي. په Chrome یا Safari کې یې پرانیزئ.',4500);
  if(P.on)pause();quiet();
  const r=await(EAR.strict??=earMod().then(m=>m.strictReady()).catch(()=>{EAR.strict=null;return false}));
  if(r)return hzListen();
  notice('د حفظ مایک',el('p',{},'له یاده یې ووایئ. اپ ټکی په ټکی درسره ځي. که ټکی پاتې شي، بل ټکی ووایئ یا آیت درڅخه هېر شي، سمدستي یې درته ښيي.'),el('p',{},'یو ځل شاوخوا ۴۲ MB راکښته کوي. بیا بې انټرنېټه کار کوي، او غږ له موبایله نه وځي.'),el('p',{className:'note'},'د پیل لپاره ښه دی چې ورو او څرګند ولولئ. دا مایک د استاد ځای نه نیسي.'),el('button',{className:'pill wide',on:()=>{shut();hzListen()}},'راکښته یې کړئ'));
}
async function hzListen(){
  let ctx,stream,ses,done=false,tap;const me={stop(){done=true;tap&&(tap.port.onmessage=null);stream?.getTracks().forEach(t=>t.stop());ctx?.close().catch(()=>{});stayOn(P.on||G.on)},end:async()=>{const s=ses;me.stop();if(s){const l=await s.end().catch(()=>[]);l.forEach(take);s.dispose()}}};HZ.mic=me;HZ.say='مایک چمتو کېږي…';hzTell();stayOn(true);
  const at0=HZ.at;let reach=at0-1,over=0;
  const take=o=>{
    if(!HZ.on)return;
    const idx=w=>{let n=w.word-1;const k=w.surah+':'+w.ayah;if(k==='37:130'&&n>2)n=2;return HZ.flat.indexOf(`${k}:${n}`)};
    if(o.type==='position'){
      for(const w of o.withdrawn||[]){const i=idx(w);if(i>=0&&i>=at0)HZ.open.delete(HZ.flat[i])}
      if(o.state!=='locked'||!o.observed[0])return;const i=idx(o.observed[0].word);if(i<0)return;HZ.said++;
      if(i>reach){if(i-reach<=6)for(let k=reach+1;k<=i;k++)HZ.open.add(HZ.flat[k]);else HZ.open.add(HZ.flat[i]);reach=i}else HZ.open.add(HZ.flat[i]);
      HZ.at=i+1;HZ.say='اورم…';hzSee();relight();hzTell();
      if(i>=HZ.flat.length-1&&!over)over=setTimeout(()=>HZ.mic===me&&hzEnd(),1600);
    }else if(o.type==='checker'){
      const i=idx(o.location),id=HZ.flat[i];if(!id)return;
      if(o.state==='confirmed'&&KINDS[o.errorClass]){hzMiss(id,KINDS[o.errorClass][0]);HZ.open.add(id);HZ.say=KINDS[o.errorClass][1]}
      else if((o.state==='resolved'||o.state==='uncertain')&&HZ.bad.has(id)&&HZ.bad.get(id)!=='x'){HZ.bad.delete(id);hzForgive(id)}
      relight();hzTell();
    }
  };
  try{
    ctx=new AudioContext;ctx.resume().catch(()=>{});const mic=navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:false,noiseSuppression:false,autoGainControl:true}});mic.catch(()=>{});
    const m=await earMod();await m.loadStrict(new URL('js/ort/',location.href).href,p=>{if(!done&&p<1){HZ.say=`راکښته کېږي: ${fa(Math.round(p*100))}٪`;hzTell()}});if(done)return;EAR.strict=Promise.resolve(true);
    stream=await mic;if(done)return stream.getTracks().forEach(t=>t.stop());
    ses=await m.recite(hzHere(),HZ.list[HZ.list.length-1]);if(done)return ses.dispose();
    tap=await micTap(ctx,stream);if(done)return;HZ.say='اورم… له یاده یې ووایئ';hzTell();
    let busy=0;tap.port.onmessage=e=>{if(done)return;busy++;ses.pushAudio(e.data,ctx.sampleRate).then(l=>{busy--;if(!done)l.forEach(take)},()=>{busy--;if(!done)hzMicStop(1)})};
  }catch(e){if(done)return;me.stop();HZ.mic=null;HZ.say='';hzTell();says(/NotAllowed|Permission|Security/.test(e?.name||'')?'مایک ته اجازه نه ده ورکړل شوې. د براوزر په تنظیماتو کې مایک ته اجازه ورکړئ، بیا هڅه وکړئ.':'مایک پیل نه شو. انټرنېټ وګورئ او بیا هڅه وکړئ.',5000)}
}
const KINDS={wrong_word:['w','بل ټکی مو ووایه'],omitted_word:['o','یو ټکی پاتې شو'],added_word:['a','یو ټکی زیات شو'],skipped_passage:['s','یوه برخه پاتې شوه']};
async function micTap(ctx,stream){
  const u=URL.createObjectURL(new Blob(["registerProcessor('tap2',class extends AudioWorkletProcessor{constructor(){super();this.b=[];this.n=0}process(i){const c=i[0]&&i[0][0];if(c){this.b.push(c.slice(0));this.n+=c.length;if(this.n>=4096){const o=new Float32Array(this.n);let k=0;for(const x of this.b){o.set(x,k);k+=x.length}this.port.postMessage(o,[o.buffer]);this.b=[];this.n=0}}return true}})"],{type:'text/javascript'}));
  await ctx.audioWorklet.addModule(u);URL.revokeObjectURL(u);const t=new AudioWorkletNode(ctx,'tap2'),mute=ctx.createGain();mute.gain.value=0;ctx.createMediaStreamSource(stream).connect(t);t.connect(mute).connect(ctx.destination);return t;
}
function hzMicStop(quietly){const m=HZ.mic;HZ.mic=null;HZ.say='';if(m)quietly?m.end().then(()=>HZ.on&&relight()):m.stop();if(HZ.on)hzTell()}
async function hzEnd(){
  if(HZ.mic){const m=HZ.mic;HZ.mic=null;HZ.say='';await m.end()}if(!HZ.on)return;hzTell();
  const bad=[...HZ.bad.keys()],pages=HZ.task.pages||pagesOf(HZ.list),done=g=>{const k=HZ.task.k,list=HZ.list;hfGrade(pages,g);if(k&&k!=='free'&&k!=='new')hfDone(k);shut();if(k==='new'&&g>1)notice('سبق مو له یاده ووایه',el('p',{},'که ډاډه یاست چې زده مو دی، په نښه یې کړئ. سبا به یې بیا درته راوړو.'),el('div',{className:'two_b'},el('button',{className:'pill',on:async()=>{shut();await hfLearned(list);says('سبق مو زده کړ. سبا یې بیا درته راوړو.',4000);hzLeave()}},'سبق مې زده شو'),el('button',{className:'pill lite',on:()=>{shut();hzStart(list,{k:'new',t:'نوی سبق'})}},'یو ځل بیا')));else{hzLeave();says(g===3?'ماشاءالله! پوخ مو دی.':g===2?'ښه ده. لږ نور تکرار یې پوخ کوي.':'خیر دی. سبا یې بیا درته راوړو.',4500)}};
  notice('څنګه و؟',...real([el('p',{className:'mid hbn'},rangeName(HZ.list)),el('p',{className:'mid'},[bad.length>1?`${fa(bad.length)} تېروتنې`:bad.length?'یوه تېروتنه':'بې تېروتنې',HZ.help&&`${fa(HZ.help)} ځله مرسته`].filter(Boolean).join('، ')),bad.length>0&&el('div',{className:'card badl'},...bad.slice(0,12).map(missRow)),
    el('div',{className:'rate3'},...[[3,'روان و','g'],[2,'لږ بند شوم','y'],[1,'کمزوری و','p']].map(([g,t,c])=>el('button',{css:`--c:var(--${c})`,on:()=>done(g)},t))),el('button',{className:'link_',on:()=>{shut();hzStart(HZ.list,HZ.task)}},'له سره یې ووایئ')]));
}
function hzLeave(){hzOff();if(stack.length>1){stack.pop();arrive()}hfAgain()}
const missRow=id=>{const[s,a,w]=id.split(':').map(Number);return el('button',{className:'mrow',on:()=>{wake();play_([[s,a]],aName(s,a),'one','q')}},wordsShown(s,a,Math.max(1,w),w+2,1.2),el('small',{},aName(s,a)))};

// ---- choose what to recite
function pickView(b){
  let j=juzOf(...(HF.cur||[1,1])),how=HZ.how;const list_=el('ul',{className:'list'}),draw__=()=>list_.replaceChildren(...juzPages(j).map(n=>el('li',{},el('div',{className:'row'},el('button',{className:'a',on:()=>hzPages([n],{k:'free',t:'صفحه '+fa(n)})},el('i',{className:'star'},fa(n)),el('span',{},el('b',{},'صفحه '+fa(n)),el('small',{},sName(surahAt(n)+1)))),HF.pg[n]&&el('span',{className:'dots','aria-label':`پوخوالی ${fa(HF.pg[n][0])} له ۵`},...[1,2,3,4,5].map(i=>el('i',{className:i<=HF.pg[n][0]?'f':''})))))));
  const s=el('select',{'aria-label':'سپاره',onchange:()=>{j=+s.value;draw__()}},...[...Array(30)].map((_,i)=>new Option(`سپاره ${fa(i+1)}`,i+1)));s.value=j;
  const t=el('select',{'aria-label':'سورت',onchange:()=>{const n=+t.value;if(n)hzStart(run(n,1,n,ix.surahs[n-1][2]),{k:'free',t:'سورت '+sName(n)})}},new Option('یو سورت وټاکئ…','0'),...ix.surahs.map((x,i)=>new Option(`${fa(i+1)}. ${sName(i+1)}`,i+1)));
  b.append(el('div',{className:'card'},opt('څومره پټ شي؟',seg([[3,'ټول'],[2,'لومړی توری ښکاره'],[1,'نیم ټکي']],how||3,v=>HZ.how=v,'پټول')),t,s),el('button',{className:'hearall two_',on:()=>hzPages(juzPages(j),{k:'free',t:`سپاره ${fa(j)}`})},el('span',{svg:'eye'}),el('span',{},el('b',{},'ټوله سپاره له یاده'))),list_);draw__();
}

// ---- the map: thirty rows, a square for each page
function mapView(b){
  const again=()=>{const y=$('tPane').scrollTop;b.replaceChildren();mapView(b);$('tPane').scrollTop=y},m=el('div',{className:'hmap'});
  for(let j=1;j<=30;j++){const l=juzPages(j),k=l.filter(n=>HF.pg[n]).length;m.append(el('div',{className:'jr'},el('button',{className:'jn','aria-label':`سپاره ${fa(j)}`,on:()=>notice(`سپاره ${fa(j)}`,el('p',{className:'mid'},`${fa(k)} له ${fa(l.length)} مخونو حفظ`),el('div',{className:'two_b'},el('button',{className:'pill',on:()=>{l.forEach(n=>HF.pg[n]??=[3,today()]);HF.on=1;HF.day=null;hfKeep();shut();again()}},'ټوله مې حفظ ده'),el('button',{className:'pill lite',on:()=>{l.forEach(n=>delete HF.pg[n]);HF.day=null;hfKeep();shut();again()}},'نښې پاکې کړئ')))},fa(j)),el('span',{className:'cells'},...l.map(n=>el('button',{className:'c'+(HF.pg[n]?.[0]||0),'aria-label':'صفحه '+fa(n),on:()=>{const v=HF.pg[n];notice('صفحه '+fa(n),el('p',{className:'mid'},v?dayGap(v[1])?`وروستی ځل: ${fa(dayGap(v[1]))} ورځې مخکې`:'وروستی ځل: نن':'لا حفظ نه ده'),el('div',{className:'rate3 five'},...[[0,'نه'],[1,'کمزوری'],[2,'منځنی'],[3,'ښه'],[5,'پوخ']].map(([g,t])=>el('button',{className:'c'+g,on:()=>{if(g)HF.pg[n]=[g,today()];else delete HF.pg[n];HF.on=1;HF.day=null;hfKeep();shut();again()}},t))),el('button',{className:'pill wide',on:()=>{shut();hzPages([n],{k:'free',t:'صفحه '+fa(n)})}},el('span',{svg:'eye'}),'له یاده یې ووایئ'))}})))))}
  b.append(el('p',{className:'mid hkey'},...[[1,'کمزوری'],[2,'منځنی'],[3,'ښه'],[5,'پوخ']].map(([c,t])=>el('span',{},el('i',{className:'c'+c}),t))),m,el('p',{className:'note'},'پر هر مخ ګوته کېږدئ. د سپارې پر شمېره ګوته کېږدئ چې ټوله سپاره په نښه کړئ.'));
}

// ---- mistakes
function missView(b){
  const l=Object.entries(HF.miss).map(([k,v])=>[k,v,k.split(':').map(Number)]).sort((x,y)=>x[2][0]-y[2][0]||x[2][1]-y[2][1]||x[2][2]-y[2][2]);if(!l.length)return b.append(picture('hifz','art_'),el('p',{className:'none'},'لا کومه تېروتنه نه ده ثبت شوې. چې له یاده لولئ، غلط ټکي دلته ساتل کېږي.'),el('button',{className:'pill wide',on:()=>topic('+hpick',1)},'له یاده ووایئ'));
  const keys=[...new Set(l.map(x=>x[2][0]+':'+x[2][1]))].map(k=>k.split(':').map(Number));
  b.append(el('button',{className:'hearall',on:()=>hzStart(keys,{k:'free',t:'زما تېروتنې'})},el('span',{svg:'eye'}),el('span',{},el('b',{},'دا آیتونه بیا له یاده ووایئ'),el('small',{},`${fa(keys.length)} آیتونه`))));
  const W={w:'بل ټکی مو ووایه',o:'پاتې شوی و',a:'زیات شوی و',s:'برخه پاتې شوې وه',x:'تاسو په نښه کړی'};
  for(const[k,v,[s,a,w]]of l){const c=el('div',{className:'card miss'},el('div',{className:'mw'},wordsShown(s,a,Math.max(1,w-2),w,1.35),el('mark',{},wordsShown(s,a,w+1,w+1,1.35)),wordsShown(s,a,w+2,w+4,1.35)),el('p',{},`${aName(s,a)}، ${W[v[2]]||''}${v[0]>1?`، ${fa(v[0])} ځله`:''}`),el('div',{className:'three'},el('button',{on:()=>{wake();play_([[s,a]],aName(s,a),'one','q')}},el('span',{svg:['play',1]}),'واورئ'),el('button',{on:()=>goAyah(s,a)},el('span',{svg:'book'}),'صفحه'),el('button',{on:()=>{delete HF.miss[k];hfKeep();c.remove()}},el('span',{svg:'check'}),'سم شو')));b.append(c)}
}

// ---- ayahs that are easily taken for one another (collected by a teacher of memorisers: github.com/Waqar144, CC0)
let alike_=null;const alikeReady=()=>alike_??=load('data/alike.json').catch(e=>{alike_=null;throw e});
const absAt=n=>book_.ayahs[n-1];
function unlike(A,B){ // which words of A are not in B, in order
  const a=A.map(w=>LOOSE[1](bareWords(w).join(''))),b=B.map(w=>LOOSE[1](bareWords(w).join(''))),t=[...Array(a.length+1)].map(()=>new Uint16Array(b.length+1));for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)t[i][j]=a[i]===b[j]?t[i+1][j+1]+1:Math.max(t[i+1][j],t[i][j+1]);
  const same=new Set;let i=0,j=0;while(i<a.length&&j<b.length)if(a[i]===b[j]){same.add(i);i++;j++}else t[i+1][j]>=t[i][j+1]?i++:j++;return k=>!same.has(k);
}
function alikeView(b){
  let j=HF.cur?juzOf(...HF.cur):1;const box=el('div',{className:'flow'}),s=el('select',{'aria-label':'سپاره',onchange:()=>{j=+s.value;draw__()}},...[...Array(30)].map((_,i)=>new Option(`سپاره ${fa(i+1)}`,i+1)));s.value=j;
  const words__=l=>l.flatMap(n=>absAt(n)[2].split(' ')),row_=(l,other,big_)=>{const[x,y]=absAt(l[0]),w=words__(l),odd=other?unlike(w,other):()=>false,far_=w.filter((_,i)=>odd(i)).length>w.length*.5;return el('div',{className:'al'+(big_?' first':'')},el('p',{className:'ar',lang:'ar',dir:'rtl'},...w.flatMap((t,i)=>[odd(i)!==far_?el('mark',{className:far_?'alq':''},t):t,' '])),el('div',{className:'alb'},el('small',{},aName(x,y)),el('button',{className:'ear','aria-label':`${aName(x,y)} واورئ`,svg:['play',1],on:()=>{wake();play_(l.map(n=>absAt(n).slice(0,2)),aName(x,y),'keys','q')}}),el('button',{className:'ear','aria-label':'په مصحف کې',svg:'book',on:()=>goAyah(x,y)})))};
  const draw__=()=>{box.replaceChildren(el('p',{className:'none'},'لوستل کېږي…'));Promise.all([bookReady(),alikeReady()]).then(([,l])=>{if(topicId!=='+halike')return;const mine=l.filter(g=>juzOf(...absAt(g[0][0]))===j);box.replaceChildren(el('p',{className:'mid hbn'},`په دې سپاره کې ${fa(mine.length)} ځایونه`));hdFlow(box,mine,([a,m])=>el('div',{className:'card alk'},row_(a,words__(m[0]),1),...m.map(x=>row_(x,words__(a)))))},()=>box.replaceChildren(el('p',{className:'none'},'رانغله. انټرنېټ وګورئ.')))};
  b.append(el('p',{},'دا آیتونه یو بل ته ورته دي. ژېړ رنګ توپیر ښيي، او شین رنګ هغه برخه چې یو شان ده.'),el('div',{className:'card slim'},s),box);draw__();
}

// ---- tests
function testView(b){
  let scope=hfPages().length?'mine':'30',n=10;const kinds=new Set(['go','next','word','surah']),s=el('select',{'aria-label':'له کومه ځایه',onchange:()=>scope=s.value},...real([hfPages().length>0&&new Option('زما ټول حفظ','mine'),...[...Array(30)].map((_,i)=>new Option(`سپاره ${fa(i+1)}`,i+1))]));s.value=scope;
  const K=[['go','دوام ورکړئ'],['next','بل آیت کوم دی؟'],['word','ورک ټکی'],['surah','کوم سورت؟']],pick_=el('div',{className:'chips'},...K.map(([k,t])=>el('button',{'aria-pressed':'true',on:e=>{if(kinds.has(k)){if(kinds.size>1)kinds.delete(k)}else kinds.add(k);e.currentTarget.setAttribute('aria-pressed',kinds.has(k))}},t)));
  b.append(el('p',{},'لکه د حفظ په سیالۍ کې: اپ پوښتنه کوي، تاسو ځواب ورکوئ. کمزوري مخونه پخپله ستاسو دور ته ځي.'),el('div',{className:'card'},opt('له کومه ځایه؟',s),opt('کومې پوښتنې؟',pick_),opt('څو پوښتنې؟',seg([5,10,20].map(v=>[v,fa(v)]),n,v=>n=v,'شمېر'))),el('button',{className:'pill wide',on:()=>{bookReady().then(()=>hfTest(b,scope,[...kinds],n),lost)}},'پیل کړئ'));
}
function hfTest(b,scope,kinds,n){
  const B=book_.ayahs,ok_=scope==='mine'?x=>HF.pg[ix.ap[x[0]-1][x[1]-1]]:x=>juzOf(x[0],x[1])===+scope,pool=B.map((x,i)=>i).filter(i=>ok_(B[i])&&B[i+1]&&B[i+1][0]===B[i][0]&&B[i][2].split(' ').length>=3);if(pool.length<4)return says('د ازموینې لپاره لږ تر لږه یو مخ حفظ په نښه کړئ.');
  const ask=mix(pool).slice(0,n).map((i,k)=>[kinds[k%kinds.length],i]);let at=0,good=0;const bad=new Set,pg=i=>ix.ap[B[i][0]-1][B[i][1]-1],short=(t,m=12)=>{const w=t.split(' ');return w.length>m?w.slice(0,m).join(' ')+' …':t},Ar=(t,c='')=>el('p',{className:'ar '+c,lang:'ar',dir:'rtl'},t);
  const next_=()=>{
    quiet();if(P.on)halt();if(at===ask.length){for(const p of bad)if(HF.pg[p])HF.pg[p]=[1,today()];if(bad.size&&HF.day)HF.day.weak=[...new Set([...bad].filter(p=>HF.pg[p]&&!HF.day.man.includes(p)).concat(HF.day.weak))].slice(0,5);hfKeep();b.replaceChildren(el('section',{className:'card quiz'},el('h4',{},good>=n*.8?'ماشاءالله!':'ښه هڅه مو وکړه'),el('b',{className:'score'},`${fa(good)} له ${fa(ask.length)}`),bad.size>0&&el('p',{},'دا مخونه نور تکرار غواړي: '+[...bad].sort((x,y)=>x-y).map(fa).join('، ')),el('button',{className:'pill wide',on:()=>hfTest(b,scope,kinds,n)},'بیا ازموینه'),bad.size>0&&el('button',{className:'pill lite wide',on:()=>hzPages([...bad].sort((x,y)=>x-y),{k:'free',t:'کمزوري مخونه'})},'دا مخونه له یاده ووایئ')));$('tPane').scrollTop=0;return}
    const[k,i]=ask[at],[s,a,t]=B[i],hear_=el('button',{className:'ear big','aria-label':'واورئ',svg:['sound'],on:()=>{wake();play_([[s,a]],aName(s,a),'one','q')}}),box=el('section',{className:'card quiz hq'}),said=el('p',{className:'said','aria-live':'polite'}),go_=()=>el('button',{className:'hearall next_',on:()=>{at++;next_()}},el('span',{svg:'left'}),el('span',{},el('b',{},at===ask.length-1?'پایله':'بله پوښتنه')));
    const mark_=v=>{v?good++:bad.add(pg(i))},head=t_=>el('header',{},el('h4',{},t_),el('small',{},`${fa(at+1)} له ${fa(ask.length)}`));
    const choose_=(t_,show,opts,ans,tell_)=>{const g=el('div',{className:'opts '+(k==='next'?'tall':'')},...opts.map(o=>el('button',{lang:'ar',dir:'rtl',on:e=>{if(g.dataset.done)return;g.dataset.done=1;const ok=o===ans;mark_(ok);e.currentTarget.classList.add(ok?'ok':'no');[...g.children][opts.indexOf(ans)].classList.add('ok');said.textContent=(ok?'سم دی':'سم ځواب په شین رنګ دی')+'. '+tell_;box.append(go_())}},o)));box.replaceChildren(head(t_),el('div',{className:'askrow'},show,hear_),g,said)};
    if(k==='go'){const out=el('div',{className:'ans',hidden:true}),q=B.slice(i+1,i+4).filter(x=>x[0]===s);for(const x of q)out.append(Ar(x[2]),el('small',{},aName(x[0],x[1])));
      box.replaceChildren(head('له دې وروسته ولولئ'),el('div',{className:'askrow'},Ar(t),hear_),el('p',{className:'hint'},'درې آیتونه له یاده ووایئ، بیا ځواب وګورئ.'),out,el('button',{className:'pill wide',on:e=>{out.hidden=false;e.currentTarget.replaceWith(el('div',{className:'rate3 two'},el('button',{css:'--c:var(--g)',on:()=>{mark_(1);at++;next_()}},'سم مې ووایه'),el('button',{css:'--c:var(--p)',on:()=>{mark_(0);at++;next_()}},'بند شوم')))}},'ځواب وښیئ'))}
    else if(k==='next'){const ans=short(B[i+1][2],8),o=new Set([ans]);for(const x of mix(pool.filter(x=>Math.abs(x-i)<60&&x!==i&&x!==i+1)).concat(mix(pool)))if(o.size<4)o.add(short(B[x][2],8));choose_('بل آیت کوم دی؟',Ar(t),mix([...o]),ans,aName(s,a+1))}
    else if(k==='surah'){const ans=sName(s),o=new Set([ans]);for(const x of mix(pool).concat(mix([...Array(114)].map((_,z)=>B.findIndex(y=>y[0]===z+1)))))if(o.size<4)o.add(sName(B[x][0]));choose_('دا آیت په کوم سورت کې دی؟',Ar(t),mix([...o]),ans,aName(s,a))}
    else{const w=t.split(' '),far_=w.map((x,z)=>z).filter(z=>z>0&&bareWords(w[z]).join('').length>=4),z=far_.length?far_[Math.random()*far_.length|0]:w.length-1,ans=w[z],o=new Set([ans]),near=mix(B.slice(Math.max(0,i-80),i+80).flatMap(x=>x[2].split(' '))).filter(x=>Math.abs(x.length-ans.length)<=3&&bareWords(x).join('')!==bareWords(ans).join('')),end=bareWords(ans).join('').slice(-2);for(const x of near.filter(x=>bareWords(x).join('').endsWith(end)).concat(near))if(o.size<4)o.add(x);choose_('کوم ټکی ورک دی؟',Ar(w.map((x,y)=>y===z?RAW('ــــــ'):x).join(' ')),mix([...o]),ans,aName(s,a))}
    b.replaceChildren(box);$('tPane').scrollTop=0;
  };next_();
}

// ---- Taraweeh: the whole Quran in so many nights, twenty rakats each, ending at the ends of ayahs, and of surahs where one is near
function tarView(b){
  const again=()=>{const y=$('tPane').scrollTop;b.replaceChildren();tarView(b);$('tPane').scrollTop=y};let N=HF.tn||27,night_=Math.min(N,HF.tt||1);
  b.append(el('div',{className:'card'},opt('ختم په څو شپو کې؟',seg([10,15,20,27,29].map(v=>[v,fa(v)]),N,v=>{HF.tn=v;HF.tt=1;hfKeep();again()},'شپې')),opt('کومه شپه؟',el('div',{className:'step_'},el('button',{className:'pill lite','aria-label':'مخکینۍ شپه',disabled:night_<2,on:()=>{HF.tt=night_-1;hfKeep();again()}},'−'),el('b',{},fa(night_)),el('button',{className:'pill lite','aria-label':'بله شپه',disabled:night_>=N,on:()=>{HF.tt=night_+1;hfKeep();again()}},'+')))));
  const box=el('div',{});b.append(box);
  bookReady().then(()=>{if(topicId!=='+htar')return;const F=book_.first,A=book_.ayahs,W=F[A.length],cut=[0],parts=N*20,size=W/parts;let i=0;
    for(let r=1;r<parts;r++){const to=W*r/parts;while(i<A.length&&F[i+1]<to)i++;let e=Math.abs(F[i+1]-to)<Math.abs(F[i]-to)?i+1:i;for(let d=0;d<8;d++)for(const x of[e+d,e-d])if(A[x]?.[1]===1&&Math.abs(F[x]-to)<size*.3){e=x;d=9;break}cut.push(Math.max(cut[cut.length-1]+1,e))}
    cut.push(A.length);const from=(night_-1)*20,s=A[cut[from]],z=A[cut[from+20]-1];
    box.append(el('p',{className:'mid hbn'},`${aName(s[0],s[1])} – ${aName(z[0],z[1])}`),el('button',{className:'hearall two_',on:()=>hzStart(A.slice(cut[from],cut[from+20]).map(x=>[x[0],x[1]]),{k:'free',t:`د ${fa(night_)} شپې تراویح`})},el('span',{svg:'eye'}),el('span',{},el('b',{},'د نن شپې برخه له یاده ووایئ'))),
      el('ol',{className:'tar'},...[...Array(20)].map((_,r)=>{const x=A[cut[from+r]],y=A[cut[from+r+1]-1];return el('li',{className:r%2?'':'odd'},el('button',{on:()=>goAyah(x[0],x[1])},el('i',{className:'star'},fa(r+1)),el('span',{},el('b',{className:'ar',lang:'ar'},x[2].split(' ').slice(0,5).join(' ')+' …'),el('small',{},`${rangeName([[x[0],x[1]],[y[0],y[1]]])}، صفحه ${fa(ix.ap[x[0]-1][x[1]-1])}`))))})),el('p',{className:'note'},'هر رکعت د یوه آیت په پای کې ختمېږي. که د سورت پای ته لږ پاتې وي، نو د سورت په پای کې.'))},()=>box.append(el('p',{className:'none'},'رانغله. انټرنېټ وګورئ.')));
}
Object.assign(TOOL,{'+hifz':['د حافظانو برخه',hifzView],'+hset':['د حفظ تنظیمات',b=>hfForm(b,0)],'+hlearn':['نوی سبق',learnView],'+hpick':['ټکي پټ کړئ',pickView],'+hmap':['د حفظ نقشه',mapView],'+hmiss':['زما تېروتنې',missView],'+halike':['ورته آیتونه',alikeView],'+htest':['د حفظ ازموینه',testView],'+htar':['د تراویحو پلان',tarView]});
// the card on the first page
function hifzCard(){
  if(!HF.on)return null;const d=hfDay(),t=[HF.per&&HF.cur&&'new',hfRecent().length&&'rec',d.man.length&&'man',d.weak.length&&'weak'].filter(Boolean),n=t.filter(k=>d.done[k]).length;if(!t.length)return null;
  return el('div',{className:'card_ plan'},ringOf(n/t.length),el('button',{className:'x',on:()=>topic('+hifz')},el('b',{},n===t.length?'د حفظ د نن کار بشپړ دی':'د حفظ د نن کار'),el('small',{},`${fa(n)} له ${fa(t.length)}، ${fa(hfPages().length)} مخونه حفظ`)),el('span',{className:'go',svg:'left'}));
}
$('hHow').onclick=()=>{HZ.how=(HZ.how+3)%4;relight();hzTell()};$('hHelp').onclick=hzNext;$('hMic').onclick=hzMic;$('hEnd').onclick=hzEnd;
$('hEar').onclick=()=>{hzMicStop(1);const[s,a]=hzHere();HZ.help++;wake();play_([[s,a]],aName(s,a),'one','q')};
