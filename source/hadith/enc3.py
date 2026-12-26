import json,re,collections
from enc import *
rows=json.load(open('enc-rows.json'))
WHO_OK={(r['id'],r['b'],ours[r['n']][3]) for r in rows if 0}
def who(r):
    if r['who']:return True
    ch=(' '+r['ch']+' ');T=r['T'].split();ch2=re.sub(r' ابا ',' ابي ',ch)+' '
    ch2=re.sub(r'(\w{3,})ا ',r'\1 ',ch2)
    names=[w for w in T if w not in{'ابي','ابو','ابن','بن','عبد','الله','ام','المومنين','بنت'}]
    return any(f' {w} ' in ch2 for w in names) and 'ابن' not in T[:1]
tierA=[];rev=[]
for r in rows:
    if r['a']<.72 or r['c']<.72:continue
    w=who(r)
    if w and not r['ea'] and not r['eb'] and not r['neg']:tierA.append(r)
    else:rev.append((r,w))
best=collections.defaultdict(float)
if __name__=='__main__':
    print(len(tierA),len(rev),sum(w is True or w is None for _,w in rev))
    ids={r['id'] for r in tierA};print('ids exact',len(ids));need=[(r,w) for r,w in rev if r['id'] not in ids];print('pairs of ids that have no exact home',len(need),len({r['id'] for r,_ in need}))
    print(collections.Counter(min(9,len(r['ea'])+len(r['eb'])) for r,w in rev if w))
