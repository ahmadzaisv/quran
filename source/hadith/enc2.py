# second pass: the teller, then the words after him, and what differs
import json,re,collections
from enc import *
if __name__=="__main__":raw=json.load(open('enc-raw.json'))
GEN={'ابي','ابو','ابا','ابن','بن','بنت','ام','عبد','الله','المومنين','المومنين','الانصاري','صاحب','رسول','مولي','عن','رجل','من','النبي','زوج','امير','ابيه','جده','رحمه','تعالي','ان','ابنه','رضي','عنه','وعن','و'}
def teller(he):
    s=1 if he and he[0] in('عن','وعن') else 0;o=[]
    for w in he[s:s+16]:
        if w in('قال','قالت','انه','انها','ان','يقول','عن','يرفعه','قالا','كان','انهما','اتي','وكان','نهي','فيما') and o:break
        o.append(w)
    return o
def canon(t):
    t=' '+' '.join(t)+' '
    for a in('عمر','عباس','مسعود','الزبير'):t=t.replace(f' عبد الله بن {a} ',f' ابن {a} ').replace(f' عبدالله بن {a} ',f' ابن {a} ')
    t=t.replace(' ابي عبد الرحمن ابن عمر ',' ابن عمر ');return t
MAS={'علقمه','مسروق','الاسود','وايل','الاحوص','شقيق','عبيده','مره','زر','ابراهيم','قيس','ابراهيم','وهب','عثمان','سويد','يزيد','ربعي','عمرو','ميمون','شتير'}
def who_ok(he,chain):
    T=teller(he);c=canon(chain);t=canon(T);names=[w for w in T if w not in GEN]
    if 'ابن عمر' in t:return 'ابن عمر' in c or ' عبد الله بن عمر ' in c or (' نافع عن عبد الله ' in c or ' سالم ' in c and ('عن ابيه' in c or 'عن عبد الله' in c) or ' بن دينار عن عبد الله ' in c)
    if 'ابن مسعود' in t:return 'ابن مسعود' in c or c.rstrip().split()[-2:]==['عبد','الله'] or ' عن عبد الله ' in c and bool(MAS&set(chain))
    if 'ابن عباس' in t:return 'ابن عباس' in c
    if 'ابن الزبير' in t:return 'الزبير' in c
    if T[:1]==['عمر'] or ' عمر بن الخطاب ' in t:return bool(re.search(r'(?<! ابن)(?<! بن) عمر (?!بن (?!الخطاب))',c))
    if not names:return None
    if 'ام سلمه' in t:return 'ام سلمه' in c
    if 'ابي موسي' in t:return 'ابي موسي' in c or 'ابيه' in c.split()[-6:] or 'ابو موسي' in c
    if 'ابي سعيد' in t:return 'سعيد' in c and ('ابي سعيد' in c or 'ابا سعيد' in c)
    if 'ابي بكره' in t:return 'بكره' in c or 'ابيه' in c.split()[-8:]
    return any(w in chain for w in names)
def chainlen(t,P,he):
    """where the hadith itself starts in ours: at the first run of matches that is not in the chain"""
    n=len(teller(he))+1;M=[(i,j) for i,j in P if i>=n]
    if not M:return None
    # longest chain of near neighbours carries the start
    s=0
    while s<len(M)-1 and M[s+1][1]-M[s][1]>5 and M[s][0]<n+8:s+=1
    return M[s][1]
rows=[]
if __name__!="__main__":raw=[]
for id_,b,n,*_ in raw:
    he=tok(A[id_][3]);t=ours[n][4];P=lcs(he,t);j0=chainlen(t,P,he)
    if j0 is None:continue
    # step back over "the Prophet said" between the teller and the words
    T0=len(teller(he))+(he[0] in('عن','وعن'));chain=t[:j0+3];k=j0
    while k>0 and (t[k-1] in NZ|{'مرفوعا','يبلغ','يرفعه','نهي'}) and t[k-1] not in('عن',) and j0-k<9:k-=1
    P=[(i,T0+0+0) for i in ()]+lcs(he[T0:],t[k:]);mi={i for i,_ in P};mj={j for _,j in P}
    H_=he[T0:];O_=t[k:];ea=[(i,w) for i,w in enumerate(H_) if i not in mi];eb=[(j,w) for j,w in enumerate(O_) if j not in mj]
    f=lambda l:[w for _,w in l if w not in NZ and var(w) not in NZ];a,c=f(ea),f(eb);la=sum(w not in NZ for w in H_) or 1;lc=sum(w not in NZ for w in O_) or 1
    rows.append(dict(id=id_,b=b,n=n,a=round(1-len(a)/la,3),c=round(1-len(c)/lc,3),ea=a,eb=c,who=who_ok(he,chain),he=' '.join(H_),ou=' '.join(O_),T=' '.join(teller(he)),ch=' '.join(chain[-14:]),neg=[w for _,w in ea+eb if w in('لا','ما','ليس','غير','لم','لن','الا')]))
def out():
    json.dump(rows,open('enc-rows.json','w'),ensure_ascii=False)
    B_={}
    for r in rows:
        k=(r['id'],r['b']);s=min(r['a'],r['c'])
        if k not in B_ or s>min(B_[k]['a'],B_[k]['c']):B_[k]=r
    print(len(B_),collections.Counter(int(min(r['a'],r['c'])*10)/10 for r in B_.values()))
    print('who false among good',sum(1 for r in B_.values() if min(r['a'],r['c'])>.85 and not r['who']),'exact pairs (all rows)',sum(1 for r in rows if not r['ea'] and not r['eb'] and not r['neg'] and r['who']))
    ids={r['id'] for r in rows if min(r['a'],r['c'])>=.85 and r['who']};print('hadiths with a home at .85:',len(ids),'of',len(A));ids2={r['id'] for r in rows if min(r['a'],r['c'])>=.75 and r['who']};print('.75',len(ids2))
    for r in [r for r in B_.values() if min(r['a'],r['c'])>.85 and not r['who']][:25]:print(r['id'],r['b'],ours[r['n']][3],r['T'],'|',r['ch'])
if __name__=='__main__':out()
