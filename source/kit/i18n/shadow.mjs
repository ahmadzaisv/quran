// finds places where a local variable hides one of the helpers that tr.mjs puts into the code
import * as acorn from'acorn';import fs from'fs';import{execFileSync}from'child_process';
const N=new Set(['L','fa','LANG','RTL','RAW','KEY']);
for(const f of process.argv.slice(2)){
  const out=JSON.parse(execFileSync('node',['tr.mjs'],{input:fs.readFileSync(f,'utf8'),maxBuffer:1e9}).toString()).js,t=acorn.parse(out,{ecmaVersion:'latest',locations:true});
  const names=(p,o=[])=>{if(!p)return o;if(p.type==='Identifier')o.push(p.name);else if(p.type==='ObjectPattern')p.properties.forEach(q=>names(q.value||q.argument,o));else if(p.type==='ArrayPattern')p.elements.forEach(q=>names(q,o));else if(p.type==='AssignmentPattern')names(p.left,o);else if(p.type==='RestElement')names(p.argument,o);return o};
  const own=n=>{const o=[];const w=(x,top)=>{if(!x||typeof x!=='object')return;if(Array.isArray(x))return x.forEach(y=>w(y));if(!x.type)return;if(!top&&/Function/.test(x.type)){if(x.id)o.push(x.id.name);return}if(x.type==='VariableDeclarator')names(x.id,o);if(x.type==='CatchClause')names(x.param,o);for(const k in x)if(k!=='type'&&k!=='loc')w(x[k])};w(n.body,true);n.params?.forEach(p=>names(p,o));return o};
  const go=(x,hid)=>{if(!x||typeof x!=='object')return;if(Array.isArray(x))return x.forEach(y=>go(y,hid));if(!x.type)return;let h=hid;if(/Function/.test(x.type)){h=new Set(hid);own(x).filter(n=>N.has(n)).forEach(n=>h.add(n))}
    if(x.type==='CallExpression'&&x.callee.type==='Identifier'&&h.has(x.callee.name))console.log(f.split('/').pop(),x.loc.start.line,x.callee.name,out.slice(Math.max(0,x.start-60),x.start+60).replace(/\n/g,' '));
    for(const k in x)if(k!=='type'&&k!=='loc')go(x[k],h)};
  go(t,new Set());
}
