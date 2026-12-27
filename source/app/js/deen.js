// Prayer, wudu, the Prophet's lineage, supplications; prayer times, qibla and tasbih.
'use strict';
let deen=null,topicId='';
const DEEN={ps:'data/deen.json',prs:'data/deen-prs.json',ur:'data/deen-ur.json',en:'data/deen-en.json'};
const deenReady=load(DEEN[LANG]).then(o=>{deen=o;o.by=Object.fromEntries(o.t.map(t=>[t.id,t]));if(ix&&under()==='home'&&tab!=='Q'&&tab!=='H')home()},()=>{});
const COL=['g','b','y','o','l','p'];
const hue=id=>COL[[...id].reduce((a,c)=>a+c.charCodeAt(0),0)%6];
const SHOW={wudu:'wudu',salah:'salah',times:'clock',nasab:'dome',iman:'heart',names:'names',morning:'sun',daily:'dua',after:'tasbih',rabbana:'quran',jumuah:'dome',jamaat:'stand',ghusl:'w_head',tayammum:'w_face',grief:'heart',witr:'dua',janazah:'qiyam',najasa:'w_hands',arkan:'ruku',sahw:'sujud'};     // topics with a picture of their own
const topicRow=id=>{const t=deen.by[id];return[t.i,hue(id),t.t,t.d,()=>topic(id),SHOW[id]]};
let nPart='N';                                            // prayer or supplications, in one tab
function deenTab(k_){
  const k=k_==='N'?nPart:k_,title={N:'لمونځ او اودس',D:'دعاګانې او ذکر',M:'نور'}[k],w=el('div',{className:'wrap'});
  if(k_==='N')w.append(el('div',{css:'margin-bottom:14px'},seg([['N','لمونځ'],['D','دعاګانې']],nPart,v=>{nPart=v;home()},'لمونځ یا دعاګانې')));
  if(!deen){w.append(el('p',{className:'none'},navigator.onLine===false?'د دې برخې لپاره یو ځل انټرنېټ ته اړتیا ده.':'لوستل کېږي…'));return[headOf(title),w]}
  if(k==='N')w.append(nextPrayer(),el('div',{className:'tiles'},tile('kaaba','p','قبله','د کعبې لوری',()=>topic('+qibla')),tile('tasbih','l','تسبیح','شمېرونکی',()=>topic('+tasbih'))));
  if(k==='D')w.append(el('div',{className:'tiles',css:'margin-top:0'},tile('tasbih','l','تسبیح','شمېرونکی',()=>topic('+tasbih')),tile('names','g','د الله ۹۹ نومونه','له معنا سره',()=>topic('names'))));
  if(k==='M')w.append(grp('د نورو هېوادونو او ژبو لپاره'),rows(['book','y','د قرآن نسخې','مدني، ورش، قالون، دوري او شعبه',()=>topic('+ed'),'eds'],['globe','b','د معنا نورې ژبې',`${fa(XL.length)} ژبې`,()=>tongueList(l=>{if(!S.tls.includes(l))S.tls=[...S.tls.slice(0,2),l];keep();meaning(...S.nl||[1,1],{quiet:1})})]),grp('هره ورځ'),rows(['clock','g','زما لمونځونه','نننۍ او قضايي',()=>topic('+track'),'track'],['grid','l','هجري کلیزه','مهمې ورځې',()=>topic('+cal'),'cal'],['sound','o','د قرآن راډیو','شپه او ورځ',()=>topic('+radio'),'radio'],['star','y','د زکات حساب','نصاب او اندازه',()=>topic('+zakat'),'zakat']),grp('زما نښې'),rows(['ribbon','o','زما نښې','تلاوت، ترجمه او ساتلي آیتونه',()=>topic('+marks')]),grp('قرآن زده کړه'),rows(['star','p','د تجوید درسونه','دولس لنډ درسونه',()=>topic('+tajwid'),'letter'],['eye','g','د حافظانو برخه','سبق، دور، ازموینه',()=>topic('+hifz'),'hifz'],['flag','y','د ختم پلان','هره ورځ یوه برخه',()=>topic('+khatm')],['paint','l','د تجوید د رنګونو لارښود','د مصحف په پای کې',()=>goTo(550)],['book','o','د وقف نښې','او د سپارې څلورې برخې',()=>goTo(551)]),grp('احادیث'),rows(['book','l','احادیث','شپږ معتبر کتابونه، مکمل',()=>topic('+hadith'),'hadith'],['save','g','ساتل شوي احادیث','ستاسو نښې',()=>topic('+hsaved')]));
  for(const[t,ids]of deen.g[{N:'namaz',D:'dua',M:'more'}[k]])w.append(grp(t),rows(...ids.map(topicRow)));
  if(k==='M')w.append(grp('اپ'),rows(['globe','g','ژبه',TONGUE[LANG][0],()=>tongueSheet()],['gear','l','تنظیمات','بڼه، لیک، رڼا',moreSheet],['info','b','د اپ کارول','لنډ لارښود',help],['heart','p','سرچینې او مننه','له کومه ځایه اخیستل شوي',sources],['check','y','ستاسو محرمیت','څه په موبایل کې پاتې کېږي',PRIVACY]));
  return[headOf(title,k),w];
}

// ---- one topic on the screen
const TOOL={'+times':['د لمانځه وختونه',timesView],'+qibla':['قبله',qiblaView],'+tasbih':['تسبیح',tasbihView],'+khatm':['د ختم پلان',khatmView]};
const toolOf=id=>TOOL[id]||TOOL[id.split('/')[0]],trail=[];      // trail: what stood at each depth, and how far down it was
async function topic(id,deeper){
  const was={id:topicId,y:$('tPane').scrollTop};shut();
  if(top_()!=='topic'){stack.push('topic');trail.length=stack.length-1}else if(deeper){trail[stack.length-1]=was.id.startsWith('+hk/')?{id:hdHere(was.id),y:0}:was;stack.push('topic')}
  topicId=id;if(G.i>=0)quiet();paint();topicHead(id);$('tPane').scrollTop=0;$('body').replaceChildren();
  if(!toolOf(id)&&!deen)await deenReady;if(topicId===id)draw_();
}
function topicHead(id){const t=toolOf(id);$('tSize').hidden=!!t&&!/^\+h(k|adith|saved)/.test(id);$('topic').querySelector('h1').textContent=t?typeof t[0]==='function'?t[0](id):t[0]:deen?.by[id]?.t||''}
function topicBack(){ // one step up from a deeper page: show again what stood here
  const w=trail[stack.length-1];if(!w)return;trail.length=stack.length-1;topicId=w.id;topicHead(w.id);draw_();const p=$('tPane');p.scrollTop=w.y;let n=0;const t=setInterval(()=>{if(topicId!==w.id||++n>20||p.scrollTop>=w.y-2)return clearInterval(t);p.scrollTop=w.y},50);
}
function draw_(){
  const b=$('body'),tool=toolOf(topicId);if(tool){b.replaceChildren();tool[1](b,topicId);return}
  const t=deen?.by[topicId];if(!t){b.replaceChildren(el('p',{className:'none'},'دا برخه رانغله. انټرنېټ وګورئ او بیا هڅه وکړئ.'));return}
  $('topic').querySelector('h1').textContent=t.t;
  const hasWords=JSON.stringify(t.b).match(/"d",\[([^\]]*)/g)?.some(x=>x.match(/"(\w+)"/g).slice(1).some(k=>deen.d[k.slice(1,-1)]?.w))||/\["q",/.test(JSON.stringify(t.b));
  const cards=blocks(t.b,1,t.id),heads=cards.filter(x=>x.tagName==='H3'),learn=/^tj\d/.test(t.id),all=[...told_(t.id,null),...cards.flatMap(x=>(x.say||[]).map(c=>({...c,card:c.card||x})))];
  // the speaker beside a heading says everything up to the next heading
  for(const h of heads){const q=[];for(let i=cards.indexOf(h);cards[i]&&(cards[i]===h||cards[i].tagName!=='H3');i++)for(const c of cards[i].say||[])q.push({...c,card:c.card||cards[i]});if(q.length)h.append(el('button',{className:'ear','aria-label':`${h.textContent} واورئ`,on:()=>tellAll(q,h.firstChild.textContent),svg:['sound']}))}
  b.replaceChildren(...real([
    all.length>1&&el('button',{className:'hearall',on:()=>tellAll(all,t.t)},el('span',{svg:['play',1]}),el('span',{},el('b',{},'ټول واورئ'),el('small',{},Object.keys(PACK?.clips||{}).some(k=>k.startsWith(t.id+'/'))||natural()?'له پیله تر پایه':learn?'د قاري په غږ':'عربي او د آیتونو معنا'))),...learn?lessonHead(t,cards):[],
    heads.length>3&&el('nav',{className:'jump','aria-label':'برخې'},...heads.map(h=>el('button',{on:()=>h.scrollIntoView({behavior:'smooth',block:'start'})},h.firstChild.textContent))),
    !learn&&hasWords&&el('div',{className:'card slim'},toggle('ټکی په ټکی معنا','',S.ww,v=>{S.ww=v;keep();topicAgain()}))]),...cards,...learn?[lessonFoot(t)]:[],
    el('p',{className:'src'},`سرچینه: ${t.s}. لیکنه Claude برابره کړې ده، خو لا کوم عالم نه ده کتلې. `+(learn?'د حفص روایت دی. تجوید له قاري صاحب سره سمول غوره دي.':'د حنفي مذهب له مخې ده، د ځانګړي حالت لپاره له عالم وپوښتئ.')));
}
function topicAgain(){quiet();const y=$('tPane').scrollTop;draw_();$('tPane').scrollTop=y;requestAnimationFrame(()=>$('tPane').scrollTop=y)}
const words_=x=>({ex:()=>x[1]+'. '+x[2],lt:()=>x[1]+'. '+x[3],wq:()=>'',qz:()=>'',h:()=>x[1],p:()=>x[1],n:()=>x[1],ul:()=>x[1].join('. '),ol:()=>x[1].map((t,i)=>`${i+1}. ${t}`).join('. '),tb:()=>x[2].map(r=>r.map((t,i)=>i?`${x[1][i]}: ${t}`:t).join('، ')).join('. '),ch:()=>x[1].map((r,i)=>i?r[0]+(r[2]?'، '+r[2]:''):r[0]).join('، بیا '),tl:()=>x[1].map(r=>r.join(': ')).join('. '),nm:()=>x[1].map(r=>r.join(': ')).join('. ')})[x[0]]?.()||'';
function blocks(l,outer,id){
  let n=0;return l.flatMap((x,i)=>{
    const key=id+'/'+i;if(x[0]==='h')n=0;
    if(x[0]==='st'){const e=step_(++n,x),own=x[3].filter(b=>b[0]==='p').map(b=>b[1]).join(' ');e.say=[...told_(key,x[1]+'. '+own),...x[3].flatMap(b=>b[0]==='d'?b[1].flatMap(k=>duaClips(k,deen.d[k])):b[0]==='q'?ayahClips(b[1],b[2],b[3]):[])];if(e.say.length)e.querySelector('h4').after(speaker(e,x[1]));return e}
    const e=BLOCK[x[0]](x,outer);if(outer&&!Array.isArray(e)&&x[0]!=='q'){e.say=told_(key,words_(x));if(e.clips){e.say.push(...e.clips.map(c=>wordsClip(c.s,c.a,c.w1,c.w2,c.b)));e.querySelector('header').append(speaker(e,x[1]))}}return e});
}
const arabic=t=>/[\u064b-\u0652]/.test(t)&&!/[ټډړږښڅځېۍګپ]/.test(t);
const BLOCK={
  h:([,t])=>el('h3',{},el('span',{},t)),p:([,t])=>el('p',{},t),n:([,t])=>el('p',{className:'note'},t),
  ul:([,l])=>el('ul',{className:'dot'},...l.map(t=>el('li',{},el('span',{},t)))),ol:([,l])=>el('ol',{className:'num'},...l.map(t=>el('li',{},el('span',{},t)))),
  tb:([,h,r])=>el('div',{className:'tb'},el('table',{},el('thead',{},el('tr',{},...h.map(t=>el('th',{},t)))),el('tbody',{},...r.map(c=>el('tr',{},...c.map(t=>el('td',arabic(t)?{className:'ar',lang:'ar'}:{},t))))))),
  d:([,ids],outer)=>ids.map(k=>dua(k,deen.d[k],outer)),
  q:([,s,a,b,t],outer)=>quranBlock(s,a,b,t,outer),
  a:([,t])=>el('div',{className:'card'},el('p',{className:'ar',lang:'ar'},t)),
  ch:([,l])=>el('ol',{className:'chain'},...l.map(([a,b,c])=>el('li',{},el('b',{},a),el('span',{className:'ar',lang:'ar'},b),c&&el('small',{},c)))),
  tl:([,l])=>el('ul',{className:'tl'},...l.map(([a,b])=>el('li',{},el('b',{},a),b))),
  nm:([,l])=>el('ul',{className:'names'},...l.map(([a,b])=>el('li',{},el('span',{className:'ar',lang:'ar'},a),el('small',{},b)))),
};
function step_(n,[,t,f,b]){const h=el('header',{},el('i',{className:'star'},fa(n)),el('h4',{},t));const s=el('section',{className:'step'});if(f){const g=el('span',{className:'fig'});g.innerHTML=pic(f);s.append(g)}s.append(h,...blocks(b));return s}
function dua(k,d,outer){
  const box=el('div',{className:'dua'+(outer?' card':'')});box.say=duaClips(k,d);box.append(el('div',{className:'h'},...real([el('b',{},d.t),d.x&&el('span',{},d.x),box.say.length>0&&speaker(box,d.t)])));
  if(S.ww&&d.w){const A=d.a.split(' ');box.append(el('div',{className:'ww'},...A.map((a,i)=>el('div',{},el('span',{className:'ar',lang:'ar'},a),el('span',{},d.w[i])))))}
  else box.append(el('p',{className:'ar',lang:'ar'},d.a));
  box.append(el('p',{},d.p));if(d.s)box.append(el('p',{className:'s'},d.s));return box;
}
// ayahs drawn from the mushaf itself, in its colours, with the word meanings and the translation
function quranBlock(s,a,b,t,outer){
  const name=t||`${sName(s)} ${fa(a)}${b>a?'–'+fa(b):''}`,w=el('div',{className:'ww'}),ps=el('p',{},'…');
  const box=el('div',{className:'dua'+(outer?' card':'')},el('div',{className:'h'},el('b',{},name),el('button',{'aria-label':'په قرآن کې یې وګورئ',on:()=>goAyah(s,a)},el('span',{svg:'book'}))),w,ps,el('p',{className:'s'},`سورت ${sName(s)}، آیت ${fa(a)}${b>a?' تر '+fa(b):''}`));
  box.say=ayahClips(s,a,b);box.querySelector('.h b').after(speaker(box,name));
  (async()=>{const out=[];
    for(let i=a;i<=b;i++){const[all,m]=await Promise.all([pieces(s,i),written(S.tl,s,i)]),mean=m.tx.replace(/\[\d+\]/g,''),g=m.ww?m.ww.split('|'):[];let n=0;out.push(b>a?`${mean} (${fa(i)})`:mean);
      for(const[,p,h]of all)for(let k=0;k<h.length-6;k++){const c=el('div',{},wordCanvas(p,h,k,1.3));if(S.ww&&n<g.length)c.append(el('span',{},g[n]));else{c.style.background='none';c.style.padding='0 1px'}n++;w.append(c)}}
    ps.textContent=out.join(' ')})().catch(()=>ps.textContent='آیت رانغی. انټرنېټ وګورئ.');
  return box;
}
// ---- where the person is: a city from the list, or the phone's own position, kept only in this browser
const K='K',CITY=KEY([['کابل',34.528,69.172],['کندهار',31.62,65.716],['هرات',34.353,62.204],['مزار شریف',36.709,67.111],['جلال‌آباد',34.434,70.448],['خوست',33.34,69.92],['غزني',33.549,68.423],['کندز',36.728,68.868],['لښکرګاه',31.594,64.372],['پلخمري',35.945,68.715],['ګردېز',33.597,69.226],['فراه',32.375,62.112],['شبرغان',36.667,65.754],['میمنه',35.922,64.784],['تالقان',36.736,69.535],['فیض‌آباد',37.117,70.58],['بامیان',34.822,67.827],['چغچران',34.523,65.252],['اسعدآباد',34.873,71.147],['مهترلام',34.671,70.21],['محمود راقي',35.017,69.333],['چاریکار',35.013,69.171],['بازارک',35.313,69.515],['میدان ښار',34.397,68.862],['پل علم',33.995,69.023],['ښرنه',33.176,68.73],['کلات',32.106,66.908],['ترینکوټ',32.627,65.873],['نیلي',33.722,66.13],['قلعه نو',34.987,63.129],['ایبک',36.265,68.017],['زرنج',30.96,61.86],['پارون',35.421,70.923]].map(c=>[...c,'Asia/Kabul',K]).concat([
  ['پېښور',34.015,71.525,'Asia/Karachi',K],['کوټه',30.18,66.975,'Asia/Karachi',K],['کراچۍ',24.861,67.01,'Asia/Karachi',K],['اسلام‌آباد',33.684,73.048,'Asia/Karachi',K],
  ['مکه مکرمه',21.423,39.826,'Asia/Riyadh','U'],['مدینه منوره',24.471,39.612,'Asia/Riyadh','U'],['ریاض',24.714,46.675,'Asia/Riyadh','U'],['دوبۍ',25.205,55.271,'Asia/Dubai','D'],['دوحه',25.285,51.531,'Asia/Qatar','U'],['استانبول',41.008,28.978,'Europe/Istanbul','T'],['تهران',35.689,51.389,'Asia/Tehran','M'],['مشهد',36.297,59.606,'Asia/Tehran','M'],
  ['لندن',51.507,-.128,'Europe/London','M'],['هامبورګ',53.551,9.994,'Europe/Berlin','M'],['فرانکفورت',50.11,8.682,'Europe/Berlin','M'],['ویانا',48.208,16.374,'Europe/Vienna','M'],['سټاکهولم',59.329,18.069,'Europe/Stockholm','M'],
  ['سکرامنټو',38.582,-121.494,'America/Los_Angeles','N'],['فریمونټ',37.549,-121.989,'America/Los_Angeles','N'],['لاس انجلس',34.052,-118.244,'America/Los_Angeles','N'],['نیویارک',40.713,-74.006,'America/New_York','N'],['واشنګټن',38.907,-77.037,'America/New_York','N'],['ټورنټو',43.653,-79.383,'America/Toronto','N'],['سیډني',-33.869,151.209,'Australia/Sydney','M'],['ملبورن',-37.814,144.963,'Australia/Melbourne','M']]));
const HOW=[['K','کراچۍ (افغانستان، پاکستان)','Karachi'],['M','د اسلامي نړۍ رابطه','MuslimWorldLeague'],['U','ام القری (سعودي)','UmmAlQura'],['N','شمالي امریکا (ISNA)','NorthAmerica'],['E','مصر','Egyptian'],['T','ترکیه','Turkey'],['D','دوبۍ','Dubai']];
function place(){
  if(S.city==='*'&&S.spot){const[a,b]=S.spot;return{name:'زما ځای',lat:a,lon:b,tz:undefined,how:b>60&&b<78&&a>23&&a<39?'K':b<-30?'N':b>34&&b<56&&a>12&&a<32?'U':'M'}}
  const c=CITY.find(x=>x[0]===S.city);return c?{name:L(c[0]),lat:c[1],lon:c[2],tz:c[3],how:c[4]}:null;
}
let lib=null;const adhanReady=()=>lib??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='js/adhan.js';s.onload=()=>ok(window.adhan);s.onerror=()=>{lib=null;no()};document.head.append(s)});
const PRAY=[['fajr','سهار'],['sunrise','لمر راختل'],['dhuhr','ماسپښین'],['asr','مازدیګر'],['maghrib','ماښام'],['isha','ماسخوتن']];
function timesOn(A,p,off=0){
  const[y,m,d]=new Intl.DateTimeFormat('en-CA',{timeZone:p.tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(Date.now()+off*864e5)).split('-').map(Number);
  const c=new A.Coordinates(p.lat,p.lon),q=A.CalculationMethod[HOW.find(h=>h[0]===(S.method||p.how))[2]]();q.madhab=S.asr==='s'?A.Madhab.Shafi:A.Madhab.Hanafi;q.highLatitudeRule=A.HighLatitudeRule.recommended(c);
  const t=new A.PrayerTimes(c,new Date(y,m-1,d),q);t.last=new A.SunnahTimes(t).lastThirdOfTheNight;return t;
}
const hm=(t,p)=>isNaN(t)?'—':fa(new Intl.DateTimeFormat('en-US',{timeZone:p.tz,hour:'numeric',minute:'2-digit',hour12:true}).format(t).replace(/\s?[AP]M/i,''));
function coming(A,p){const t=timesOn(A,p),n=PRAY.filter(x=>x[0]!=='sunrise').find(([k])=>t[k]>Date.now());return n?[n[0],n[1],t[n[0]],t]:['fajr','سهار',timesOn(A,p,1).fajr,t]}
const left=ms=>{const m=Math.max(1,Math.round(ms/6e4)),h=Math.floor(m/60),r=m%60;return[h&&(h>1?`${fa(h)} ساعته`:'یو ساعت'),r&&(r>1?`${fa(r)} دقیقې`:'یوه دقیقه')].filter(Boolean).join(' او ')};
function nextPrayer(){
  const p=place(),b=el('button',{id:'next',on:()=>topic('+times')},el('span',{className:'chip',css:'--c:var(--y)',svg:'clock'}),el('span',{className:'n'},el('b',{},'د لمانځه وختونه'),el('small',{},p?'…':'خپل ښار وټاکئ')),el('span',{className:p?'at':'go',svg:p?undefined:'left'}));
  if(p){b.lastChild.replaceChildren();adhanReady().then(A=>{const[,t,at]=coming(A,p);b.querySelector('b').textContent='راتلونکی: '+t;b.querySelector('small').textContent=`${left(at-Date.now())} وروسته، ${p.name}`;b.lastChild.textContent=hm(at,p)},()=>{b.querySelector('small').textContent=p.name})}
  return b;
}
function where_(again){ // choose a city, or ask the phone
  const s=el('select',{'aria-label':'ښار',onchange:e=>{if(e.target.value==='*')return spot();S.city=e.target.value;S.method='';keep();again()}},new Option('ښار وټاکئ…',''),...S.spot?[new Option('زما ځای','*')]:[],...CITY.map(c=>new Option(L(c[0]),c[0])));s.value=S.city;
  const spot=()=>{if(!navigator.geolocation)return says('دا موبایل ځای نه شي ښودلی');says('ځای لټول کېږي…');navigator.geolocation.getCurrentPosition(g=>{S.spot=[+g.coords.latitude.toFixed(2),+g.coords.longitude.toFixed(2)];S.city='*';S.method='';keep();again()},()=>says('ځای ونه موندل شو. ښار له لېست څخه وټاکئ.'),{timeout:15000,maximumAge:6e5})};
  return el('div',{className:'card',css:'display:grid;gap:10px'},s,!place()&&el('div',{className:'towns'},...CITY.slice(0,8).map(c=>el('button',{on:()=>{S.city=c[0];S.method='';keep();again()}},L(c[0])))),el('button',{className:'pill lite',on:spot},el('span',{svg:'pin'}),'زما د ځای له مخې'));
}
function timesView(b){
  const p=place(),again=()=>{if(S.bell)bells();if(topicId==='+times')draw_()};b.append(where_(again));
  if(!p){b.prepend(picture('dome','art_'));b.append(el('p',{className:'note'},'خپل ښار وټاکئ، نو د هرې ورځې وختونه به دلته او په کور کې وښودل شي. ستاسو ځای یوازې په همدې موبایل کې ساتل کېږي.'));return}
  const box=el('div',{className:'tb'});b.append(box);
  adhanReady().then(A=>{const[k,n,at,t]=coming(A,p);if(!box.isConnected)return;
    box.append(el('table',{},el('tbody',{},...[...PRAY,['last','د شپې وروستۍ درېیمه برخه (تهجد)']].map(([x,l])=>el('tr',{className:x===k?'now-row':''},el('td',{},l,x===k&&el('small',{css:'display:block;font-weight:400'},`${left(at-Date.now())} وروسته`)),el('td',{className:'at'},hm(x===k?at:t[x],p)))))))},()=>box.append(el('p',{className:'none'},'وختونه رانغلل. انټرنېټ وګورئ.')));
  b.append(...real([bellRow()]));
  const m=el('select',{'aria-label':'د حساب طریقه',onchange:e=>{S.method=e.target.value;keep();again()}},...HOW.map(h=>new Option(h[1],h[0])));m.value=S.method||p.how;
  b.append(el('div',{className:'card'},opt('د مازدیګر وخت',seg([['h','حنفي'],['s','صاحبین، یو برابر']],S.asr==='s'?'s':'h',v=>{S.asr=v;keep();again()},'د مازدیګر وخت')),opt('د حساب طریقه',m)),
    el('p',{className:'note'},'دا وختونه د لمر له مخې حساب شوي دي او د جومات له وخت سره څو دقیقې توپیر لرلی شي. په روژه کې د خپل جومات وخت ومنئ.'));
}
// ---- qibla
function qiblaView(b){
  const p=place(),again=()=>{if(topicId==='+qibla')draw_()};b.append(where_(again));if(!p){b.prepend(picture('kaaba','art_'));b.append(el('p',{className:'note'},'خپل ښار وټاکئ یا د ځای تڼۍ ووهئ.'));return}
  adhanReady().then(A=>{if(topicId!=='+qibla')return;
    const q=A.Qibla(new A.Coordinates(p.lat,p.lon)),d=el('div'),say=el('p',{className:'mid'},'');
    const ticks=[...Array(24)].map((_,i)=>`<path d="M100 10v${i%6?6:11}" transform="rotate(${i*15} 100 100)"/>`).join('');
    d.innerHTML=`<svg id="dial" viewBox="0 0 200 200" role="img" aria-label="${`د قبلې لوری ${fa(Math.round(q))} درجې له شماله`}"><path d="M100 1l6 9H94z" fill="#c9af4c"/><g id="rose"><circle cx="100" cy="100" r="92" fill="var(--card)" stroke="var(--line)" stroke-width="2"/><g stroke="currentColor" stroke-width="1.500" opacity=".45">${ticks}</g><g fill="currentColor" font-size="13" text-anchor="middle" font-family="Vazirmatn"><text x="100" y="62">${'شمال'}</text><text x="100" y="148">${'سویل'}</text><text x="146" y="104">${'ختیځ'}</text><text x="54" y="104">${'لوېدیځ'}</text></g><g transform="rotate(${q} 100 100)"><path d="M100 100V40" stroke="#c9af4c" stroke-width="4" stroke-linecap="round"/><rect x="87" y="12" width="26" height="26" rx="3" fill="#1c1c1c"/><path d="M87 20h26" stroke="#c9af4c" stroke-width="3"/></g><circle cx="100" cy="100" r="6" fill="currentColor"/></g></svg>`;
    let got=false;const turn_=e=>{const r=$('rose');if(!r){removeEventListener('deviceorientationabsolute',turn_);removeEventListener('deviceorientation',turn_);return}
      const h=e.webkitCompassHeading??(e.absolute&&e.alpha!==null?360-e.alpha:null);if(h===null||h===undefined)return;got=true;r.setAttribute('transform',`rotate(${-h} 100 100)`);const x=((q-h)%360+540)%360-180;say.textContent=Math.abs(x)<5?'سم د قبلې پر لور یاست':`${fa(Math.round(Math.abs(x)))} درجې ${x>0?'ښي':'کیڼ'} لور ته وګرځئ`;say.style.fontWeight=700};
    const live_=async()=>{try{if(window.DeviceOrientationEvent?.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')return says('د قطب‌نما اجازه ورنه کړل شوه');addEventListener('deviceorientationabsolute',turn_);addEventListener('deviceorientation',turn_);says('موبایل هوار ونیسئ');setTimeout(()=>{if(!got&&$('rose'))say.textContent='دا وسیله قطب‌نما نه لري. له شماله یې درجې وکاروئ.'},2500)}catch(e){says('قطب‌نما چالان نه شو')}};
    b.append(d,el('p',{className:'mid',css:'font-size:1.15em'},`${p.name}: قبله له شماله ${fa(Math.round(q))} درجې د ساعت د ستنې پر لور ده.`),say,el('p',{className:'mid'},el('button',{className:'pill',on:live_},el('span',{svg:'qibla'}),'قطب‌نما چالان کړئ')),
      el('p',{className:'note'},'موبایل هوار ونیسئ او له اوسپنې، مقناطیس او موټره یې لرې وساتئ. د موبایل قطب‌نما کله کله غلطېږي، نو د جومات محراب یا د لمر لوری هم وګورئ.'));
  },()=>b.append(el('p',{className:'none'},'رانغله. انټرنېټ وګورئ.')));
}
// ---- tasbih
const SAY=[['سُبْحَانَ اللَّهِ','الله پاک دی'],['الْحَمْدُ لِلَّهِ','ټول حمد الله لره دی'],['اللَّهُ أَكْبَرُ','الله تر ټولو لوی دی'],['لَا إِلَهَ إِلَّا اللَّهُ','له الله پرته بل د عبادت وړ نشته'],['أَسْتَغْفِرُ اللَّهَ','له الله بخښنه غواړم'],['اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ','ای الله! پر محمد رحمت ولېږه']];
function tasbihView(b){
  const c=Object.assign({i:0,n:0,to:33},(()=>{try{return JSON.parse(store.get('tq-count'))||{}}catch(e){return{}}})()),save=()=>store.set('tq-count',JSON.stringify(c));
  const ar=el('p',{className:'ar',lang:'ar'}),ps=el('p',{}),num=el('b',{}),sm=el('small',{}),show_=()=>{ar.textContent=SAY[c.i][0];ps.textContent=SAY[c.i][1];num.textContent=fa(c.to?c.n%c.to||(c.n?c.to:0):c.n);sm.textContent=c.to?`د ${fa(c.to)} شمېر ${fa(Math.floor(c.n/c.to))} ځله پوره شو`:'ټول';save()};
  const s=el('select',{'aria-label':'ذکر',onchange:e=>{c.i=+e.target.value;c.n=0;show_()}},...SAY.map((x,i)=>new Option(x[0],i)));s.value=c.i;
  b.append(el('div',{className:'card'},s),el('div',{className:'mid'},ar,ps),el('button',{id:'count','aria-label':'شمېرل',on:()=>{c.n++;navigator.vibrate?.(c.to&&c.n%c.to===0?[60,60,60]:12);show_()}},num,sm),
    el('div',{className:'card',css:'margin-top:26px'},opt('څو ځله',seg([[33,'۳۳'],[34,'۳۴'],[100,'۱۰۰'],[0,'بې حده']],c.to,v=>{c.to=v;c.n=0;show_()},'څو ځله')),el('button',{className:'pill lite',css:'width:100%;margin-top:12px',on:()=>{c.n=0;show_()}},'له سره')));
  show_();
}
voiceReady.then(()=>{if(PACK&&ix)under()==='topic'?topicAgain():under()==='home'&&home()});
