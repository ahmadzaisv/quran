// The mushaf itself: colours, page drawing, and the highlights that sit on top of a page.
'use strict';
const $=i=>document.getElementById(i),root=document.documentElement;
const DIG=RAW('۰۱۲۳۴۵۶۷۸۹'),fa=LANG==='ps'||LANG==='prs'?n=>String(n).replace(/\d/g,d=>DIG[d]):String;
const latin=s=>String(s).replace(/[۰-۹]/g,d=>DIG.indexOf(d)).replace(/[٠-٩]/g,d=>RAW('٠١٢٣٤٥٦٧٨٩').indexOf(d));
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

const DAY={navy:"#24142e",gold:"#c9af4c",cream:"#f9f9f4",white:"#fcfcf8",grey:"#8b8b86",mid:"#5e5a55",olive:"#a9a15e",plum:"#2a1638",fblue:"#4563c4",yellow:"#ebd652",maroon:"#6a1620",leaf:"#4c7c3e",violet:"#55348c",pale:"#f3e6ae",hl:"#eee8d3",c0:"#121212",c1:"#109750",c2:"#d8432c",c3:"#1f94db",c4:"#be1c5e",t0:"#e0b795",t1:"#c4daf1",t2:"#bcdaa2",t3:"#e3d992",t4:"#dbb6c5",t5:"#b2dbc2",t6:"#ebc3ba",t7:"#e4d6bc",text:"#24142e"};
// for long reading: cream paper, softened frames, one quiet colour around the page; the tajweed colours keep their hues
const CALM={navy:"#4a3f4e",gold:"#c2ad68",cream:"#f5ebd7",white:"#f8f0df",grey:"#b7ab95",mid:"#6e6353",olive:"#b0a678",plum:"#43344c",fblue:"#7f8fb8",yellow:"#dfcd86",maroon:"#7d4147",leaf:"#7f9a73",violet:"#81729e",pale:"#efe1ba",hl:"#eadfc7",c0:"#2b241c",c1:"#0c7a40",c2:"#bb3a22",c3:"#1773ad",c4:"#a51b53",t0:"#e4d8c1",t1:"#dcdacb",t2:"#dcdac0",t3:"#e4dabc",t4:"#e3d5c5",t5:"#d9dac7",t6:"#e6d6c3",t7:"#e4d9c5",text:"#3a2f40"};
const NIGHT={navy:"#000000",gold:"#7f6e33",cream:"#141216",white:"#211d26",grey:"#38353c",mid:"#9a948f",olive:"#5b5734",plum:"#1b1220",fblue:"#2f3c6c",yellow:"#7c7033",maroon:"#58252b",leaf:"#3f6236",violet:"#413158",pale:"#2f2720",hl:"#26222b",c0:"#dcd4c6",c1:"#56b985",c2:"#e8806a",c3:"#69ade0",c4:"#e57fa6",t0:"#1f1a18",t1:"#191b1e",t2:"#1a1c18",t3:"#1e1c17",t4:"#1e191b",t5:"#181c1a",t6:"#1f1a19",t7:"#1d1b18",text:"#d8cfc4"};
let pal=CALM;

let ix,glyph=[],now=1,night=false;
const juz={},txt={},leaves=[];
const LAST=549;                                    // last page that holds Quran text
const load=async f=>{const r=await fetch(f);if(!r.ok)throw Error(f);return r.json()};
const part=k=>juz[k]??=load('data/j'+String(k).padStart(2,'0')+'.json').then(a=>new Map(a.map(p=>[p.n,p])),e=>{delete juz[k];throw e});
const kaf=o=>typeof o==='string'?/[\u0621-\u06d3]/.test(o)?o.replace(/\u0643(?![\u064b-\u0652])/g,'\u06a9'):o:Array.isArray(o)?o.map(kaf):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,kaf(v)])):o;   // the letter kaf in the shape that Pashto writes it; the words stay as they are
const text=k=>txt[k]??=load('data/m'+String(k).padStart(2,'0')+'.json').then(o=>LANG==='ps'?kaf(o):o).catch(e=>{delete txt[k];throw e});
const pageData=async n=>(await part(ix.where[n])).get(n);
const juzOf=(s,a)=>{let k=0;ix.ps.forEach((p,i)=>{if(s>p[0]||s===p[0]&&a>=p[1])k=i});return k+1};
// the surah at the head of page n (0-based)
const surahAt=n=>{let k=0;ix.surahs.forEach((s,i)=>{if(s[1]<n)k=i});const a=ix.ap[k];return k<113&&n>2&&a[a.length-1]<n&&ix.surahs[k+1][1]<=n?k+1:k};
const ratio=()=>Math.min(3,Math.max(2,devicePixelRatio||1));

const shape=i=>typeof glyph[i]==='string'?glyph[i]=new Path2D(glyph[i]):glyph[i];
function round(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function ops(c,list,P,k,H){
  const base=()=>c.setTransform(k,0,0,-k,0,H*k);
  const paint=(f,s,w)=>{if(f){c.fillStyle=P[f];c.fill()}if(s){c.strokeStyle=P[s];c.lineWidth=w;c.stroke()}};
  base();
  for(const o of list){
    if(o[0]==='r'){round(c,o[1],o[2],o[3],o[4],o[5]);paint(o[6],o[7],o[8])}
    else if(o[0]==='l'){c.beginPath();c.moveTo(o[1],o[2]);c.lineTo(o[3],o[4]);paint(0,o[5],o[6])}
    else if(o[0]==='c'){c.beginPath();c.arc(o[1],o[2],o[3],0,7);paint(o[4],o[5],o[6])}
    else if(o[0]==='p'){c.beginPath();for(let i=0;i<o[1].length;i+=2)c.lineTo(o[1][i],o[1][i+1]);c.closePath();paint(o[2],o[3],o[4])}
    else if(o[0]==='G'){ // lettering turned a quarter: +1 reads upwards, -1 downwards
      const s=o[1]/1000*k,t=o[3],m=o[2];c.fillStyle=P[o[6]];
      for(let i=7;i<o.length;i+=3){const x=o[i+1]/20,y=o[i+2]/20;c.setTransform(0,-t*s*m,-t*s,0,(o[4]-t*y)*k,(H-o[5]-t*x)*k);c.fill(shape(o[i]))}
      base();
    }
    else{ // 'q' text lines carry a word number with each glyph, 'g' lettering does not
      const s=o[1]/1000*k,q=o[0]==='q',step=q?4:3;
      for(const run of o.slice(3)){
        c.fillStyle=P[!q&&run[0]==='navy'?'text':run[0]];
        for(let i=1;i<run.length;i+=step){c.setTransform(s*o[2],0,0,-s,run[i+1]/20*k,(H-run[i+2]/20)*k);c.fill(shape(run[i]))}
      }
      base();
    }
  }
}
// one whole page on a canvas w CSS pixels wide
async function pageCanvas(n,w){
  const p=await pageData(n),k=w/ix.w,h=ix.h*k,d=ratio(),cv=document.createElement('canvas'),P=pal;
  cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv.style.width=w+'px';cv.style.height=h+'px';
  cv.setAttribute('role','img');cv.setAttribute('aria-label','صفحه '+fa(n));
  const c=cv.getContext('2d');c.fillStyle=P[p.t];c.fillRect(0,0,cv.width,cv.height);
  ops(c,ix.frame[n%2?'L':'R'],P,k*d,ix.h);ops(c,p.o,P,k*d,ix.h);
  return[cv,p];
}
// every line piece of an ayah, over one or more pages: [page number, page, piece]
async function pieces(s,a){
  const out=[];
  for(let n=ix.ap[s-1][a-1];n<=LAST;n++){const p=await pageData(n),h=p.h.filter(h=>h[2]===s&&h[3]===a);if(!h.length)break;for(const x of h)out.push([n,p,x])}
  return out;
}
// one coloured word of a line, drawn with its left edge at x and its line box from y down (device pixels, q per unit)
function wordOf(p,h,i){
  const line=p.h.filter(x=>x[0]===h[0]);let w=0;for(const x of line){if(x===h)break;w+=x.length-6}w+=i;
  h.o??=p.o.filter(o=>o[0]==='q').map(o=>[Math.abs(o[3][3]/20-h[0]-h[1]/2),o]).sort((a,b)=>a[0]-b[0])[0][1];
  return{o:h.o,w,x0:h[6+i],wide:Math.abs(h[5+i]-h[6+i]),y0:h[0],high:h[1]};
}
function drawWord(c,v,x,y,q,mono){
  const s=v.o[1]/1000*q;
  for(const run of v.o.slice(3)){c.fillStyle=pal[mono&&/^c\d/.test(run[0])?'c0':run[0]];for(let j=1;j<run.length;j+=4)if(run[j+3]===v.w){c.setTransform(s*v.o[2],0,0,-s,x+(run[j+1]/20-v.x0)*q,y+(v.high+v.y0-run[j+2]/20)*q);c.fill(shape(run[j]))}}
}
function wordCanvas(p,h,i,k=1.32,mono){
  const v=wordOf(p,h,i),pad=3,d=ratio(),W=(v.wide+pad*2+2)*k,H=(v.high+9)*k,cv=document.createElement('canvas');
  cv.width=Math.ceil(W*d);cv.height=Math.ceil(H*d);cv.style.width=W+'px';cv.style.height=H+'px';cv.setAttribute('aria-hidden','true');
  drawWord(cv.getContext('2d'),v,pad*k*d,4*k*d,k*d,mono);return cv;
}
// the same page in large writing: its words in the same colours, set in new lines as wide as the screen
async function bigCanvas(n,w,size){
  const p=await pageData(n),bis=(await pieces(1,1))[0],k=w/ix.w*size,pad=14/k,W=w/k-pad*2,rows=[],put=(l,o)=>rows.push({l,...o});
  const cell=(pg,h,i)=>({v:wordOf(pg,h,i),s:h[2],a:h[3],i:h[4]-1+i}),order=[...p.h].sort((x,y)=>y[0]-x[0]||y[5]-x[5]);
  const G=3.5;let line=[],used=0;const add=c=>{line.push(c);used+=c.v.wide+G},flush=last=>{if(line.length)put(line,{last,used:used-G});line=[];used=0};
  order.forEach((h,n)=>{
    if(h[3]===1&&h[4]===1){flush(1);put([],{head:h[2]});if(h[2]!==1&&h[2]!==9){const b=bis[2],l=[];for(let i=0;i<b.length-7;i++)l.push({v:wordOf(bis[1],b,i)});put(l,{last:1,used:l.reduce((t,x)=>t+x.v.wide+G,-G)})}}
    const m=h.length-6,ends=!order[n+1]||order[n+1][3]!==h[3]||order[n+1][2]!==h[2];
    for(let i=0;i<m;i++){
      const c=cell(p,h,i);
      if(used+c.v.wide>W){const w=ends&&i===m-1&&line.length>1?line.pop():null;if(w)used-=w.v.wide+G;flush();if(w)add(w)}   // the number of an ayah stays with its last word
      add(c);
    }
  });
  flush(1);
  const high=p.h[0][1]*1.08,top=8/k,H=(rows.reduce((t,r)=>t+(r.head?high*1.15:high),0)+top*2)*k,d=Math.min(ratio(),Math.sqrt(12e6/(w*H))),q=k*d;
  const cv=document.createElement('canvas');cv.width=Math.round(w*d);cv.height=Math.round(H*d);cv.style.width=w+'px';cv.style.height=H+'px';cv.setAttribute('role','img');cv.setAttribute('aria-label','صفحه '+fa(n));
  const c=cv.getContext('2d'),boxes=[];c.fillStyle=pal.cream;c.fillRect(0,0,cv.width,cv.height);
  let y=top;
  for(const r of rows){
    if(r.head){
      c.setTransform(1,0,0,1,0,0);c.fillStyle=pal.pale;c.strokeStyle=pal.gold;c.lineWidth=1.5*q;round(c,pad*q,(y+3)*q,W*q,(high*1.15-8)*q,8*q);c.fill();c.stroke();
      c.fillStyle=pal.text;c.font=`700 ${17*q}px Vazirmatn`;c.textAlign='center';c.textBaseline='middle';c.fillText('سورة '+ix.surahs[r.head-1][0],(pad+W/2)*q,(y+high*.56)*q);y+=high*1.15;continue;
    }
    const spare=W-r.used,wide=!r.last&&r.l.length>1&&spare<W*.3,gap=G+(wide?spare/(r.l.length-1):0);let x=pad+W-(wide?0:spare/2);
    for(const m of r.l){x-=m.v.wide;drawWord(c,m.v,x*q,(y+high*.05)*q,q);if(m.s)boxes.push([x*k,y*k,m.v.wide*k,high*k,m.s,m.a,m.i]);x-=gap}
    y+=high;
  }
  return[cv,p,boxes,H];
}

// ---- the book: one leaf per page, only the near ones are drawn
const book=$('book');
// whole page on screen; on a phone held sideways, a wide page that scrolls down
let big=0;                                          // 0 the whole page, 1 large, 2 larger
const SIZE=[1,1.42,1.9];
const fit=()=>{const w=book.clientWidth,h=book.clientHeight,low=h<430&&w>h;book.classList.toggle('low',low||big>0);if(big)return Math.min(w,760);return Math.floor(low?Math.min(w-24,680):ix.w*Math.min(w/ix.w,h/ix.h))};
const viewKey=()=>fit()+','+pal.cream+big;
const turns=n=>big&&ix.where[n]&&n>1&&n<=LAST;
async function draw(n){
  const leaf=leaves[n];if(!leaf||leaf.busy||leaf.key===viewKey())return;
  const key=viewKey();leaf.busy=true;
  try{
    const w=fit(),wide=turns(n),[cv,p,cells,H]=wide?await bigCanvas(n,w,SIZE[big]*(w>520?.8:1)):await pageCanvas(n,big?Math.floor(Math.min(w,ix.w*1.4)):w),box=document.createElement('div'),ov=document.createElement('div');
    box.className='page'+(wide?' wide':'');ov.className='over';box.append(cv,ov);leaf.cells=cells;leaf.size=[w,H];
    if(Z.n===n)zOff();leaf.el.replaceChildren(box,...wide?[turnRow(n)]:[]);leaf.el.scrollTop=0;leaf.key=key;leaf.p=p;leaf.ov=ov;leaf.cv=cv;touchPage(cv,p,leaf);highlight(n);
  }catch(e){
    const m=document.createElement('p'),b=document.createElement('button');m.textContent='صفحه رانغله.';b.textContent='بیا هڅه وکړئ';b.className='pill';b.onclick=()=>draw(n);
    leaf.el.replaceChildren(m,b);leaf.key='';
  }
  leaf.busy=false;if(leaf.key&&leaf.key!==viewKey())draw(n);
}
const hitAt=(p,x,y)=>{
  const row=p.h.filter(h=>y>=h[0]&&y<h[0]+h[1]);
  return row.find(h=>x<=h[5]&&x>=h[h.length-1])||(x>30&&x<ix.w-30&&row.map(h=>[Math.min(Math.abs(x-h[5]),Math.abs(x-h[h.length-1])),h]).sort((a,b)=>a[0]-b[0])[0]?.[1]);
};
// highlights: which ayahs are chosen, touched or being recited; positions are percentages, so they follow any size
const lit={sel:new Set,foc:'',run:'',word:-1};
function mark(p,cls,x1,x0,y,h){
  const m=document.createElement('i');m.className=cls;
  m.style.cssText=`left:${(x0-2)/ix.w*100}%;width:${(x1-x0+4)/ix.w*100}%;top:${(ix.h-y-h+1)/ix.h*100}%;height:${(h-2)/ix.h*100}%`;return m;
}
function highlight(n){
  const leaf=leaves[n];if(!leaf||!leaf.ov)return;
  const out=[];
  if(leaf.cells){bigMarks(leaf,out);rbDraw(leaf,out);if(HZ.on)hzCover(leaf,out);leaf.ov.replaceChildren(...out);return}
  for(const h of leaf.p.h){
    const key=h[2]+':'+h[3],cls=key===lit.run?'run':lit.sel.has(key)?'sel':key===lit.foc?'foc':'';
    if(cls)out.push(mark(leaf.p,cls,h[5],h[h.length-1],h[0],h[1]));
    if(key===lit.run&&lit.word>=0){const w=lit.word-h[4]+1;if(w>=0&&w<h.length-6)out.push(mark(leaf.p,'word',h[5+w],h[6+w],h[0],h[1]))}
  }
  rbDraw(leaf,out);if(HZ.on)hzCover(leaf,out);leaf.ov.replaceChildren(...out);
}
function bigMarks(leaf,out){
  const[w,H]=leaf.size,bar=(cls,x,y,ww,h)=>{const m=document.createElement('i');m.className=cls;m.style.cssText=`left:${x/w*100}%;top:${y/H*100}%;width:${ww/w*100}%;height:${h/H*100}%`;out.push(m)};
  let r=null;const end=()=>{if(r)bar(r.c,r.x,r.y+3,r.e-r.x,r.h-6);r=null};
  for(const[x,y,ww,h,s,a,i]of leaf.cells){
    const key=s+':'+a,c=key===lit.run?'run':lit.sel.has(key)?'sel':key===lit.foc?'foc':'';
    if(!c){end();continue}
    if(r&&r.y===y&&r.k===key){r.x=x}else{end();r={c,k:key,y,x,e:x+ww,h}}
  }
  end();
  if(lit.word>=0)for(const[x,y,ww,h,s,a,i]of leaf.cells)if(i===lit.word&&s+':'+a===lit.run)bar('word',x-1,y+3,ww+2,h-6);
}
const relight=()=>{for(const n of[now-1,now,now+1])highlight(n)};
