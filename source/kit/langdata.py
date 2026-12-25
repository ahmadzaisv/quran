# builds data/en, data/fa, data/ur: one file per juz, "s:a": [words '|'-joined, text, short tafsir, text of the voice when it differs]
import json,re,os,sqlite3
S='/tmp/src/';A='/home/claude/app/data/'
app={};juz={}
for j in range(1,31):
    d=json.load(open(f'{A}m{j:02d}.json'));app.update(d);juz.update({k:j for k in d})
n={k:len(v[0].split('|')) for k,v in app.items()}
def edition(e): return {f"{x['chapter']}:{x['verse']}":re.sub(r'\s+',' ',x['text']).strip() for x in json.load(open(S+e+'.json'))['quran']}
def tafsir(l): return {f'{s}:{a}':t.strip() for s in range(1,115) for a,t in json.load(open(S+f'tf/{l}/{s:03d}.json'))['ayahs'].items()}
def db(l):
    d={}
    for s,a,w,t in sqlite3.connect(S+f'wbw-{l}.db').execute('select surah,ayah,word,text from word_translation order by 1,2,3'): d.setdefault(f'{s}:{a}',{})[w]=re.sub(r'\s+',' ',t).strip().replace('|','/')
    return d
def fit(d,name): # words that stand together in the source leave an empty place
    out={};miss=0;rough=[]
    for k,c in n.items():
        w=d.get(k,{});m=max(w,default=0)
        if m<=c and len(w)>=1:
            out[k]=[w.get(i+1,'') for i in range(c)];miss+=c-len(w)
            if m<c and len(w)==m: rough.append(k)
        else: out[k]=[''];rough.append(k)
    print(name,'empty places',miss,'cannot be placed',len(rough),rough[:10]);
    for k in rough: out[k]=None
    return out
en={}
for s in range(1,115):
    for a,v in json.load(open(S+f'qw/{s}.json')).items():
        if isinstance(v,dict)and'w'in v: en[f'{s}:{a}']={i+1:w.get('e','').strip().replace('|','/') for i,w in enumerate(v['w'])}
W={'en':fit(en,'en'),'fa':fit({k:{i:t.replace('ك','ک').replace('ي','ی').replace('ى','ی') for i,t in v.items()} for k,v in db('fa').items()},'fa'),'ur':fit(db('ur'),'ur')}
T={'fa':edition('prs-mawlawimuhammad'),'ur':edition('urd-fatehmuhammadja')};H=edition('fas-islamhousecompe')
F={'en':tafsir('en'),'fa':tafsir('fa'),'ur':{}}
if __name__=='__main__':
    for l in('en','fa','ur'):
        os.makedirs(A+l,exist_ok=True);tot=0
        for j in range(1,31):
            o={}
            for k in app:
                if juz[k]!=j: continue
                r=['|'.join(W[l][k]) if W[l][k] else '',T[l][k] if l in T else '',F[l].get(k,'')]
                if l=='fa': r.append(H[k])
                o[k]=r
            s=json.dumps(o,ensure_ascii=False,separators=(',',':'));open(f'{A}{l}/{j:02d}.json','w').write(s);tot+=len(s.encode())
        print(l,tot)
    # Urdu: Ibn Kathir, one passage may stand for several ayahs; kept once, the others point to it
    u=tafsir('ur');tot=0;mx=0
    for j in range(1,31):
        o={};at={}
        for k in app:
            if juz[k]!=j: continue
            t=re.sub(r'\n{2,}','\n',u.get(k,'').strip())
            if t in at: o[k]=at[t]
            else: o[k]=t; at[t]='='+k
        s=json.dumps(o,ensure_ascii=False,separators=(',',':'));open(f'{A}ur/t{j:02d}.json','w').write(s);tot+=len(s.encode());mx=max(mx,len(s.encode()))
    print('ur tafsir',tot,'largest',mx)
