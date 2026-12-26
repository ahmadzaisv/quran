# where a hadith of the six books takes its Pashto from HadeethEnc: how far its words are from HadeethEnc's
from apply import *
import difflib
X=json.load(open(H+'enc/index.json'));A=json.load(open(H+'enc/ar.json'))
Q={(r[0],r[1],r[2]):q for q,r in enumerate(rows)}
L=[]
for b in X['m']:
    for k in X['m'][b]:
        for i,r in X['m'][b][k].items():
            if not r[0]:continue
            q=Q[b,int(k),int(i)]
            if q in OUT:continue
            a=norm(A[str(r[0])][0]).split();t=norm(rows[q][4]).split()
            sm=difflib.SequenceMatcher(None,t,a,autojunk=False);bl=[x for x in sm.get_matching_blocks() if x.size>1]
            # words of the row after the first big match that HadeethEnc has not, and the other way
            st=bl[0].a if bl else 0;r1=[];r2=[]
            for op,i1,i2,j1,j2 in sm.get_opcodes():
                if op=='equal':continue
                if i2>i1 and i1>=st:r1.append(' '.join(t[i1:i2]))
                if j2>j1 and i1>=st:r2.append(' '.join(a[j1:j2]))
            L.append((sum(len(x.split()) for x in r1)+sum(len(x.split()) for x in r2),b,k,i,r[0],r[2] if len(r)>2 else 0,r1,r2,len(a)))
L.sort(key=lambda x:-x[0])
if __name__=='__main__':
    print(len(L));import collections;print(collections.Counter(min(x[0]//4*4,60) for x in L))
    for x in L[:60]:print(x[:6],x[8],'| ROW:',' / '.join(x[6])[:300],'| ENC:',' / '.join(x[7])[:300])
