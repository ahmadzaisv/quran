// The six books of hadith: every hadith with its chain, its grade and its translations; search, saved ones, and one for each day.
// The texts lie in data/h: index.json, <book>/<n>.json for each part, -en and -ur beside it, and s-<book>.json to search in.
// data/h/<book>/<n>-ps.json is our own Pashto translation from the Arabic, '' where it is not made yet (a ! before it marks one that the pages by subject have too).
// data/h/enc holds the hadiths by subject. Pashto: own-ps.json and tell-ps.json, translation, meaning and lessons all our own. Dari: what HadeethEnc.com gives, letter for letter.
'use strict';
const HROOT='data/h/',HB=[['bukhari','صحیح البخاري','امام محمد بن اسماعیل البخاري',256,'g','بخاري'],['muslim','صحیح مسلم','امام مسلم بن حجاج النیسابوري',261,'l','مسلم'],['abudawud','سنن ابو داود','امام ابو داود السجستاني',275,'y','ابو داود'],['tirmidhi','جامع الترمذي','امام ابو عیسی الترمذي',279,'p','ترمذي'],['nasai','سنن النسائي','امام احمد بن شعیب النسائي',303,'b','نسائي'],['ibnmajah','سنن ابن ماجه','امام ابن ماجه القزویني',273,'o','ابن ماجه']];
let hx=null;const hdReady=()=>hx?Promise.resolve(hx):load(HROOT+'index.json').then(o=>{o.by=Object.fromEntries(o.b.map(x=>[x[0],x]));return hx=o});
const hdFile={},hdGet=f=>hdFile[f]??=load(HROOT+f+'.json').catch(e=>{delete hdFile[f];throw e});
const hdBook=b=>HB.find(x=>x[0]===b),hdKitabs=b=>hx.by[b][1];
const hdKitab=(b,k)=>{const x=hdKitabs(b)[k];return x[3]<0?L('د مسلم سریزه'):LANG==='en'?x[4]:hx.t[x[3]][['ps','prs','ur'].indexOf(LANG)]};
const hdLang=()=>S.hl===undefined||/^p/.test(S.hl)&&S.hl!==LANG?LANG:S.hl;
const hdNo=n=>n&&n!=='0'?fa(n):'';
const hdCount=b=>hdKitabs(b).reduce((n,k)=>n+k[2],0);
const hdLost=b=>b.replaceChildren(el('p',{className:'none'},'احادیث رانغلل. انټرنېټ وګورئ او بیا هڅه وکړئ.'));
// a number of a book -> its part and its place there
const hdLead=n=>parseInt(String(n).replace(/^\D+/,''))||0;
async function hdPlace(b,no){
  const K=hdKitabs(b),n=hdLead(no),near=K.map((k,i)=>[i,hdLead(k[0]),hdLead(k[1])]).filter(([i,a,z])=>/^م/.test(K[i][0])===/^م/.test(no)&&n>=a-1&&n<=z+1).map(x=>x[0]);
  for(const k of near){const d=await hdGet(b+'/'+k),same=d.h.findIndex(h=>h[0]===no),i=same>=0?same:d.h.findIndex(h=>h[0].split(/[ ,]+/).some(x=>x===no||x.replace(/[a-z]/g,'')===no));if(i>=0)return[k,i]}
  return null;
}
const hdHere=id=>{const[a,B,k]=id.split('/'),i=hdNear();return i<0?id:`${a}/${B}/${k}/${i}`};
const hdGo=(b,k,i)=>topic(`+hk/${b}/${k}/${i??''}`,1);

// ---- the hadiths by subject, in Pashto (ours) and Dari (HadeethEnc)
let hEnc=null,encAt=null;const encHas=LANG==='ps'||LANG==='prs',ENC=HROOT+'enc/';
const encReady=()=>!encHas||hEnc?Promise.resolve(hEnc):encAt??=Promise.all(['index','ar',LANG==='ps'?'own-ps':LANG].map(f=>load(ENC+f+'.json'))).then(([x,ar,tr])=>hEnc={...x,ar,tr,no:()=>x.v[LANG][0]},e=>{encAt=null;return null});
const encOf=(b,k,i)=>{const e=hEnc?.m[b]?.[k]?.[i],id=e&&e[LANG==='ps'?0:1];return id?[id,e[2]]:null};                       // [their number, 1: it holds another wording too, 2: it is the last part of ours]
const encMore=id=>LANG==='ps'?hdGet('enc/tell-ps').then(o=>o[id]&&[o[id][0],o[id].slice(1).join('\n')]):hdGet(`enc/x-${LANG}-${hEnc.c[id]}`).then(o=>o[id]);
const encTells=id=>{if(LANG==='ps'&&!hEnc.tr[id]?.[3])return[];const box=el('div',{className:'sh_',hidden:true}),b=el('button',{className:'link_ sh_b','aria-expanded':'false',svg:'book',on:async()=>{
    if(!box.hidden){box.hidden=true;b.setAttribute('aria-expanded',false);return}
    if(!box.firstChild){box.append(el('p',{className:'none'},'لوستل کېږي…'));box.hidden=false;const x=await encMore(id).catch(()=>null);if(!x){box.replaceChildren();box.hidden=true;return says('شرحه رانغله. انټرنېټ وګورئ.')}
      const L_=t=>t.split('\n').map(x=>x.trim()).filter(Boolean);
      box.replaceChildren(...real([LANG!=='ps'&&x[0].trim()&&el('h4',{},'شرحه'),...L_(x[0]).map(t=>el('p',{},t)),x[1].trim()&&el('h4',{},'له دې حدیث څخه څه زده کوو؟'),x[1].trim()&&el('ul',{},...L_(x[1]).map(t=>el('li',{},t))),LANG!=='ps'&&el('small',{className:'from'},el('bdi',{},encBy()))]))}
    box.hidden=false;b.setAttribute('aria-expanded',true)}});b.append(el('span',{},LANG==='ps'?'معنا او درسونه':'شرحه او درسونه'));return[b,box]};
const hdOwn=(b,k)=>LANG==='ps'&&hx.own?.ps?.[b]?.[k]?hdGet(`${b}/${k}-ps`).catch(()=>[]):Promise.resolve([]);          // our own Pashto
const hdHas=(b,k)=>LANG==='ps'&&hx.own?hx.own.ps[b][k]:Object.values(hEnc?.m[b]?.[k]||{}).filter(e=>e[LANG==='ps'?0:1]).length;   // how many of a part are in the reader's language
const hdHasAll=()=>encHas?HB.reduce((s,[b])=>s+hdKitabs(b).reduce((n,_,k)=>n+hdHas(b,k),0),0):0,hdBy=()=>L('Claude (مصنوعي ځیرکتیا). عالم لا نه ده کتلې.');
const encBy=()=>`HadeethEnc.com ${hEnc.no()}`,hdWay=()=>LANG==='en'?'ltr':'rtl';
// the words that were looked for, marked where they stand
function hdMark(box,words){
  const W=[...new Set(words)].filter(w=>w.length>1);if(!W.length)return;const l=[],T=document.createTreeWalker(box,4);while(T.nextNode())l.push(T.currentNode);
  for(const n of l){const a=n.data.split(/(\s+)/),hit=a.map(x=>{const y=bareWords(x).join('');return y.length>1&&W.some(w=>y===w||w.length>2&&y.includes(w))});if(hit.some(Boolean))n.replaceWith(...a.map((x,i)=>hit[i]?el('mark',{className:'hit'},x):x))}
}

// ---- one hadith
const GRADER={A:'الباني',Z:'زبیر علي زئي',S:'شعیب الارناؤوط',K:'احمد شاکر',B:'بشار عواد',T:'امام ترمذي'};
const RANK={S:'صحیح',H:'حسن',D:'ضعیف',M:'موضوع',X:'د علماوو نظرونه بېل دي'};
function hdGrade(b,g){ // one word for all of them: when some take it and some do not, that is said
  if(b==='bukhari'||b==='muslim')return'S';const c=g.split('|').filter(Boolean).map(x=>x[1]).filter(x=>x!=='-');if(!c.length)return'';
  const good=c.filter(x=>x==='S'||x==='H').length;if(good&&good<c.length)return'X';if(!good)return c.every(x=>x==='M')?'M':'D';return c.filter(x=>x==='S').length*2>=c.length?'S':'H';
}
const hdMarks=()=>S.hm||[],hdKept=(b,k,i)=>hdMarks().some(x=>x[0]===b&&x[1]===k&&x[2]===i);
const quoted=t=>t.split(/(«[^«»]*»)/).filter(Boolean).map(x=>x[0]==='«'?el('b',{},x):x);
function hdCard(b,k,i,h,e,u,o={}){
  const[no,,pre,main,post,g,rel]=h,name=`${L(hdBook(b)[5])} ${hdNo(no)}`,r=hdGrade(b,g),p_=o.p||'',eid=encHas&&encOf(b,k,i),q=LANG==='prs'&&eid,mine=!q&&p_.replace(/^!/,''),T={en:e&&(e[0]?e[0]+' ':'')+e[1],ur:u,[LANG]:LANG==='ps'||LANG==='prs'?q?hEnc.tr[q[0]]?.[0]:mine:LANG==='en'?e&&(e[0]?e[0]+' ':'')+e[1]:u},want_=hdLang(),own=(q||mine)&&want_===LANG,none=encHas&&want_===LANG&&!T[LANG];
  const l=want_&&(T[want_]?want_:want_===LANG&&encHas?'':T.en?'en':T.ur?'ur':''),at=h[7]||0,to=h[8]||0,chain=at?(pre||main).slice(0,at).trim():'',body=el('p',{className:'ar',lang:'ar',dir:'rtl'},...pre?[el('span',{className:'sn'},to?pre.slice(at,to):pre),to?pre.slice(to):'',' ',el('b',{},'«'+main.replace(/^«|»$/g,'')+'»'),post&&' '+post].filter(Boolean):to?[el('span',{className:'sn'},main.slice(at,to)),...quoted(main.slice(to))]:quoted(main));
  // the chain up to the companion lies folded above the hadith
  const sanad=chain&&el('button',{className:'snd','aria-expanded':'false',on:x=>{const b=x.currentTarget,o=b.getAttribute('aria-expanded')==='false';b.setAttribute('aria-expanded',o)}},el('small',{},'سند'),el('span',{lang:'ar',dir:'rtl'},chain),el('i',{svg:'chev'}));
  const save=el('button',{className:'sq_','aria-label':'حدیث وساتئ','aria-pressed':String(hdKept(b,k,i)),svg:'save',on:()=>{const had=hdKept(b,k,i);S.hm=had?hdMarks().filter(x=>!(x[0]===b&&x[1]===k&&x[2]===i)):[[b,k,i],...hdMarks()];keep();save.setAttribute('aria-pressed',!had);says(had?'نښه لرې شوه':'په نښو کې وساتل شو')}});
  const why=el('div',{className:'gr_',hidden:true},...b==='bukhari'||b==='muslim'?[el('p',{},'د دې کتاب د احادیثو پر صحت د امت د علماوو اتفاق دی.')]:g.split('|').filter(Boolean).map(x=>el('p',{},el('b',{},GRADER[x[0]]+': '),el('span',{lang:'ar'},x.slice(2)))));
  const c=el('article',{className:'card hd'},el('header',{},...real([el('b',{},name),r&&el('button',{className:'gd g-'+r,'aria-expanded':'false',on:x=>{why.hidden=!why.hidden;x.currentTarget.setAttribute('aria-expanded',!why.hidden)}},RANK[r]),el('i',{}),save,el('button',{className:'sq_','aria-label':'حدیث شریک کړئ',svg:'share',on:()=>hdShare(b,h,l&&T[l],name,r,own&&(q?encBy():hdBy()))})])),why,o.where&&el('button',{className:'link_ in_',on:()=>hdGo(b,k,i)},hdKitab(b,k),el('span',{svg:'left'})),sanad,body,
    l&&el('p',{className:'tr',lang:l==='prs'?'fa-AF':l,dir:l==='en'?'ltr':'rtl'},T[l]),own&&el('small',{className:'from'},'ژباړه: ',el('bdi',{dir:q?'auto':hdWay()},q?encBy():hdBy()),q&&q[1]?'. '+L(q[1]===1?'د دې حدیث یو بل روایت هم پکې راغلی دی.':'دا یوازې د رسول الله ﷺ د وینا ژباړه ده.'):''),...own&&eid?encTells(eid[0]):[],none&&el('small',{className:'from'},'د دې حدیث پښتو ژباړه لا نه ده تیاره.'),l&&l!==want_&&!encHas&&el('small',{className:'from'},l==='en'?'د دې حدیث اردو ژباړه نشته، نو انګلیسي ښودل شوې ده.':'د دې حدیث انګلیسي ژباړه نشته، نو اردو ښودل شوې ده.'));
  if(rel)c.append(el('div',{className:'rl'},el('small',{},'دلته هم راغلی:'),...rel.split(';').slice(0,8).map(x=>{const[n,q]=x.split(':'),B=HB[+n];return el('button',{on:async()=>{const p=await hdPlace(B[0],q).catch(()=>null);p?hdGo(B[0],...p):says('ونه موندل شو')}},`${L(B[5])} ${hdNo(q)}`)})));
  if(o.hit)for(const x of c.querySelectorAll('.ar,.tr'))hdMark(x,o.hit);
  if(o.fold)requestAnimationFrame(()=>{if(body.scrollHeight>190){c.classList.add('cut');body.after(el('button',{className:'link_',on:x=>{c.classList.remove('cut');x.currentTarget.remove()}},'ټول حدیث'))}});
  return c;
}
async function hdShare(b,h,t,name,r,own){
  const s=[h[2]&&h[2]+' «'+h[3]+'»'||h[3],h[4],'',t,'',name+(r?'، '+L(RANK[r]):''),own?L('ژباړه: ')+own:''].filter((x,i,a)=>x||a[i-1]).join('\n').trim();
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
const hdTongue=again=>el('div',{className:'card slim'},opt('ژباړه',seg([...encHas?[[LANG,LANG==='ps'?RAW('پښتو'):RAW('دری')]]:[],['ur',RAW('اردو')],['en','English'],['',encHas?'عربي':'یوازې عربي']],hdLang(),v=>{S.hl=v;keep();again()},'د ژباړې ژبه')),encHas&&hEnc&&hdLang()===LANG&&el('p',{className:'hint'},`پښتو ژباړه تر اوسه د ${fa(hdHasAll())} احادیثو تیاره ده. نورې هم ورزیاتېږي.`));

// ---- the first page: search, a hadith for today, the six books
const HDAY=RAW('bukhari:611 muslim:433 muslim:2999 bukhari:6474 bukhari:6488 bukhari:5641 bukhari:6487 bukhari:1240 bukhari:2076 bukhari:6021 bukhari:2067 muslim:482 bukhari:894 bukhari:662 bukhari:6406 bukhari:6405 muslim:2593 bukhari:5352 bukhari:12 bukhari:69 bukhari:5028 bukhari:15 muslim:780 muslim:2695 bukhari:528 bukhari:2989 bukhari:6306 bukhari:6416 bukhari:1442 bukhari:39 bukhari:71 bukhari:6502 bukhari:1423 bukhari:1923 bukhari:3559').split(' ');
const HTOPIC=['نیت','لمونځ','مور او پلار','صبر','علم','ګاونډی','رښتیا','توبه','روژه','دعا','صدقه','جنت'];
const hdCover=(id,small)=>el('span',{className:'cov'+(small?' mini':''),css:`--k:var(--k-${id})`,'aria-hidden':'true'},el('i',{}),!small&&el('b',{lang:'ar'},RAW({bukhari:'صحيح البخاري',muslim:'صحيح مسلم',abudawud:'سنن أبي داود',tirmidhi:'جامع الترمذي',nasai:'سنن النسائي',ibnmajah:'سنن ابن ماجه'})[id]),!small&&el('u',{}));
function hdToday(){
  const n=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),[b,no]=HDAY[n%HDAY.length].split(':'),box=el('section',{className:'hday','aria-label':'د نن ورځې حدیث'});box.innerHTML='<svg aria-hidden="true"><rect width="100%" height="100%" fill="url(#girih)"/></svg>';
  Promise.all([hdReady(),encReady()]).then(()=>hdPlace(b,no)).then(async p=>{if(!p)return box.remove();const[k,i]=p,[d,e,u,w]=await Promise.all([hdGet(`${b}/${k}`),hdGet(`${b}/${k}-en`),hdGet(`${b}/${k}-ur`),hdOwn(b,k)]),h=d.h[i],c=hdCard(b,k,i,h,e[i],u[i],{p:w[i]}),t=c.querySelector('.tr'),a=c.querySelector('.ar'),[save,share]=c.querySelectorAll('.sq_');h[2]?a.replaceChildren(a.querySelector('b')):a.querySelector('.sn')?.remove();
    box.append(...real([el('header',{},el('b',{},'د نن ورځې حدیث'),el('small',{},`${L(hdBook(b)[5])} ${hdNo(h[0])}`)),a,t,el('footer',{},el('button',{className:'pill',on:()=>hdGo(b,k,i)},'ټول حدیث'),save,share)]))}).catch(()=>box.remove());return box;
}
// where the reader was, with how far the part is read
function hdGoOn(l,all){
  if(!l||!hx.by[l[0]])return null;const[b,k,i]=l,n=hdKitabs(b)[k]?.[2];if(!n)return null;
  return el('button',{className:'goon',on:()=>hdGo(...l)},hdCover(b,1),el('span',{className:'x'},el('small',{},'له هماغه ځایه'),el('b',{},hdKitab(b,k)),el('small',{},real([all&&L(hdBook(b)[1]),`${fa(i+1)} / ${fa(n)}`]).join('، ')),el('span',{className:'ln'},el('i',{css:`width:${Math.max(3,Math.round((i+1)/n*100))}%`}))),el('span',{className:'go',svg:'left'}));
}
function hadithView(b){
  const rest=el('div',{}),q=el('input',{id:'hq',type:'search',placeholder:'په شپږو کتابونو کې ولټوئ','aria-label':'په احادیثو کې لټون',autocomplete:'off',enterKeyHint:'search'}),find_=v=>{q.value=v;hdSearch(rest,v,front)};let t=0;
  const front=()=>{
    rest.replaceChildren(el('div',{className:'chips one_'},...HTOPIC.map(x=>el('button',{on:()=>find_(L(x))},x))));
    Promise.all([hdReady(),encReady()]).then(()=>{if(!rest.isConnected||q.value)return;
      rest.append(...real([hdToday(),hdGoOn(S.hr,1),
        el('h3',{className:'hh'},'شپږ کتابونه'),el('div',{className:'shelf'},...HB.map(([id,,,,,n])=>el('button',{on:()=>topic('+hb/'+id,1)},hdCover(id),el('b',{},n),el('small',{},`${fa(hdCount(id))} احادیث`)))),
        hEnc&&el('h3',{className:'hh'},'موضوعګانې',el('button',{on:()=>topic('+he',1)},'ټول',el('span',{svg:'left'}))),
        hEnc&&el('div',{className:'trail'},...ETOP.slice(0,12).map(([k,t,i,c])=>el('button',{on:()=>topic('+het/'+k,1)},el('span',{className:'chip',css:`--c:var(--${c})`,svg:i}),el('b',{},t)))),
        hdMarks().length>0&&rows(['save','y','ساتل شوي احادیث',`${fa(hdMarks().length)} احادیث`,()=>topic('+hsaved',1)]),
        el('p',{className:'fine'},'یو حدیث پر خپل ځان د حکم لپاره بس نه دی. د عمل او فتوا لپاره له عالم وپوښتئ.')]))},()=>hdLost(rest));
  };
  q.oninput=()=>{clearTimeout(t);t=setTimeout(()=>q.value.trim()?hdSearch(rest,q.value,front):front(),350)};
  b.append(...guideRow('A'),el('div',{className:'stick'},el('div',{className:'find_'},el('span',{svg:'find'}),q)),rest);front();
}
// ---- one book, and the parts of it
function hdBookView(b,id){
  const B=id.split('/')[1],[,name,who,y]=hdBook(B);
  Promise.all([hdReady(),encReady()]).then(()=>{if(topicId!==id)return;const K=hdKitabs(B),own=k=>encHas?hdHas(B,k):0,first=K[0][3]<0?0:1,last=S.hb?.[B]||(S.hr?.[0]===B?S.hr.slice(1):null);
    // a name of a part shortens the list, a number goes to that hadith
    const go_=el('input',{type:'search',placeholder:'د برخې نوم یا د حدیث شمېره','aria-label':'د برخې نوم یا د حدیث شمېره',autocomplete:'off',enterKeyHint:'go'}),jump_=async()=>{const n=latin(go_.value).trim();if(!/\d/.test(n))return;const p=await hdPlace(B,n).catch(()=>null);p?hdGo(B,...p):says('دا شمېره ونه موندل شوه')},goB=el('button',{className:'pill',hidden:true,on:jump_},'حدیث ته');go_.onkeydown=e=>{if(e.key==='Enter')jump_()};
    const rows_=K.map((k,i)=>{const n=own(i),li=el('li',{},el('button',{on:()=>hdGo(B,i,last&&last[0]===i?last[1]:undefined),'aria-current':String(!!last&&last[0]===i)},el('i',{className:'no'},fa(i+first)),el('span',{className:'x'},el('b',{},hdKitab(B,i)),LANG!=='en'&&el('small',{lang:'ar'},k[5])),el('span',{className:'rg'},el('small',{},k[0]?`${hdNo(k[0].split(/[ ,]/)[0])}–${hdNo(k[1].split(/[ ,]/)[0])}`:''),encHas&&(n>=k[2]?el('small',{className:'full_'},el('span',{svg:'check'}),'پښتو'):n>0&&el('span',{className:'ln','aria-label':`${fa(n)} په پښتو`},el('i',{css:`width:${Math.max(6,Math.round(n/k[2]*100))}%`}))))));li.t=bareWords(hdKitab(B,i)+' '+k[5]+' '+k[4]).join(' ')+' '+k[4].toLowerCase();return li});
    go_.oninput=()=>{const v=go_.value.trim(),d=/^\d+\s*[a-z]?$/i.test(latin(v)),w=d?[]:bareWords(v).concat(/[a-z]/i.test(v)?[v.toLowerCase()]:[]);goB.hidden=!d;for(const l of rows_)l.hidden=w.length>0&&!w.some(x=>l.t.includes(x));none.hidden=rows_.some(l=>!l.hidden)};const none=el('p',{className:'none',hidden:true},'ونه موندل شو. بله کلمه ولیکئ.');
    b.append(...real([el('div',{className:'card bkh'},hdCover(B,1),el('span',{className:'x'},el('b',{},who),el('small',{},`وفات: ${fa(y)} هجري`),el('small',{},`${fa(K.length)} برخې، ${fa(hdCount(B))} احادیث`))),last&&hdGoOn([B,...last]),el('div',{className:'stick'},el('div',{className:'find_'},el('span',{svg:'find'}),go_,goB)),el('ul',{className:'klist'},...rows_),none,hdKeep(B)]))},()=>hdLost(b));
}
const NATIVE_=()=>!!window.Capacitor?.isNativePlatform?.();
function hdKeep(B){ // the whole book on the phone
  if(NATIVE_()||!window.caches)return null;const has=(S.hk||[]).includes(B+HVER),b=el('button',{className:'hearall two_',disabled:has,on:async()=>{
    b.disabled=true;const c=await caches.open('quran-hadith-'+HVER),l=[HROOT+'index.json',`${HROOT}s-${B}.json`,...encHas&&hEnc?['index','ar',...LANG==='ps'?['own-ps','tell-ps']:[LANG,...[...new Set(Object.values(hEnc.c))].map(n=>`x-${LANG}-${n}`)]].map(f=>`${ENC}${f}.json`):[],...hdKitabs(B).flatMap((_,k)=>['','-en','-ur',...LANG==='ps'&&hdHas(B,k)?['-ps']:[]].map(x=>`${HROOT}${B}/${k}${x}.json`))];let n=0,bad=0;
    const one=async()=>{while(l.length){const f=l.pop();try{if(!await c.match(f))await c.add(f)}catch(e){bad++}n++;t_.textContent=`${fa(Math.round(n/(n+l.length)*100))}٪`}};await Promise.all([1,2,3,4,5,6].map(one));
    if(bad){b.disabled=false;t_.textContent='ټول رانغلل. بیا هڅه وکړئ.'}else{S.hk=[...S.hk||[],B+HVER];keep();t_.textContent='اوس بې انټرنېټه هم لوستل کېږي'}}},el('span',{svg:has?'check':'down'})),t_=el('small',{},has?'بې انټرنېټه هم لوستل کېږي':`نږدې ${fa(hx.by[B][2]||3)} MB`);
  b.append(el('span',{},el('b',{},has?'دا کتاب په موبایل کې دی':'ټول کتاب په موبایل کې وساتئ'),t_));return b;
}
const HVER=RAW('HVER_');
let hdOnly='';               // own: only those in our own language, good: only those that are sahih or hasan
function hdKitabView(b,id){
  const[,B,k_,i_]=id.split('/'),k=+k_,at=i_===''||i_===undefined?-1:+i_,to=i=>{topicId=`+hk/${B}/${k}/${i<0?'':i}`;b.replaceChildren();hdKitabView(b,topicId)},again=()=>to(hdNear());
  b.append(el('p',{className:'none'},'لوستل کېږي…'));
  Promise.all([hdReady(),encReady()]).then(()=>Promise.all([hdGet(`${B}/${k}`),hdGet(`${B}/${k}-en`).catch(()=>[]),hdGet(`${B}/${k}-ur`).catch(()=>[]),hdOwn(B,k)])).then(([d,e,u,w])=>{
    if(topicId!==id)return;$('topic').querySelector('h1').textContent=hdKitab(B,k);hdAt(B,k,at<0?0:at);const K=hdKitabs(B),all=d.h.map((_,i)=>i);
    const heads=d.c.map((c,n)=>[n,c,d.h.findIndex(h=>h[1]===n)]).filter(x=>x[2]>=0&&!/^باب\s*$/.test(x[1][0]));
    const F={'':all,own:encHas?all.filter(i=>w[i]||encOf(B,k,i)):[],good:all.filter(i=>/[SH]/.test(hdGrade(B,d.h[i][5])))},use=x=>F[x].length>0&&F[x].length<all.length,f=use(hdOnly)&&(at<0||F[hdOnly].includes(at))?hdOnly:'',list=F[f];
    const line=el('i',{}),said={ps:RAW('پښتو'),prs:RAW('دری'),ur:RAW('اردو'),en:'English','':L('عربي')};
    const babs=()=>notice(L('بابونه'),el('ul',{className:'klist babs'},...heads.map(([n,c,i])=>el('li',{},el('button',{on:()=>{shut();to(i)}},el('span',{className:'x'},el('b',{lang:LANG==='en'?'en':'ar',dir:hdWay()},LANG==='en'&&c[2]||c[0])),el('span',{className:'rg'},el('small',{},hdNo(d.h[i][0]))))))));
    b.replaceChildren(el('div',{className:'hkbar'},el('div',{className:'chips one_'},...real([heads.length>2&&el('button',{svg:'list',on:babs}),el('button',{svg:'globe',on:()=>notice(L('ژباړه'),hdTongue(()=>{shut();again()}))}),
      ...[['','ټول'],['own','په پښتو'],['good','صحیح او حسن']].filter(([x])=>x?use(x):use('own')||use('good')).map(([x,t])=>el('button',{'aria-pressed':String(x===f),on:()=>{hdOnly=x;if(x==='own'){S.hl=LANG;keep()}to(-1)}},t,' ',fa(F[x].length)))])),el('div',{className:'ln'},line)));
    const bs=b.querySelectorAll('.hkbar button');if(heads.length>2)bs[0].append('بابونه');bs[heads.length>2?1:0].append(said[hdLang()]||'');
    b.append(el('p',{className:'mid hbn'},`${L(hdBook(B)[1])}، ${fa(d.h.length)} احادیث`));
    const flow=el('div',{className:'flow'});b.append(flow);b.line_=i=>line.style.width=(i+1)/d.h.length*100+'%';b.line_(at<0?0:at);
    hdFlow(flow,list,(i,n)=>{const h=d.h[i],o=[],c=d.c[h[1]];if(c&&(!n||d.h[list[n-1]][1]!==h[1]))o.push(el('div',{className:'bab'},...real([el('h3',{lang:'ar',dir:'rtl'},c[0]),c[2]&&LANG==='en'&&el('p',{lang:'en',dir:'ltr'},c[2]),c[1]&&el('p',{className:'ar sm_',lang:'ar',dir:'rtl'},c[1])])));const x=hdCard(B,k,i,h,e[i],u[i],{p:w[i]});x.dataset.i=i;if(i===at)x.classList.add('hit_');o.push(x);return o},Math.max(0,list.indexOf(at)));
    if(at>0)requestAnimationFrame(()=>{const x=flow.querySelector(`[data-i="${at}"]`),p=x?.previousElementSibling?.className==='bab'?x.previousElementSibling:x;p&&($('tPane').scrollTop+=p.getBoundingClientRect().top-$('tPane').getBoundingClientRect().top-66)});
    flow.after(el('div',{className:'two_b'},k<K.length-1&&el('button',{className:'pill',on:()=>topic(`+hk/${B}/${k+1}/`)},hdKitab(B,k+1),el('span',{svg:'left'})),k>0&&el('button',{className:'pill lite',on:()=>topic(`+hk/${B}/${k-1}/`)},el('span',{svg:'right'}),hdKitab(B,k-1))));
  }).catch(()=>topicId===id&&hdLost(b));
}
const hdAt=(B,k,i)=>{S.hr=[B,k,i];S.hb={...S.hb,[B]:[k,i]};keep()};
// the hadith at the top of the screen, so that a return finds it again
const hdNear=()=>{const t=$('tPane').getBoundingClientRect().top+90;for(const x of $('body').querySelectorAll('.hd[data-i]'))if(x.getBoundingClientRect().bottom>t)return+x.dataset.i;return-1};
let hdT=0;$('tPane').addEventListener('scroll',()=>{if(!topicId.startsWith('+hk/'))return;clearTimeout(hdT);hdT=setTimeout(()=>{const i=hdNear(),[,B,k]=topicId.split('/');if(i>=0&&B&&topicId.startsWith('+hk/')){hdAt(B,+k,i);$('body').line_?.(i)}},400)},{passive:true});
function hdSaved(b){
  const l=hdMarks();if(!l.length)return b.append(el('div',{className:'empty_'},el('span',{svg:'save'}),el('p',{},'لا مو څه نه دي ساتلي. پر حدیث د نښې تڼۍ ووهئ.')));
  Promise.all([hdReady(),encReady()]).then(()=>{if(topicId!=='+hsaved')return;b.append(hdTongue(()=>{b.replaceChildren();hdSaved(b)}));const f=el('div',{className:'flow'});b.append(f);hdFlow(f,l,x=>hdLazy(x,{where:1,fold:1}))},()=>hdLost(b));
}
function hdLazy([B,k,i],o){
  if(B==='enc')return hEnc?.tr[i]?encCard(i,o):el('span',{hidden:true});
  const s=el('div',{className:'card hd wait_'},el('b',{},L(hdBook(B)[5])),el('p',{},'…'));Promise.all([hdGet(`${B}/${k}`),hdGet(`${B}/${k}-en`).catch(()=>[]),hdGet(`${B}/${k}-ur`).catch(()=>[]),hdOwn(B,k)]).then(([d,e,u,w])=>s.replaceWith(hdCard(B,k,i,d.h[i],e[i],u[i],{...o,p:w[i]})),()=>s.lastChild.textContent='رانغی');return s}

// ---- search. Words of the hadith itself, in any of our spellings; or a word of ours for a thing, which stands for the Arabic words of it
const HWORD=RAW({'لمونځ لمانځه نماز prayer salah namaz':'صلاه صلي يصلي','اودس وضو wudu ablution':'وضو توضا يتوضا','روژه روژې روزه صوم fasting fast roza':'صيام صوم الصايم يصوم صام','زکات زکات زکوة zakat':'زكاه','حج hajj':'حج','عمره umrah':'عمره','ایمان faith belief':'ايمان','نیت نيت intention':'نيات نيه','علم knowledge':'علم','مور مادر ماں mother':'امك امه الام والده','پلار پدر باپ father':'ابوك اباك ابيه والد','پلرونه والدین parents':'والدين والديه','صبر patience':'صبر','رښتیا صداقت راستی سچ truth honesty':'صدق صادق','دروغ جھوٹ lie lying':'كذب','ګاونډی همسایه پڑوسی neighbour neighbor':'جار جاره','توبه توبہ repentance':'توبه تاب يتوب','بخښنه استغفار مغفرت forgiveness':'استغفر مغفره غفر','دعا dua supplication':'دعا يدعو','صدقه خیرات charity':'صدقه تصدق','جنت بهشت بہشت paradise':'الجنه','دوزخ جهنم جہنم hell':'النار جهنم','قیامت قيامت judgement resurrection':'القيامه الساعه','مرګ مرگ موت death':'الموت مات','قبر grave':'قبر','واده نکاح شادی marriage':'نكاح تزوج','طلاق divorce':'طلاق','ښځه ښځې زن زنان عورت women woman':'امراه النسا','ماشوم ماشومان کودک بچہ children child':'صبي الصبيان ولد','یتیم orphan':'يتيم','سلام greeting':'سلام','سفر travel journey':'سفر','ناروغ ناروغي مریض بیمار sick illness':'مريض مرض','درمل دوا طب medicine':'دوا الطب','خوراک طعام غذا کھانا food eating':'طعام اكل','اوبه آب پانی water':'الما','شراب خمر wine alcohol':'خمر','سود ربا interest usury':'الربا','حلال halal':'حلال','حرام haram':'حرام','ظلم oppression':'ظلم','عدل انصاف justice':'عدل','غیبت backbiting':'غيبه اغتاب','حسد envy':'حسد','تکبر کبر pride arrogance':'كبر متكبر','غوسه غصه قهر غضب anger':'غضب تغضب','حیا شرم modesty':'حيا','امانت trust':'امانه','خپلوي صله صلہ kinship':'رحم','پاکي پاکی طہارت purity cleanliness':'طهور طهاره','مسواک miswak':'سواك','اذان adhan':'اذان النداء مودن','جومات مسجد mosque':'مسجد','جمعه جمعہ friday':'الجمعه','جماعت congregation':'جماعه','تهجد تہجد night':'الليل','رمضان ramadan':'رمضان','قدر qadr':'القدر','قرآن قران quran':'القران','جهاد جہاد jihad':'جهاد','نېکي نیکی خیر good goodness':'خير البر','ادب اخلاق manners character':'خلق ادب','مېلمه مهمان مہمان guest':'ضيف','سوداګري تجارت خرید trade business':'بيع التاجر','پور قرض debt loan':'دين الدين','وراثت میراث inheritance':'ميراث','خوب خواب dream':'رويا المنام','دجال antichrist dajjal':'الدجال','عیسی jesus':'عيسي','موسی moses':'موسي','ابراهیم abraham':'ابراهيم','عایشه عائشه aisha':'عايشه','ابوبکر abubakr':'بكر','عمر umar':'عمر','عثمان uthman':'عثمان','علی علي ali':'علي','ابوهریره ہریرہ hurairah huraira':'هريره','حق rights':'حق','ژبه زبان tongue':'لسان لسانه','زړه دل heart':'القلب قلبه','دنیا world':'الدنيا','مال پیسې money wealth':'المال','وینه خون blood':'دم','قرباني قربانی اضحیه sacrifice':'اضحيه الاضاحي ضحي','عقیقه aqiqah':'عقيقه','جنازه جنازہ funeral':'جنازه','شهید martyr':'شهيد','شیطان devil satan':'شيطان','جن jinn':'الجن','ملایکې فرشته فرشتہ angels angel':'الملايكه ملك','ویښتان مو hair':'شعر','ږیره ریش beard':'اللحي لحيه','جامې لباس clothes clothing':'ثوب لباس'});
const HTWIN={};for(const k of Object.keys(HWORD)){const l=k.split(' ').map(w=>bareWords(w).join('')).filter(Boolean);for(const w of l)(HTWIN[w]??=new Set([w])).add(...l)&&l.forEach(x=>HTWIN[w].add(x))}
const HSMALL=new Set(RAW('او اؤ و د په کې له تر چې دا دغه یو یوه سره پر ته از در به با که را این آن هم یا کا کی کے میں سے کو پر اور the a an of in on and or to for is about hadith حدیث احادیث باب').split(' ').flatMap(w=>bareWords(w)));
let hWord=null;const hWords=()=>{if(hWord)return hWord;hWord=new Map;for(const[k,v]of Object.entries(HWORD)){const a=v.split(' ').map(x=>bareWords(x).join(''));for(const w of k.split(' '))hWord.set(bareWords(w).join('')||w,[...new Set([bareWords(w).join('')||w,...a])].filter(x=>x.length>1))}return hWord};
const hdText={},hdFind=async b=>hdText[b]??=hdGet('s-'+b).then(l=>l.map(x=>x.split('\n')),e=>{delete hdText[b];throw e});
const hdOwnText={},hdOwnFind=b=>hdOwnText[b]??=Promise.all(hdKitabs(b).map((_,k)=>hdOwn(b,k).then(l=>l.map(t=>t?bareWords(t).join(' '):''))));
let hdAsk=0;
async function hdSearch(box,q,front){
  const me=++hdAsk,ref=new RegExp('^\\s*(\\S.*?)?\\s*(\\d+)\\s*$').exec(latin(q)),plain_=bareWords(q),lat=/[a-z]{2}/i.test(q)&&!plain_.some(w=>/[\u0621-\u06d3]/.test(w));
  const bar=el('div',{className:'chips one_'}),out=el('div',{className:'flow'}),msg=el('p',{className:'none'},'لټول کېږي…');box.replaceChildren(bar,msg,out);
  try{await hdReady();await encReady()}catch(e){return me===hdAsk&&hdLost(box)}
  // "bukhari 6018": straight to it
  if(ref){const n=bareWords(ref[1]||'').join('').replace(/^(صحيح|سنن|جامع)/,'').replace(/^ال/,''),B=ref[1]&&HB.find(x=>bareWords(x[5]).join('').replace(/^ال/,'')===n||x[0]===ref[1].toLowerCase().replace(/[^a-z]/g,'')),l=B?[B]:ref[1]?[]:HB;
    if(l.length){const f=(await Promise.all(l.map(async x=>{const p=await hdPlace(x[0],ref[2]).catch(()=>null);return p&&[x[0],...p]}))).filter(Boolean);if(me!==hdAsk)return;msg.textContent=f.length?'':L('دا شمېره ونه موندل شوه');msg.hidden=!!f.length;return hdFlow(out,f,x=>hdLazy(x,{where:1,fold:1}))}}
  const W=hWords(),toks=plain_.filter(w=>!HSMALL.has(w)),use=toks.length?toks:plain_;
  if(!use.length||use.join('').length<2){msg.textContent='لږ تر لږه دوه توري ولیکئ';return}
  const alts=use.map(w=>W.get(w)||[w]),known=use.some(w=>W.has(w)),phrase=plain_.join(' '),found={},order=[];let done=0;const latWords=lat&&!alts.every(a=>a.some(x=>/[\u0621-\u06d3]/.test(x)))?q.toLowerCase().split(/[^a-z']+/).filter(w=>w.length>1&&!HSMALL.has(w)):null;
  const count=()=>{bar.replaceChildren(...found.enc?.length?[el('button',{'aria-pressed':String(only==='enc'),on:()=>{only=only==='enc'?'':'enc';draw__()}},`په پښتو ${fa(found.enc.length)}`)]:[],...HB.filter(x=>found[x[0]]?.length).map(x=>el('button',{'aria-pressed':String(only===x[0]),on:()=>{only=only===x[0]?'':x[0];draw__()}},`${L(x[5])} ${fa(found[x[0]].length)}`)))};let only='';
  const draw__=()=>{count();out.replaceChildren();const l=[...!only||only==='enc'?(found.enc||[]).map(y=>[y[0],'enc',0,y[1]]):[],...HB.filter(x=>!only||x[0]===only).flatMap(x=>(found[x[0]]||[]).filter(y=>only||!found.enc?.some(z=>z[1]===encOf(x[0],y[1],y[2])?.[0])).map(y=>[y[0],x[0],y[1],y[2]])).sort((a,b)=>a[0]-b[0])];msg.hidden=l.length>0;if(!l.length&&done===HB.length)msg.textContent='ونه موندل شو. بله کلمه ولیکئ.';if(l.length)hdFlow(out,l.slice(0,400).map(x=>x.slice(1)),x=>hdLazy(x,{where:1,fold:1,hit}))},hit=latWords?[]:[...plain_,...alts.flat()].filter(w=>!HSMALL.has(w));
  if(hEnc&&!latWords){const T=encText(),A=use.map(w=>[...HTWIN[w]||[w]]),found_=[];for(const[id,t]of T)if(A.every(a=>a.some(w=>t.includes(w))))found_.push([(phrase.includes(' ')&&t.includes(phrase)?-2:-1)+A.reduce((n,a,j)=>n+(t.includes(use[j])?0:.5)+(a.some(w=>(' '+t+' ').includes(' '+w+' '))?0:.3),0)+t.length/9e3,id]);found_.sort((a,b)=>a[0]-b[0]);found.enc=found_;if(found_.length)draw__()}
  for(const[b]of HB){
    const hit=[];try{
      if(latWords){if(!latWords.length)break;const K=hdKitabs(b),n=K.length;let k=0;await Promise.all([1,2,3,4,5,6].map(async()=>{while(k<n&&me===hdAsk){const j=k++,l=await hdGet(`${b}/${j}-en`);l.forEach((x,i)=>{const t=(x[0]+' '+x[1]).toLowerCase();if(latWords.every(w=>t.includes(w)))hit.push([t.includes(q.trim().toLowerCase())?0:1+x[1].length/4e3,j,i])})}}));hit.sort((x,y)=>x[1]-y[1]||x[2]-y[2])}
      else(await hdFind(b)).forEach((l,k)=>l.forEach((t,i)=>{if(!alts.every(a=>a.some(w=>t.includes(w))))return;hit.push([!known&&t.includes(phrase)?0:1+alts.reduce((n,a)=>n+(a.some(w=>(' '+t+' ').includes(' '+w+' ')||t.includes(RAW(' ال')+w+' '))?0:.4),0)+Math.abs(t.length-170)/900+HB.findIndex(x=>x[0]===b)*.05,k,i])}));
      if(LANG==='ps'&&!latWords){const A=use.map(w=>[...HTWIN[w]||[w]]),at=new Map(hit.map((x,n)=>[x[1]+' '+x[2],n]));(await hdOwnFind(b)).forEach((l,k)=>l.forEach((t,i)=>{if(!t||!A.every(a=>a.some(w=>t.includes(w))))return;const v=(phrase.includes(' ')&&t.includes(phrase)?-1.9:-.9)+A.reduce((n,a,j)=>n+(t.includes(use[j])?0:.5)+(a.some(w=>(' '+t+' ').includes(' '+w+' '))?0:.3),0)+t.length/9e3,n=at.get(k+' '+i);n===undefined?hit.push([v,k,i]):hit[n][0]=Math.min(hit[n][0],v)}))}
    }catch(e){if(me===hdAsk&&!order.length)msg.textContent='احادیث رانغلل. انټرنېټ وګورئ او بیا هڅه وکړئ.'}
    if(me!==hdAsk)return;done++;found[b]=hit;order.push(b);if(hit.length||done===HB.length)out.childElementCount&&done<HB.length?count():draw__();
  }
}
// ---- the hadiths of HadeethEnc by subject, each with its explanation
let encT=null;const encText=()=>encT??=Object.entries(hEnc.tr).map(([id,t])=>[id,bareWords(t[0]).join(' ')]);
const ETOP=[['allah','الله تعالی او توحید','star','g'],['nabi','رسول الله ﷺ او پیغمبران','mosque','y'],['quran','قرآن کریم','book','l'],['ilm','علم','eye','b'],['salah','لمونځ','pray','p'],['wudu','اودس، غسل او پاکي','drop','l'],['sawm','روژه','moon','b'],['zakat','زکات او صدقه','hands','o'],['hajj','حج او عمره','grid','y'],['dua','دعا او ذکر','bead','g'],['akhlaq','ښه اخلاق','flower','y'],['bad','بد عملونه او ګناهونه','cross','o'],['adab','د ژوند ادبونه','people','l'],['kor','کورنۍ او واده','home','p'],['tawba','توبه، نصیحت او د زړه پاکي','heart','b'],['fadl','د نېکو کارونو ثواب','check','g'],['food','خواړه او څښاک','soap','o'],['deal','راکړه ورکړه','share','l'],['janaza','ناروغي، مرګ او جنازه','clock','b'],['akhira','قیامت، جنت او دوزخ','sun','p'],['qadar','قضا او تقدیر','flag','y'],['sahaba','صحابه کرام','people','g'],['more','نور احادیث','list','b']];
const ELAW=RAW('salah wudu sawm zakat hajj kor deal janaza food').split(' ');
function encCard(id,o={}){
  const[t_,g,by_]=hEnc.tr[id],ours=LANG==='ps',t=t_,[ar]=hEnc.ar[id],by=by_.trim().replace(/^\[|\]$/g,''),had=()=>hdMarks().some(x=>x[0]==='enc'&&x[2]===id),homes=(hEnc.f[id]||[]).slice(0,6);
  const save=el('button',{className:'sq_','aria-label':'حدیث وساتئ','aria-pressed':String(had()),svg:'save',on:()=>{const h=had();S.hm=h?hdMarks().filter(x=>!(x[0]==='enc'&&x[2]===id)):[['enc',0,id],...hdMarks()];keep();save.setAttribute('aria-pressed',!h);says(h?'نښه لرې شوه':'په نښو کې وساتل شو')}});
  const c=el('article',{className:'card hd enc'},el('header',{},el('span',{className:'gd g-'+(/ضعیف|ضعيف/.test(g)?'D':/حسن/.test(g)&&!/صحيح|صحیح/.test(g)?'H':'S')},g.replace(/^\[|\]$/g,'')),el('i',{}),save,el('button',{className:'sq_','aria-label':'حدیث شریک کړئ',svg:'share',on:async()=>{const s=[ar.trim(),'',t.trim(),'',by,L('ژباړه: ')+(ours?hdBy():encBy())].join('\n');if(await nativeText(s))return;if(navigator.share)navigator.share({text:s}).catch(()=>{});else navigator.clipboard?.writeText(s).then(()=>says('متن کاپي شو'),()=>{})}})),
    el('p',{className:'ar',lang:'ar',dir:'rtl'},...quoted(ar.trim())),el('p',{className:'tr',lang:LANG==='ps'?'ps':'fa-AF',dir:'rtl'},t.trim()),el('small',{className:'from'},by,ours&&'. '+L('ژباړه: '),ours&&el('bdi',{dir:hdWay()},hdBy())),...encTells(id));
  if(o.hit)for(const x of c.querySelectorAll('.ar,.tr'))hdMark(x,o.hit);
  if(homes.length)c.append(el('div',{className:'rl'},el('small',{},'په کتاب کې:'),...homes.map(([b,k,i])=>{const x=el('button',{on:()=>hdGo(b,k,i)},L(hdBook(b)[5]));hdGet(`${b}/${k}`).then(d=>x.textContent=`${L(hdBook(b)[5])} ${hdNo(d.h[i][0])}`,()=>{});return x})));
  return c;
}
function encView(b){
  Promise.all([hdReady(),encReady()]).then(()=>{if(topicId!=='+he')return;if(!hEnc)return hdLost(b);
    b.append(el('ul',{className:'rows etop'},...ETOP.map(([k,t,i,c])=>[k,t,i,c,hEnc.t[k].filter(x=>hEnc.tr[x]).length]).filter(x=>x[4]).map(([k,t,i,c,n])=>el('li',{},el('button',{on:()=>topic('+het/'+k,1)},el('span',{className:'chip',css:`--c:var(--${c})`,svg:i}),el('span',{className:'x'},el('b',{},t),el('small',{},`${fa(n)} احادیث`)),el('span',{className:'go',svg:'left'}))))),
      LANG==='ps'?el('p',{className:'note'},'ژباړه، معنا او درسونه د Claude (مصنوعي ځیرکتیا) کار دی، له عربي متن څخه. عالم لا نه دي کتلي.'):el('p',{className:'note'},'ژباړه، شرحه او درسونه د HadeethEnc.com دي، پرته له بدلونه. نسخه: ',el('bdi',{},`${hEnc.v[LANG][0]}، ${hEnc.v[LANG][1]}`)),
      el('p',{className:'note'},'یو حدیث پر خپل ځان د حکم لپاره بس نه دی. د عمل او فتوا لپاره له عالم وپوښتئ.'))},()=>hdLost(b));
}
function encTopic(b,id){
  const k=id.split('/')[1];Promise.all([hdReady(),encReady()]).then(()=>{if(topicId!==id)return;if(!hEnc)return hdLost(b);
    const l=hEnc.t[k].filter(x=>hEnc.tr[x]),f=el('div',{className:'flow'});b.append(...real([el('p',{className:'mid hbn'},`${fa(l.length)} احادیث`),ELAW.includes(k)&&el('p',{className:'note'},'په فقهي مسئلو کې مذهبونه بېل نظرونه لري. د عمل لپاره له خپل عالم وپوښتئ.')]),f);hdFlow(f,l,x=>encCard(x))},()=>hdLost(b));
}
Object.assign(TOOL,{'+he':['احادیث په پښتو',encView],'+het':[id=>L(ETOP.find(x=>x[0]===id.split('/')[1])[1]),encTopic],'+hadith':['احادیث',hadithView],'+hb':[id=>L(hdBook(id.split('/')[1])[1]),hdBookView],'+hk':[()=>'',hdKitabView],'+hsaved':['ساتل شوي احادیث',hdSaved]});
