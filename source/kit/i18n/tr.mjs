// takes the Pashto texts out of the code: "text" becomes L("text"), `a ${x} b` becomes L("a {0} b",x). Prints {js, keys} as JSON
import{parse}from'acorn';import fs from'fs';
const src=fs.readFileSync(0,'utf8'),keys=new Map,edits=[];
const LET=/[\u0620-\u064a\u066e-\u06d3\u06ee-\u06ef\u06fa-\u06ff]/,PS=/[ټډړږښڅځېۍګڼې]/,HAR=/[\u064b-\u0652]/g,DG=/^[۰-۹:٫–\s]+$/;
const wanted=t=>t==='، '||LET.test(t)&&t.trim().length>1&&!((t.match(HAR)||[]).length>1&&!PS.test(t))&&t!=='الٓمّٓ';
const key=(k,n)=>{if(/[<>]/.test(k))throw Error('markup in a text: '+k.slice(0,80));keys.set(k,1)};
const cl=(n,name)=>n.type==='CallExpression'&&n.callee.type==='Identifier'&&n.callee.name===name;
function walk(n,mode){
  if(!n||typeof n!=='object')return;if(Array.isArray(n)){for(const x of n)walk(x,mode);return}if(!n.type)return;
  if(cl(n,'RAW'))return;if(cl(n,'KEY')){walk(n.arguments,'key');return}
  if(n.type==='Property'){if(n.computed)walk(n.key,mode);walk(n.value,mode);return}
  if(n.type==='Literal'&&typeof n.value==='string'){
    if(DG.test(n.value)&&/[۰-۹]/.test(n.value)){edits.push([n.start,n.end,`fa(${JSON.stringify(n.value.replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace('٫','.'))})`]);return}
    if(wanted(n.value)){key(n.value);if(mode!=='key')edits.push([n.start,n.end,`L(${JSON.stringify(n.value)})`])}return}
  if(n.type==='TemplateLiteral'){
    const text=n.quasis.map(q=>q.value.cooked);
    if(text.some(t=>LET.test(t)||/،/.test(t))){
      let k='';text.forEach((t,i)=>{k+=t+(i<n.expressions.length?`{${i}}`:'')});key(k);
      const out=n.expressions.map(e=>sub(e));edits.push([n.start,n.end,`L(${JSON.stringify(k)}${out.map(x=>','+x).join('')})`]);return}
    walk(n.expressions,mode);return}
  for(const k in n)if(k!=='type'&&k!=='start'&&k!=='end')walk(n[k],mode);
}
function sub(e){const was=edits.splice(0);walk(e);const mine=edits.splice(0);edits.push(...was);return apply(mine,e.start,e.end)}
function apply(ed,a,z){ed.sort((x,y)=>x[0]-y[0]);let o='',p=a;for(const[s,e,t]of ed){o+=src.slice(p,s)+t;p=e}return o+src.slice(p,z)}
walk(parse(src,{ecmaVersion:'latest',sourceType:'script'}));
console.log(JSON.stringify({js:apply(edits,0,src.length),keys:[...keys.keys()]}));
