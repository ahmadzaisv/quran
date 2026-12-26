# enct.py <how many> : the hadiths that the pages by subject use and that have no Pashto of our own yet -> number|Arabic without marks
import sys,json,re,glob
H='/home/claude/app/data/h/enc/';A=json.load(open(H+'ar.json'));P=json.load(open('/home/claude/ps/enc-ids.json'));X=json.load(open(H+'index.json'))
NAMES={}
for l in open('/home/claude/ps/names.txt').read().strip().split('\n'):
    a=l.split('|')
    if len(a)==3:NAMES[a[1]]=a[2]
G_={'m':'رضي الله عنه','f':'رضي الله عنها','d':'رضي الله عنهما'}
NEW=set()
def make(i,k,t):
    kind,_,n=k.partition(' ')
    if kind=='F':return t
    if n not in NAMES:NEW.add(n)
    w=f"له {n} {G_[NAMES.get(n,'m')]} څخه روایت دی"
    return {'R':f'{w} چې رسول الله ﷺ وفرمایل: «{t}»','S':f'{w} چې رسول الله ﷺ {t}','N':f"{w}{'، وایي' if re.match('(?:ما|موږ|زه|زما) ',t) else ''}: {t}"}[kind]
def done():
    O={}
    for f in sorted(glob.glob('/home/claude/ps/enc/*.txt')):
        for l in open(f).read().strip().split('\n'):
            i,k,t=l.split('|',2);O[i]=make(i,k,t.strip())
    return O
if __name__=='__main__':
    O=done();old=json.load(open(H+'own-ps.json'));D=re.compile('[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200b-\u200f]')
    print('names not in the list:',NEW) if NEW else 0;T=sorted((i for i in P if i not in O and i not in old),key=lambda i:len(A[i][0]));n=int(sys.argv[1]);w=0
    for i in T[:n]:
        t=re.sub(r'صلى الله عليه وسلم','ﷺ',D.sub('',A[i][0]));t=re.sub(r'\s*-?\s*رضي الله عنه(ما|ا|م|ن)?\s*-?\s*',lambda m:{'ما':' ؓما ','ا':' ؓا '}.get(m[1],' ؓ '),t);t=' '.join(t.split());w+=len(t.split());print(f'{i}|{t}')
    print('#',len(T),'left;',w,'words here')
