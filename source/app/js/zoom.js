'use strict';
// ---- zoom on the page of the Quran: two fingers, two quick touches, or Ctrl and the wheel. While a page is large, a finger moves that page and nothing else: it never turns
const Z={s:1,x:0,y:0,n:0,box:null,w:0,h:0,ox:0,oy:0,W:0,H:0,t:0,seen:0,hi:null};
const zMax=4.5,zOn=()=>Z.s>1.01;
function zGrab(){                                     // the page that is on screen, as it lies without zoom
  const l=leaves[now];if(!l||!l.cv)return false;const b=l.cv.parentNode;
  if(Z.box!==b||!zOn()){if(Z.box&&Z.box!==b)zOff();Z.box=b;Z.n=now;Z.w=b.offsetWidth;Z.h=b.offsetHeight;Z.W=l.el.clientWidth;Z.H=l.el.clientHeight;const r=l.el.getBoundingClientRect(),q=b.getBoundingClientRect();Z.ox=q.left-r.left;Z.oy=q.top-r.top;Z.x=Z.y=0;Z.s=1}
  return true;
}
const zIn=(size,off,len,at)=>{const big=size*Z.s;return big<=len?(len-big)/2-off:Math.min(-off,Math.max(len-off-big,at))};      // no empty strip beside the page
function zPut(soft){
  if(!Z.box)return;Z.x=zIn(Z.w,Z.ox,Z.W,Z.x);Z.y=zIn(Z.h,Z.oy,Z.H,Z.y);
  Z.box.style.transition=soft?'transform .22s ease-out':'';Z.box.style.transformOrigin='0 0';Z.box.style.transform=`translate(${Z.x}px,${Z.y}px) scale(${Z.s})`;
  book.classList.toggle('zoomed',zOn());$('zOut').hidden=!zOn();clearTimeout(Z.t);if(zOn())Z.t=setTimeout(zSharp,220);
}
// px, py: a place on the screen that stays under the finger
function zTo(s,px,py,soft){
  if(!zGrab())return;const r=leaves[now].el.getBoundingClientRect(),a=px-r.left-Z.ox,b=py-r.top-Z.oy,k=(s=Math.min(zMax,Math.max(1,s)))/Z.s;
  Z.x=a-(a-Z.x)*k;Z.y=b-(b-Z.y)*k;Z.s=s;if(!zOn())return zOff(soft);zPut(soft);
}
function zOff(soft){
  const b=Z.box;clearTimeout(Z.t);Z.s=1;Z.x=Z.y=0;Z.box=null;Z.hi?.remove();Z.hi=null;book.classList.remove('zoomed');$('zOut').hidden=true;
  if(b){b.style.transition=soft?'transform .22s ease-out':'';b.style.transform=''}
}
// the writing is drawn again at the new size, so it stays sharp
async function zSharp(){
  const b=Z.box,n=Z.n,s=Z.s,l=leaves[n];if(!b||!l||l.cells)return;
  const d=ratio(),k=Math.min(s,Math.sqrt(12e6/(Z.w*Z.h*d*d)));if(k<1.15||Z.hi&&Z.hi.k>=k*.95)return;
  try{const[cv]=await pageCanvas(n,Z.w*k);if(Z.box!==b||!zOn())return;cv.k=k;cv.className='sharp';cv.removeAttribute('role');cv.removeAttribute('aria-label');cv.setAttribute('aria-hidden','true');Z.hi?.remove();Z.hi=cv;l.cv.after(cv)}catch(e){}
}
// what is recited stays in sight on a large page, unless the reader has just moved it
function zFollow(){
  if(!zOn()||Z.n!==runPage||Date.now()-Z.seen<4000)return;const l=leaves[Z.n],m=l.ov?.querySelector('.word')||l.ov?.querySelector('.run');if(!m)return;
  const r=l.el.getBoundingClientRect(),q=m.getBoundingClientRect(),pad=24;let dx=0,dy=0;
  if(q.right>r.right-pad)dx=r.right-pad-q.right;else if(q.left<r.left+pad)dx=r.left+pad-q.left;
  if(q.bottom>r.bottom-pad*2||q.top<r.top+pad)dy=r.top+r.height*.35-q.top;
  if(dx||dy){Z.x+=dx;Z.y+=dy;zPut(true)}
}
{
  let mode='',d0=0,s0=1,lx=0,ly=0,vx=0,vy=0,lt=0,moved=0,tapT=0,tapX=0,tapY=0;
  const gap=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY),mid=t=>[(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2];
  const still=()=>leaves[now]?.cv?.onpointercancel?.();
  const begin=t=>{Z.seen=Date.now();if(t.length>1){mode='pinch';d0=gap(t)||1;s0=Z.s;[lx,ly]=mid(t);still()}else if(zOn()){mode='pan';lx=t[0].clientX;ly=t[0].clientY;vx=vy=0;lt=performance.now()}else mode='';moved=0};
  book.addEventListener('touchstart',e=>{if(!leaves.length)return;if(e.touches.length>1&&!zGrab())return;begin(e.touches);if(mode==='pinch')e.preventDefault()},{passive:false});
  book.addEventListener('touchmove',e=>{
    if(!mode)return;e.preventDefault();Z.seen=Date.now();const t=e.touches;
    if(mode==='pinch'&&t.length>1){const[x,y]=mid(t);Z.x+=x-lx;Z.y+=y-ly;lx=x;ly=y;moved=9;let s=s0*gap(t)/d0;zTo(Math.max(1.0101,s),x,y);if(s<1)Z.under=1;else Z.under=0;return}
    if(mode==='pan'){const x=t[0].clientX,y=t[0].clientY,dx=x-lx,dy=y-ly,n=performance.now(),dt=Math.max(8,n-lt);moved+=Math.abs(dx)+Math.abs(dy);vx=vx*.6+dx/dt*.4;vy=vy*.6+dy/dt*.4;lx=x;ly=y;lt=n;Z.x+=dx;Z.y+=dy;zPut()}
  },{passive:false});
  const end=e=>{
    if(!mode)return;const was=mode;
    if(e.touches.length){begin(e.touches);if(was==='pinch')moved=9;return}
    if(was==='pinch'&&Z.s<1.08)zOff(true);
    else if(was==='pan'&&moved>12&&performance.now()-lt<60&&Math.hypot(vx,vy)>.25&&!matchMedia('(prefers-reduced-motion:reduce)').matches)glide(vx,vy);
    if(moved>9)Z.quiet=Date.now();mode='';
  };
  book.addEventListener('touchend',end);book.addEventListener('touchcancel',end);
  // a page that was pushed glides on a little
  function glide(x,y){let last=performance.now();const step=n=>{if(mode||!zOn())return;const dt=n-last;last=n;Z.x+=x*dt;Z.y+=y*dt;const k=Math.exp(-dt/170);x*=k;y*=k;zPut();if(Math.hypot(x,y)>.02)requestAnimationFrame(step)};requestAnimationFrame(step)}
  // two quick touches: large there, or back to the whole page
  book.addEventListener('click',e=>{
    if(Date.now()-(Z.quiet||0)<250){e.stopPropagation();return}
    if(e.target.closest('button')||HZ.on||choosing)return;const n=Date.now(),near=Math.hypot(e.clientX-tapX,e.clientY-tapY)<34;
    if(n-tapT<330&&near){tapT=0;e.stopPropagation();e.preventDefault();if(foc)touch();Z.seen=n;zOn()?zOff(true):zTo(2.2,e.clientX,e.clientY,true);return}
    tapT=n;tapX=e.clientX;tapY=e.clientY;
  },true);
  for(const g of['gesturestart','gesturechange'])book.addEventListener(g,e=>e.preventDefault(),{passive:false});
  book.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();Z.seen=Date.now();zTo(Z.s*Math.exp(-e.deltaY/180),e.clientX,e.clientY)}else if(zOn()){e.preventDefault();Z.seen=Date.now();Z.x-=e.deltaX;Z.y-=e.deltaY;zPut()}},{passive:false});
  // a mouse that holds a large page
  let hold=null;book.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&zOn()&&e.button===0)hold=[e.clientX,e.clientY,0]});
  addEventListener('pointermove',e=>{if(!hold||e.pointerType!=='mouse')return;Z.seen=Date.now();const dx=e.clientX-hold[0],dy=e.clientY-hold[1];hold=[e.clientX,e.clientY,hold[2]+Math.abs(dx)+Math.abs(dy)];Z.x+=dx;Z.y+=dy;zPut()});
  addEventListener('pointerup',()=>{if(hold&&hold[2]>9)Z.quiet=Date.now();hold=null});
  put_('zOut',ic('whole'));$('zOut').onclick=()=>zOff(true);
}
