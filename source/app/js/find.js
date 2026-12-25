// Finding an ayah: by writing a few of its words, however they are spelled, or by reciting it aloud.
'use strict';
const MAP=RAW({'ى':'ي','ی':'ي','ې':'ي','ۍ':'ي','ے':'ي','ک':'ك','ګ':'ك','گ':'ك','ہ':'ه','ھ':'ه','ة':'ه','ۃ':'ه','ۀ':'ه','ە':'ه','ٱ':'ا','ء':'','پ':'ب','ټ':'ت','ٹ':'ت','ډ':'د','ڈ':'د','ړ':'ر','ڼ':'ن','ں':'ن','ښ':'ش','ږ':'ز','ژ':'ز','ځ':'ز','څ':'س','چ':'ج','ڤ':'ف'});
const ALIKE=RAW({'ث':'س','ص':'س','ذ':'ز','ظ':'ز','ض':'ز','ط':'ت','ح':'ه','ق':'ك','ع':'','غ':'غ'});       // letters that sound alike to many of us
const LATIN=RAW([['sh','ش'],['kh','خ'],['gh','غ'],['th','س'],['dh','ز'],['ch','ج'],['q','ك'],['k','ك'],['c','ك'],['g','غ'],['b','ب'],['p','ب'],['t','ت'],['j','ج'],['h','ه'],['d','د'],['r','ر'],['z','ز'],['s','س'],['f','ف'],['v','ف'],['l','ل'],['m','م'],['n','ن'],['x','خ']]);
const bareWords=t=>String(t).normalize('NFKD').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200c-\u200f]/g,'').toLowerCase().replace(/[^\p{L}\s]/gu,' ').replace(/[ىیېۍےکګگہھةۃۀەٱءپټٹډڈړڼںښږژځڅچڤ]/g,c=>MAP[c]).replace(/(صل|زك|حي|نج|غد|من|مشك)وه(?=\s|$|[متنهك])/g,RAW('$1اه')).split(/\s+/).filter(Boolean);
const LOOSE=[w=>w,w=>w.replace(/ا/g,''),w=>w.replace(/ا/g,'').replace(/[ثصذظضطحقع]/g,c=>ALIKE[c]),w=>LOOSE[2](w).replace(/[وي]/g,'').replace(/(.)\1+/g,'$1')];
const fromLatin=t=>t.toLowerCase().normalize('NFD').replace(/[^a-z\s]/g,'').split(/\s+/).map(w=>{for(const[a,b]of LATIN)w=w.replaceAll(a,b);return w.replace(/[a-z]/g,'').replace(/(.)\1+/g,'$1')}).join('');

let book_=null,bookAt=null;                                 // the text, and where each word stands in it
const bookReady=()=>bookAt??=load('data/find.json').then(o=>{
  const T=[[],[],[],[]],at=T.map(()=>[]),len=[0,0,0,0],ayahs=[],first=[],ofWord=[];let n=0;
  o.forEach((l,s)=>{l.forEach((t,a)=>{const id=ayahs.length;ayahs.push([s+1,a+1,t]);first.push(n);for(const w of t.split(' ')){const b=bareWords(w).join('');for(let k=0;k<4;k++){const x=LOOSE[k](b);at[k].push(len[k]);T[k].push(x);len[k]+=x.length}ofWord.push(id);n++}});for(let k=0;k<4;k++){T[k].push('|');len[k]++}});
  first.push(n);return book_={T:T.map(x=>x.join('')),at,ayahs,first,ofWord,words:T[2].filter(x=>x!=='|')};
}).catch(e=>{bookAt=null;throw e});
const wordAt=(at,x)=>{let a=0,b=at.length-1;while(a<b){const m=(a+b+1)>>1;at[m]<=x?a=m:b=m-1}return a};
// hits: {id, from, to} words of an ayah, best first
function findWords(q,most=400){
  const B=book_,out=[],seen=new Set,lat=/[a-z]/i.test(q)&&!/[\u0621-\u06d3]/.test(q),b=lat?null:bareWords(q),keys=lat?[null,null,null,fromLatin(q)]:LOOSE.map(f=>b.map(f).join('')),least=[2,3,3,lat?3:4];
  for(let k=0;k<4;k++){
    const w=keys[k];if(!w||w.length<least[k]||k&&out.length>=8||k===3&&!lat&&w.length<5&&out.length)continue;
    const got=[];let i=-1;while((i=B.T[k].indexOf(w,i+1))>=0&&got.length<4000){
      let f=wordAt(B.at[k],i);const starts=B.at[k][f]===i;while(B.at[k][f+1]===i&&f+1<B.ofWord.length)f++;
      const id=B.ofWord[f];if(seen.has(id)&&!got.some(g=>g.id===id))continue;
      const e=wordAt(B.at[k],i+w.length-1),ends=B.at[k][e+1]===i+w.length||e===B.ofWord.length-1,a0=B.first[id];
      const rank=(starts?f===a0||starts&&B.at[k][a0]===i?0:1:3)+(ends?0:.5);
      const old=got.find(g=>g.id===id);if(old){if(rank<old.rank)Object.assign(old,{rank,from:f-a0,to:e-a0})}else{got.push({id,from:f-a0,to:Math.min(e,B.first[id+1]-1)-a0,rank});seen.add(id)}
    }
    const short=w.length<=2,g=got.filter(x=>!short||x.rank<2);g.sort((x,y)=>x.rank-y.rank||x.id-y.id);out.push(...(g.length?g:got));
    if(out.length>=most)break;
  }
  return out.length||lat?out.slice(0,most):nearly(b);
}
// nothing matches letter by letter (a slip of the pen, or of the listening): the ayahs with most of the words in the same order
let words_at=null;
const near1=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;let x=a.length-1,y=b.length-1;while(x>=i&&y>=i&&a[x]===b[y])x--,y--;return x-i<1&&y-i<1};
function nearly(b){
  const B=book_;if(!words_at){words_at=new Map;B.words.forEach((w,i)=>{const l=words_at.get(w);l?l.push(i):words_at.set(w,[i])})}
  const Q=b.map(LOOSE[2]).filter(Boolean).slice(-16);if(Q.length<2)return[];
  const N=B.words.length,line=new Map;let all=0;
  Q.forEach((w,i)=>{let l=words_at.get(w)||[],k=1;if(!l.length&&w.length>2){k=.7;for(const[v,p]of words_at)if(near1(w,v))l=l.concat(p)}const g=k*Math.log(N/((l.length||1)+1));all+=Math.log(N/((l.length||1)+1));if(l.length<4000)for(const p of l){const d=p-i;for(const[x,c]of[[0,1],[-1,.6],[1,.6]]){const o=line.get(d+x)||{v:0,n:0,p:p};o.v+=g*c;if(!x){o.n++;o.p=Math.min(o.p,p);o.z=p}line.set(d+x,o)}}});
  const best=new Map;for(const o of line.values())if(o.n>=2&&o.v/all>=.42){const id=B.ofWord[o.p],r=best.get(id);if(!r||r.v<o.v)best.set(id,{id,v:o.v,sure:o.v/all,n:o.n,from:o.p-B.first[id],to:Math.min(o.z??o.p,B.first[id+1]-1)-B.first[id]})}
  return[...best.values()].sort((x,y)=>y.v-x.v).slice(0,12);
}
// ---- the results, with the matching words marked
function hitRow({id,from,to}){
  const[s,a,t]=book_.ayahs[id],w=t.split(' '),A=w.length>16?Math.max(0,Math.min(from-4,w.length-16)):0,Z=Math.min(w.length,Math.max(A+16,to+3)),line=el('b',{className:'ar',lang:'ar'});
  if(A)line.append('… ');for(let i=A;i<Z;i++)line.append(i>=from&&i<=to?el('mark',{},w[i]):w[i],' ');if(Z<w.length)line.append('…');
  return el('li',{className:'hit'},el('div',{className:'row'},el('button',{className:'a',on:()=>goAyah(s,a)},el('span',{},line,el('small',{},`${aName(s,a)}، صفحه ${fa(ix.ap[s-1][a-1])}`))),el('button',{className:'p','aria-label':`${aName(s,a)} واورئ`,on:()=>{goAyah(s,a);playOne(s,a)},svg:['play',1]})));
}
const gh=t=>el('li',{className:'gh'},t);
let shownHits=40;
function ayahRows(q){
  if(bareWords(q).join('').length<2&&!/[a-z]{3}/i.test(q))return[];
  if(!book_){bookReady().then(()=>$('q')&&$('q').value===q&&list(),()=>{});return[gh('آیتونه لټول کېږي…')]}
  const h=findWords(q);if(!h.length)return[];
  const l=h.slice(0,shownHits).map(hitRow);if(h.length>shownHits)l.push(el('li',{className:'gh'},el('button',{className:'pill',on:()=>{shownHits+=80;const y=$('pane').scrollTop;list(1);$('pane').scrollTop=y}},'نور وښیئ')));
  return[gh(h.length<400?`آیتونه: ${fa(h.length)}`:'آیتونه: تر ۴۰۰ زیات'),...l];
}

// ---- the microphone. Two ways of listening:
//  own: a small model on the phone that knows recitation; nothing leaves the phone, and it works without internet once it is there
//  sys: the phone's or browser's own speech service; nothing to download, also understands the name of a surah
const SR=window.SpeechRecognition||window.webkitSpeechRecognition,canOwn=()=>!!(navigator.mediaDevices?.getUserMedia&&window.WebAssembly&&window.AudioContext&&window.caches);
const EAR={on:false,mod:null,ready:null,stop:null,way:''};
const earMod=()=>EAR.mod??=import(new URL('js/listen.js',location.href).href).catch(e=>{EAR.mod=null;throw e});
const hearBox=(...k)=>inOf('hear').replaceChildren(...real(k));
const ring=()=>el('div',{id:'ring'},el('i'),el('span',{svg:'mic'}));
function hearSheet(){
  if(P.on)pause();quiet();lift('hear');bookReady().catch(()=>{});
  if(!canOwn()&&!SR)return hearBox(ring(),el('p',{className:'none'},'دا براوزر مایک ته اجازه نه ورکوي. په Chrome یا Safari کې یې پرانیزئ.'));
  hearBox(ring(),el('p',{className:'none'},'…'));
  (canOwn()?EAR.ready??=earMod().then(m=>m.ready()).catch(()=>{EAR.ready=null;return false}):Promise.resolve(false)).then(r=>{if(top_()!=='hear')return;r?hearOwn():hearAsk()});
}
function hearAsk(note){
  hearBox(ring(),note&&el('p',{className:'note'},note),el('p',{},'مایک ووهئ او تلاوت وکړئ، یا د قاري غږ ورته ونیسئ. اپ به هماغه آیت پرانیزي.'),
    canOwn()&&el('button',{className:'hearall',on:hearOwn},el('span',{svg:'mic'}),el('span',{},el('b',{},'د تلاوت مایک'),el('small',{},'یو ځل ۳۲ MB راکښته کوي. بیا بې انټرنېټه کار کوي، او غږ له ټلیفونه نه وځي.'))),
    SR&&el('button',{className:'hearall two_',on:hearSys},el('span',{svg:'mic'}),el('span',{},el('b',{},'سمدلاسه، بې ډاونلوډه'),el('small',{},'د سورت نوم هم اوري. غږ د براوزر د غږپېژندنې خدمت ته ځي.'))));
}
function hearLive(line,sub){
  const t=el('p',{id:'hLine','aria-live':'polite'},line),s=el('p',{className:'dimmed',id:'hSub'},sub||'');
  hearBox(ring(),t,s,el('div',{id:'hList'}),el('button',{className:'pill wide',on:()=>{hearStop();shut()}},'بندول'),EAR.way==='own'&&SR?el('button',{className:'link_',on:()=>{hearStop();hearSys()}},'د سورت نوم ووایئ'):EAR.way==='sys'&&canOwn()?el('button',{className:'link_',on:()=>{hearStop();hearOwn()}},'د تلاوت مایک'):null);
  EAR.on=true;stayOn(true);
}
const level=v=>$('ring')?.style.setProperty('--v',Math.max(0,Math.min(1,v)).toFixed(2));
function hearStop(){if(EAR.stop){const f=EAR.stop;EAR.stop=null;try{f()}catch(e){}}EAR.on=false;level(0);stayOn(P.on||G.on)}
function hearFound(s,a){hearStop();if(navigator.vibrate)try{navigator.vibrate(60)}catch(e){}shut();goAyah(s,a);says('ومې موند: '+aName(s,a),4500)}
function hearChoice(l,t){ // several ayahs begin alike
  const box=$('hList');if(!box)return;$('hLine').textContent=t;box.replaceChildren(el('ul',{className:'rows'},...l.slice(0,12).map(([s,a])=>{const b=el('b',{className:'ar',lang:'ar'},(book_?.ayahs.find(x=>x[0]===s&&x[1]===a)?.[2]||'').split(' ').slice(0,9).join(' '));return el('li',{},el('button',{on:()=>hearFound(s,a)},el('span',{className:'x'},b,el('small',{},aName(s,a))),el('span',{className:'go',svg:'left'})))})));
}
const micFail=e=>hearAsk(/NotAllowed|Permission|Security/.test(e?.name||'')?'مایک ته اجازه نه ده ورکړل شوې. د براوزر په تنظیماتو کې مایک ته اجازه ورکړئ، بیا یې وازمویئ.':/NotFound/.test(e?.name||'')?'مایک ونه موندل شو.':'مایک پیل نه شو. انټرنېټ وګورئ او بیا یې وازمویئ.');
async function hearOwn(){
  EAR.way='own';let ctx,stream,done=false,tap;const end=()=>{done=true;tap&&(tap.port.onmessage=null);stream?.getTracks().forEach(t=>t.stop());ctx?.close().catch(()=>{});EAR.session?.then?.(s=>s.dispose()).catch(()=>{});EAR.session=null};
  EAR.stop=end;
  try{
    ctx=new AudioContext;ctx.resume().catch(()=>{});                 // inside the tap, or the phone keeps it silent
    const mic=navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:false,noiseSuppression:false,autoGainControl:true}});mic.catch(()=>{});
    hearLive('مایک چمتو کېږي…');$('ring').classList.add('wait');
    const m=await earMod();if(done)return;
    await m.load(new URL('js/ort/',location.href).href,p=>{if($('hSub')&&!done&&p<1)$('hSub').textContent=`راکښته کېږي: ${fa(Math.round(p*100))}٪`});if(done)return;EAR.ready=Promise.resolve(true);
    stream=await mic;if(done)return stream.getTracks().forEach(t=>t.stop());
    EAR.session=m.session();const ses=await EAR.session;if(done)return;
    $('ring').classList.remove('wait');$('hLine').textContent='اورم… تلاوت وکړئ';$('hSub').textContent='د آیت یو څو کلمې بس دي';
    const u=URL.createObjectURL(new Blob(["registerProcessor('tap',class extends AudioWorkletProcessor{constructor(){super();this.b=[];this.n=0}process(i){const c=i[0]&&i[0][0];if(c){this.b.push(c.slice(0));this.n+=c.length;if(this.n>=4096){const o=new Float32Array(this.n);let k=0;for(const x of this.b){o.set(x,k);k+=x.length}this.port.postMessage(o,[o.buffer]);this.b=[];this.n=0}}return true}})"],{type:'text/javascript'}));
    await ctx.audioWorklet.addModule(u);URL.revokeObjectURL(u);if(done)return;
    tap=new AudioWorkletNode(ctx,'tap');const mute=ctx.createGain();mute.gain.value=0;ctx.createMediaStreamSource(stream).connect(tap);tap.connect(mute).connect(ctx.destination);
    const J=judge();let loud=0,last=performance.now(),began=0,busy=0;
    tap.port.onmessage=ev=>{
      if(done)return;const x=ev.data;let e=0;for(let i=0;i<x.length;i+=4)e+=x[i]*x[i];const v=Math.sqrt(e/(x.length/4));level(v*9);const t=performance.now();loud=Math.max(loud*.995,v);if(v>Math.max(.006,loud*.22)){last=t;began||=t}
      busy++;ses.pushAudio(x,ctx.sampleRate).then(evs=>{busy--;if(done)return;for(const o of evs)if(o.type==='position'){const r=J.take(o);if(r){end();return hearFound(...r)}}
        const quiet_=t-last;if(began&&quiet_>2200&&!busy){const r=J.rest();if(r?.length===1){end();return hearFound(...r[0])}if(r?.length>1&&r.length<=40){hearChoice(r,'دا کلمې په څو ځایو کې دي. نور یې هم ولولئ، یا یو غوره کړئ:')}}
        if(began&&t-began>9000&&!$('hList')?.childElementCount){const r=J.rest();if(r?.length>1&&r.length<=12)hearChoice(r,'دا کلمې په څو ځایو کې دي. نور یې هم ولولئ، یا یو غوره کړئ:')}
        if(!began&&t-J.born>9000)$('hSub').textContent='غږ نه اورم. ټلیفون خولې ته نژدې ونیسئ.'},e=>{busy--;if(!done){hearStop();micFail(e)}});
    };
  }catch(e){if(!done){hearStop();micFail(e)}}
}
// when is it sure enough? One place, well heard; the basmala alone waits for what follows it
function judge(){
  let last=[],bis=0;const born=performance.now();
  return{born,take(o){const l=o.observed.map(x=>[x.word.surah,x.word.ayah,x.confidence]);if(!l.length)return null;
      last=[...new Map(l.map(x=>[x[0]+':'+x[1],x])).values()];const[s,a,c]=last[0];if(last.some(x=>x[0]===1&&x[1]===1))bis||=performance.now();
      if(o.state!=='locked'||last.length>1)return null;if(s===1&&a===1||s===27&&a===30){bis||=performance.now();return performance.now()-bis>6000?[s,a]:null}
      return c>=.6?[s,a]:null},
    rest:()=>bis&&last.some(x=>x[0]===1)?[[1,1]]:last.length&&(last.length===1||last[0][2]>=.5)?last:null};
}
function hearSys(){
  EAR.way='sys';let r,done=false,text='';
  try{r=new SR}catch(e){return micFail(e)}
  r.lang='ar-SA';r.interimResults=true;r.continuous=true;r.maxAlternatives=1;
  EAR.stop=()=>{done=true;r.onend=r.onresult=r.onerror=null;r.abort()};
  const look=async last=>{await bookReady();if(done)return;const h=sysFind(text,last);if(!h)return;if(h.go){return hearFound(...h.go)}if(last&&h.list)hearChoice(h.list,'کوم یو؟')};
  r.onresult=e=>{text=[...e.results].map(x=>x[0].transcript).join(' ');$('hSub').textContent=text;look(e.results[e.results.length-1].isFinal)};
  r.onspeechstart=()=>level(.7);r.onspeechend=()=>level(0);
  r.onerror=e=>{if(done||e.error==='no-speech'||e.error==='aborted')return;hearStop();micFail({name:/not-allowed|service/.test(e.error)?'NotAllowedError':e.error==='audio-capture'?'NotFoundError':''})};
  r.onend=()=>{if(done)return;look(true).then(()=>{if(done||!EAR.on||$('hList').childElementCount)return;$('hLine').textContent=text?'ومې نه موند. بیا یې ووایئ':'څه مې وانه ورېدل';$('hList').replaceChildren(el('button',{className:'hearall',on:hearSys},el('span',{svg:'mic'}),el('span',{},el('b',{},'بیا ووایئ'))))})};
  hearLive('اورم… آیت یا د سورت نوم ووایئ','');try{r.start()}catch(e){hearStop();micFail(e)}
}
// what was heard, as text: the name of a surah, or words of an ayah
function sysFind(t,last){
  const m=/(?:سور[هةت]|سوره)\s+(?:ال)?(\S+)/.exec(t.normalize('NFKC'));
  if(m){const w=plain(m[1]),s=ix.surahs.findIndex((x,i)=>{const n=plain(x[0]).replace(/^ال/,'');return n===w||ALIAS[i+1]&&plain(ALIAS[i+1])===w});if(s>=0)return{go:[s+1,1]}}
  const q=bareWords(t),one=q.length<=2&&ix.surahs.findIndex((x,i)=>{const n=plain(x[0]).replace(/^ال/,''),w=plain(q.join('')).replace(/^ال/,'');return n===w||ALIAS[i+1]&&plain(ALIAS[i+1])===w});
  if(q.length<=2)return one>=0?{list:[[one+1,1]],go:last&&[one+1,1]}:null;
  const h=findWords(q.slice(-16).join(' '));if(!h.length)return null;const at=x=>book_.ayahs[x.id].slice(0,2);
  if(h[0].sure!==undefined)return h[0].sure>.7&&h[0].n>=3&&(!h[1]||h[1].v<h[0].v*.85)?{go:at(h[0])}:{list:h.slice(0,6).map(at)};
  return h.length===1&&q.length>=3?{go:at(h[0])}:{list:h.slice(0,8).map(at)};
}
