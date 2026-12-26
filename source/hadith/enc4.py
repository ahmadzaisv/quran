# HadeethEnc for the app: data/h/enc. The texts are written out letter for letter; only where they are shown is decided here.
import os,shutil
from show import *
from accept import Y
ar=json.load(gzip.open(glob.glob(R+'ar-*')[0]));V={l:json.load(gzip.open(glob.glob(R+l+'-*')[0])) for l in('ps','prs')}
OUT=H+'enc/';shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT)
L=json.load(open('enc-rev.json'));Rw={(r['id'],r['b'],r['n']):r for r in rows}
acc=[(r,0) for r in tierA]+[(Rw[tuple(L[int(y.rstrip('m'))])],1 if y.endswith('m') else 0) for y in Y]
NO={('2997','bukhari','6874'),('5403','tirmidhi','3546'),('65104','nasai','1145'),('5800','muslim','17 c')}          # another teller, or most of ours is not in the translation
PART={('3088','muslim','560 a'),('3339','tirmidhi','2396'),('3553','bukhari','2996'),('4304','bukhari','31'),('4304','bukhari','6875'),('4563','muslim','8 a'),('5330','muslim','1828 a'),('5368','muslim','105 b'),('5368','bukhari','6056'),('5545','muslim','2965'),('5803','bukhari','6029'),('6261','bukhari','553'),('64687','bukhari','7099'),('65001','muslim','49 a'),('4311','bukhari','3105'),('5863','muslim','1400 a'),('5863','bukhari','1905'),('8350','muslim','2827, 2828'),('11251','nasai','1816')}
seen_no,seen_part=set(),set();cand=collections.defaultdict(list)
sp=lambda s:re.sub(r'\s+','',s)
NO={(a,b,sp(c)) for a,b,c in NO};PART={(a,b,sp(c)) for a,b,c in PART}
for r,m in acc:
    o=ours[r['n']];k=(r['id'],r['b'],sp(o[3]))
    if k in NO:seen_no.add(k);continue
    if k in PART:seen_part.add(k);m=2
    cand[(o[0],o[1],o[2])].append((m,-min(r['a'],r['c']),r['id']))
assert seen_no==NO,(NO-seen_no);assert seen_part==PART,(PART-seen_part)
m_={};f_=collections.defaultdict(list);n={'ps':0,'prs':0}
for (b,k,i),c in sorted(cand.items()):
    c.sort();e=['','',0]
    for q,l in enumerate(('ps','prs')):
        g=next((x for x in c if x[2] in D[l]),None)
        if g:e[q]=g[2];e[2]=max(e[2],g[0]);n[l]+=1
    m_.setdefault(b,{}).setdefault(str(k),{})[str(i)]=e
    for x in c:f_[x[2]].append([b,k,i])
# two of their entries that are one and the same hadith: one is enough in the lists
home=collections.defaultdict(set)
for i,l in f_.items():
    for x in l:home[tuple(x)].add(i)
twin={};order=sorted(A,key=lambda i:(0 if 'متفق' in A[i][10] or ('البخاري' in A[i][10] and 'مسلم' in A[i][10]) else 1 if re.search('البخاري|مسلم',A[i][10]) else 2,len(A[i][3]) if len(A[i][3])>60 else 400))
for a in order:
    if a in twin:continue
    for x in f_.get(a,[]):
        for b in home[tuple(x)]:
            if b!=a and b not in twin and (a in D['ps'])>=(b in D['ps']) and (a in D['prs'])>=(b in D['prs']):twin[b]=a
P=ar['parents'];up=lambda c:{c}|(up(P[c]) if P.get(c) else set())
TOP=[('allah',['59']),('nabi',['62','7']),('akhira',['63','324']),('qadar',['64']),('quran',['1','272']),('ilm',['270','2']),('wudu',['133']),('salah',['134']),('sawm',['137']),('zakat',['136']),('hajj',['138']),('janaza',['135']),('kor',['124']),('deal',['122']),('akhlaq',['282']),('bad',['283','318','319','320']),('adab',['267','298']),('dua',['268','278']),('tawba',['269']),('food',['126','290']),('sahaba',['66']),('fadl',['277','280','271'])]
cat={i:set().union(*[up(c) for c in ar['extra'][i][2]]) for i in A};t={}
lst=[i for i in order if i not in twin]
for k,cs in TOP:t[k]=[i for i in lst if cat[i]&set(cs)]
left=[i for i in lst if not any(i in v for v in t.values())];t['more']=left
CH=60;pos={i:q//CH for q,i in enumerate(order)}
W=lambda f,o:json.dump(o,open(OUT+f+'.json','w'),ensure_ascii=False,separators=(',',':'))
W('index',dict(v={l:[V[l]['version'],V[l]['updated'][:10],V[l]['info']] for l in V},n=n,t=t,m=m_,f=dict(f_),c=pos))
W('ar',{i:[A[i][3],A[i][9],A[i][10]] for i in A})
for l in V:
    W(l,{i:[r[4],r[11],r[12]] for i,r in D[l].items()})
    for q in range(max(pos.values())+1):W(f'x-{l}-{q}',{i:[D[l][i][6],D[l][i][8]] for i in order if pos[i]==q and i in D[l]})
# what was written is what they published
for l in V:
    got=json.load(open(OUT+l+'.json'));x={}
    for q in range(max(pos.values())+1):x.update(json.load(open(f'{OUT}x-{l}-{q}.json')))
    assert len(got)==len(D[l])==len(x) and all(got[i][0]==r[4] and x[i]==[r[6],r[8]] for i,r in D[l].items())
print('hadiths of the six books with',n,'of',len(A),'entries;',len({i for i in f_}),'have a home;',len(twin),'twins');print({k:len(v) for k,v in t.items()});print(sum(os.path.getsize(OUT+f) for f in os.listdir(OUT))/1e6,'MB',len(os.listdir(OUT)))
