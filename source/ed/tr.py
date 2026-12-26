import json,os,sys
R='/home/claude/ed/';A='/home/claude/app/data/tr/'
ix=json.load(open('/home/claude/app/data/index.json'));ps=ix['ps'] # first [surah, ayah] of each part
def juz(s,a):
    k=0
    for i,p in enumerate(ps):
        if s>p[0] or s==p[0] and a>=p[1]:k=i
    return k+1
L=[]
for l in open(R+'langs.txt'):
    c,n,d,f,a,s=l.rstrip('\n').split('|');q=json.load(open(R+f'tr/{c}.json'))['quran'];J={}
    assert len(q)==6236
    for x in q:
        k=J.setdefault(juz(x['chapter'],x['verse']),{});k.setdefault(str(x['chapter']),[x['verse'],[]])[1].append(x['text'].strip())
    os.makedirs(A+c,exist_ok=True)
    for j,o in J.items():
        for s_,(a0,t) in o.items():pass
        open(f'{A}{c}/{j:02d}.json','w').write(json.dumps(o,ensure_ascii=False,separators=(',',':')))
    L.append([c,n,d,a,s])
open('/tmp/xl.js','w').write(','.join(json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('"',"'") if "'" not in json.dumps(x,ensure_ascii=False) else json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in L))
print(len(L))
