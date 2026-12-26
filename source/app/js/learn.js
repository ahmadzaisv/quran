// Tajweed, in twelve short lessons: hear a word from the teacher (al-Husary), see its colours, say it after him, then a small test.
'use strict';
const MUALLIM=QARI.find(q=>q.id==='muallim');
// a few words of an ayah, out of the teacher's recording of it; the moments were found in the recording itself
function wordsClip(s,a,w1,w2,card){const c=code(s,a),[from,to]=deen.cut[`${s}:${a}:${w1}-${w2}`];return{u:[LIVE+MUALLIM.dir+'/'+c+'.mp3',COPY+MUALLIM.mirror+'/resolve/main/'+c+'.mp3'],a:from,z:to,card}}
// the words themselves, in the mushaf's lettering
function wordsShown(s,a,w1,w2,k=1.7,mono){
  const e=el('span',{className:'wd'});
  pieces(s,a).then(all=>{let n=0;for(const[,p,h]of all)for(let i=0;i<h.length-6;i++){n++;if(n>=w1&&n<=w2)e.append(wordCanvas(p,h,i,k,mono))}}).catch(()=>e.append('…'));return e;
}
const dot=c=>c&&el('i',{className:'cd c-'+c});
function exBlock([,t,p,c,l]){
  const box=el('section',{className:'card ex'},el('header',{},...real([dot(c),el('h4',{},t)])),p&&el('p',{},p)),g=el('div',{className:'exs'});box.clips=[];
  for(const[s,a,w1,w2,hint]of l){const b=el('button',{className:'xw','aria-label':`${(hint?hint+': ':'')+aName(s,a)} واورئ`,on:()=>tellAll([wordsClip(s,a,w1,w2,b)],t)},...real([wordsShown(s,a,w1,w2),hint&&el('small',{},hint)]));g.append(b);box.clips.push({s,a,w1,w2,b})}
  box.append(g);return box;
}
function ltBlock([,t,fig,p,l]){
  const box=el('section',{className:'card ex'},el('div',{className:'fig wide'}),el('header',{},el('h4',{},t)),el('p',{},p)),g=el('div',{className:'lts'});box.firstChild.innerHTML=mouth(fig);box.clips=[];
  for(const[ch,name,s,a,w1,w2]of l){const b=el('button',{className:'xl','aria-label':`${name} واورئ`,on:()=>tellAll([wordsClip(s,a,w1,w2,b)],name)},el('b',{lang:'ar'},ch),el('small',{},name),wordsShown(s,a,w1,w2,.95));g.append(b);box.clips.push({s,a,w1,w2,b})}
  box.append(g);return box;
}
const WAQF=[['م','خامخا ودرېږئ.'],['ط','درېدل غوره دي.'],['ج','درېدل او تېرېدل دواړه روا دي.'],['ز','تېرېدل غوره دي.'],['ص','تېرېدل غوره دي. که ساه مو لنډه شوه، درېدلی شئ.'],[RAW('لا'),'مه درېږئ.'],[RAW('قف'),'ودرېږئ.'],['∴','جوړه راځي. له دواړو ځایونو یوازې پر یوه ودرېږئ.'],['۝','د آیت پای. ودرېږئ.']];
Object.assign(BLOCK,{ex:exBlock,lt:ltBlock,wq:()=>el('div',{className:'card'},el('ul',{className:'wq'},...WAQF.map(([a,b])=>el('li',{},el('b',{className:'ar',lang:'ar'},a),el('span',{},b)))),el('button',{className:'pill',on:()=>goTo(551)},'ټولې نښې په مصحف کې')),qz:()=>quiz_(deen.by[topicId])});

// ---- the teacher says it, then a silence of the same length to say it back
const sayAfter=l=>l.flatMap(({s,a,w1,w2,b})=>[wordsClip(s,a,w1,w2,b),{wait:1,card:b}]);

// ---- the test: five questions out of the lesson's own examples
const mix=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};
function quiz_(t){
  const box=el('section',{className:'card quiz'}),ex=t.b.filter(b=>b[0]==='ex'),lt=t.b.filter(b=>b[0]==='lt'),byEar=t.id==='tj2';
  const pool=lt.length?lt.flatMap(b=>b[4].map(x=>({at:x.slice(2),big:x[0],name:x[1],ans:b[1],all:lt.map(z=>z[1])}))):byEar?ex.flatMap(b=>b[4].map(x=>({at:x,ans:x[4],hide:1,all:[...new Set(b[4].map(z=>z[4]))]}))):(fit=>fit.flatMap(b=>b[4].filter(x=>x[5]!==0).map(x=>({at:x,ans:b[1],all:fit.map(z=>z[1])}))))(ex.filter(b=>b[4].some(x=>x[5]!==0)));
  const start=()=>{let n=0,good=0;const q=mix(pool).slice(0,5);
    const ask_=()=>{
      if(n===q.length){S.tj={...S.tj,[t.id]:Math.max(good,S.tj?.[t.id]||0)};keep();box.replaceChildren(el('h4',{},good>=4?'شاباس!':'ښه هڅه مو وکړه'),el('p',{className:'stars','aria-label':`${good} له ${q.length}`},'★'.repeat(good),el('i',{},'★'.repeat(q.length-good))),el('p',{},`${fa(good)} له ${fa(q.length)} سم`),el('button',{className:'pill',on:start},'بیا ازموینه'));return}
      const x=q[n],[s,a,w1,w2]=x.at,hear_=()=>tellAll([wordsClip(s,a,w1,w2)],'ازموینه'),show=el('div',{className:'ask_'},x.big?el('b',{className:'ar',lang:'ar'},x.big):x.hide?el('span',{svg:'ear'}):wordsShown(s,a,w1,w2,2.2,1)),said=el('p',{className:'said','aria-live':'polite'});
      let opts=mix(x.all.filter(o=>o!==x.ans)).slice(0,3).concat(x.ans);opts=x.all.filter(o=>opts.includes(o));
      const grid=el('div',{className:'opts'+(x.hide?' big':'')},...opts.map(o=>el('button',{on:e=>{if(grid.dataset.done)return;grid.dataset.done=1;const ok=o===x.ans;if(ok)good++;e.currentTarget.classList.add(ok?'ok':'no');[...grid.children][opts.indexOf(x.ans)].classList.add('ok');if(x.hide||!x.big)show.replaceChildren(wordsShown(s,a,w1,w2,2.2));said.textContent=ok?'سم دی':'سم ځواب: '+x.ans;n++;box.append(el('button',{className:'hearall next_',on:ask_},el('span',{svg:'left'}),el('span',{},el('b',{},n===q.length?'پایله':'بله پوښتنه'))));if(!x.hide)hear_()}},o)));
      box.replaceChildren(el('header',{},el('h4',{},x.big?'دا توری له کومه ځایه راوځي؟':x.hide?'کوم توری مو واورېد؟':t.id==='tj4'?'دا کوم مد دی؟':t.id==='tj3'?'دلته کومه نښه ده؟':'دلته کومه قاعده ده؟'),el('small',{},`${fa(n+1)} له ${fa(q.length)}`)),el('div',{className:'askrow'},show,el('button',{className:'ear','aria-label':'واورئ',on:hear_,svg:['sound']})),grid,said);if(x.hide&&n)hear_();
    };ask_()};
  box.append(el('h4',{},'ازموینه'),el('p',{},'پنځه لنډې پوښتنې. وګورئ چې څومره مو زده کړل.'),el('button',{className:'hearall',on:start},el('span',{svg:'check'}),el('span',{},el('b',{},'پیل کړئ'))));return box;
}

// ---- the path of lessons, and what stands above and below each
const LESSONS=()=>deen.t.filter(t=>/^tj\d/.test(t.id));
TOOL['+tajwid']=['د تجوید درسونه',b=>{
  if(!deen){deenReady.then(()=>topicId==='+tajwid'&&draw_());b.append(el('p',{className:'none'},'لوستل کېږي…'));return}
  const l=LESSONS(),done=S.tj||{},next=l.find(t=>!(t.id in done))||l[0];
  b.append(el('p',{className:'note'},'هره ورځ یو درس بس دی. واورئ، ورپسې یې ووایئ، بیا ځان وازمویئ. که کولی شئ، یوه قاري صاحب ته یې هم واوروئ.'),
    el('ol',{className:'path'},...l.map((t,i)=>{const b_=el('button',{className:t===next?'nx':'',on:()=>topic(t.id)},el('span',{className:'pic_'}),el('span',{className:'x'},el('b',{},`${fa(i+1)}. ${t.t}`),el('small',{},t.d)),el('span',{className:t.id in done?'tick':'go',svg:t.id in done?'check':'left'}));b_.firstChild.innerHTML=pic('t_'+t.p);return el('li',{},b_)})));
}];
function lessonHead(t,cards){
  const l=cards.flatMap(c=>c.clips||[]);
  return[l.length&&el('button',{className:'hearall two_',on:()=>tellAll(sayAfter(l),'په ما پسې ووایئ')},el('span',{svg:'mic'}),el('span',{},el('b',{},'په ما پسې ووایئ'),el('small',{},'قاري وایي، بیا ستاسو وار دی')))];
}
function lessonFoot(t){
  const l=LESSONS(),i=l.indexOf(t),n=l[i+1];
  return el('button',{className:'hearall next_',on:()=>{S.tj={...S.tj,[t.id]:S.tj?.[t.id]||0};keep();if(n)topic(n.id);else{stack.pop();topic('+tajwid')}}},el('span',{svg:'left'}),el('span',{},el('b',{},n?'بل درس: '+n.t:'ټول درسونه')));
}
