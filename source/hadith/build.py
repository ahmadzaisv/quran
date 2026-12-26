# the six books for the app: data/h/index.json, <book>/<n>.json (Arabic), -en, -ur, and one search text for each book
import json,sqlite3,re,collections,math,os,csv,shutil,hashlib
from norm import norm
from align_const import B
csv.field_size_limit(10**9);OUT='/home/claude/app/data/h/';shutil.rmtree(OUT,ignore_errors=True)
db=sqlite3.connect('src/package/data/hadith.db');M=json.load(open('align.json'));INFO=json.load(open('/tmp/info.json'))
keys=json.load(open('kitab-keys.json'));tr=[l.split('|') for l in open('kitab.txt').read().strip().split('\n')]
def key(t):
    t=norm(t);t=re.sub(r'^(كتاب|ابواب)\s+','',t);t=re.sub(r'\s*عن رسول( الله)?.*$','',t);t=re.sub(r'\s+(صلي الله.*|رضي الله.*)$','',t);return t.strip()
INV=re.compile('[\u200b-\u200f\u202a-\u202e\ufeff]')
def clean(t):          # marks that cannot be seen, and loose spaces; no letter and no vowel is touched
    t=INV.sub('',t or '').replace('\r',' ').replace('\n',' ').replace('\xa0',' ');t=re.sub(r'\s+',' ',t);t=re.sub(r'\s+([.،؛:؟!])',r'\1',t);t=re.sub(r'([.،])(\s*\1)+',r'\1',t);return t.strip()
def quotes(t):         # "words" -> «words», only when they pair up
    if t.count('"')%2 or '"' not in t:return t
    o=[];n=0
    for p in t.split('"'):o.append(p);n+=1
    r=o[0]
    for i in range(1,len(o)):r=r.rstrip()+' «' +o[i].strip() if i%2 else r+'» '+o[i].lstrip()
    return re.sub(r'»\s+([.،؛:])',r'»\1',re.sub(r'\s+',' ',r)).strip()
def split3(a,b,c):
    a,b,c=clean(a),clean(b),clean(c)
    b=b.strip('" ');c=re.sub(r'^["\s]+','',c)
    a=re.sub(r'["\s]+$','',a);c=c if re.search(r'\w',c) else ''
    if not a:
        t=quotes(clean(b+(' '+c if c else '')))
        return '',t,''
    return a,b.rstrip(' .').strip(),re.sub(r'^\.\s*','',c)
UR=str.maketrans({'ک':'ك','ی':'ي','ہ':'ه','ھ':'ه','ے':'ي','ں':'ن','ۃ':'ه','ٹ':'ت','ڈ':'د','ڑ':'ر','گ':'ك','پ':'ب','چ':'ج','ژ':'ز'})
stem=lambda w:re.sub(r'^(وال|فال|بال|كال|لل|ال)','',w) or w
words=lambda t:{x for x in (stem(w) for w in norm(t).split()) if len(x)>2}
GR={'Al-Albani':'A','Zubair Ali Zai':'Z','Shuaib Al Arnaut':'S','Ahmad Muhammad Shakir':'K','Bashar Awad Maarouf':'B'}
TERM=[('Isnaad Sahih Agreed Upon','إسناده صحيح، متفق عليه'),('Sahih - Agreed Upon','صحيح، متفق عليه'),('Sahih - Bukhari And Muslim','صحيح، متفق عليه'),('Very Daif Isnaad','إسناده ضعيف جدا'),('Hasan Sahih Isnaad','إسناده حسن صحيح'),('Sahih Isnaad','إسناده صحيح'),('Hasan Isnaad','إسناده حسن'),('Daif Isnaad','إسناده ضعيف'),('Isnaad Sahih','إسناده صحيح'),('Isnaad Hasan','إسناده حسن'),('Isnaad Daif','إسناده ضعيف'),('Sanad Daif','إسناده ضعيف'),('Hasan Sahih','حسن صحيح'),('Sahih Lighairihi','صحيح لغيره'),('Hasan Lighairihi','حسن لغيره'),('Very Daif','ضعيف جدا'),('Sahih Bukhari','صحيح البخاري'),('Sahih Muslim','صحيح مسلم'),('Sahih Mutawatir','صحيح متواتر'),('Sahih Hadith','صحيح'),('Sahih Matn','متنه صحيح'),('Mauquf','موقوف'),('Muquf','موقوف'),('Mawquf','موقوف'),('Maqtu','مقطوع'),('Mursal','مرسل'),('Mawdu','موضوع'),('Munkar','منكر'),('Shadh','شاذ'),('Batil','باطل'),('Sahih','صحيح'),('Hasan','حسن'),('Daif','ضعيف')]
def cl(g):
    g=g.lower()
    if re.search('maw[dḍ]u|batil|موضوع|باطل',g):return'M'
    if re.search("da'if|daif|ضعيف|munkar|منكر|shadh|شاذ",g):return'D'
    if re.search('sahih|صحيح|agreed',g):return'S'
    if re.search('hasan|حسن',g):return'H'
    return'-'
odd=collections.Counter()
def arab(g):
    t=g
    for a,b in TERM:t=t.replace(a,b)
    t=re.sub(r'\s+',' ',t).strip()
    if re.search('[A-Za-z]',t):odd[g]+=1;return None
    t=re.sub(r'(\)) (صحيح)',r'\1، \2',t);return t
stat={};urn={};index={'b':[],'t':[]}
for k,t in zip(keys,tr):index['t'].append(t)
for bi,(b,c) in enumerate(B):
    for u,no,bk in db.execute("select c0,c4,c2 from hadith_content where c1=?",(c,)):urn[str(u)]=(bi,no)
def dp(b,rows):        # which Urdu text belongs to which hadith: the numbers may have slipped by one for a stretch
    ur={h['hadithnumber']:h['text'] for h in json.load(open(f'src/fz-urd-{b}.json'))['hadiths']};uw={n:words(t.translate(UR)) for n,t in ur.items()};nums=sorted(ur);pos={n:i for i,n in enumerate(nums)}
    seq=[(r[0],M[b]['m'][str(r[0])][0],words(r[2])) for r in rows];last=1
    df=collections.Counter(w for _,_,s in seq for w in s);N=len(seq);K=list(range(-6,7));ov=lambda s,u:sum(math.log(N/df[w]) for w in s&u if df[w]<N*.05)
    em=[]
    for id_,n,s in seq:
        n=n or last;last=n;p=pos.get(n);em.append([ov(s,uw[nums[p+k]]) if p is not None and 0<=p+k<len(nums) else 0 for k in K])
    best=[0 if k==0 else -40 for k in K];back=[]
    for e in em:
        nb=[];bk=[]
        for j in range(len(K)):
            q=max(range(len(K)),key=lambda i:best[i]-(0 if i==j else 45+4*abs(i-j)));nb.append(best[q]-(0 if q==j else 45+4*abs(q-j))+min(e[j],40));bk.append(q)
        best=nb;back.append(bk)
    j=max(range(len(K)),key=lambda i:best[i]);path=[0]*len(em)
    for i in range(len(em)-1,-1,-1):path[i]=j;j=back[i][j]
    out={};drop=0;moved=0;used={};last=1
    for i,(id_,n,s) in enumerate(seq):
        n=n or last;last=n;p=pos.get(n);j=path[i];q=nums[p+K[j]] if p is not None and 0<=p+K[j]<len(nums) else None
        if q is None or not ur[q].strip():continue
        mine,top=em[i][j],max(em[i])
        if top>14 and mine<top*.25 or mine==0 and len(s)>25:drop+=1;continue     # it speaks of something else: better none than a wrong one
        moved+=K[j]!=0;out[id_]=clean(ur[q])
    return out,moved,drop
tot=0
for bi,(b,c) in enumerate(B):
    os.makedirs(OUT+b,exist_ok=True)
    rows=db.execute("select c0,c4,c6||' '||c7||' '||c8,c2,c3,c5,c6,c7,c8,c13,c15,c12,c11 from hadith_content where c1=? order by c0",(c,)).fetchall()
    urdu,moved,drop=dp(b,rows);en={r[0]:r for r in db.execute("select c0,c3,c4,c5,c6,c7 from hadith_en_content where c2=?",(c,))}
    fz={h['hadithnumber']:{x['name']:x['grade'] for x in h['grades']} for h in INFO[b]['hadiths']}
    bk=[];S=[];nogr=0;cut=0
    order=db.execute("select id,display_number,title,title_en,hadith_start,hadith_end,intro from book where collection_id=? order by order_in_collection",(c,)).fetchall()
    by=collections.defaultdict(list)
    for r in rows:by[float(r[3])].append(r)
    assert set(by)<={float(o[0]) for o in order},(set(by)-{float(o[0]) for o in order})
    if b=='muslim':   # the introduction: its eight hadiths are in neither of the two other copies in full; this is the text of Open-Hadith-Data
        iw=[x[1] for x in csv.reader(open('/home/claude/mhashim6/open-hadith-data/Sahih_Muslim/sahih_muslim_ahadith_mushakkala_mufassala.utf8.csv',encoding='utf8'))][:8]
        H=[['م'+str(i+1),0,'',re.sub(r'^و ح','وَح',clean(t)),'','',''] for i,t in enumerate(iw)];u={h['hadithnumber']:h['text'] for h in json.load(open('src/fz-urd-muslim.json'))['hadiths']};e_={h['hadithnumber']:h['text'] for h in json.load(open('src/fz-eng-muslim.json'))['hadiths']}
        json.dump({'c':[],'h':H},open(OUT+b+'/0.json','w'),ensure_ascii=False,separators=(',',':'))
        um={2:2,3:3,4:4,5:5,6:7};fd=lambda *w:next((n for n in range(1,93) if all(x in u.get(n,'') for x in w)),None);um[7]=fd('محمد بن عبداللہ بن نمیر','ابو ہانی') ;um[8]=fd('حرملہ','شریح') or fd('حرملہ','شراحیل')
        json.dump([clean(u.get(um.get(i+1) or 0,'')) for i in range(8)],open(OUT+b+'/0-ur.json','w'),ensure_ascii=False,separators=(',',':'))
        json.dump([['',clean(e_.get(i+1,''))] if i in(2,3) else ['',''] for i in range(8)],open(OUT+b+'/0-en.json','w'),ensure_ascii=False,separators=(',',':'));print('muslim intro urdu',um)
        bk.append(['م1','م8',8,-1,'The Introduction','المقدمة']);S.append('\n'.join(norm(h[3]) for h in H))
    for o in order:
        L=by.get(float(o[0]),[]);L.sort(key=lambda r:(r[5],r[0]))
        if not L:continue
        k=len(bk);ch=db.execute("select id,number,title,intro,ending,title_en,intro_en from chapter where collection_id=? and book_id=? order by id",(c,o[0])).fetchall();cid={float(x[0]):i for i,x in enumerate(ch)}
        H=[];E=[];U=[];sx=[]
        for r in L:
            a,m,p=split3(r[6],r[7],r[8]);n=M[b]['m'][str(r[0])][0];g=[]
            if bi>1:
                f=fz.get(n,{});base=(r[9] or '') if b=='abudawud' else (en.get(r[0],['']*6)[5] or '')
                for nm,cd in GR.items():
                    if nm not in f or f[nm].strip() in('','-'):continue
                    if (nm=='Al-Albani' and b=='abudawud' or nm=='Zubair Ali Zai' and b!='abudawud') and base.strip() and cl(base) in 'SHDM' and cl(f[nm]) in 'SHDM' and (cl(base) in 'SH')!=(cl(f[nm]) in 'SH'):cut+=1;continue
                    t=arab(f[nm]);t and g.append(cd+cl(f[nm])+t)
                if b=='tirmidhi':
                    q=re.findall(r'حديث ((?:حسن|صحيح|غريب|ضعيف|منكر)(?: (?:حسن|صحيح|غريب|ضعيف|منكر))*)(?= |$)',norm(p or m))
                    if q:v=q[-1];g.insert(0,'T'+('H' if v.startswith('حسن') and 'صحيح' not in v else 'S' if 'صحيح' in v else 'D' if re.search('ضعيف|منكر',v) else '-')+v)
                nogr+=not g
            rel=[]
            for x in (r[10] or '').split(','):
                q=urn.get(x.strip())
                if q and x.strip()!=str(r[0]):rel.append(f'{q[0]}:{q[1]}')
            H.append([(r[1] or '').strip(),cid.get(float(r[4]),-1) if r[4] not in('',None) else -1,a,m,p,'|'.join(g),';'.join(list(dict.fromkeys(rel))[:12])])
            e=en.get(r[0]);E.append([clean(e[1]),clean(' '.join(x for x in(e[2],e[3]) if x))] if e else ['','']);U.append(urdu.get(r[0],''))
            sx.append(norm(' '.join((a.split()[-7:] if a else [])+[m,p])))
            assert len(norm(a+' '+m+' '+p))>=len(norm(' '.join(r[6:9])))-2,(b,r[1])
        json.dump({'c':[[clean(x[2]),clean(x[3]),clean(x[5]),clean(x[4])] for x in ch],'h':H},open(f'{OUT}{b}/{k}.json','w'),ensure_ascii=False,separators=(',',':'))
        json.dump(E,open(f'{OUT}{b}/{k}-en.json','w'),ensure_ascii=False,separators=(',',':'));json.dump(U,open(f'{OUT}{b}/{k}-ur.json','w'),ensure_ascii=False,separators=(',',':'))
        nn=[x[0] for x in H if x[0] not in('','0')];bk.append([nn[0] if nn else '',nn[-1] if nn else '',len(H),keys.index(key(o[2])),re.sub(r'\s+',' ',o[3]).strip(),clean(o[2])]);S.append('\n'.join(sx))
    json.dump(S,open(f'{OUT}s-{b}.json','w'),ensure_ascii=False,separators=(',',':'));import gzip;mb=sum(len(gzip.compress(open(f'{OUT}{b}/{f}','rb').read())) for f in os.listdir(OUT+b))+len(gzip.compress(open(f'{OUT}s-{b}.json','rb').read()));index['b'].append([b,bk,round(mb/1e6)]);n=sum(x[2] for x in bk);tot+=n
    print(b,'kitab',len(bk),'hadith',n,'urdu',len(urdu),'moved',moved,'dropped',drop,'no english',sum(1 for r in rows if not (en.get(r[0]) and en[r[0]][2].strip())),'no grade',nogr if bi>1 else '-','grade left out',cut)
json.dump(index,open(OUT+'index.json','w'),ensure_ascii=False,separators=(',',':'));print('total',tot,'odd grades',sum(odd.values()),odd.most_common(12))
