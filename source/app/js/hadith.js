// The six books of hadith: every hadith with its chain, its grade and its translations; search, saved ones, and one for each day.
// The texts lie in data/h: index.json, <book>/<n>.json for each part, -en and -ur beside it, and s-<book>.json to search in.
'use strict';
const HROOT='data/h/',HB=[['bukhari','صحیح البخاري','امام محمد بن اسماعیل البخاري',256,'g','بخاري'],['muslim','صحیح مسلم','امام مسلم بن حجاج النیسابوري',261,'l','مسلم'],['abudawud','سنن ابو داود','امام ابو داود السجستاني',275,'y','ابو داود'],['tirmidhi','جامع الترمذي','امام ابو عیسی الترمذي',279,'p','ترمذي'],['nasai','سنن النسائي','امام احمد بن شعیب النسائي',303,'b','نسائي'],['ibnmajah','سنن ابن ماجه','امام ابن ماجه القزویني',273,'o','ابن ماجه']];
let hx=null;const hdReady=()=>hx?Promise.resolve(hx):load(HROOT+'index.json').then(o=>{o.by=Object.fromEntries(o.b.map(x=>[x[0],x]));return hx=o});
const hdFile={},hdGet=f=>hdFile[f]??=load(HROOT+f+'.json').catch(e=>{delete hdFile[f];throw e});
const hdBook=b=>HB.find(x=>x[0]===b),hdKitabs=b=>hx.by[b][1];
const hdKitab=(b,k)=>{const x=hdKitabs(b)[k];return x[3]<0?L('د مسلم سریزه'):LANG==='en'?x[4]:hx.t[x[3]][['ps','prs','ur'].indexOf(LANG)]};
const hdLang=()=>S.hl??(LANG==='en'?'en':'ur');
const hdNo=n=>n&&n!=='0'?fa(n):'';
const hdCount=b=>hdKitabs(b).reduce((n,k)=>n+k[2],0);
const hdLost=b=>b.replaceChildren(el('p',{className:'none'},'احادیث را نه غلل. انټرنېټ وګورئ او بیا یې وازمویئ.'));
// a number of a book -> its part and its place there
const hdLead=n=>parseInt(String(n).replace(/^\D+/,''))||0;
async function hdPlace(b,no){
  const K=hdKitabs(b),n=hdLead(no),near=K.map((k,i)=>[i,hdLead(k[0]),hdLead(k[1])]).filter(([i,a,z])=>/^م/.test(K[i][0])===/^م/.test(no)&&n>=a-1&&n<=z+1).map(x=>x[0]);
  for(const k of near){const d=await hdGet(b+'/'+k),same=d.h.findIndex(h=>h[0]===no),i=same>=0?same:d.h.findIndex(h=>h[0].split(/[ ,]+/).some(x=>x===no||x.replace(/[a-z]/g,'')===no));if(i>=0)return[k,i]}
  return null;
}
const hdHere=id=>{const[a,B,k]=id.split('/'),i=hdNear();return i<0?id:`${a}/${B}/${k}/${i}`};
const hdGo=(b,k,i)=>topic(`+hk/${b}/${k}/${i??''}`,1);

// ---- one hadith
const GRADER={A:'الباني',Z:'زبیر علي زئي',S:'شعیب الارناؤوط',K:'احمد شاکر',B:'بشار عواد',T:'امام ترمذي'};
const RANK={S:'صحیح',H:'حسن',D:'ضعیف',M:'موضوع',X:'د علماوو نظر بېل دی'};
function hdGrade(b,g){ // one word for all of them: when some take it and some do not, that is said
  if(b==='bukhari'||b==='muslim')return'S';const c=g.split('|').filter(Boolean).map(x=>x[1]).filter(x=>x!=='-');if(!c.length)return'';
  const good=c.filter(x=>x==='S'||x==='H').length;if(good&&good<c.length)return'X';if(!good)return c.every(x=>x==='M')?'M':'D';return c.filter(x=>x==='S').length*2>=c.length?'S':'H';
}
const hdMarks=()=>S.hm||[],hdKept=(b,k,i)=>hdMarks().some(x=>x[0]===b&&x[1]===k&&x[2]===i);
const quoted=t=>t.split(/(«[^«»]*»)/).filter(Boolean).map(x=>x[0]==='«'?el('b',{},x):x);
function hdCard(b,k,i,h,e,u,o={}){
  const[no,,pre,main,post,g,rel]=h,name=`${L(hdBook(b)[5])} ${hdNo(no)}`,r=hdGrade(b,g),T={en:e&&(e[0]?e[0]+' ':'')+e[1],ur:u},want_=hdLang();
  const l=want_&&(T[want_]?want_:T.en?'en':T.ur?'ur':''),body=el('p',{className:'ar',lang:'ar',dir:'rtl'},...pre?[el('span',{className:'sn'},pre),' ',el('b',{},'«'+main.replace(/^«|»$/g,'')+'»'),post&&' '+post].filter(Boolean):quoted(main));
  const save=el('button',{className:'sq_','aria-label':'حدیث وساتئ','aria-pressed':String(hdKept(b,k,i)),svg:'save',on:()=>{const had=hdKept(b,k,i);S.hm=had?hdMarks().filter(x=>!(x[0]===b&&x[1]===k&&x[2]===i)):[[b,k,i],...hdMarks()];keep();save.setAttribute('aria-pressed',!had);says(had?'نښه لرې شوه':'په نښو کې وساتل شو')}});
  const why=el('div',{className:'gr_',hidden:true},...b==='bukhari'||b==='muslim'?[el('p',{},'د دې کتاب پر احادیثو د امت د علماوو اتفاق دی.')]:g.split('|').filter(Boolean).map(x=>el('p',{},el('b',{},GRADER[x[0]]+': '),el('span',{lang:'ar'},x.slice(2)))));
  const c=el('article',{className:'card hd'},el('header',{},...real([el('b',{},name),r&&el('button',{className:'gd g-'+r,'aria-expanded':'false',on:x=>{why.hidden=!why.hidden;x.currentTarget.setAttribute('aria-expanded',!why.hidden)}},RANK[r]),el('i',{}),save,el('button',{className:'sq_','aria-label':'حدیث شریک کړئ',svg:'share',on:()=>hdShare(b,h,l&&T[l],name,r)})])),why,o.where&&el('button',{className:'link_ in_',on:()=>hdGo(b,k,i)},hdKitab(b,k),el('span',{svg:'left'})),body,
    l&&el('p',{className:'tr',lang:l,dir:l==='en'?'ltr':'rtl'},T[l]),l&&l!==want_&&el('small',{className:'from'},l==='en'?'د دې حدیث اردو ژباړه نشته، نو انګلیسي ښودل شوې.':'د دې حدیث انګلیسي ژباړه نشته، نو اردو ښودل شوې.'));
  if(rel)c.append(el('div',{className:'rl'},el('small',{},'دلته هم راغلی:'),...rel.split(';').slice(0,8).map(x=>{const[n,q]=x.split(':'),B=HB[+n];return el('button',{on:async()=>{const p=await hdPlace(B[0],q).catch(()=>null);p?hdGo(B[0],...p):says('ونه موندل شو')}},`${L(B[5])} ${hdNo(q)}`)})));
  if(o.fold)requestAnimationFrame(()=>{if(body.scrollHeight>190){c.classList.add('cut');body.after(el('button',{className:'link_',on:x=>{c.classList.remove('cut');x.currentTarget.remove()}},'ټول حدیث'))}});
  return c;
}
async function hdShare(b,h,t,name,r){
  const s=[h[2]&&h[2]+' «'+h[3]+'»'||h[3],h[4],'',t,'',name+(r?'، '+L(RANK[r]):'')].filter((x,i,a)=>x||a[i-1]).join('\n').trim();
  if(await nativeText(s))return;
  if(navigator.share)navigator.share({text:s}).catch(()=>{});else navigator.clipboard?.writeText(s).then(()=>says('متن کاپي شو'),()=>{});
}
async function nativeText(t){try{const p=window.Capacitor?.isNativePlatform?.()&&window.Capacitor.Plugins?.Share;if(!p)return false;await p.share({text:t}).catch(()=>{});return true}catch(e){return false}}
// cards that are made when they come near the screen
function hdFlow(box,list,make,from=0){
  let a=from,z=from;const more=el('div',{className:'more_'}),less=el('button',{className:'pill lite wide',hidden:!from,on:()=>{const h=$('tPane').scrollHeight,to=Math.max(0,a-20),f=document.createDocumentFragment();for(let i=to;i<a;i++)f.append(...[].concat(make(list[i],i)));a=to;less.after(f);less.hidden=!a;$('tPane').scrollTop+=$('tPane').scrollHeight-h}},'مخکیني احادیث');
  const add=()=>{for(const e=Math.min(list.length,z+15);z<e;z++)more.before(...[].concat(make(list[z],z)));if(z>=list.length){eye_.disconnect();more.remove()}},eye_=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting))add()},{root:$('tPane'),rootMargin:'900px'});
  box.append(less,more);add();if(more.isConnected||z<list.length)eye_.observe(more);
}
const hdTongue=again=>el('div',{className:'card slim'},opt('ژباړه',seg([['ur','اردو'],['en','English'],['','یوازې عربي']],hdLang(),v=>{S.hl=v;keep();again()},'د ژباړې ژبه')),(LANG==='ps'||LANG==='prs')&&el('p',{className:'hint'},'د احادیثو باوري پښتو او دري ژباړه لا نه ده ورزیاته شوې.'));

// ---- the first page: search, a hadith for today, the six books
const HDAY=RAW('bukhari:1 bukhari:6 bukhari:8 bukhari:9 bukhari:10 bukhari:13 bukhari:16 bukhari:33 bukhari:39 bukhari:52 bukhari:69 bukhari:71 bukhari:528 bukhari:631 bukhari:645 bukhari:660 bukhari:1145 bukhari:1423 bukhari:1442 bukhari:1469 bukhari:1899 bukhari:1903 bukhari:1923 bukhari:2072 bukhari:2320 bukhari:2442 bukhari:2989 bukhari:3559 bukhari:5027 bukhari:5063 bukhari:5376 bukhari:5641 bukhari:5971 bukhari:5986 bukhari:5997 bukhari:6011 bukhari:6014 bukhari:6018 bukhari:6021 bukhari:6065 bukhari:6094 bukhari:6114 bukhari:6116 bukhari:6236 bukhari:6306 bukhari:6405 bukhari:6406 bukhari:6412 bukhari:6416 bukhari:6446 bukhari:6464 bukhari:6474 bukhari:6502').split(' ');
const HTOPIC=['نیت','لمونځ','مور او پلار','صبر','علم','ګاونډی','رښتیا','توبه','روژه','دعا','صدقه','جنت'];
function hdToday(){
  const n=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),[b,no]=HDAY[n%HDAY.length].split(':'),box=el('section',{className:'hday'});
  hdReady().then(()=>hdPlace(b,no)).then(async p=>{if(!p)return box.remove();const[k,i]=p,[d,e,u]=await Promise.all([hdGet(`${b}/${k}`),hdGet(`${b}/${k}-en`),hdGet(`${b}/${k}-ur`)]);box.append(el('h3',{},'د نن ورځې حدیث'),hdCard(b,k,i,d.h[i],e[i],u[i],{where:1,fold:1}))}).catch(()=>box.remove());return box;
}
function hadithView(b){
  const rest=el('div',{}),q=el('input',{id:'hq',type:'search',placeholder:'په شپږو کتابونو کې ولټوئ','aria-label':'په احادیثو کې لټون',autocomplete:'off',enterKeyHint:'search'}),find_=v=>{q.value=v;hdSearch(rest,v,front)};let t=0;
  const front=()=>{
    rest.replaceChildren(el('div',{className:'chips'},...HTOPIC.map(x=>el('button',{on:()=>find_(L(x))},x))));
    hdReady().then(()=>{if(!rest.isConnected||q.value)return;const last=S.hr;
      rest.append(...real([last&&hx.by[last[0]]&&el('button',{className:'hearall two_',on:()=>hdGo(...last)},el('span',{svg:'book'}),el('span',{},el('b',{},'له هماغه ځایه'),el('small',{},`${L(hdBook(last[0])[1])}، ${hdKitab(last[0],last[1])}`))),
        el('div',{className:'sixb'},...HB.map(([id,n,who,y,c])=>el('button',{css:`--c:var(--${c})`,on:()=>topic('+hb/'+id,1)},el('i',{className:'spine'},el('i',{})),el('b',{},n),el('small',{},`${fa(hdCount(id))} احادیث`)))),
        hdMarks().length>0&&rows(['save','y','ساتل شوي احادیث',`${fa(hdMarks().length)} احادیث`,()=>topic('+hsaved',1)]),hdToday(),
        el('p',{className:'note'},`ټول ${fa(HB.reduce((s,x)=>s+hdCount(x[0]),0))} احادیث. عربي متن له یوې بلې خپلواکې نسخې سره پرتله شوی.`),
        el('p',{className:'note'},'یو حدیث پر خپل ځان د حکم لپاره بس نه دی. د عمل او فتوا لپاره له عالم وپوښتئ.')]))},()=>hdLost(rest));
  };
  q.oninput=()=>{clearTimeout(t);t=setTimeout(()=>q.value.trim()?hdSearch(rest,q.value,front):front(),350)};
  b.append(...guideRow('A'),el('div',{className:'find_'},el('span',{svg:'find'}),q),rest);front();
}
// ---- one book, and the parts of it
function hdBookView(b,id){
  const B=id.split('/')[1],[,name,who,y]=hdBook(B);
  hdReady().then(()=>{if(topicId!==id)return;const go_=el('input',{type:'text',inputMode:'numeric',placeholder:'شمېره','aria-label':'د حدیث شمېره'}),jump_=async()=>{const n=latin(go_.value).trim();if(!n)return;const p=await hdPlace(B,n).catch(()=>null);p?hdGo(B,...p):says('دا شمېره ونه موندل شوه')};go_.onkeydown=e=>{if(e.key==='Enter')jump_()};
    b.append(el('div',{className:'card hbk'},el('b',{},who),el('span',{},`وفات: ${fa(y)} هجري`),el('span',{},`${fa(hdKitabs(B).length)} برخې، ${fa(hdCount(B))} احادیث`),el('div',{className:'num_'},go_,el('button',{className:'pill',on:jump_},'حدیث ته'))),
      ...real([hdKeep(B)]),el('ul',{className:'list hkl'},...hdKitabs(B).map((k,i)=>el('li',{},el('div',{className:'row'},el('button',{className:'a',on:()=>hdGo(B,i)},el('i',{className:'star'},fa(i+(hdKitabs(B)[0][3]<0?0:1))),el('span',{},el('b',{},hdKitab(B,i)),el('small',{},real([LANG!=='en'&&k[5],k[0]&&`${hdNo(k[0].split(/[ ,]/)[0])}–${hdNo(k[1].split(/[ ,]/)[0])}`]).join('، ')))))))))},()=>hdLost(b));
}
const NATIVE_=()=>!!window.Capacitor?.isNativePlatform?.();
function hdKeep(B){ // the whole book on the phone
  if(NATIVE_()||!window.caches)return null;const has=(S.hk||[]).includes(B+HVER),b=el('button',{className:'hearall two_',disabled:has,on:async()=>{
    b.disabled=true;const c=await caches.open('quran-hadith-'+HVER),l=[HROOT+'index.json',`${HROOT}s-${B}.json`,...hdKitabs(B).flatMap((_,k)=>['','-en','-ur'].map(x=>`${HROOT}${B}/${k}${x}.json`))];let n=0,bad=0;
    const one=async()=>{while(l.length){const f=l.pop();try{if(!await c.match(f))await c.add(f)}catch(e){bad++}n++;t_.textContent=`${fa(Math.round(n/(n+l.length)*100))}٪`}};await Promise.all([1,2,3,4,5,6].map(one));
    if(bad){b.disabled=false;t_.textContent='ټول رانه غلل. بیا هڅه وکړئ.'}else{S.hk=[...S.hk||[],B+HVER];keep();t_.textContent='اوس بې انټرنېټه هم لوستل کېږي'}}},el('span',{svg:has?'check':'down'})),t_=el('small',{},has?'بې انټرنېټه هم لوستل کېږي':`نږدې ${fa(hx.by[B][2]||3)} MB`);
  b.append(el('span',{},el('b',{},has?'دا کتاب په ټلیفون کې دی':'ټول کتاب په ټلیفون کې وساتئ'),t_));return b;
}
const HVER=RAW('HVER_');
function hdKitabView(b,id){
  const[,B,k_,i_]=id.split('/'),k=+k_,at=i_===''||i_===undefined?-1:+i_,again=()=>{const i=hdNear();topicId=`+hk/${B}/${k}/${i<0?'':i}`;b.replaceChildren();hdKitabView(b,topicId)};
  b.append(el('p',{className:'none'},'لوستل کېږي…'));
  hdReady().then(()=>Promise.all([hdGet(`${B}/${k}`),hdGet(`${B}/${k}-en`).catch(()=>[]),hdGet(`${B}/${k}-ur`).catch(()=>[])])).then(([d,e,u])=>{
    if(topicId!==id)return;$('topic').querySelector('h1').textContent=hdKitab(B,k);S.hr=[B,k,at<0?0:at];keep();const K=hdKitabs(B);
    const heads=d.c.map((c,n)=>[n,c,d.h.findIndex(h=>h[1]===n)]).filter(x=>x[2]>=0&&!/^باب\s*$/.test(x[1][0])),pick_=heads.length>2&&el('select',{'aria-label':'بابونه',onchange:x=>{const i=+x.target.value;topicId=`+hk/${B}/${k}/${i}`;b.replaceChildren();hdKitabView(b,topicId)}},new Option(`بابونه: ${fa(heads.length)}`,'-1'),...heads.map(([n,c,i])=>new Option((LANG==='en'&&c[2]||c[0]).slice(0,90),i)));
    b.replaceChildren(...real([el('p',{className:'mid hbn'},`${L(hdBook(B)[1])}، ${fa(d.h.length)} احادیث`),pick_&&el('div',{className:'card slim'},pick_),hdTongue(again)]));
    const flow=el('div',{className:'flow'});b.append(flow);
    hdFlow(flow,d.h,(h,i)=>{const o=[],c=d.c[h[1]];if(c&&(!i||d.h[i-1][1]!==h[1]))o.push(el('div',{className:'bab'},...real([el('h3',{lang:'ar',dir:'rtl'},c[0]),c[2]&&LANG==='en'&&el('p',{lang:'en',dir:'ltr'},c[2]),c[1]&&el('p',{className:'ar sm_',lang:'ar',dir:'rtl'},c[1])])));const x=hdCard(B,k,i,h,e[i],u[i]);x.dataset.i=i;if(i===at)x.classList.add('hit_');o.push(x);return o},Math.max(0,at));
    if(at>0)requestAnimationFrame(()=>{const x=flow.querySelector(`[data-i="${at}"]`),p=x?.previousElementSibling?.className==='bab'?x.previousElementSibling:x;p&&($('tPane').scrollTop+=p.getBoundingClientRect().top-$('tPane').getBoundingClientRect().top-10)});
    flow.after(el('div',{className:'two_b'},k<K.length-1&&el('button',{className:'pill',on:()=>topic(`+hk/${B}/${k+1}/`)},hdKitab(B,k+1),el('span',{svg:'left'})),k>0&&el('button',{className:'pill lite',on:()=>topic(`+hk/${B}/${k-1}/`)},el('span',{svg:'right'}),hdKitab(B,k-1))));
  }).catch(()=>topicId===id&&hdLost(b));
}
// the hadith at the top of the screen, so that a return finds it again
const hdNear=()=>{const t=$('tPane').getBoundingClientRect().top+60;for(const x of $('body').querySelectorAll('.hd[data-i]'))if(x.getBoundingClientRect().bottom>t)return+x.dataset.i;return-1};
let hdT=0;$('tPane').addEventListener('scroll',()=>{if(!topicId.startsWith('+hk/'))return;clearTimeout(hdT);hdT=setTimeout(()=>{const i=hdNear(),[,B,k]=topicId.split('/');if(i>=0&&B&&topicId.startsWith('+hk/')){S.hr=[B,+k,i];keep()}},900)},{passive:true});
function hdSaved(b){
  const l=hdMarks();if(!l.length)return b.append(el('p',{className:'none'},'لا مو څه نه دي ساتلي. پر حدیث د نښې تڼۍ ووهئ.'));
  hdReady().then(()=>{if(topicId!=='+hsaved')return;b.append(hdTongue(()=>{b.replaceChildren();hdSaved(b)}));const f=el('div',{className:'flow'});b.append(f);hdFlow(f,l,x=>hdLazy(x,{where:1,fold:1}))},()=>hdLost(b));
}
function hdLazy([B,k,i],o){const s=el('div',{className:'card hd wait_'},el('b',{},L(hdBook(B)[5])),el('p',{},'…'));Promise.all([hdGet(`${B}/${k}`),hdGet(`${B}/${k}-en`).catch(()=>[]),hdGet(`${B}/${k}-ur`).catch(()=>[])]).then(([d,e,u])=>s.replaceWith(hdCard(B,k,i,d.h[i],e[i],u[i],o)),()=>s.lastChild.textContent='را نه غی');return s}

// ---- search. Words of the hadith itself, in any of our spellings; or a word of ours for a thing, which stands for the Arabic words of it
const HWORD=RAW({'لمونځ لمانځه نماز prayer salah namaz':'صلاه صلي يصلي','اودس وضو wudu ablution':'وضو توضا يتوضا','روژه روژې روزه صوم fasting fast roza':'صيام صوم الصايم يصوم صام','زکات زکات زکوة zakat':'زكاه','حج hajj':'حج','عمره umrah':'عمره','ایمان faith belief':'ايمان','نیت نيت intention':'نيات نيه','علم knowledge':'علم','مور مادر ماں mother':'امك امه الام والده','پلار پدر باپ father':'ابوك اباك ابيه والد','پلرونه والدین parents':'والدين والديه','صبر patience':'صبر','رښتیا صداقت راستی سچ truth honesty':'صدق صادق','دروغ جھوٹ lie lying':'كذب','ګاونډی همسایه پڑوسی neighbour neighbor':'جار جاره','توبه توبہ repentance':'توبه تاب يتوب','بخښنه استغفار مغفرت forgiveness':'استغفر مغفره غفر','دعا dua supplication':'دعا يدعو','صدقه خیرات charity':'صدقه تصدق','جنت بهشت بہشت paradise':'الجنه','دوزخ جهنم جہنم hell':'النار جهنم','قیامت قيامت judgement resurrection':'القيامه الساعه','مرګ مرگ موت death':'الموت مات','قبر grave':'قبر','واده نکاح شادی marriage':'نكاح تزوج','طلاق divorce':'طلاق','ښځه ښځې زن زنان عورت women woman':'امراه النسا','ماشوم ماشومان کودک بچہ children child':'صبي الصبيان ولد','یتیم orphan':'يتيم','سلام greeting':'سلام','سفر travel journey':'سفر','ناروغ ناروغي مریض بیمار sick illness':'مريض مرض','درمل دوا طب medicine':'دوا الطب','خوراک طعام غذا کھانا food eating':'طعام اكل','اوبه آب پانی water':'الما','شراب خمر wine alcohol':'خمر','سود ربا interest usury':'الربا','حلال halal':'حلال','حرام haram':'حرام','ظلم oppression':'ظلم','عدل انصاف justice':'عدل','غیبت backbiting':'غيبه اغتاب','حسد envy':'حسد','تکبر کبر pride arrogance':'كبر متكبر','غوسه غصه قهر غضب anger':'غضب تغضب','حیا شرم modesty':'حيا','امانت trust':'امانه','خپلوي صله صلہ kinship':'رحم','پاکي پاکی طہارت purity cleanliness':'طهور طهاره','مسواک miswak':'سواك','اذان adhan':'اذان النداء مودن','جومات مسجد mosque':'مسجد','جمعه جمعہ friday':'الجمعه','جماعت congregation':'جماعه','تهجد تہجد night':'الليل','رمضان ramadan':'رمضان','قدر qadr':'القدر','قرآن قران quran':'القران','جهاد جہاد jihad':'جهاد','نېکي نیکی خیر good goodness':'خير البر','ادب اخلاق manners character':'خلق ادب','مېلمه مهمان مہمان guest':'ضيف','سوداګري تجارت خرید trade business':'بيع التاجر','پور قرض debt loan':'دين الدين','وراثت میراث inheritance':'ميراث','خوب خواب dream':'رويا المنام','دجال antichrist dajjal':'الدجال','عیسی jesus':'عيسي','موسی moses':'موسي','ابراهیم abraham':'ابراهيم','عایشه عائشه aisha':'عايشه','ابوبکر abubakr':'بكر','عمر umar':'عمر','عثمان uthman':'عثمان','علی علي ali':'علي','ابوهریره ہریرہ hurairah huraira':'هريره','حق rights':'حق','ژبه زبان tongue':'لسان لسانه','زړه دل heart':'القلب قلبه','دنیا world':'الدنيا','مال پیسې money wealth':'المال','وینه خون blood':'دم','قرباني قربانی اضحیه sacrifice':'اضحيه الاضاحي ضحي','عقیقه aqiqah':'عقيقه','جنازه جنازہ funeral':'جنازه','شهید martyr':'شهيد','شیطان devil satan':'شيطان','جن jinn':'الجن','ملایکې فرشته فرشتہ angels angel':'الملايكه ملك','ویښتان مو hair':'شعر','ږیره ریش beard':'اللحي لحيه','جامې لباس clothes clothing':'ثوب لباس'});
const HSMALL=new Set(RAW('او اؤ و د په کې له تر چې دا دغه یو یوه سره پر ته از در به با که را این آن هم یا کا کی کے میں سے کو پر اور the a an of in on and or to for is about hadith حدیث احادیث باب').split(' ').flatMap(w=>bareWords(w)));
let hWord=null;const hWords=()=>{if(hWord)return hWord;hWord=new Map;for(const[k,v]of Object.entries(HWORD)){const a=v.split(' ').map(x=>bareWords(x).join(''));for(const w of k.split(' '))hWord.set(bareWords(w).join('')||w,[...new Set([bareWords(w).join('')||w,...a])].filter(x=>x.length>1))}return hWord};
const hdText={},hdFind=async b=>hdText[b]??=hdGet('s-'+b).then(l=>l.map(x=>x.split('\n')),e=>{delete hdText[b];throw e});
let hdAsk=0;
async function hdSearch(box,q,front){
  const me=++hdAsk,ref=new RegExp('^\\s*(\\S.*?)?\\s*(\\d+)\\s*$').exec(latin(q)),plain_=bareWords(q),lat=/[a-z]{2}/i.test(q)&&!plain_.some(w=>/[\u0621-\u06d3]/.test(w));
  const bar=el('div',{className:'chips'}),out=el('div',{className:'flow'}),msg=el('p',{className:'none'},'لټول کېږي…');box.replaceChildren(bar,msg,out);
  try{await hdReady()}catch(e){return me===hdAsk&&hdLost(box)}
  // "bukhari 6018": straight to it
  if(ref){const n=bareWords(ref[1]||'').join('').replace(/^(صحيح|سنن|جامع)/,'').replace(/^ال/,''),B=ref[1]&&HB.find(x=>bareWords(x[5]).join('').replace(/^ال/,'')===n||x[0]===ref[1].toLowerCase().replace(/[^a-z]/g,'')),l=B?[B]:ref[1]?[]:HB;
    if(l.length){const f=(await Promise.all(l.map(async x=>{const p=await hdPlace(x[0],ref[2]).catch(()=>null);return p&&[x[0],...p]}))).filter(Boolean);if(me!==hdAsk)return;msg.textContent=f.length?'':L('دا شمېره ونه موندل شوه');msg.hidden=!!f.length;return hdFlow(out,f,x=>hdLazy(x,{where:1,fold:1}))}}
  const W=hWords(),toks=plain_.filter(w=>!HSMALL.has(w)),use=toks.length?toks:plain_;
  if(!use.length||use.join('').length<2){msg.textContent='لږ تر لږه دوه توري ولیکئ';return}
  const alts=use.map(w=>W.get(w)||[w]),known=use.some(w=>W.has(w)),phrase=plain_.join(' '),found={},order=[];let done=0;const latWords=lat&&!alts.every(a=>a.some(x=>/[\u0621-\u06d3]/.test(x)))?q.toLowerCase().split(/[^a-z']+/).filter(w=>w.length>1&&!HSMALL.has(w)):null;
  const count=()=>{bar.replaceChildren(...HB.filter(x=>found[x[0]]?.length).map(x=>el('button',{'aria-pressed':String(only===x[0]),on:()=>{only=only===x[0]?'':x[0];draw__()}},`${L(x[5])} ${fa(found[x[0]].length)}`)))};let only='';
  const draw__=()=>{count();out.replaceChildren();const l=HB.filter(x=>!only||x[0]===only).flatMap(x=>(found[x[0]]||[]).map(y=>[y[0],x[0],y[1],y[2]])).sort((a,b)=>a[0]-b[0]);msg.hidden=l.length>0;if(!l.length&&done===HB.length)msg.textContent='ونه موندل شو. بله کلمه وازمویئ.';if(l.length)hdFlow(out,l.slice(0,400).map(x=>x.slice(1)),x=>hdLazy(x,{where:1,fold:1}))};
  for(const[b]of HB){
    const hit=[];try{
      if(latWords){if(!latWords.length)break;const K=hdKitabs(b),n=K.length;let k=0;await Promise.all([1,2,3,4,5,6].map(async()=>{while(k<n&&me===hdAsk){const j=k++,l=await hdGet(`${b}/${j}-en`);l.forEach((x,i)=>{const t=(x[0]+' '+x[1]).toLowerCase();if(latWords.every(w=>t.includes(w)))hit.push([t.includes(q.trim().toLowerCase())?0:1+x[1].length/4e3,j,i])})}}));hit.sort((x,y)=>x[1]-y[1]||x[2]-y[2])}
      else(await hdFind(b)).forEach((l,k)=>l.forEach((t,i)=>{if(!alts.every(a=>a.some(w=>t.includes(w))))return;hit.push([!known&&t.includes(phrase)?0:1+alts.reduce((n,a)=>n+(a.some(w=>(' '+t+' ').includes(' '+w+' ')||t.includes(' ال'+w+' '))?0:.4),0)+Math.abs(t.length-170)/900+HB.findIndex(x=>x[0]===b)*.05,k,i])}));
    }catch(e){if(me===hdAsk&&!order.length)msg.textContent='احادیث را نه غلل. انټرنېټ وګورئ او بیا یې وازمویئ.'}
    if(me!==hdAsk)return;done++;found[b]=hit;order.push(b);if(hit.length||done===HB.length)out.childElementCount&&done<HB.length?count():draw__();
  }
}
Object.assign(TOOL,{'+hadith':['احادیث',hadithView],'+hb':[id=>L(hdBook(id.split('/')[1])[1]),hdBookView],'+hk':[()=>'',hdKitabView],'+hsaved':['ساتل شوي احادیث',hdSaved]});
