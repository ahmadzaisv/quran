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
    n=int(sys.argv[1]);todo=[g for g in G if g[0] not in db][:n];json.dump([g[0] for g in todo],open('now.json','w'),ensure_ascii=False)
    for i,g in enumerate(todo):print(f'{i}|{orig(g[1][0])}')
