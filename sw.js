// keeps the pages and meanings on the phone so that reading works without internet; recitations are streamed
const PACK_=n=>`data/${n}/`;
self.addEventListener('message',e=>{const l=e.data&&e.data.keep;if(!/^(en|fa|ur)$/.test(l||''))return;e.waitUntil((async()=>{const c=await caches.open(NAME);for(let i=1;i<31;i++){const f=PACK_(l)+String(i).padStart(2,'0')+'.json';if(!await c.match(f))try{await c.add(f)}catch(x){return}}})())});   // the meanings in the chosen language
const NAME='quran-a188a05a99',SHELL=["./", "manifest.webmanifest", "icons/192.png", "icons/180.png", "fonts/vazirmatn-ar.woff2", "fonts/vazirmatn-la.woff2", "fonts/amiri-ar.woff2", "js/adhan.js", "data/deen-42998a64.json", "data/voice-3871813a.json", "data/index.json", "data/glyphs.json"],REST=["data/find.json", "data/j00.json", "data/j01.json", "data/j02.json", "data/j03.json", "data/j04.json", "data/j05.json", "data/j06.json", "data/j07.json", "data/j08.json", "data/j09.json", "data/j10.json", "data/j11.json", "data/j12.json", "data/j13.json", "data/j14.json", "data/j15.json", "data/j16.json", "data/j17.json", "data/j18.json", "data/j19.json", "data/j20.json", "data/j21.json", "data/j22.json", "data/j23.json", "data/j24.json", "data/j25.json", "data/j26.json", "data/j27.json", "data/j28.json", "data/j29.json", "data/j30.json", "data/words-a2575459.json", "data/deen-en-a16910ce.json", "data/deen-prs-af196e3b.json", "data/deen-ur-debd10c7.json", "lang/en-9789d07c.js", "lang/prs-439497da.js", "lang/ur-6631281d.js", "data/k01.json", "data/k02.json", "data/k03.json", "data/k04.json", "data/k05.json", "data/k06.json", "data/k07.json", "data/k08.json", "data/k09.json", "data/k10.json", "data/k11.json", "data/k12.json", "data/k13.json", "data/k14.json", "data/k15.json", "data/k16.json", "data/k17.json", "data/k18.json", "data/k19.json", "data/k20.json", "data/k21.json", "data/k22.json", "data/k23.json", "data/k24.json", "data/k25.json", "data/k26.json", "data/k27.json", "data/k28.json", "data/k29.json", "data/k30.json", "data/m01.json", "data/m02.json", "data/m03.json", "data/m04.json", "data/m05.json", "data/m06.json", "data/m07.json", "data/m08.json", "data/m09.json", "data/m10.json", "data/m11.json", "data/m12.json", "data/m13.json", "data/m14.json", "data/m15.json", "data/m16.json", "data/m17.json", "data/m18.json", "data/m19.json", "data/m20.json", "data/m21.json", "data/m22.json", "data/m23.json", "data/m24.json", "data/m25.json", "data/m26.json", "data/m27.json", "data/m28.json", "data/m29.json", "data/m30.json"],TIMES=/^https:\/\/(mp3quran\.net\/api\/v3\/ayat_timing|api\.qurancdn\.com\/api\/qdc\/audio)/;   // when each ayah begins, kept once asked for
self.addEventListener('install',e=>{e.waitUntil(caches.open(NAME).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('quran-')&&k!==NAME&&k!=='quran-times-1')await caches.delete(k);await self.clients.claim()})())});
let filling;const fill=()=>filling??=(async()=>{const c=await caches.open(NAME);for(const f of REST)if(!await c.match(f))try{await c.add(f)}catch(e){filling=null;return}})();
// the Pashto narration: heard at once from the network, kept whole after the first time, and then cut to the piece the player asks for
const VOICE_=["audio/pashto-1-e0dba4f2.mp3", "audio/pashto-2-f00f95c7.mp3", "audio/pashto-3-d580e487.mp3", "audio/pashto-4-0ba26f4c.mp3"],keeping=new Set;
async function voice(e){
  const c=await caches.open('quran-times-1'),key=e.request.url.split(/[?#]/)[0],kept=await c.match(key),m=/^bytes=(\d+)-(\d*)$/.exec(e.request.headers.get('range')||'');
  if(!kept){
    if(!keeping.has(key)){keeping.add(key);e.waitUntil(new Promise(r=>setTimeout(r,4e3)).then(()=>fetch(key)).then(async r=>{if(r.status===200){await c.put(key,r);for(const k of await c.keys())if(/\/audio\//.test(k.url)&&!VOICE_.some(f=>k.url.endsWith(f)))await c.delete(k)}else keeping.delete(key)}).catch(()=>keeping.delete(key)))}
    return fetch(e.request);
  }
  if(!m)return kept;
  const d=await kept.blob(),a=+m[1],z=Math.min(m[2]?+m[2]:d.size-1,d.size-1);
  if(a>=d.size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+d.size}});
  return new Response(d.slice(a,z+1,'audio/mpeg'),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Range':`bytes ${a}-${z}/${d.size}`,'Content-Length':String(z-a+1)}});
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(TIMES.test(u.href)){e.respondWith(caches.open('quran-times-1').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));return}
  if(u.origin!==location.origin)return;
  if(/\/audio\/[^/]+\.mp3$/.test(u.pathname)){e.respondWith(voice(e));return}
  if(/\/js\/(ort\/|listen-)/.test(u.pathname)){e.respondWith(caches.open('quran-times-1').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));return}   // for listening: large, and the same from one version to the next
  if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(NAME).then(c=>c.put('./',k)))}return r}).catch(()=>caches.match('./')));e.waitUntil(fill());return}
  e.respondWith(caches.open(NAME).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(r=>{if(r.ok&&r.status===200)c.put(e.request,r.clone());return r}))));
});
