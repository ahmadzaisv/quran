# next.py [words] : the next hadiths without Pashto in the order of the books (Bukhari first), about that many Arabic words
import sys;W=int(sys.argv[1]) if len(sys.argv)>1 else 3500;sys.argv=['x']
import apply;from pick import *
w=c=0;L=[]
for q,r in enumerate(rows):
    if q in apply.OUT or has(r):continue
    t=re.sub(r'صل[ىي] الله عليه و ?سلم','ﷺ',r[4]);t=re.sub(r'رض[ىي] الله (عنه(?:ما|ا|م|ن)?|تعالى عنه)|ـ|"','',t);t=re.sub(r'\s+',' ',t).strip()
    n=len(t.split())
    if L and (w+n>W or r[0]!=L[0][0]):break
    w+=n;L.append(r);s=S[q];mark='' if s and not apply.STORY.search(apply.before(q)) else ' [F]'   # [F]: no teller found, or a story before him: write the whole text yourself
    print(f'{r[0]} {r[1]} {r[2]}|{mark}{t}')
left=sum(1 for q,r in enumerate(rows) if q not in apply.OUT and not has(r))
print(f'# {len(L)} hadiths, {w} words; write them to out/{L[0][0]}-{L[0][1]:02d}-{L[0][2]:03d}.rows; {left} of {len(rows)} hadiths have no Pashto yet' if L else '# all done')
