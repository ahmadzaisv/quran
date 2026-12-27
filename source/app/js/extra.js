// The language of the app, the plan for finishing the Quran, the ayah of the day, sharing, and the date.
'use strict';

// ---- the four languages
function tongueSheet(first){
  const names=RAW({ps:['پښتو','د اپ او معنا ژبه: پښتو'],prs:['دری','زبان برنامه و ترجمه: دری'],ur:['اردو','ایپ اور ترجمے کی زبان: اردو'],en:['English','App and translation in English']});
  inOf('tongue').replaceChildren(...real([first&&el('p',{className:'langs4'},...Object.values(RAW({a:'ژبه وټاکئ',b:'زبان را انتخاب کنید',c:'زبان منتخب کریں',d:'Choose your language'})).map(t=>el('span',{dir:'auto'},t))),
    el('div',{className:'tongues',role:'radiogroup'},...Object.entries(names).map(([k,[t,sub]])=>el('button',{role:'radio','aria-checked':String(k===LANG&&!first),lang:TONGUE[k][2],dir:TONGUE[k][1],on:()=>setLang(k)},el('b',{},t),el('small',{},sub)))),
    !first&&el('p',{className:'hint'},'د معنا ژبه په «معنا» او «غږ» کې جلا هم بدلولی شئ.')]));
  lift('tongue');
}
function setLang(k){store.set('tq-lang',k);S.tl=k;S.tls=null;keep();if(k===LANG&&window.LANG_)return shut();if(P.on)pause();try{history.replaceState(null,'',location.pathname)}catch(e){}location.reload()}
// ask the service worker to keep the texts of this language on the phone
const packAsk=()=>{try{navigator.serviceWorker?.controller?.postMessage({keep:FOLDER[S.tl]||''})}catch(e){}};

// ---- the date, by the moon and by the sun
const MOON=['محرم','صفر','ربیع الاول','ربیع الثاني','جمادی الاول','جمادی الثاني','رجب','شعبان','رمضان','شوال','ذوالقعده','ذوالحجه'],SUN=['وری','غویی','غبرګولی','چنګاښ','زمری','وږی','تله','لړم','لیندۍ','مرغومی','سلواغه','کب'];
function dates(){
  const f=c=>{try{const p=Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-'+c+'-nu-latn',{year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date).map(x=>[x.type,x.value]));return[parseInt(p.day),parseInt(p.month),parseInt(p.year)]}catch(e){return null}};
  let m=f('islamic-umalqura');if(m&&S.hadj&&moonFmt){const h=moonOf(new Date);m=[h[2],h[1],h[0]]}const s=(LANG==='ps'||LANG==='prs')&&f('persian');
  return[m&&m[1]<=12&&`${fa(m[0])} ${MOON[m[1]-1]} ${fa(m[2])}`,s&&`${fa(s[0])} ${SUN[s[1]-1]} ${fa(s[2])}`].filter(Boolean).join('  ·  ');
}

// ---- finishing the Quran in a number of days. at: the page to read next
const today=(d=0)=>{const t=new Date(Date.now()+d*864e5);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
const FIRST=2,PAGES=LAST-FIRST+1;
function planNow(){ // today's part: from, to, and how much of it is done
  const k=S.khatm;if(!k)return null;const day=today();
  if(k.day!==day){k.day=day;k.from=k.at;keep()}
  const gone=Math.round((new Date(day+'T12:00')-new Date(k.start+'T12:00'))/864e5),left=Math.max(1,k.days-gone),share=Math.max(1,Math.ceil((LAST-k.from+1)/left)),to=Math.min(LAST,k.from+share-1);
  return{from:k.from,to,at:k.at,left,share,done:k.at>to,all:(k.at-FIRST)/PAGES,end:k.at>LAST};
}
let readT=0;
function readPage(n){ // a page counts as read when it has been open for some seconds
  clearTimeout(readT);readT=setTimeout(()=>{
    if(document.hidden||under()!=='reader'||now!==n)return;rbPage(n);const d=today();if(S.days?.[0]!==d){S.days=[d,...S.days||[]].slice(0,400)}
    const k=S.khatm;if(k&&n===k.at){planNow();k.at=n+1;const p=planNow();if(p.end)says('مبارک! د قرآن کریم ختم مو بشپړ شو. الله دې قبول کړي.',7000);else if(p.at===p.to+1)says('شاباس! د نن ورځې برخه مو بشپړه شوه.',5000)}keep();
  },9000);
}
function streak(){const d=S.days||[];let n=0,k=d[0]===today()?0:1;while(d[n]===today(-(n+k)))n++;return n}
function planCard(){
  const p=planNow(),n=streak();
  if(!p)return el('button',{className:'card_ plan',on:()=>topic('+khatm')},el('span',{className:'chip',css:'--c:var(--g)',svg:'flag'}),el('span',{className:'x'},el('b',{},'د ختم پلان جوړ کړئ'),el('small',{},'هره ورځ یو څو مخونه، او ختم بشپړېږي')),el('span',{className:'go',svg:'left'}));
  const c=el('div',{className:'card_ plan'},ringOf(p.done?1:(p.at-p.from)/(p.to-p.from+1)),el('button',{className:'x',on:()=>topic('+khatm')},el('b',{},p.end?'ختم بشپړ شو':p.done?'د نن برخه بشپړه ده':`نن: صفحه ${fa(p.at)} تر ${fa(p.to)}`),el('small',{},[`د ختم ${fa(Math.round(p.all*100))}٪`,n>1&&`${fa(n)} ورځې پرله پسې`].filter(Boolean).join('، '))),!p.end&&el('button',{className:'pill',on:()=>goTo(p.at)},p.done?'نور هم':'لوستل'));
  return c;
}
function ringOf(v){const e=el('span',{className:'ring_','aria-hidden':'true'});e.innerHTML=`<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle class="v" cx="18" cy="18" r="15" pathLength="100" stroke-dasharray="${Math.round(v*100)} 100"/></svg>`;e.append(v>=1?el('i',{svg:'check'}):el('i',{},fa(Math.round(v*100))+'٪'));return e}
function khatmView(b){
  const p=planNow(),again=()=>{b.replaceChildren();khatmView(b)};
  const make=(days,from)=>{S.khatm={start:today(),days,at:from,from,day:today()};keep();again();says('پلان جوړ شو. نن پیل وکړئ.')};
  if(!p){
    let days=30,from=FIRST;const out=el('p',{className:'mid'}),tell_=()=>out.textContent=`هره ورځ ${fa(Math.ceil((LAST-from+1)/days))} مخونه`;
    b.append(el('p',{},'وټاکئ چې ختم په څو ورځو کې بشپړوئ. اپ به هره ورځ ستاسو برخه ښيي، او لوستل شوی مخ پخپله شمېري.'),
      el('div',{className:'card'},...real([opt('په څو ورځو کې؟',seg([7,15,30,60,120].map(v=>[v,fa(v)]),days,v=>{days=v;tell_()},'ورځې')),now>FIRST&&now<=LAST&&opt('له کومه ځایه؟',seg([[FIRST,'له پیله'],[Math.min(LAST,Math.max(FIRST,now)),`له صفحې ${fa(Math.max(FIRST,Math.min(LAST,now)))}`]],from,v=>{from=v;tell_()},'له کومه ځایه')),out,el('button',{className:'pill',css:'width:100%',on:()=>make(days,from)},'پلان پیل کړئ')])));
    tell_();return;
  }
  b.append(el('div',{className:'card kh'},ringOf(p.all),el('b',{},p.end?'ختم بشپړ شو':`له ${fa(PAGES)} مخونو ${fa(p.at-FIRST)} لوستل شوي`),el('span',{},p.end?'الله دې قبول کړي.':p.done?'د نن برخه بشپړه ده. سبا ته بله برخه درته ښودل کېږي.':`نن: صفحه ${fa(p.at)} تر ${fa(p.to)}`),
    !p.end&&el('small',{},`${fa(p.left)} ورځې پاتې، هره ورځ ${fa(p.share)} مخونه`),!p.end&&el('button',{className:'pill',on:()=>goTo(p.at)},el('span',{svg:'book'}),'لوستل')),
    el('div',{className:'card'},opt('تر کومې صفحې مو لوستلي؟',el('div',{className:'step_'},el('button',{className:'pill lite','aria-label':'یو مخ کم',on:()=>{S.khatm.at=Math.max(FIRST,S.khatm.at-1);S.khatm.from=Math.min(S.khatm.from,S.khatm.at);keep();again()}},'−'),el('b',{},fa(p.at-1)),el('button',{className:'pill lite','aria-label':'یو مخ زیات',on:()=>{S.khatm.at=Math.min(LAST+1,S.khatm.at+1);keep();again()}},'+'))),
      el('button',{className:'line_',on:()=>{S.khatm=null;keep();again()}},el('span',{svg:'again'}),'نوی پلان')));
}

// ---- an ayah for each day
const DAY_=[[2,152],[2,153],[2,186],[2,216],[2,261],[2,286],[3,8],[3,31],[3,103],[3,133],[3,139],[3,159],[3,200],[4,36],[5,2],[6,162],[7,55],[7,56],[7,156],[8,2],[9,51],[10,57],[10,62],[11,6],[11,114],[13,11],[13,28],[14,7],[14,40],[15,9],[16,90],[16,97],[16,128],[17,9],[17,23],[17,24],[17,80],[18,10],[18,46],[20,14],[20,25],[20,114],[21,87],[22,77],[23,1],[23,118],[24,35],[25,63],[25,74],[28,24],[29,45],[29,69],[30,21],[31,17],[31,18],[33,41],[33,56],[33,70],[35,15],[39,10],[39,53],[40,60],[41,30],[41,34],[42,19],[46,15],[47,7],[49,10],[49,12],[49,13],[50,16],[51,56],[55,60],[57,4],[59,18],[59,22],[63,9],[64,11],[65,2],[65,3],[66,8],[67,2],[73,8],[76,8],[87,14],[93,5],[94,5],[99,7],[103,3]];
function dayCard(){
  const n=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),[s,a]=DAY_[n%DAY_.length],w=el('div',{className:'words',dir:'rtl'}),t=el('p',{lang:TONGUE[S.tl][2],dir:TONGUE[S.tl][1]},'…');
  const c=el('section',{className:'card_ day'},el('header',{},el('b',{},'د نن ورځې آیت'),el('small',{},aName(s,a))),el('button',{className:'open__','aria-label':aName(s,a),on:()=>meaning(s,a)},w,t),
    el('div',{className:'three'},el('button',{on:()=>{wake();play_([[s,a]],aName(s,a),'one','qm')}},el('span',{svg:['play',1]}),'واورئ'),el('button',{on:()=>meaning(s,a)},el('span',{svg:'book'}),'معنا'),el('button',{on:()=>shareAyah(s,a)},el('span',{svg:'share'}),'شریکول')));
  Promise.all([pieces(s,a),written(S.tl,s,a)]).then(([all,m])=>{for(const[,p,h]of all)for(let i=0;i<h.length-6;i++)w.append(el('div',{},wordCanvas(p,h,i,all.reduce((x,b)=>x+b[2].length-6,0)>16?1.12:1.35)));t.textContent=m.tx.replace(/\[\d+\]/g,'')},()=>c.remove());
  return c;
}

// ---- an ayah as a picture to send: its whole text as it stands in the mushaf, the meaning, and where it is
async function shareAyah(s,a,tls=[S.tl]){ // the picture of an ayah, with the meaning in one or more languages
  says('انځور جوړېږي…');
  try{
    const[all,m]=await Promise.all([pieces(s,a),Promise.all(tls.map(l=>textIn(l,s,a)))]),W=1080,pad=84,was=pal;pal=CALM;let words=[];try{for(const[,p,h]of all)for(let i=0;i<h.length-6;i++)words.push(wordCanvas(p,h,i,1.7))}finally{pal=was}
    const n=words.length,k=(n>90?.8:n>45?1:n>22?1.25:1.6)*2.1/ratio(),gap=10*k,rows_=[[]];let x=0;
    for(const c of words){const w=c.width*k*.62;if(x+w>W-2*pad&&rows_[rows_.length-1].length){rows_.push([]);x=0}rows_[rows_.length-1].push([c,w,c.height*k*.62]);x+=w+gap}
    const rh=Math.max(...words.map(c=>c.height*k*.62))+6,cv=document.createElement('canvas'),c=cv.getContext('2d'),fnt=(z,b,l)=>`${b||400} ${z}px ${l==='ur'?'Nastaliq,':''}Vazirmatn,sans-serif`,T_=m.map((x,i)=>({l:tls[i],t:x.tx.replace(/\[\w+\]/g,''),r:[]})),body=T_.map(x=>x.t).join('\n\n'),fs=body.length>1100?26:body.length>480?31:37;
    for(const x of T_){await document.fonts.load(fnt(fs,400,x.l),x.t.slice(0,40));x.h=fs*(x.l==='ur'?2.15:1.75)}
    for(const x of T_){c.font=fnt(fs,400,x.l);let ln='';for(const w of x.t.split(/\s+/)){const t=ln?ln+' '+w:w;if(c.measureText(t).width>W-2*pad&&ln){x.r.push(ln);ln=w}else ln=t}x.r.push(ln)}
    const H=Math.round(120+rows_.length*rh+70+T_.reduce((n,x)=>n+x.r.length*x.h+26,-26)+190);cv.width=W;cv.height=H;
    c.fillStyle='#f5ebd7';c.fillRect(0,0,W,H);c.strokeStyle='#c9af4c';c.lineWidth=5;c.strokeRect(28,28,W-56,H-56);c.lineWidth=1.500;c.strokeRect(42,42,W-84,H-84);
    c.save();c.globalCompositeOperation='multiply';let y=100;for(const r of rows_){const tot=r.reduce((q,z)=>q+z[1]+gap,-gap);let X=(W+tot)/2;for(const[i,w,h]of r){c.drawImage(i,X-w,y,w,h);X-=w+gap}y+=rh}c.restore();
    y+=34;c.fillStyle='#c9af4c';c.fillRect(W/2-60,y,120,3);y+=26;c.fillStyle='#33272f';c.textAlign='center';c.textBaseline='middle';for(const x of T_){c.font=fnt(fs,400,x.l);c.direction=tong(x.l).d;for(const t of x.r){c.fillText(t,W/2,y+x.h/2);y+=x.h}y+=26}y-=26;
    y+=44;c.fillStyle='#7a2b35';c.font=`700 32px Vazirmatn,sans-serif`;c.direction=RTL?'rtl':'ltr';c.fillText(`سورت ${aName(s,a)}`,W/2,y);y+=46;c.fillStyle='#6b5d63';c.font='400 22px Vazirmatn,sans-serif';c.direction='ltr';c.fillText([...new Set(tls.map(l=>l==='ur'?'Tanzil.net':TONGUE[l]?'QuranEnc.com':XT(l)[4]))].join(' · '),W/2,y);
    const blob=await new Promise(r=>cv.toBlob(r,'image/png')),f=new File([blob],`quran-${s}-${a}.png`,{type:'image/png'}),t=`${body}\n(${aName(s,a)})`;$('toast').hidden=true;window.lastCard=cv;
    if(await nativeShare(cv,f.name,t))return;
    if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],text:t})}catch(e){if(e.name==='NotAllowedError')offer(cv,f,t)}}else offer(cv,f,t);
  }catch(e){says('انځور جوړ نه شو. بیا هڅه وکړئ.')}
}
function offer(cv,f,t){ // show it, with the ways to take it along
  const u=URL.createObjectURL(f);notice('آیت شریک کړئ',el('img',{src:u,alt:t,css:'width:100%;border-radius:16px;display:block'}),el('div',{className:'two_b'},navigator.canShare?.({files:[f]})?el('button',{className:'pill',on:()=>navigator.share({files:[f],text:t}).catch(()=>{})},el('span',{svg:'share'}),'شریک کړئ'):el('a',{className:'pill',href:u,download:f.name},el('span',{svg:'down'}),'انځور وساتئ'),el('button',{className:'pill lite',on:()=>navigator.clipboard?.writeText(t).then(()=>says('متن کاپي شو'),()=>{})},'متن کاپي کړئ')));
}
