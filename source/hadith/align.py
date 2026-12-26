# base hadith -> number in the other set (which carries Urdu and the grades), by the Arabic text itself
import json,sqlite3,re,collections
from norm import norm
B=[('bukhari',1),('muslim',2),('abudawud',10),('tirmidhi',30),('nasai',3),('ibnmajah',38)]
db=sqlite3.connect('src/package/data/hadith.db')
def sh(t,n=3):w=t.split();return {' '.join(w[i:i+n]) for i in range(max(1,len(w)-n+1))} if w else set()
UR=str.maketrans({'ک':'ك','ی':'ي','ہ':'ه','ھ':'ه','ے':'ي','ں':'ن','ۃ':'ه','ٹ':'ت','ڈ':'د','ڑ':'ر','گ':'ك','پ':'ب','چ':'ج','ژ':'ز','ۓ':'ي','ۂ':'ه'})
STOP=set('حدثنا اخبرنا قال عن ان بن ابن ابي ابو النبي رسول الله صلي عليه وسلم في من علي الي كان ما لا هذا ثم حدثني حدثه سمعت قالت او اذا ذلك انه اني وهو فقال كل بن بنت قالا سمع عبد'.split())
M={}
for b,c in B:
    rows=db.execute("select c0,c4,c6||' '||c7||' '||c8,c2,c5 from hadith_content where c1=? order by c0",(c,)).fetchall()
    fz=json.load(open(f'src/fz-ara-{b}.json'))['hadiths'];ur={h['hadithnumber']:h['text'] for h in json.load(open(f'src/fz-urd-{b}.json'))['hadiths']};en={h['hadithnumber']:h['text'] for h in json.load(open(f'src/fz-eng-{b}.json'))['hadiths']}
    S=[sh(norm(h['text'])) for h in fz];inv=collections.defaultdict(list)
    for i,s in enumerate(S):
        for k in s:inv[k].append(i)
    m={};last=0;amb=0;num={}
    for i,h in enumerate(fz):num.setdefault(str(h.get('arabicnumber') or h['hadithnumber']).split('.')[0],[]).append(i)
    for id_,no,t,bk,o in rows:
        s=sh(norm(t));c_=collections.Counter()
        for k in s:
            l=inv.get(k,())
            if len(l)<400:
                for i in l:c_[i]+=1
        best=[(n/len(s|S[i]),-abs(i-last-1),i) for i,n in c_.most_common(12)];best.sort(reverse=True)
        top=[x for x in best if x[0]>=best[0][0]-.02] if best else []
        if len(top)>1:top.sort(key=lambda x:-x[1])
        if top and top[0][0]>.35:i=top[0][2];m[id_]=(i,round(top[0][0],2));last=i
        else:
            q=re.match(r'\d+',no or '');l=num.get(q[0],[]) if q else [];m[id_]=(l[0] if len(l)==1 else None,round(top[0][0],2) if top else 0)
    # does the Urdu of that number speak of the same people and things?
    bad=[];nour=0;same=0
    for id_,no,t,bk,o in rows:
        i,q=m[id_]
        if i is None:continue
        n=fz[i]['hadithnumber'];u=ur.get(n,'')
        if not u.strip():nour+=1;continue
        uw=set(norm(u.translate(UR)).split());aw=[w for w in norm(t).split() if w not in STOP and len(w)>2];aw=set(aw)
        ex={w for w in aw if w in uw or w.lstrip('وفبل') in uw or (w.startswith('ال') and w[2:] in uw)}
        bad.append((len(ex)/max(1,min(len(aw),25)),no,n,id_))
    bad.sort();cnt=collections.Counter(v[0] for v in m.values() if v[0] is not None);dup=sum(1 for v in cnt.values() if v>1)
    print(b,'mapped',sum(v[0] is not None for v in m.values()),'of',len(rows),'weak',sum(v[1]<.6 for v in m.values()),'dup',dup,'no urdu',nour,'urdu overlap <.1:',sum(x[0]<.1 for x in bad),'<.2:',sum(x[0]<.2 for x in bad),'median',bad[len(bad)//2][0])
    M[b]=dict(m={str(k):[fz[v[0]]['hadithnumber'] if v[0] is not None else None,v[1]] for k,v in m.items()},low=bad[:400])
json.dump(M,open('align.json','w'))
