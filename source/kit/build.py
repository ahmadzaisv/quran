# makes the two copies of the app: out/claude (inside Claude, short built-in audio) and out/web (whole Quran streamed, installable)
import os,re,shutil,json,hashlib,sys,subprocess
A='/home/claude/app';O='/home/claude/out3'
def page(head,tail):
    s=open(A+'/index.html').read().replace('/*LISTEN*/',open('/home/claude/kit/css/listen.css').read()+open('/home/claude/kit/css/more.css').read()+open('/home/claude/kit/css/mean.css').read())
    js='\n'.join(tr(f).replace("'use strict';\n",'') for f in PARTS);assert '</script' not in js
    js=re.sub(r"'data/voice-\w+\.json'",lambda m:m[0] if m[0][6:-6] in NAMED else "''",js)
    for f in NAMED:assert f"'data/{f}.json'" in js;js=js.replace(f"'data/{f}.json'",f"'{NAMED[f]}'")
    assert "'js/listen.js'" in js;js=js.replace("'js/listen.js'","'"+LISTEN+"'");assert 'HVER_' in js;js=js.replace('HVER_',HVER)
    s,n=re.subn(r'(<script src="js/\w+\.js"></script>\s*)+<script>start_\(\)</script>\s*',lambda m:"<script>\n'use strict';\n"+js+'\nstart_();\n</script>\n'+tail,s);assert n==1
    return s.replace('<!--web-->\n',head)
PARTS=('lang','mushaf','player','pics','app','zoom','sound','extra','mean','voice','find','deen','marks','learn','hadith','hifz','editions','world','native');T='/home/claude/kit/i18n';LANGS=('en','prs','ur')
# ---- the languages. Pashto stands in the code; tr.mjs takes the texts out of it, and every one of them must have its three translations
def tongue():
    D={l:{} for l in LANGS}
    for l in LANGS:
        for n in range(1,15):
            f=f'{T}/ui/{l}-{n}.txt'
            if not os.path.exists(f):continue
            ks=json.load(open(f'{T}/ui/keys-{n}.json'))
            for ln in open(f).read().split('\n'):
                if '|' in ln:i,t=ln.split('|',1);D[l][ks[int(i)]]=t
    return D
r=subprocess.run(['node',T+'/shadow.mjs']+[f'{A}/js/{f}.js' for f in PARTS if f!='pics'],capture_output=True,text=True,cwd=T);assert not r.stdout and r.returncode==0,('a local name hides a helper',r.stdout,r.stderr[-400:])
KEYS={}
def tr(f):
    src=open(f'{A}/js/{f}.js').read()
    if f=='pics':return src
    r=subprocess.run(['node',T+'/tr.mjs'],input=src,capture_output=True,text=True);assert r.returncode==0,(f,r.stderr[-600:])
    o=json.loads(r.stdout)
    for k in o['keys']:KEYS.setdefault(k,f)
    return o['js']
def copy(src,dst):
    os.makedirs(os.path.dirname(dst),exist_ok=True)
    if not os.path.exists(dst) or os.path.getmtime(src)>os.path.getmtime(dst) or os.path.getsize(src)!=os.path.getsize(dst):shutil.copy2(src,dst)
def tree(d,out):
    for r,_,fs in os.walk(f'{A}/{d}'):
        for f in fs:copy(f'{r}/{f}',f'{O}/{out}/{os.path.relpath(r,A)}/{f}')
for d in('data','fonts','audio'):tree(d,'web')
for f in os.listdir(O+'/web/audio') if os.path.isdir(O+'/web/audio') else []:
    if not os.path.exists(f'{A}/audio/{f}'):os.remove(f'{O}/web/audio/{f}')
for r,_,fs in os.walk(O+'/web/data'):
    for f in fs:
        if not os.path.exists(f'{A}/{os.path.relpath(r,O+"/web")}/{f}'):os.remove(f'{r}/{f}')
# files that change with the app carry their content in their name, so an older copy kept on a phone is never mixed with newer code
NAMED={}
HVER=hashlib.sha256(b''.join(f.encode()+open(f,'rb').read() for f in sorted(os.path.join(r,x) for r,_,fs in os.walk(A+'/data/h') for x in fs if not re.search(r'-ps\.json$|index\.json$',x)))).hexdigest()[:8]   # (our own Pashto grows from day to day and is asked for anew each time) the hadith texts keep a store of their own on the phone, so an update of the app does not throw them away
for f in os.listdir(O+'/web/js') if os.path.isdir(O+'/web/js') else []:
    if f.startswith('listen'):os.remove(f'{O}/web/js/{f}')
b=open(A+'/js/listen.js','rb').read();LISTEN=f'js/listen-{hashlib.sha256(b).hexdigest()[:8]}.js';os.makedirs(O+'/web/js/ort',exist_ok=True);open(f'{O}/web/{LISTEN}','wb').write(b)
for x in('mjs','wasm'):copy(f'/home/claude/kit/listen/node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.{x}',f'{O}/web/js/ort/ort-wasm-simd-threaded.{x}')
exec(open(T+'/deen.py').read())           # data/deen-<language>.json
for f in[x for x in('deen','voice','words',*[f'{k}-{l}' for k in('deen','voice') for l in LANGS]) if os.path.exists(f'{A}/data/{x}.json')]:
    b=open(f'{A}/data/{f}.json','rb').read();NAMED[f]=f'data/{f}-{hashlib.sha256(b).hexdigest()[:8]}.json';open(f'{O}/web/{NAMED[f]}','wb').write(b);os.path.exists(f'{O}/web/data/{f}.json') and os.remove(f'{O}/web/data/{f}.json')
for f in os.listdir(O+'/web/data'):
    if re.match(r'(deen|voice|words)-',f)and'data/'+f not in NAMED.values():os.remove(f'{O}/web/data/{f}')
os.makedirs(O+'/web/js',exist_ok=True);shutil.copy2(A+'/js/adhan.js',O+'/web/js/adhan.js')
head='''<script>(function(){var d=document,F=/*LANGS*/,l='',n=(navigator.languages||[navigator.language||'']).join().toLowerCase();try{l=localStorage.getItem('tq-lang')||(localStorage.getItem('tq-set')||localStorage.getItem('tq-page')?'ps':'')}catch(e){}
window.LANG_=l;d.documentElement.lang={prs:'fa-AF'}[l]||l||'ps';d.documentElement.dir=l==='en'?'ltr':'rtl';if(F[l])d.write('<script src="'+F[l]+'"><\\/script>')})()</script>
<meta name="description" content="Color-coded tajweed Quran with 20 reciters and spoken meanings in Pashto, Dari, Urdu and English. رنګه تجویدي قرآن کریم د شلو قاریانو له تلاوت او په څلورو ژبو له معنا سره.">
<meta name="theme-color" content="#2a1638"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/192.png"><link rel="apple-touch-icon" href="icons/180.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="قرآن کریم"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="referrer" content="no-referrer">
'''
[subprocess.run(['node','--check',f'{A}/js/{f}.js'],check=True) for f in PARTS]
PS=re.compile(r'[\u0620-\u064a\u066e-\u06d3]')
w=page(head,"<script>if('serviceWorker'in navigator&&!window.Capacitor)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))</script>\n")
b=w[w.index('<body>'):w.index('<script>',w.index('<body>'))]
for t in re.findall(r'>([^<>]+)<',b)+re.findall(r'aria-label="([^"]+)"',b):
    if PS.search(t):KEYS.setdefault(t.strip(),'html')
DICT=tongue();LF={};os.makedirs(O+'/web/lang',exist_ok=True)
for l in LANGS:
    miss=[k for k in KEYS if k not in DICT[l]]
    if miss:json.dump(miss,open('/tmp/miss.json','w'),ensure_ascii=False);print(l,'has no words for',len(miss),miss[:60])
    for k in KEYS:
        t=DICT[l].get(k)
        if t is not None:
            assert sorted(re.findall(r'\{\d\}',k))==sorted(re.findall(r'\{\d\}',t)),(l,k,t);assert (k[:1]==' ')==(t[:1]==' ') or not t,(l,k,t);assert (k[-1:]==' ')==(t[-1:]==' ') or not t or l=='en',(l,k,t)
    d='window.DICT='+json.dumps({k:DICT[l][k] for k in KEYS if k in DICT[l]},ensure_ascii=False,separators=(',',':'))+';';LF[l]=f"lang/{l}-{hashlib.sha256(d.encode()).hexdigest()[:8]}.js";open(f'{O}/web/{LF[l]}','w').write(d)
for f in os.listdir(O+'/web/lang'):
    if 'lang/'+f not in LF.values():os.remove(f'{O}/web/lang/{f}')
w=w.replace('/*LANGS*/',json.dumps(LF,separators=(',',':')));print('texts',len(KEYS))
open(O+'/web/index.html','w').write(w)
os.makedirs(O+'/web/icons',exist_ok=True)
json.dump({'name':'رنګه تجویدي قرآن کریم','short_name':'قرآن کریم','lang':'ps','dir':'rtl','start_url':'./','scope':'./','display':'standalone','background_color':'#2a1638','theme_color':'#2a1638','icons':[{'src':'icons/192.png','sizes':'192x192','type':'image/png'},{'src':'icons/512.png','sizes':'512x512','type':'image/png'},{'src':'icons/512.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]},open(O+'/web/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
pages=['data/index.json','data/glyphs.json','data/find.json','data/alike.json']+[f'data/j{j:02d}.json' for j in range(31)]
pages=[f for f in pages if os.path.exists(f'{O}/web/{f}')]
mean=sorted('data/'+f for f in os.listdir(O+'/web/data') if re.match(r'[mk]\d\d\.json$',f))
h=hashlib.sha256()
for r,_,fs in sorted(os.walk(O+'/web')):
    for f in sorted(fs):
        if f!='sw.js':h.update(f.encode()+open(f'{r}/{f}','rb').read())
open(O+'/web/sw.js','w').write('''// keeps the pages and meanings on the phone so that reading works without internet; recitations are streamed
const PACK_=n=>`data/${n}/`;
self.addEventListener('message',e=>{const l=e.data&&e.data.keep;if(!/^(en|fa|ur)$/.test(l||''))return;e.waitUntil((async()=>{const c=await caches.open(NAME);for(let i=1;i<31;i++){const f=PACK_(l)+String(i).padStart(2,'0')+'.json';if(!await c.match(f))try{await c.add(f)}catch(x){return}}})())});   // the meanings in the chosen language
const NAME='quran-%s',SHELL=%s,REST=%s,TIMES=/^https:\\/\\/(mp3quran\\.net\\/api\\/v3\\/ayat_timing|api\\.qurancdn\\.com\\/api\\/qdc\\/audio)/;   // when each ayah begins, kept once asked for
self.addEventListener('install',e=>{e.waitUntil(caches.open(NAME).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('quran-')&&k!==NAME&&k!=='quran-times-1'&&k!=='quran-ed-1'&&k!=='quran-hadith-HVER_')await caches.delete(k);await self.clients.claim()})())});
let filling;const fill=()=>filling??=(async()=>{const c=await caches.open(NAME);for(const f of REST)if(!await c.match(f))try{await c.add(f)}catch(e){filling=null;return}})();
// the Pashto narration: heard at once from the network, kept whole after the first time, and then cut to the piece the player asks for
const VOICE_=%s,keeping=new Set;
async function voice(e){
  const c=await caches.open('quran-times-1'),key=e.request.url.split(/[?#]/)[0],kept=await c.match(key),m=/^bytes=(\\d+)-(\\d*)$/.exec(e.request.headers.get('range')||'');
  if(!kept){
    if(!keeping.has(key)){keeping.add(key);e.waitUntil(new Promise(r=>setTimeout(r,4e3)).then(()=>fetch(key)).then(async r=>{if(r.status===200){await c.put(key,r);for(const k of await c.keys())if(/\\/audio\\//.test(k.url)&&!VOICE_.some(f=>k.url.endsWith(f)))await c.delete(k)}else keeping.delete(key)}).catch(()=>keeping.delete(key)))}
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
  if(u.origin!==location.origin||/\\/data\\/(ed|tr)\\//.test(u.pathname))return;   // the editions and the other languages are kept by the page itself
  if(/\\/audio\\/[^/]+\\.mp3$/.test(u.pathname)){e.respondWith(voice(e));return}
  if(/\\/data\\/h\\/.*(-ps|index)\\.json$/.test(u.pathname)){e.respondWith(caches.open('quran-hadith-HVER_').then(async c=>{try{const r=await fetch(e.request);if(r.ok&&r.status===200)c.put(e.request,r.clone());if(r.ok||r.status===404)return r}catch(x){}return await c.match(e.request)||Response.error()}));return}
  if(/\\/data\\/h\\//.test(u.pathname)){e.respondWith(caches.open('quran-hadith-HVER_').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(r=>{if(r.ok&&r.status===200)c.put(e.request,r.clone());return r}))));return}
  if(/\\/js\\/(ort\\/|listen-)/.test(u.pathname)){e.respondWith(caches.open('quran-times-1').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));return}   // for listening: large, and the same from one version to the next
  if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(NAME).then(c=>c.put('./',k)))}return r}).catch(()=>caches.match('./')));e.waitUntil(fill());return}
  e.respondWith(caches.open(NAME).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(r=>{if(r.ok&&r.status===200)c.put(e.request,r.clone());return r}))));
});
'''%(h.hexdigest()[:10],json.dumps(['./','manifest.webmanifest','icons/192.png','icons/180.png','fonts/vazirmatn-ar.woff2','fonts/vazirmatn-la.woff2','fonts/amiri-ar.woff2','js/adhan.js',NAMED['deen'],NAMED['voice'],'data/index.json','data/glyphs.json']),json.dumps([f for f in pages if f not in('data/index.json','data/glyphs.json')]+[NAMED['words']]+[v for k,v in NAMED.items() if '-' in k and k.startswith('deen')]+sorted(LF.values())+mean),json.dumps(sorted(x for f in os.listdir(A+'/data') if re.match(r'voice(-\w+)?\.json$',f) for x in json.load(open(A+'/data/'+f))['files']))))
q=open(O+'/web/sw.js').read().replace('HVER_',HVER);open(O+'/web/sw.js','w').write(q)
open(O+'/web/.nojekyll','w').close();shutil.copy2('/home/claude/kit/README.web.md',O+'/web/README.md');shutil.copy2('/home/claude/kit/privacy.html',O+'/web/privacy.html')
t=re.search(r"<script>\n('use strict'.*?)</script>",w,re.S)[1];open('/tmp/all.js','w').write(t);subprocess.run(['node','--check','/tmp/all.js'],check=True)   # the parts share one space of names
