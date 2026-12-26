// Finds the ayah that is being recited, on the phone itself: Tilawa's small streaming model (github.com/yazinsai/tilawa, MIT)
// and, for those who recite from memory, follows them word by word and tells what was left out or said otherwise.
import * as ort from 'onnxruntime-web/wasm';
import {createEngine} from './node_modules/@tilawa/core/dist/session.js';
import {loadReferenceIndex} from './node_modules/@tilawa/core/dist/engine/index.js';
import {withBase} from './node_modules/@tilawa/core/dist/runtime/registry.js';
import {MODEL_REGISTRY} from './node_modules/@tilawa/core/dist/registry.js';
import {fetchModel,fetchV6Verifier,verifierKey} from './node_modules/@tilawa/core/dist/runtime/models.js';
import {ortBackend} from './node_modules/@tilawa/core/dist/runtime/ort.js';
import {createV6Verifier} from './node_modules/@tilawa/core/dist/runtime/v6-verifier.js';
import {warmupV6Stream,cacheStorage} from './node_modules/@tilawa/core/dist/runtime/web.js';
import phrases from './node_modules/@tilawa/core/assets/phrases-v1.json';
const BASE='https://tilawa.dev/v6/',REF={path:'reference/ref-v6-45.json',key:'ref/ref-v6-45.json',bytes:2274422,sha:'09d628ac59dde4dd5f2c6cb159a3019f1ac95761c012d2eea347991aadc8ee08'},CACHE='tilawa-models-v6';
const hex=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
async function reference(store,onBytes){
  let b=await store.get(REF.key);
  if(!b){const r=await fetch(BASE+REF.path);if(!r.ok)throw new Error('reference '+r.status);b=new Uint8Array(await r.arrayBuffer());if(await hex(b)!==REF.sha)throw new Error('reference changed');await store.put(REF.key,b).catch(()=>{})}
  onBytes(b.length);return JSON.parse(new TextDecoder().decode(b));
}
// is everything already on this phone?
export async function ready(){try{const s=cacheStorage(CACHE),k=await s.keys();return k.some(x=>x.includes('lite'))&&k.includes(REF.key)}catch(e){return false}}
export async function strictReady(){try{const k=await cacheStorage(CACHE).keys();return await ready()&&k.includes(verifierKey(MODEL_REGISTRY.verifier))}catch(e){return false}}
let base=null,engine=null,strict=null;
const parts=(wasm,onProgress,extra=0)=>base??=(async()=>{
    const store=cacheStorage(CACHE),registry=withBase(MODEL_REGISTRY,BASE),total=registry.tiers[0].bytes+REF.bytes+extra;let a=0,b=0;const tell=()=>onProgress?.(Math.min(1,(a+b)/total));
    ort.env.wasm.wasmPaths=wasm;ort.env.wasm.numThreads=1;
    const[{tier,bytes},ref]=await Promise.all([fetchModel({tier:'lite',registry,storage:store,onProgress:n=>{a=n;tell()}}),reference(store,n=>{b=n;tell()})]);
    const backend=await ortBackend(ort,bytes,'onnxruntime-web/wasm',{executionProviders:['wasm']});await warmupV6Stream(backend,tier.manifest);
    return{store,registry,tier,backend,ref:loadReferenceIndex(ref),model:{manifest:tier.manifest,backend,supported:tier.supported,shift10ms:tier.manifest.shift10ms}};
  })().catch(e=>{base=null;throw e});
export const load=(wasm,onProgress)=>engine??=parts(wasm,onProgress).then(p=>createEngine({reference:p.ref,phrases,requireVerifier:false,model:p.model})).catch(e=>{engine=null;throw e});
export const session=async()=>(await engine).startFreeRecitation();
// the same model with the checker beside it (14 MB more, once)
export const loadStrict=(wasm,onProgress)=>strict??=(async()=>{
  const v=MODEL_REGISTRY.verifier.bytes,all=MODEL_REGISTRY.tiers[0].bytes+REF.bytes+v,p=await parts(wasm,x=>onProgress?.(x*(all-v)/all));
  const f=await fetchV6Verifier({verifier:p.registry.verifier,storage:p.store,onProgress:n=>onProgress?.((all-v+n)/all)}),back=await ortBackend(ort,f.bytes,'onnxruntime-web/wasm',{executionProviders:['wasm']});
  return createEngine({reference:p.ref,phrases,requireVerifier:true,model:{...p.model,verifier:createV6Verifier(f.verifier.manifest,back),gate:p.registry.gate}});
})().catch(e=>{strict=null;throw e});
export const recite=async(from,to)=>(await strict).startMemorization({from:{surah:from[0],ayah:from[1]},to:{surah:to[0],ayah:to[1]}},{confirm:{after:'next-word'}});
