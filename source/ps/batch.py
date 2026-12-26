# prints the next words to translate: number | words after the teller
import sys,json,os,re
from pick import *
SLP=re.compile(r'صلى الله عليه وسلم|صلي الله عليه وسلم|صلى الله عليه و سلم')
def orig(q):
    t=rows[q][4];w=t.split();n=[]
    for i,x in enumerate(w):
        for y in norm(x).split():n.append((y,i))
    full=norm(t).split();r=S[q][2].split();cut=len(full)-len(r)
    # walk both, passing over what norm took out as a phrase
    i=j=0;at=0
    while i<len(full) and j<len(n):
        if full[i]==n[j][0]:
            if i==cut:at=n[j][1];break
            i+=1
        j+=1
    s=' '.join(w[at:]);s=SLP.sub('ﷺ',s);s=re.sub(r'رضى الله عنه(ما|ا|م|ن)?|رضي الله عنه(ما|ا|م|ن)?|ـ|"','',s);s=re.sub(r'\s*(قال ?أبو عيسى|قال أبو داود|هذا حديث حسن|قال أبو عبد الله|قال أبو عبد الرحمن).*$','',s)
    return re.sub(r'\s+',' ',s).strip(' .,،')
DB='tr.json'                      # key -> Pashto
db=json.load(open(DB)) if os.path.exists(DB) else {}
if __name__=='__main__':
    # batch.py <how many> <name>: the next texts that have no Pashto yet, the most useful first -> out/<name>.keys.json
    import apply
    n=int(sys.argv[1]);name=sys.argv[2]
    todo=[]
    for g in G:
        l=[q for q in g[1] if q not in apply.OUT and not has(rows[q])]
        if l and not apply.STORY.search(apply.before(l[0])):todo.append((len(l)/(g[2]+8),g[0],l))
    todo.sort(key=lambda x:-x[0]);print(len(todo),'texts left;',sum(len(x[2]) for x in todo[:n]),'cards in this batch');todo=todo[:n]
    json.dump([[k,l[0]] for _,k,l in todo],open(f'out/{name}.keys.json','w'),ensure_ascii=False)
    SH=[(r'^(?:أنه |أنها )?(?:قال |قالت |يقول |تقول )?(?:قال|قالت) (?:رسول الله|النبي|نبي الله) ﷺ[ :،.]*','R '),(r'^(?:عن|أن) (?:النبي|رسول الله|نبي الله) ﷺ (?:أنه )?قال[ :،.]*','R '),(r'^(?:قال |قالت |يقول )?سمعت (?:النبي|رسول الله|نبي الله) ﷺ (?:يقول|قال)[ :،.]*','R '),(r'^(?:يقول|تقول|قال|قالت) (?=كان|نهى|ما|أن|إن|رأيت|كنا|كنت|سئل|لعن|لم)','')]
    for i,(_,k,l) in enumerate(todo):
        s=orig(l[0])
        for a,b in SH:
            t=re.sub(a,b,s)
            if t!=s:s=t;break
        print(f'{i}|{s}'+(f' [{len(l)}]' if len(l)>2 else ''))
