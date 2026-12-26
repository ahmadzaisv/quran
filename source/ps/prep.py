# every hadith of the six books: who told it, its words, and which ones say the very same words
import json,re,collections,sys
sys.path.insert(0,'/home/claude/hadith')
from norm import norm
H='/home/claude/app/data/h/';X=json.load(open(H+'index.json'))
D=re.compile('[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200b-\u200f\u202a-\u202e\ufeff]')
plain=lambda t:re.sub(r'\s+',' ',D.sub('',t)).strip()
rows=[]
for b,ks,*_ in X['b']:
    for k in range(len(ks)):
        for i,h in enumerate(json.load(open(f'{H}{b}/{k}.json'))['h']):
            rows.append([b,k,i,h[0],plain(' '.join(x for x in(h[2],('«'+h[3].strip('«»')+'»') if h[2] else h[3],h[4] if h[2] else '') if x)),bool(h[2])])
if __name__=='__main__':
    c=collections.Counter()
    for r in rows:
        t=norm(r[4])
        m=re.search(r'(?:عن|سمعت|سمع|ان) ((?:\S+ ){1,6}?)(?:قال قال|قالت قال|قال سمعت|انه قال|ان) (?:رسول الله|النبي)',t+' ')
        if m:c[m[1].strip()]+=1
    print(len(rows));print(c.most_common(120))
