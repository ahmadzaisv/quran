// The meaning of one ayah in three parts: the meaning, word by word, and the explanation, each in four languages. In English every word opens the dictionary.
'use strict';
const PARTS_=[['tx','معنا'],['ww','ټکی په ټکی'],['tf','تشریح']];
// the written meanings, a file for each part of thirty
const FOLDER={en:'en',prs:'fa',ur:'ur'},far={};
const page__=(l,j,x='')=>{const f=`data/${FOLDER[l]}/${x}${String(j).padStart(2,'0')}.json`;return far[f]??=load(f).catch(e=>{delete far[f];throw e})};
async function written(l,s,a){ // {ww, tx, tf, no: notes, he: the words of the recording, when they are others}
  const j=juzOf(s,a),k=s+':'+a,[m,o]=await Promise.all([l==='ps'||l==='en'?text(j):0,l==='ps'?0:page__(l,j)]);
  if(l==='ps'){const p=m[k];return{ww:p[0],tx:p[1].trim(),tf:p[2].trim(),no:p[4]}}
  const x=o[k];return l==='en'?{ww:x[0],tx:m[k][3].trim(),tf:x[2],no:m[k][5]}:{ww:x[0],tx:x[1],tf:x[2],no:'',he:x[3]};
}
async function longTaf(s,a){const o=await page__('ur',juzOf(s,a),'t');let k=s+':'+a,t=o[k];if(t?.[0]==='='){k=t.slice(1);t=o[k]}return[t||'',k]}   // Ibn Kathir in Urdu: one passage may stand for several ayahs
let mData=null,dict=null,onWord=null;
const latin_=(t,tag='bdi')=>el(tag,{lang:'en',dir:'ltr'},t);

// ---- the sheet
async function meaning(s,a){
  lift('mean');meanAt=[s,a];const same_=()=>meanAt&&meanAt[0]===s&&meanAt[1]===a;touch(s,a);$('ayahCard').hidden=true;dockState();wordShut();
  $('nNo').textContent=fa(a);$('mean').querySelector('h2').textContent=sName(s);$('nSub').textContent=`آیت ${fa(a)}، سپاره ${fa(juzOf(s,a))}، صفحه ${fa(ix.ap[s-1][a-1])}`;
  $('nPrev').disabled=s===1&&a===1;$('nNext').disabled=s===114&&a===6;
  mData=null;tabs_();meanState();
  try{const l=S.tl,x=S.xo||'',[all,m]=await Promise.all([pieces(s,a),x?foreign(x,s,a).then(t=>({tx:t})):written(l,s,a)]);if(!same_()||l!==S.tl||x!==(S.xo||''))return;mData={s,a,all,m,l,x};part__()}
  catch(e){if(same_())inOf('mean').replaceChildren(el('p',{className:'none'},'معنا رانغله. انټرنېټ وګورئ او بیا هڅه وکړئ.'))}
}
function tabs_(){
  const go=k=>{S.mt=k;keep();tabs_();if(mData)part__()};
  $('nTabs').replaceChildren(...PARTS_.map(([k,t])=>el('button',{role:'tab',id:'mt-'+k,'aria-selected':String(k===S.mt),'aria-controls':'mBody',tabIndex:k===S.mt?0:-1,on:()=>go(k),
    onkeydown:e=>{const d={ArrowLeft:1,ArrowRight:-1}[e.key];if(!d)return;e.preventDefault();const i=PARTS_.findIndex(x=>x[0]===S.mt);go(PARTS_[(i+(RTL?d:-d)+3)%3][0]);$('mt-'+S.mt).focus()}},t)));
  $('mBody').setAttribute('aria-labelledby','mt-'+S.mt);
  $('nTabs').hidden=!!S.xo;const X=S.xl&&XT(S.xl),re=()=>{if(meanAt)meaning(...meanAt)};
  $('nLang').replaceChildren(...real([...Object.entries(TONGUE).map(([k,[t,d,c]])=>el('button',{role:'radio','aria-checked':String(k===S.tl&&!S.xo),lang:c,on:()=>{const h=S.xo;S.xo='';keep();if(k===S.tl){if(h)re()}else setTongue(k)}},t)),X&&el('button',{role:'radio','aria-checked':String(S.xo===X[0]),lang:X[0],on:()=>{S.xo=X[0];keep();re()}},X[1]),el('button',{className:'all_','aria-label':'نورې ژبې',on:()=>{const k=meanAt;tongueList(()=>k&&meaning(...k))}},el('span',{svg:'globe'}),X?'':'نورې ژبې')]));
}
// the ayah itself, in the colours of the page; a long one is folded
function verse(all){
  const ln=el('div',{className:'ln'}),box=el('div',{className:'verse',role:'img','aria-label':aName(...meanAt)},ln);
  for(const[,p,h]of all)for(let i=0;i<h.length-6;i++)ln.append(wordCanvas(p,h,i,1.3));
  requestAnimationFrame(()=>{if(ln.scrollHeight>230){box.classList.add('cut');box.after(el('button',{className:'open_',on:e=>{const o=box.classList.toggle('cut');e.currentTarget.firstChild.textContent=o?'ټول آیت وښیئ':'آیت بېرته راټول کړئ';e.currentTarget.classList.toggle('up',!o)}},el('span',{},'ټول آیت وښیئ'),el('span',{svg:'pl'})))}});
  return box;
}
const quiet__=(...k)=>el('p',{className:'from'},...k);
const talked=(s,a)=>{ // the words of the recorded meaning
  const d=el('details',{className:'fold'},el('summary',{},'هغه متن چې په غږ کې لوستل کېږي'),el('p',{lang:TONGUE[S.tl][2]},'…'));
  d.ontoggle=()=>{if(d.open)spoken(s,a).then(t=>d.lastChild.textContent=t,()=>d.lastChild.textContent='متن رانغی.')};return d;
};
// where each text comes from
const FROM={
  tx:{ps:'ژباړه: د رواد الترجمة مرکز (پښتو ۱.۰.۱). له QuranEnc.com څخه، پرته له بدلونه.',prs:'دري ژباړه: مولوي محمد انور بدخشاني. له QuranEnc.com څخه، پرته له بدلونه. غږ د اسلام هاوس فارسي ژباړه لولي.',ur:'اردو ژباړه: مولانا فتح محمد جالندهري. له Tanzil.net څخه. شمشاد علي خان همدا ژباړه لولي.',en:'انګلیسي ژباړه: د رواد الترجمة مرکز (۱.۰.۲۱). له QuranEnc.com څخه، پرته له بدلونه.'},
  ww:{ps:'ټکی په ټکی معنا Claude برابره کړې ده، خو لا کوم عالم نه ده کتلې. د آیت د مطلب لپاره روانه معنا او تشریح معیار وبولئ.',x:'ټکی په ټکی معنا: QuranWBW.com. د آیت د مطلب لپاره روانه معنا او تشریح معیار وبولئ.'},
  tf:{ps:'المختصر في تفسیر القرآن الکریم، پښتو ژباړه ۱.۰.۰، د قرآني تفسیر مرکز. له QuranEnc.com څخه، پرته له بدلونه.',prs:'المختصر في تفسیر القرآن الکریم، فارسي ژباړه، د قرآني تفسیر مرکز.',ur:'تفسیر ابن کثیر، اردو ژباړه.',en:'المختصر في تفسیر القرآن الکریم، انګلیسي ژباړه، د قرآني تفسیر مرکز.'}
};
function part__(){
  const{s,a,all,m,l,x}=mData,b=inOf('mean'),[,dir,lang]=TONGUE[l];wordShut();
  if(x){const X=XT(x);b.className='in';b.replaceChildren(verse(all),el('p',{className:'tx big',lang:x,dir:X[2]},...m.tx.split(/(\[[^\]\s]{1,3}\])/).map((t,i)=>i%2?el('sup',{},t):t)),quiet__(`ژباړه: ${X[3]}. له ${X[4]} څخه، پرته له بدلونه.`));b.scrollTop=0;return}
  b.className='in p-'+S.mt+(l==='en'&&S.mt==='tx'?' p-en':'');
  const first=l==='ps'&&s===1&&quiet__('د الفاتحې په متن کې د آیتونو نښې له «الحمد لله» پیلېږي. دلته «بسم الله» لومړی آیت شمېرل شوی، ځکه ترجمه او تشریح همداسې وېشل شوې دي.');
  if(S.mt==='ww'){
    const g=m.ww?m.ww.split('|'):[],bx=el('div',{className:'words',dir:'rtl'});let n=0;
    for(const[,p,h]of all)for(let i=0;i<h.length-6;i++){const c=el('div',{},wordCanvas(p,h,i,1.4));if(n<g.length)c.append(el('span',{lang,dir},g[n]));else c.className='end';n++;bx.append(c)}
    b.replaceChildren(...real([bx,!g.length&&quiet__('د دې آیت ټکی په ټکی معنا په دې ژبه کې نشته.'),quiet__(FROM.ww[l]||FROM.ww.x),first]));
  }else if(S.mt==='tf'){
    const p=el('p',{className:'tx',lang,dir},m.tf||'…'),of_=quiet__('');of_.hidden=true;
    if(l==='ur')longTaf(s,a).then(([t,k])=>{p.textContent=t||'د دې آیت تشریح نشته.';if(k!==s+':'+a){of_.hidden=false;of_.textContent=`دا تشریح د څو آیتونو لپاره ګډه ده او له آیت ${fa(k.split(':')[1])} څخه پیلېږي.`}},()=>p.textContent='تشریح رانغله. انټرنېټ وګورئ.');
    b.replaceChildren(...real([verse(all),of_,p,quiet__(FROM.tf[l]),first]));
  }else if(l==='en'&&(LANG==='ps'||LANG==='prs'))english(b,m.tx,m.no,first);
  else b.replaceChildren(...real([verse(all),el('p',{className:'tx big',lang,dir},...marked(m.tx)),!!m.no&&notes('لمنلیک',m.no,undefined,lang,dir),(l==='ps'||l==='prs')&&talked(s,a),quiet__(FROM.tx[l]),first]));
  b.scrollTop=0;
}
// [12] in a translation becomes a small number that leads to its note
const marked=(t,f=x=>[x])=>t.split(/(\[\d+\])/).flatMap(x=>/^\[\d+\]$/.test(x)?[el('button',{className:'fn','aria-label':'لمنلیک '+x.slice(1,-1),on:()=>{const n=inOf('mean').querySelector(`[data-n="${x.slice(1,-1)}"]`);if(!n)return;n.scrollIntoView({block:'center',behavior:'smooth'});n.classList.remove('hit_');void n.offsetWidth;n.classList.add('hit_')}},x.slice(1,-1))]:x?f(x):[]);
const notes=(t,all,f=x=>[x],lang='',dir='')=>el('section',{className:'notes',lang,dir},el('h3',{},t),...all.trim().split(/\n?(?=\[\d+\])/).filter(Boolean).map(x=>{const m=/^\[(\d+)\]\s*([^]*)$/.exec(x);return m?el('p',{'data-n':m[1]},el('i',{},m[1]),el('span',{},...f(m[2].trim()))):el('p',{},el('span',{},...f(x)))}));

// ---- English and its dictionary
const LET='A-Za-zÀ-ÖØ-öø-ÿĀ-žḀ-ỿ\u0300-\u036f',TOKEN=new RegExp(`\\b(?:i\\.e\\.|e\\.g\\.)|\\d+(?:st|nd|rd|th)\\b|[${LET}]+(?:[’'‘ʿʾ][${LET}]+)*(?:-[‘’'ʿʾ]?[${LET}]+(?:[’'‘ʿʾ][${LET}]+)*)*`,'g');
const low_=w=>w.toLowerCase().replace(/[’‘ʿʾ]/g,"'");
function tapped(t){ // every word on its own, so that a finger can find it
  const out=[];let at=0;for(const m of t.matchAll(TOKEN)){if(m.index>at)out.push(t.slice(at,m.index));out.push(el('span',{className:'w',tabIndex:-1,role:'button'},m[0]));at=m.index+m[0].length}
  if(at<t.length)out.push(t.slice(at));return out;
}
function english(b,en,nn,first){
  const body=el('div',{className:'eng',lang:'en',dir:'ltr'},el('p',{className:'tx big'},...marked(en,tapped)),!!nn&&notes('Notes',nn,tapped));
  body.onclick=e=>{const w=e.target.closest('.w');if(w)word(w)};
  body.onkeydown=e=>{const w=e.target.closest?.('.w');if(!w)return;const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
    if(d){e.preventDefault();const all=[...body.querySelectorAll('.w')],n=all[all.indexOf(w)+d];if(n){roam(n);n.focus();if(onWord)word(n)}}else if(e.key==='Enter'||e.key===' '){e.preventDefault();word(w)}};
  const roam=n=>{for(const x of body.querySelectorAll('.w[tabindex="0"]'))x.tabIndex=-1;n.tabIndex=0};
  const w1=body.querySelector('.w');if(w1)w1.tabIndex=0;
  b.replaceChildren(...real([!S.wt&&el('p',{className:'tip'},el('span',{svg:'touch'}),el('span',{},'پر هره انګلیسي کلمه ګوته کېږدئ. پښتو او دري معنا یې سمدستي راځي.')),body,
    quiet__('انګلیسي ترجمه: د رواد الترجمة مرکز (۱.۰.۲۱). له QuranEnc.com څخه، پرته له بدلونه. د کلمو پښتو او دري معنا Claude لیکلې ده، خو لا کوم عالم نه ده کتلې.'),first]));
  lexicon().catch(()=>{});
}
const lexicon=()=>dict?Promise.resolve(dict):load('data/words.json').then(d=>{d.at=new Map(d.h.map((h,i)=>[h,i]));return dict=d});
const KIND={n:'نوم',v:'فعل',a:'صفت',d:'قید',r:'ضمیر',p:'سربل',c:'تړونکې کلمه',t:'ټاکونکې کلمه',m:'شمېره',i:'د غږ کلمه'};
const SHAPE={p:'تېره بڼه',g:'د ‎-ing بڼه',s:'د he یا she بڼه',n:'جمع',c:'پرتلیزه بڼه',u:'تر ټولو لوړه بڼه',o:'ملکیت'};
function wordShut(){$('wCard').hidden=true;$('mean').classList.remove('open');onWord?.classList.remove('on');onWord=null}
async function word(w){
  if(onWord===w)return wordShut();
  let d;try{d=await lexicon()}catch(e){return says('قاموس رانغی. انټرنېټ وګورئ او بیا هڅه وکړئ.')}
  if(!w.isConnected||!meanAt)return;
  onWord?.classList.remove('on');onWord=w;w.classList.add('on');if(!S.wt){S.wt=1;keep();inOf('mean').querySelector('.tip')?.remove()}
  const t=w.textContent,k=low_(t),here=meanAt.join(':'),f=d.x[(w.closest('.notes')?'n':'')+here]?.[k]??d.f[k],c=$('wCard');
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
  requestAnimationFrame(()=>{const b=inOf('mean'),r=w.getBoundingClientRect(),q=b.getBoundingClientRect();if(r.bottom>q.bottom-10||r.top<q.top+10)b.scrollBy({top:r.top-q.top-q.height*.4,behavior:'smooth'})});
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
  turnTo(s,a);await meaning(s,a);if(!mData||mData.s!==s||mData.a!==a||S.mt!=='tx'||S.tl!=='en')return;
  const o=dict.x[s+':'+a],i=String(dict.at.get(h)),w=[...inOf('mean').querySelectorAll('.eng>.tx .w')].find(w=>{const k=low_(w.textContent);return(o?.[k]??dict.f[k])?.split(' ')[0]===i});
  if(w)word(w);
}

// ---- the bar under it
const turnTo=(s,a)=>{const n=ix.ap[s-1][a-1];if(n!==now)jump(n,Math.abs(n-now)===1)};
function step(d){
  let[s,a]=meanAt;a+=d;if(a<1){if(s===1)return;s--;a=ix.surahs[s-1][2]}else if(a>ix.surahs[s-1][2]){if(s===114)return;s++;a=1}
  turnTo(s,a);meaning(s,a);
}
const playing=m=>{const it=P.q[P.i];return!!it&&!!meanAt&&it.s===meanAt[0]&&Math.max(1,it.a)===meanAt[1]&&!!it.m===m&&P.list.length===1};
function meanState(){
  if(!meanAt)return;
  for(const[id,m,t]of[['nPlay',false,'تلاوت'],['nSay',true,'معنا واورئ']]){const me=playing(m),i=me&&P.busy?'wait':me&&P.on?'pause':'play';lab(id,i,t,i==='play');$(id).firstChild.classList.toggle('spin',i==='wait');$(id).setAttribute('aria-label',me&&P.on?'ودروئ':t)}
}
const hearIt=m=>playing(m)?P.on?pause():resume():play_([meanAt],aName(...meanAt),'one',m?'m':'q');
put_('nPrev',ic('right'));put_('nNext',ic('left'));put_('nSize',ic('size'));
$('nPrev').onclick=()=>step(-1);$('nNext').onclick=()=>step(1);$('nPlay').onclick=()=>{if(under()==='edn'&&ED.B&&meanAt){const k=edBack(ED.B,...meanAt);shut();return epPlay(...k)}hearIt(false)};$('nSay').onclick=()=>hearIt(true);$('nSize').onclick=sizeOn;put_('nShare',ic('share'));$('nShare').onclick=()=>shareAyah(...meanAt);
addEventListener('keydown',e=>{if(e.key==='Escape'&&onWord){e.stopImmediatePropagation();const w=onWord;wordShut();w.focus({preventScroll:true})}},true);
