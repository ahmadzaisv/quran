# part.py <book> <part> [from] [how many]: the hadiths of a part that have no Pashto yet, whole text without marks
import sys;A=sys.argv[1:];sys.argv=['x']
import apply;from pick import *
b,k=A[0],int(A[1]);a=int(A[2]) if len(A)>2 else 0;n=int(A[3]) if len(A)>3 else 999;c=w=0
for q,r in enumerate(rows):
    if r[0]==b and r[1]==k and r[2]>=a and q not in apply.OUT and not has(r):
        t=re.sub(r'صل[ىي] الله عليه و ?سلم','ﷺ',r[4]);t=re.sub(r'رض[ىي] الله (عنه(?:ما|ا|م|ن)?|تعالى عنه)|ـ|"','',t);t=re.sub(r'\s+',' ',t)
        print(f'{b} {k} {r[2]}|{t.strip()}');c+=1;w+=len(t.split())
        if c>=n:break
print(c,'hadiths',w,'words')
