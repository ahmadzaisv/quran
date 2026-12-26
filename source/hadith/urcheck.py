import json,sqlite3,re,collections,math
from norm import norm
from align_const import *
db=sqlite3.connect('src/package/data/hadith.db');M=json.load(open('align.json'))
UR=str.maketrans({'ک':'ك','ی':'ي','ہ':'ه','ھ':'ه','ے':'ي','ں':'ن','ۃ':'ه','ٹ':'ت','ڈ':'د','ڑ':'ر','گ':'ك','پ':'ب','چ':'ج','ژ':'ز'})
stem=lambda w:re.sub(r'^(وال|فال|بال|كال|لل|ال)','',w) or w
def words(t):return {x for x in (stem(w) for w in norm(t).split()) if len(x)>2}
for lang in('urd','eng'):
  for b,c in B:
    if lang=='eng':continue
    ur={h['hadithnumber']:words(h['text'].translate(UR)) for h in json.load(open(f'src/fz-{lang}-{b}.json'))['hadiths']}
    rows=db.execute("select c0,c4,c6||' '||c7||' '||c8 from hadith_content where c1=? order by c0",(c,)).fetchall()
    seq=[(M[b]['m'][str(r[0])][0],r[1],words(r[2])) for r in rows];seq=[x for x in seq if x[0]]
    df=collections.Counter(w for _,_,s in seq for w in s);N=len(seq);nums=sorted(ur);pos={n:i for i,n in enumerate(nums)}
    ov=lambda s,u:sum(math.log(N/df[w]) for w in s&u if df[w]<N*.05)
    K=range(-6,7);sc=[[ov(s,ur[nums[pos[n]+k]]) if 0<=pos[n]+k<len(nums) else 0 for k in K] for n,_,s in seq]
    badw=[];W=25
    for i in range(0,len(sc)-W,5):
        tot=[sum(sc[j][k] for j in range(i,i+W)) for k in range(len(K))]
        if max(tot)>0 and tot[6]<max(tot)*.999:badw.append((seq[i][1],seq[i+W][1],K[tot.index(max(tot))],round(tot[6]/max(tot),2)))
    # each one alone: clearly fits a neighbour and not itself
    one=[(seq[i][1],seq[i][0],K[x.index(max(x))],round(x[6],1),round(max(x),1)) for i,x in enumerate(sc) if max(x)>14 and x[6]<max(x)*.25 and seq[i][0] and ur[seq[i][0]]]
    print(b,'windows off',len(badw),badw[:12],'| single',len(one),one[:12])
    json.dump(one,open(f'one-{b}.json','w'))
