import json,re,sys
def words(x):
    k=x[0];j='. '.join
    return {'ex':lambda:x[1]+'. '+x[2],'lt':lambda:x[1]+'. '+x[3],'h':lambda:x[1],'p':lambda:x[1],'n':lambda:x[1],'ul':lambda:j(x[1]),'ol':lambda:j(x[1]),'tb':lambda:j('، '.join(f'{x[1][i]}: {t}' if i else t for i,t in enumerate(r)) for r in x[2]),'ch':lambda:'، '.join((r[0]+('، '+r[2] if len(r)>2 and r[2] else '') if i else r[0]) for i,r in enumerate(x[1])),'tl':lambda:j(': '.join(r) for r in x[1])}.get(k,lambda:'')()
def cards(l):
    d=json.load(open(f'/home/claude/app/data/deen-{l}.json'));o=[]
    for t in d['t']:
        for i,x in enumerate(t['b']):
            if x[0]=='st':w=x[1]+'. '+' '.join(b[1] for b in x[3] if b[0]=='p')
            elif x[0]=='nm':w='. '.join(r[1] for r in x[1])
            else:w=words(x)
            if w:o.append((f"{t['id']}/{i}",w))
    for k,v in d['d'].items():o.append(('d/'+k,v['p']))
    return o
if __name__=='__main__':
    for l in('ur','prs'):
        c=cards(l);print(l,len(c),sum(len(t) for _,t in c))
        H=[(k,t) for k,t in c if re.search('[«\u064b-\u0652\u0670]',t)]
        print(len(H))
        for k,t in H:print(k,t[:420])
