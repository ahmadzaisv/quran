# every hadith of the base text against two other copies of the same book, by runs of three words
import csv,sys,json,sqlite3
from norm import norm
csv.field_size_limit(10**9);R='/home/claude/mhashim6/open-hadith-data/'
B=[('bukhari',1,'Sahih_Al-Bukhari/sahih_al-bukhari'),('muslim',2,'Sahih_Muslim/sahih_muslim'),('abudawud',10,'Sunan_Abu-Dawud/sunan_abu-dawud'),('tirmidhi',30,'Sunan_Al-Tirmidhi/sunan_al-tirmidhi'),('nasai',3,'Sunan_Al-Nasai/sunan_al-nasai'),('ibnmajah',38,'Sunan_Ibn-Maja/sunan_ibn-maja')]
db=sqlite3.connect('src/package/data/hadith.db')
def sh(t,n=3):w=t.split();return {' '.join(w[i:i+n]) for i in range(max(1,len(w)-n+1))} if w else set()
out={}
for b,c,f in B:
    rows=db.execute("select c0,c4,c6,c7,c8,c2,c3,c5,c12,c13 from hadith_content where c1=? order by id",(c,)).fetchall()
    iw=[norm(x[1]) for x in csv.reader(open(R+f+'_ahadith.utf8.csv',encoding='utf8'))]
    fz=json.load(open(f'src/fz-ara-{b}.json'))['hadiths'];ft=[norm(x['text']) for x in fz]
    I=set().union(*map(sh,iw));F=set().union(*map(sh,ft));D=set();low=[]
    for r in rows:
        t=norm(' '.join(r[2:5]));s=sh(t);D|=s
        a=len(s&I)/max(1,len(s));g=len(s&F)/max(1,len(s));low.append((a,g,r[0],r[1],len(t.split())))
    empt=[x for x in low if x[4]==0]
    miss=[(len(sh(t)&D)/max(1,len(sh(t))),i,len(t.split())) for i,t in enumerate(iw)]
    fmiss=[(len(sh(t)&D)/max(1,len(sh(t))),fz[i]['hadithnumber'],len(t.split())) for i,t in enumerate(ft)]
    q=lambda l,k:[sum(1 for x in l if x[k]<v) for v in(.3,.5,.7,.85,.95)]
    print(b,len(rows),'iw',len(iw),'fz',len(fz),'| base in iw <.3 .5 .7 .85 .95:',q(low,0),'base in fz:',q(low,1),'| iw in base',q(miss,0),'fz in base',q(fmiss,0),'empty',len(empt))
    out[b]=dict(low=[x for x in low if x[0]<.7],iw=[x for x in miss if x[0]<.5],fz=[x for x in fmiss if x[0]<.5])
json.dump(out,open('check.json','w'))
