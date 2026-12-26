# the companion that we name against the one named in the English translation
from apply import *
EN={}
def en(r):
    f=f'{H}{r[0]}/{r[1]}-en.json'
    if f not in EN:EN[f]=json.load(open(f))
    x=EN[f][r[2]];return (x[0] or '')+' '+x[1]
P={'ابو هریره':'hurair','عایشې':"aisha|'a'isha|a'ishah|ishah",'ابن عمر':r"umar|omar",'ابن عباس':'abb[aā]s','انس بن مالک':'anas','جابر بن عبدالله':'j[aā]bir'}
if __name__=='__main__':
    c=collections.Counter(S[q][0] for q in OUT);print(len(c),c.most_common(60));bad=[]
    for q in OUT:
        n=S[q][0];p=P.get(n)
        if not p:continue
        t=en(rows[q]).lower().replace('ʿ',"'").replace('`',"'").replace('ā','a')
        if t.strip() and not re.search(p,t):bad.append((n,rows[q][0],rows[q][3],en(rows[q])[:110],before(q)[-70:]))
    print(len(bad));[print(x) for x in bad[:25]]
