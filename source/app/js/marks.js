// Marks. Two ribbons say how far one has come, one for reciting and one for the meaning, and each goes ahead by itself while one reads on from it.
// Besides them any ayah or page can be kept, with a colour and a note.
'use strict';
const MK=(()=>{let o;try{o=JSON.parse(store.get('tq-mk'))}catch(e){}return Object.assign({rb:{},x:{}},o)})(),mkKeep=()=>store.set('tq-mk',JSON.stringify(MK));   // rb: t, m = [surah, ayah, when]; x: what belongs to a kept mark, {c: colour, n: note, t: when}
const RB={ses:''};                                     // the ribbon that goes along with the reading now
const RIB={t:'تلاوت',m:'ترجمه'},DYE=['عادي','مهم','دعا','حفظ','پوښتنه'];
const ord=(s,a)=>{let n=a;for(let i=0;i<s-1;i++)n+=ix.surahs[i][2];return n},ALL_=()=>ord(114,6);
const ribbon=k=>{const e=el('span',{className:'ribbon '+k,'aria-hidden':'true'});e.innerHTML='<svg viewBox="0 0 20 28"><path d="M2 1h16v26l-8-6-8 6z"/></svg>';return e};
function marksTell(){ // everything that shows a mark
  if(!ix)return;saveState();relight();for(const A of $('nList').querySelectorAll('.ay'))ayMark(A);
}
function rbSet(k,s,a,quiet){MK.rb[k]=[s,a,Date.now()];mkKeep();marksTell();try{navigator.storage?.persist?.()}catch(e){}if(!quiet)says(k==='t'?`د تلاوت نښه: ${aName(s,a)}`:`د ترجمې نښه: ${aName(s,a)}`)}
function rbDrop(k){delete MK.rb[k];if(RB.ses===k)RB.ses='';mkKeep();marksTell()}
const rbAhead=(k,s,a)=>{const r=MK.rb[k];if(!r||ord(s,a)>ord(r[0],r[1]))rbSet(k,s,a,1)};
async function rbPage(n){if(RB.ses==='t'&&n>1&&n<=LAST)try{const x=await firstOn(n);if(now===n)rbAhead('t',...x)}catch(e){}}   // a page that stayed open while reciting
function rbGo(k){ // go on from the ribbon; without one, it starts where one is
  const r=MK.rb[k];
  if(k==='m'){const at=r||S.nl||[1,1];if(!r)rbSet('m',at[0],at[1],1);return meaning(at[0],at[1],{go:1})}
  if(r){goTo(ix.ap[r[0]-1][r[1]-1]);RB.ses='t';return}
  const n=Math.min(LAST,Math.max(2,+store.get('tq-page')||2));goTo(n);RB.ses='t';firstOn(n).then(x=>rbSet('t',...x),()=>{});
}
// ---- a kept ayah or page: ['a',s,a] or ['p',n]
const mkOf=m=>isMarked(m)?MK.x[m.join()]||{c:0}:null;
function mkPut(m,o){const k=m.join();if(!isMarked(m)){marks=[m,...marks];store.set('tq-marks',JSON.stringify(marks))}MK.x[k]={t:Date.now(),c:0,...MK.x[k],...o};mkKeep();marksTell()}
function mkDrop(m){const k=m.join();marks=marks.filter(x=>x.join()!==k);store.set('tq-marks',JSON.stringify(marks));delete MK.x[k];mkKeep();marksTell()}
function ayMark(A){ // what is marked at an ayah of the meaning
  const[s,a]=keyOf(A.dataset.k),b=A.querySelector('.rbs'),m=mkOf(['a',s,a]);
  b.replaceChildren(...real([...['t','m'].map(k=>MK.rb[k]&&MK.rb[k][0]===s&&MK.rb[k][1]===a&&el('b',{className:'rib '+k},ribbon(k),k==='t'?'تلاوت تر دې ځایه':'ترجمه تر دې ځایه')),m&&el('span',{className:'dye d'+m.c,role:'img','aria-label':'نښه: '+DYE[m.c],svg:['save',1]})]));
  let n=A.querySelector('.mnote');if(!m?.n)return n?.remove();if(!n){n=el('p',{className:'mnote',dir:'auto'});A.querySelector('.xt').before(n)}n.textContent=m.n;
}
// ---- the sheet: how far, a colour, a note
function markSheet(s,a,page){
  const m=page?['p',page]:['a',s,a],box=el('div',{className:'mks'}),here=k=>MK.rb[k]&&MK.rb[k][0]===s&&MK.rb[k][1]===a;
  const draw_m=()=>{const x=mkOf(m),note=el('textarea',{rows:3,dir:'auto',placeholder:'خپل یادښت دلته ولیکئ','aria-label':'یادښت',value:x?.n||'',oninput:e=>{const v=e.target.value.trim(),had=!!mkOf(m);if(v||had)mkPut(m,{n:v});if(!had&&v){for(const[i,b]of[...box.querySelectorAll('.dyes button')].entries())b.setAttribute('aria-pressed',i===0)}}});
    box.replaceChildren(...real([
      el('h3',{},'تر دې ځایه مې ولوستل'),
      el('div',{className:'two_r'},...['t','m'].map(k=>{const r=MK.rb[k];return el('button',{className:k,'aria-pressed':String(!!here(k)),on:()=>{if(here(k)){rbDrop(k);says('نښه لرې شوه');return draw_m()}shut();rbSet(k,s,a)}},ribbon(k),el('b',{},RIB[k]),el('small',{},here(k)?'نښه همدلته ده':r?`اوس: ${aName(r[0],r[1])}`:'لا نښه نشته'))})),
      el('h3',{},page?'دا صفحه وساتئ':'دا آیت وساتئ'),
      el('div',{className:'dyes',role:'group','aria-label':'د نښې رنګ'},...DYE.map((t,i)=>el('button',{className:'d'+i,'aria-pressed':String(!!x&&x.c===i),on:()=>{x&&x.c===i?mkDrop(m):mkPut(m,{c:i});draw_m()}},el('i',{svg:['save',1]}),t))),
      note,el('button',{className:'line_',on:()=>topic('+marks')},el('span',{svg:'list'}),'ټولې نښې')]))};
  draw_m();notice(page?`صفحه ${fa(page)}`:aName(s,a),box);
}
// ---- all the marks on one page
let mkF=-1,mkS='n';
function marksView(b){
  const again=()=>{b.replaceChildren();marksView(b)},h=heard(),N=ALL_();
  const place_=(k,t,at,f)=>{const v=at?ord(at[0],at[1])/N*100:0;return el('div',{className:'way_ '+k},el('button',{className:'g',on:f},k==='l'?el('span',{className:'ribbon l',svg:'ear2'}):ribbon(k),el('span',{className:'x'},el('small',{},t),el('b',{},at?aName(at[0],at[1]):'پیل یې کړئ'),at&&el('span',{className:'pr_'},el('i',{css:`width:${v}%`}))),el('span',{className:'pc'},at?`${fa(Math.max(1,Math.floor(v)))}٪`:el('span',{svg:'left'}))))};
  b.append(grp('تر کومه ځایه؟'),place_('t','تلاوت',MK.rb.t,()=>rbGo('t')),place_('m','ترجمه',MK.rb.m,()=>rbGo('m')),place_('l','اورېدل',h&&[h.s,h.a],()=>{wake();playHeard()}),
    el('p',{className:'hint'},'له دې ځایه چې دوام ورکړئ، نښه پخپله درسره مخکې ځي. د بدلولو لپاره پر آیت ګوته کېږدئ او «نښه» ووهئ.'));
  const l=marks.map((m,i)=>({m,i,x:MK.x[m.join()]||{c:0}})),used=DYE.map((t,i)=>[i,t,l.filter(o=>o.x.c===i).length]).filter(u=>u[2]);if(mkF>=0&&!used.some(u=>u[0]===mkF))mkF=-1;
  b.append(grp('ساتلي آیتونه او صفحې'));
  if(!l.length)return void b.append(el('div',{className:'card none_'},el('span',{className:'dye d1',svg:['save',1]}),el('p',{},'لا مو څه نه دي ساتلي. پر آیت ګوته کېږدئ، «نښه» ووهئ، رنګ وټاکئ او که مو خوښه وي یادښت ولیکئ.')));
  const key=o=>o.m[0]==='p'?(ix.where[o.m[1]]?o.m[1]*1e4:0):ix.ap[o.m[1]-1][o.m[2]-1]*1e4+ord(o.m[1],o.m[2])/7e3*1e3,list_=l.filter(o=>mkF<0||o.x.c===mkF).sort((p,q)=>mkS==='q'?key(p)-key(q):(q.x.t||0)-(p.x.t||0)||p.i-q.i);
  if(l.length>1)b.append(el('div',{className:'dfs',role:'group','aria-label':'د نښې رنګ'},el('button',{'aria-pressed':String(mkF<0),on:()=>{mkF=-1;again()}},`ټولې ${fa(l.length)}`),...used.length>1?used.map(([i,t,n])=>el('button',{className:'d'+i,'aria-pressed':String(mkF===i),on:()=>{mkF=i;again()}},el('i',{svg:['save',1]}),`${t} ${fa(n)}`)):[]),
    seg([['n','نوې لومړی'],['q','د قرآن په ترتیب']],mkS,v=>{mkS=v;again()},'ترتیب'));
  b.append(el('ul',{className:'mkl'},...list_.map(({m,x})=>{
    const pg=m[0]==='p',s=pg?surahAt(m[1])+1:m[1],a=pg?0:m[2],t=el('p',{lang:TONGUE[S.tl][2],dir:TONGUE[S.tl][1]});if(!pg)written(S.tl,s,a).then(w=>{const v=w.tx.replace(/\[\d+\]/g,'');t.textContent=v.length>110?v.slice(0,v.lastIndexOf(' ',110))+' …':v},()=>t.remove());
    return el('li',{className:'d'+x.c},el('button',{className:'m',on:()=>pg?goTo(m[1]):goAyah(s,a)},el('b',{},pg?`صفحه ${fa(m[1])}، ${sName(s)}`:aName(s,a)),!pg&&t,x.n&&el('p',{className:'mnote',dir:'auto'},x.n)),el('div',{},!pg&&el('button',{'aria-label':'معنا',svg:'book',on:()=>meaning(s,a)}),el('button',{'aria-label':'نښه بدله کړئ',svg:'ribbon',on:()=>{pg?firstOn(m[1]).then(k=>markSheet(...k,m[1]),lost):markSheet(s,a)}}),el('button',{'aria-label':'نښه لرې کړئ',svg:'bin',on:()=>{mkDrop(m);again()}})))})));
}
TOOL['+marks']=['زما نښې',marksView];
// ---- the card at home: go on from where one stopped
function placeCard(){
  const c=(k,at)=>el('button',{className:'pl_ '+k,on:()=>rbGo(k)},ribbon(k),el('span',{className:'x'},el('small',{},k==='t'?'تلاوت تر دې ځایه':'ترجمه تر دې ځایه'),el('b',{},at?`${sName(at[0])} ${fa(at[1])}`:'پیل یې کړئ')),el('span',{className:'go',svg:'left'}));
  return el('section',{className:'card_ places'},el('header',{},el('b',{},'زما نښې'),el('button',{on:()=>topic('+marks')},'ټولې',el('span',{svg:'left'}))),el('div',{},c('t',MK.rb.t),c('m',MK.rb.m)));
}
// ---- the ribbons on the page of the Quran, at the number of the ayah
function rbDraw(leaf,out){
  for(const k of['t','m']){const r=MK.rb[k];if(!r)continue;
    if(leaf.cells){let c=null;for(const x of leaf.cells)if(x[4]===r[0]&&x[5]===r[1])c=x;if(!c)continue;const[w,H]=leaf.size,m=document.createElement('b');m.className='rbp '+k;m.style.cssText=`left:${(c[0]+c[2]/2)/w*100}%;top:${(c[1]+4)/H*100}%`;out.push(m);continue}
    const h=leaf.p.h.filter(h=>h[2]===r[0]&&h[3]===r[1]).pop();if(!h)continue;const m=document.createElement('b');m.className='rbp '+k;m.style.cssText=`left:${(h[h.length-1]+h[h.length-2])/2/ix.w*100}%;top:${(ix.h-h[0]-h[1])/ix.h*100}%`;out.push(m)}
}
const rbOn=n=>['t','m'].find(k=>{const r=MK.rb[k];return r&&ix.ap[r[0]-1][r[1]-1]===n});
