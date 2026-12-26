// KFGQPC mushaf pages (SVG) -> small binary outlines. unit: 1/12 of the page's own pixel (345 x 550)
import fs from'fs';import zlib from'zlib';
const R='/home/claude/ed/quran-ws__quran-svg/mushafs/',O='/home/claude/ed/out/',U=12,ids=process.argv[2].split(',');
const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
function tf(s){let m=[1,0,0,1,0,0];for(const[,k,v]of s.matchAll(/(\w+)\(([^)]*)\)/g)){const n=v.trim().split(/[\s,]+/).map(Number);let t;if(k==='matrix')t=n;else if(k==='translate')t=[1,0,0,1,n[0],n[1]||0];else if(k==='scale')t=[n[0],0,0,n[1]??n[0],0,0];else throw k;m=mul(m,t)}return m}
const NEED={m:2,l:2,h:1,v:1,c:6,s:4,q:4,t:2,z:0};
function path(d){ // -> [[op,...abs]]
  const out=[];let x=0,y=0,sx=0,sy=0,px=0,py=0,last='';
  for(const[,c,v]of d.matchAll(/([mlhvcsqtza])([^mlhvcsqtza]*)/gi)){
    const k=c.toLowerCase(),rel=c===k;if(!(k in NEED))throw'cmd '+c;const n=(v.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi)||[]).map(Number);
    if(k==='z'){out.push(['z']);x=sx;y=sy;last='z';continue}
    const w=NEED[k];if(!n.length||n.length%w)throw'count '+c+n.length;
    for(let i=0;i<n.length;i+=w){let a=n.slice(i,i+w),kk=k==='m'&&i?'l':k;
      if(kk==='h')a=[rel?x+a[0]:a[0],y];else if(kk==='v')a=[x,rel?y+a[0]:a[0]];else if(rel)a=a.map((q,j)=>q+(j%2?y:x));
      if(kk==='m'){out.push(['m',...a]);sx=a[0];sy=a[1]}
      else if(kk==='l'||kk==='h'||kk==='v')out.push(['l',...a]);
      else if(kk==='c'){out.push(['c',...a]);px=a[2];py=a[3]}
      else if(kk==='s'){const c1=/[cs]/.test(last)?[2*x-px,2*y-py]:[x,y];out.push(['c',...c1,...a]);px=a[0];py=a[1]}
      else{let q=a;if(kk==='t')q=[...(/[qt]/.test(last)?[2*x-px,2*y-py]:[x,y]),...a];px=q[0];py=q[1];out.push(['c',x+2/3*(q[0]-x),y+2/3*(q[1]-y),q[2]+2/3*(q[0]-q[2]),q[3]+2/3*(q[1]-q[3]),q[2],q[3]])}
      x=a.at(-2);y=a.at(-1);last=kk}
  }return out}
const bytes=()=>{let b=Buffer.alloc(1<<20),n=0;return{u(v){b[n++]=v},d(v){if(v>=-127&&v<=127)b.writeInt8(v,n),n++;else{if(v<-32768||v>32767)throw'big '+v;b.writeInt8(-128,n);b.writeInt16LE(v,n+1);n+=3}},i16(v){b.writeInt16LE(v,n);n+=2},f(v){b.writeFloatLE(v,n);n+=4},end:()=>Buffer.from(b.subarray(0,n))}};
function put(w,ops,m,even,ox,oy,U_,box){
  w.u(even?1:2);let x=0,y=0,run=[];const T=(a,b)=>[Math.round((m[0]*a+m[2]*b+m[4]-ox)*U_),Math.round((m[1]*a+m[3]*b+m[5]-oy)*U_)];
  const flush=()=>{for(let i=0;i<run.length;i+=63){const g=run.slice(i,i+63);w.u((g[0].k<<6)|g.length);for(const r of g)for(const v of r.v)w.d(v)}run=[]};
  for(const o of ops){
    if(o[0]==='z'){flush();w.u(3<<6|1);continue}
    const k={m:0,c:1,l:2}[o[0]],P=[];for(let i=1;i<o.length;i+=2)P.push(T(o[i],o[i+1]));
    if(box)for(const p of P){box[0]=Math.min(box[0],p[0]);box[1]=Math.min(box[1],p[1]);box[2]=Math.max(box[2],p[0]);box[3]=Math.max(box[3],p[1])}
    const v=[];let a=x,b=y;for(const p of P){v.push(p[0]-a,p[1]-b);[a,b]=p}
    x=a;y=b;if(run.length&&run[0].k!==k)flush();run.push({k,v});
  }flush();w.u(3<<6)}
function parse(t){ // paths with their whole transform
  const st=[[1,0,0,1,0,0]],out=[];
  for(const[,cl,tag,at,self]of t.matchAll(/<(\/?)(\w+)((?:[^>"]|"[^"]*")*?)(\/?)>/g)){
    if(tag==='g'){if(cl)st.pop();else{const m=/transform="([^"]*)"/.exec(at);const n=m?mul(st.at(-1),tf(m[1])):st.at(-1);if(!self)st.push(n)}}
    else if(tag==='path'&&!/ayahPolygon/.test(at)){const m=/transform="([^"]*)"/.exec(at);out.push({d:/ d="([^"]*)"/.exec(' '+at)[1],e:/fill-rule="evenodd"/.test(at),m:m?mul(st.at(-1),tf(m[1])):st.at(-1)})}
  }if(st.length!==1)throw'depth '+st.length;return out}
for(const id of ids){
  const N={},pg=[],vb=[];fs.mkdirSync(O+id,{recursive:true});
  for(let p=1;p<605;p++){const t=zlib.brotliDecompressSync(fs.readFileSync(`${R}${id}/kfqc/svg-br/${String(p).padStart(3,'0')}.svg.br`)).toString();const q=parse(t);pg.push(q);vb.push(/viewBox="([^"]*)"/.exec(t)[1].split(' ').map(Number));for(const x of q)N[x.d]=(N[x.d]||0)+1}
  const sym=Object.keys(N).filter(d=>N[d]>=40).sort((a,b)=>N[b]-N[a]),at=new Map(sym.map((d,i)=>[d,i]));if(sym.length>255)throw'sym';
  const s=bytes();s.u(sym.length);const even=new Map;for(const q of pg)for(const x of q)if(at.has(x.d))even.set(x.d,x.e);
  const SC=[];for(const d of sym){const o=path(d);let mx=0;for(const c of o)for(const v of c.slice(1))mx=Math.max(mx,Math.abs(v));const u=mx>3000?1:mx>300?8:mx>30?64:256;SC.push(u);s.i16(u);put(s,o,[1,0,0,1,0,0],even.get(d),0,0,u)}
  fs.writeFileSync(O+id+'/sym.bin',s.end());
  let tot=0,tz=0;const boxes=[];
  pg.forEach((q,i)=>{const w=bytes(),[ox,oy]=vb[i],box=[1e9,1e9,-1e9,-1e9],u=q.filter(x=>at.has(x.d));w.u(u.length);for(const x of u){w.u(at.get(x.d));const m=[...x.m];m[4]-=ox;m[5]-=oy;for(const v of m)w.f(v)}
    for(const x of q)if(!at.has(x.d))put(w,path(x.d),x.m,x.e,ox,oy,U,box);w.u(0);const b=w.end();tot+=b.length;boxes.push(box.map(v=>+(v/U).toFixed(1)));const z=zlib.gzipSync(b,{level:9});tz+=z.length;fs.writeFileSync(`${O}${id}/${String(i+1).padStart(3,"0")}.gz`,z)});
  fs.writeFileSync(O+id+'/box.json',JSON.stringify({vb,boxes}));
  console.log(id,'symbols',sym.length,'total',(tot/1e6).toFixed(1),'MB, a page',(tot/604/1024).toFixed(0),'KB',"packed",(tz/1e6).toFixed(1))
}
