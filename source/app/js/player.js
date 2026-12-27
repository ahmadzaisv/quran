// Recitation. Reading straight on plays the recording of the whole surah, so nothing is cut between ayahs;
// one ayah alone, repeats, and the meaning after each ayah use the recording of that ayah.
'use strict';
// id, name, place, style (m murattal, j mujawwad, t teaching), everyayah.com folder, mirror folder, words timed,
// whole surahs: mp3quran.net timing id and folder, quran.com recitation id
const QARI=
[
["afasy","مشاري راشد العفاسي","کوېټ","m","Alafasy_128kbps","mishari-alafasy-128kbps",1,123,"mishary-alafasy/r1",7],
["basit","عبدالباسط عبدالصمد","مصر","m","Abdul_Basit_Murattal_192kbps","abdul-basit-murattal-192kbps",1,53,"abdulbasit-abdulsamad/r3",2],
["basitmj","عبدالباسط عبدالصمد","مصر","j","Abdul_Basit_Mujawwad_128kbps","abdul-basit-mujawwad-128kbps",1,51,"abdulbasit-abdulsamad/r1",1],
["husary","محمود خلیل الحصري","مصر","m","Husary_128kbps","mahmoud-al-husary-murattal-128kbps",1,118,"mahmoud-husary/r1",6],
["minsh","محمد صدیق المنشاوي","مصر","m","Minshawy_Murattal_128kbps","mohamed-siddiq-al-minshawi-murattal-128kbps",1,112,"muhammad-minshawi/r1",9],
["minshmj","محمد صدیق المنشاوي","مصر","j","Minshawy_Mujawwad_192kbps","mohamed-siddiq-al-minshawi-mujawwad-192kbps",1,113,"muhammad-minshawi/r2",0],
["sudais","عبدالرحمن السدیس","مسجد الحرام، مکه","m","Abdurrahmaan_As-Sudais_192kbps","abdurrahman-as-sudais-192kbps",1,54,"abdulrahman-sudais/r1",3],
["shuraim","سعود الشریم","مسجد الحرام، مکه","m","Saood_ash-Shuraym_128kbps","saud-ash-shuraim-128kbps",1,31,"saud-shuraim/r1",10],
["maher","ماهر المعیقلي","مسجد الحرام، مکه","m","MaherAlMuaiqly128kbps","maher-al-muaiqly-128kbps",0,102,"maher-muaiqly/r1",0],
["dosari","یاسر الدوسري","مسجد الحرام، مکه","m","Yasser_Ad-Dussary_128kbps","yasser-ad-dossari-128kbps",0,92,"yasser-dosari/r1",97],
["hudhaifi","علي الحذیفي","مسجد نبوي، مدینه","m","Hudhaify_128kbps","ali-al-hudhaifi-128kbps",0,74,"ali-hudhaifi/r1",0],
["ayyub","محمد ایوب","مسجد نبوي، مدینه","m","Muhammad_Ayyoub_128kbps","muhammad-ayyub-128kbps",0,109,"muhammad-ayyub/r1",0],
["jaber","علي جابر","مسجد الحرام، مکه","m","Ali_Jaber_64kbps","ali-jaber-64kbps",0,76,"ali-jaber/r1",158],
["ghamdi","سعد الغامدي","سعودي عربستان","m","Ghamadi_40kbps","saad-al-ghamdi-40kbps",0,30,"saad-ghamdi/r1",13],
["qatami","ناصر القطامي","سعودي عربستان","m","Nasser_Alqatami_128kbps","nasser-al-qatami-128kbps",0,86,"nasser-qatami/r1",0],
["shatri","ابوبکر الشاطري","سعودي عربستان","m","Abu_Bakr_Ash-Shaatree_128kbps","abu-bakr-ash-shatri-128kbps",1,4,"abubakr-shatri/r1",4],
["ajmi","احمد العجمي","سعودي عربستان","m","Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net","ahmed-al-ajmi-128kbps-ketaballah",0,5,"ahmad-ajmi/r1",0],
["rifai","هاني الرفاعي","سعودي عربستان","m","Hani_Rifai_192kbps","hani-ar-rifai-192kbps",1,89,"hani-rifai/r1",5],
["jibril","محمد جبریل","مصر","m","Muhammad_Jibreel_128kbps","muhammad-jibril-128kbps",0,111,"muhammad-jibreel/r1",0],
["muallim","محمود خلیل الحصري","مصر","t","Husary_Muallim_128kbps","mahmoud-al-husary-muallim-128kbps",1,332,"mahmoud-husary/r6",12]
].map(r=>({id:r[0],name:r[1],from:r[2],style:r[3],dir:r[4],mirror:r[5],timed:!!r[6],mp:[r[7],r[8]],qc:r[9]}));
const STYLE={m:'مرتل',j:'مجود',t:'ښوونیز'};
const qari=id=>QARI.find(q=>q.id===id)||QARI[0];
const code=(s,a)=>String(s).padStart(3,'0')+String(a).padStart(3,'0');

// the spoken meaning, ayah by ayah, one recording for each language
const TALKS={
  ps:{name:'عمر خطاب احمدزی',mark:RAW('ع'),url:c=>'https://api.pushtodictionary.com/audio/'+c.slice(0,3)+'/'+c+'.mp3'},
  prs:{name:'فارسي غږ، د اسلام هاوس ژباړه',mark:RAW('ف'),url:c=>'https://d.quranenc.com/data/audio/persian_ih/'+c+'.mp3'},
  ur:{name:'شمشاد علي خان',mark:RAW('ش'),url:c=>'https://everyayah.com/data/translations/urdu_shamshad_ali_khan_46kbps/'+c+'.mp3'},
  en:{name:'انګلیسي غږ، د رواد مرکز ژباړه',mark:'E',url:c=>'https://d.quranenc.com/data/audio/english_rwwad/'+c+'.mp3'}
};
const talk=(it=P.q[P.i])=>TALKS[it?.m&&it.l||S.tl]||TALKS.ps;   // the voice of the meaning that sounds now, or of the language in use
// q: what is played, in order: {s,a} a recited ayah (a 0 is the basmala before a surah), {s,a,m:1} its meaning
const P={q:[],list:[],voice:'q',i:-1,on:false,busy:false,scope:'',rep:0,loop:0,each:1,all:1,rate:1,rec:QARI[0],sleep:0,quit:false};

// ---- one ayah in a file of its own; the next address is tried when one fails
const LIVE='https://everyayah.com/data/',COPY='https://huggingface.co/datasets/maqra-project/';
function files(it){
  const r=P.rec,c=code(it.a?it.s:1,it.a||1);
  if(it.m)return[talk(it).url(c)];
  if(r.id==='ajmi'&&(c==='050009'||c==='050010'))return[LIVE+'Ahmed_ibn_Ali_al-Ajamy_64kbps_QuranExplorer.Com/'+c+'.mp3',COPY+'ahmed-al-ajmi-64kbps-quranexplorer/resolve/main/'+c+'.mp3']; // these two are cut short in the other set
  return[LIVE+r.dir+'/'+c+'.mp3',COPY+r.mirror+'/resolve/main/'+c+'.mp3'];
}
// ---- a whole surah in one file, with the moment each ayah begins and ends (seconds)
const known=new Map,dead=new Set;
const ask=async u=>{const c=new AbortController,t=setTimeout(()=>c.abort(),9000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(t)}};
const WAYS=[
  async(r,s)=>({url:`https://cdn.mp3quran.net/audio/${r.mp[1]}/${code(s,0).slice(0,3)}.mp3`,t:(await ask(`https://mp3quran.net/api/v3/ayat_timing?surah=${s}&read=${r.mp[0]}`)).filter(x=>x.ayah>0).sort((x,y)=>x.ayah-y.ayah).map(x=>[x.start_time/1e3-.05,x.end_time/1e3])}),
  async(r,s)=>{const f=(await ask(`https://api.qurancdn.com/api/qdc/audio/reciters/${r.qc}/audio_files?chapter=${s}&segments=true`)).audio_files[0];return{url:f.audio_url,t:f.verse_timings.map(x=>[+x.verse_key.split(':')[1],x.timestamp_from/1e3,x.timestamp_to/1e3]).sort((x,y)=>x[0]-y[0]).map(x=>x.slice(1))}}
];
const sane=(t,s)=>t.length===ix.surahs[s-1][2]&&t.every((x,i)=>x[1]>x[0]&&(!i||x[0]>=t[i-1][0]));
function whole(s,r=P.rec){
  const k=r.id+s;
  if(!known.has(k))known.set(k,(async()=>{
    const own=!dead.has(k+'/own')&&await soundOf(r.id+'/'+s);if(own)return{url:URL.createObjectURL(own.b),t:own.t,id:k+'/own',k,s,own:1};   // kept on the phone
    for(const[n,way]of WAYS.entries()){const id=k+'/'+n;if(dead.has(id)||n&&!r.qc)continue;try{const w=await way(r,s);if(sane(w.t,s))return Object.assign(w,{id,k,s})}catch(e){}}
    setTimeout(()=>known.delete(k),6e4);return null;            // nothing now; ayah by ayah, and ask again later
  })());
  return known.get(k);
}
// does this item belong to a stretch that is read straight on?
const beside=(x,y)=>x&&y&&x.s===y.s&&x.a>0&&y.a>0&&Math.abs(x.a-y.a)===1;
function flows(i){const q=P.q,x=q[i];if(!x||x.m||P.voice!=='q'||P.each>1)return false;return x.a?beside(x,q[i-1])||beside(x,q[i+1]):flows(i+1)}
const region=(w,a)=>a?{from:Math.max(0,w.t[a-1][0]),to:w.t[a-1][1],next:w.t[a]?w.t[a][0]:Infinity}:{from:0,to:w.t[0][0],next:w.t[0][0]};
async function locate(i){
  const it=P.q[i];
  if(it.m){const u=await talkOf(it);if(u)return{url:u,more:files(it),from:0,to:Infinity,next:Infinity}}
  else if(flows(i)||BOX.have.has(P.rec.id+'/'+it.s)){const w=await whole(it.s);if(w)return{url:w.url,w,...region(w,it.a)}}
  const u=files(it);return{url:u[0],more:u.slice(1),from:0,to:Infinity,next:Infinity};
}

// ---- the players. A few take turns, so that what comes next is loaded before this one ends
const QUIET=(()=>{const n=882,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),t=(o,x)=>[...x].forEach((c,i)=>b[o+i]=c.charCodeAt(0));t(0,'RIFF');v.setUint32(4,36+n,true);t(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8820,true);v.setUint32(28,8820,true);v.setUint16(32,1,true);v.setUint16(34,8,true);t(36,'data');v.setUint32(40,n,true);return'data:audio/wav;base64,'+btoa(String.fromCharCode(...b))})();
const deck=[0,1,2,3].map(()=>new Audio);
let cur=null,turn=0,uses=0,clockT=0,fails=0;          // cur: what is sounding now, {el,url,from,to,next,w}
for(const el of deck){
  el.preload='auto';el.preservesPitch=true;el.url='';el.used=0;
  el.onended=()=>{if(live(el)&&P.on)ended()};
  el.onerror=()=>{if(el.url)broken(el)};
  el.onplaying=()=>{if(live(el)){fails=0;P.busy=false;tell();check()}};
  el.onwaiting=()=>{if(live(el)&&P.on){P.busy=true;tell()}};
  el.ontimeupdate=el.onseeked=()=>{if(live(el))check()};
  el.onpause=()=>{if(!live(el)||!P.on||el.ended)return;const t=turn;setTimeout(()=>{if(t===turn&&P.on&&live(el)&&el.paused&&!el.ended&&!el.seeking){P.on=P.busy=false;tell()}},350)}; // a call, or headphones pulled out
}
const live=el=>cur&&cur.el===el;
let woke=false;
function wake(){ // phones let a page start sound later only if every player was started by a touch
  if(woke)return;woke=true;
  for(const el of deck){el.url='';el.src=QUIET;const p=el.play();if(p)p.catch(()=>{})}
}
const fresh=(el,L)=>{el.url=L.url;el.more=[...L.more||[]];el.src=L.url;el.defaultPlaybackRate=el.playbackRate=P.rate;return el};
function player(L,safe=[]){
  const had=deck.find(d=>d.url===L.url&&!d.error);
  if(had){had.used=++uses;return had}
  // with the screen off, a phone keeps only the player that is sounding awake
  const el=document.hidden&&cur&&!safe.length?cur.el:deck.filter(d=>!live(d)&&!safe.includes(d)).sort((a,b)=>a.used-b.used)[0];
  el.used=++uses;return fresh(el,L);
}
function start(L,t){
  const el=L.el,off=()=>t!==turn||!live(el)||!P.on;
  const run=()=>{if(off())return;if(Math.abs(el.currentTime-L.from)>.12)el.currentTime=L.from;el.playbackRate=P.rate;el.play().then(check,e=>{if(!off()&&e.name==='NotAllowedError'){P.on=P.busy=false;tell()}})};
  if(el.readyState)run();else{el.addEventListener('loadedmetadata',run,{once:true});setTimeout(()=>{if(!off()&&!el.readyState)el.play().catch(()=>{})},1500)}
}
async function broken(el){
  if(el.more?.length){el.src=el.more.shift();if(live(el)&&P.on)start(cur,turn);return}
  const url=el.url;el.url='';if(!live(el))return;
  if(cur.w){dead.add(cur.w.id);known.delete(cur.w.k);if(P.on)go(P.i);return}
  if(!P.on)return;
  if(P.q[P.i].m&&P.voice==='qm'&&!fails++&&navigator.onLine!==false){says('د دې آیت د معنا غږ رانغی');ended();return}
  P.on=P.busy=false;tell();says('غږ رانغی. انټرنېټ وګورئ او بیا هڅه وکړئ.');
}
async function go(i){
  if(i<0||i>=P.q.length)return;
  const t=++turn;clearTimeout(clockT);P.i=i;P.on=P.busy=true;tell();
  const L=await locate(i);if(t!==turn)return;
  if(P.q[i].a===0&&L.w&&L.to<.4)return go(i+1);        // here the basmala is counted with the first ayah
  const el=player(L);if(cur&&cur.el!==el)cur.el.pause();
  cur=L;L.el=el;tell();start(L,t);ready(i);
}
// load what comes next: the following file, or the next surah when this one is nearly over
async function ready(i){
  const t=turn,safe=[cur.el];
  if(cur.w){let k=i;while(joins(k))k++;cur.last=k;const n=P.q[k+1];cur.after=n?k+1:-1;if(n&&flows(k+1)&&n.s!==cur.w.s)whole(n.s);return}
  for(const k of[i+1,i+2])if(P.q[k]&&!P.q[k-1].hold){const L=await locate(k);if(t!==turn||!cur)return;if(!L.w)safe.push(player(L,safe))}
}
async function nearEnd(){
  const k=cur.after,t=turn;cur.after=-1;if(k<0)return;
  const L=await locate(k);if(t===turn&&cur&&L.url!==cur.url)player(L,[cur.el]);
}
const joins=k=>{const x=P.q[k],y=P.q[k+1];return!!(x&&y&&!x.m&&!y.m&&x.s===y.s&&y.a===x.a+1&&flows(k)&&flows(k+1))};
// where are we? move the mark on to the next ayah, or stop at the end of the last one
function check(){
  clearTimeout(clockT);if(!cur||!cur.w||!P.on||cur.el.seeking)return;
  const now=cur.el.currentTime,w=cur.w;let moved=false;
  while(joins(P.i)&&!P.quit&&now>=cur.next-.02){P.i++;Object.assign(cur,region(w,P.q[P.i].a));moved=true}
  if(moved){P.rep=0;tell()}
  if(cur.after>0&&cur.last!==undefined&&w.t[P.q[cur.last].a-1]?.[1]-now<45)nearEnd();
  const on=joins(P.i)&&!P.quit,last=cur.next===Infinity,edge=on?cur.next:last?cur.to+2.5:Math.min(cur.next-.04,cur.to+.3);
  if(!on&&now>=edge-.02){ended();return}
  clockT=setTimeout(check,Math.max(12,Math.min(4000,(edge-now)/P.rate*1e3)));
}
function ended(){
  clearTimeout(clockT);
  if(P.quit){halt();return}
  if(leads(P.q[P.i])&&++P.rep<P.each){go(P.i);return}
  P.rep=0;
  const here=P.q[P.i],n=P.q[P.i+1];
  if(P.till&&(!n||n.s!==here.s)){halt();return}           // the timer that waits for the end of the surah
  if(n)go(P.i+1);
  else if(P.all===0||++P.loop<P.all)go(0);
  else if(P.kind==='surah'&&S.onward&&here.s<114)playSurah(here.s+1);
  else halt();
}
const leads=x=>x&&x.a&&(!x.m||P.voice==='m'&&!x.n2);       // the item that stands for its ayah in the queue
function queue(list){
  const q=[];
  for(const[s,a]of list){
    if(P.voice!=='m'){if(a===1&&s!==1&&s!==9)q.push({s,a:0});q.push({s,a})}
    if(P.voice!=='q')(P.langs||['']).forEach((l,i)=>q.push({s,a,m:1,l,n2:i>0}));   // one after the other, when the meaning is wanted in more than one language
  }
  return q;
}
function begin(list,scope,voice,langs){ // list of [surah, ayah]; voice for this time only
  if(EP.now)epStop();if(RA.on)raStop();wake();P.usual=P.usual||P.voice;P.voice=voice||P.usual;if(!voice)P.usual='';
  P.langs=langs||null;P.list=list;P.q=queue(list);P.scope=scope;P.rep=P.loop=0;P.quit=false;if(P.voice!=='m')times(P.rec);go(0);
}
const leadOf=(s,a)=>P.q.findIndex(x=>x.s===s&&x.a===Math.max(1,a)&&leads(x));
function restart(i){if(P.on)go(i);else{P.i=i;turn++;if(cur)cur.el.pause();cur=null;tell()}}   // the same place, with another sound
function setVoice(v){const it=P.q[P.i];P.voice=v;P.usual='';if(!it){tell();return}P.q=queue(P.list);P.rep=0;restart(leadOf(it.s,it.a))}
function setEach(n){P.each=n;if(cur&&P.i>=0&&P.q[P.i]&&!!cur.w!==flows(P.i)&&!P.on)cur=null}
function pause(){P.on=P.busy=false;turn++;clearTimeout(clockT);cur?.el.pause();tell()}
function resume(){
  if(P.i<0)return;wake();
  if(!cur||!cur.el.url||cur.el.error||cur.el.url!==cur.url)return go(P.i);
  P.on=true;turn++;const t=turn;tell();cur.el.play().then(()=>{if(t===turn){ready(P.i);check()}},()=>{if(t===turn)go(P.i)});
}
function halt(){turn++;clearTimeout(clockT);P.on=P.busy=P.quit=false;P.i=-1;P.q=[];if(P.usual){P.voice=P.usual;P.usual=''}cur=null;for(const el of deck)el.pause();clearTimeout(P.sleep);P.sleep=P.nap=0;P.till=false;tell()}
// time in this ayah and its length, in seconds
function pos(){
  if(!cur||P.i<0||cur.el.url!==cur.url)return[0,0];const e=cur.el,a=cur.w?cur.from:0,b=cur.w?Math.min(cur.to,e.duration||cur.to):e.duration||0;
  return[Math.max(0,Math.min(e.currentTime,b)-a),Math.max(0,b-a)];
}
function hop(d){
  if(P.i<0)return;P.rep=0;
  if(d<0&&pos()[0]>3&&leads(P.q[P.i]))return go(P.i);
  let i=P.i+d;while(P.q[i]&&!leads(P.q[i])&&(d<0?i>0:P.q[i].m))i+=d;
  if(i>=0&&i<P.q.length)go(i);
}
// ten seconds back or ahead, inside what is sounding
function nudge(d){if(!cur||P.i<0)return;const e=cur.el,t=Math.max(0,Math.min((e.duration||1e9)-.3,e.currentTime+d));if(cur.w){const w=cur.w,ay=w.t.findIndex(x=>x[1]>t),i=P.q.findIndex(x=>x.s===w.s&&x.a===(ay<0?w.t.length:ay+1)&&!x.m);if(i<0||!flows(i))return;P.i=i;P.rep=0;Object.assign(cur,region(w,P.q[i].a));e.currentTime=t;tell();ready(i);check()}else e.currentTime=t}
function leap(n){const x=P.list[n];if(x){P.rep=0;restart(leadOf(...x))}}
function setQari(id){P.rec=qari(id);times(P.rec);if(P.i>=0&&!P.q[P.i].m)restart(P.i);else tell()}
function setRate(v){P.rate=v;for(const el of deck)el.defaultPlaybackRate=el.playbackRate=v;check()}
function sleepIn(min){clearTimeout(P.sleep);P.till=min<0;P.sleep=min>0?setTimeout(()=>{P.sleep=P.nap=0;P.quit=P.on},min*6e4):0;P.nap=min;P.napAt=Date.now()+min*6e4;tell()}   // -1: at the end of the surah
document.addEventListener('visibilitychange',()=>{if(!document.hidden){check();tell()}});

// ---- when each word begins (hundredths of a second into the ayah), for the reciters it is known for
const timed={};
const times=r=>r.timed?timed[r.id]??=load(`data/w-${r.id}.json`).then(o=>timed[r.id]=o,()=>{delete timed[r.id]}):0;
function wordNow(){ // [word index, exact?]
  const it=P.q[P.i];if(!it||!it.a||it.m||!cur)return[-1,false];
  const[now,len]=pos(),t=timed[P.rec.id]?.[it.s+':'+it.a];
  if(!t)return[len?now/len:0,false];
  let sum=0,w=-1;for(let i=0;i<t.length;i++){sum+=t[i];if(sum>now*100+8)break;w=i}
  return[Math.max(0,w),true];
}
// ---- lock screen and headphone buttons
if('mediaSession'in navigator)for(const[k,f]of[['play',()=>resume()],['pause',()=>pause()],['nexttrack',()=>hop(1)],['previoustrack',()=>hop(-1)],['stop',()=>halt()],['seekbackward',()=>nudge(-10)],['seekforward',()=>nudge(10)]])try{navigator.mediaSession.setActionHandler(k,f)}catch(e){}
function lockScreen(title){
  nativeLock(title,P.q[P.i]?.m?talk().name:P.rec.name);
  if(!('mediaSession'in navigator))return;
  try{navigator.mediaSession.metadata=new MediaMetadata({title,artist:P.q[P.i]?.m?talk().name:P.rec.name,album:'قرآن کریم',artwork:[{src:new URL('icons/512.png',location.href).href,sizes:'512x512',type:'image/png'}]});navigator.mediaSession.playbackState=P.on?'playing':'paused'}catch(e){}
}
