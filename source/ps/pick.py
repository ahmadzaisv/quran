import json,collections,sys
from split import *
S=[split(norm(r[4])) for r in rows];cl=collections.defaultdict(list)
for q,s in enumerate(S):
    if s:cl[key(s[2])].append(q)
enc=json.load(open(H+'enc/index.json'))['m'];has=lambda r:bool((enc.get(r[0],{}).get(str(r[1]),{}).get(str(r[2])) or [''])[0])
G=[(k,v,len(S[v[0]][2].split())) for k,v in cl.items() if len(k.split())>1]
G=[(k,[q for q in v],n,sum(not has(rows[q]) for q in v)) for k,v,n in G]
G=[g for g in G if g[3]]
G.sort(key=lambda g:-(g[3]/(g[2]+8)))
if __name__=='__main__':
    a=b=0
    for i,g in enumerate(G):
        a+=g[2];b+=g[3]
        if i+1 in(300,600,1000,1500,2000,3000,5000,10000,20000):print(i+1,'words',a,'cards',b)
