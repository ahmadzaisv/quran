# HadeethEnc's Pashto and Dari -> the same hadith in the six books. A translation goes to a hadith only when the Arabic of both says the same.
import json,gzip,glob,re,collections,difflib,sys
from norm import norm
R='/home/claude/younes12345698/hadeethenc-mirror/data/v1/hadeeths/';H='/home/claude/app/data/h/'
D={l:{r[0]:r for r in json.load(gzip.open(glob.glob(R+l+'-*')[0]))['rows']} for l in('ps','prs')}
A={**D['ps'],**D['prs']}
BK=[('bukhari',r'البخاري|متفق'),('muslim',r'مسلم|متفق'),('abudawud',r'داود|اصحاب السنن|الاربعه'),('tirmidhi',r'الترمذي|اصحاب السنن|الاربعه'),('nasai',r'النساي|اصحاب السنن|الاربعه'),('ibnmajah',r'ماجه|اصحاب السنن|الاربعه')]
END=re.compile(r' (?:قال ابو عيسي|قال ابو داود|قال ابو عبد الله|قال ابو عبدالله|قال ابو عبد الرحمن|هذا حديث (?:حسن|صحيح|غريب)|وفي الباب عن|تابعه|رواه|قال الشيخ|قال ابو بكر بن|قال ابو الحسن القطان|قال مسلم|قال ابو الحسين|قال ابن ماجه)\b.*$')
JOIN=re.compile(r'\b(عبد|ابي|ابو|ابا|ابن|ام|بني) ')
NZ={'النبي','رسول','الله','نبي','قال','قالت','يقول','تقول','انه','ان','انها','عن','ثم','و','ف','قالوا','فقال','وقال','فقالت','تعالي','عز','وجل','سمعت','سمع','كان','المومنين','ام','هو','هي','وهو','يا','قد','لقد','ايضا','ذلك','ذاك','تبارك','جل','سبحانه','ابن','ابي','ابو','بن','الي','قالا','اني','اخبره','اخبرته','حدثه','يعني','قيل','وقيل','فقيل','منه','به','رجل','صاحب','الخدري','الاشعري','الانصاري','الصديق','زوج','عنه','عنها','فان','وان','لا'}-{'لا'}
def tok(t):return norm(t).split()
def var(w):  # the same word in another spelling or with and/so before it
    w=re.sub(r'^(و|ف)(?=\w{3})','',w);w=re.sub(r'ا(?=[^ا]*$)','',w) if len(w)>4 and w.endswith('ا') else w
    return w
def same(a,b):
    if a==b or var(a)==var(b):return True
    if len(a)>3 and len(b)>3 and a.replace('ا','')==b.replace('ا',''):return True
    return False
def lcs(a,b):
    n,m=len(a),len(b);d=[[0]*(m+1) for _ in range(n+1)]
    eq=[[same(x,y) for y in b] for x in a]
    for i in range(n-1,-1,-1):
        for j in range(m-1,-1,-1):d[i][j]=d[i+1][j+1]+1 if eq[i][j] else max(d[i+1][j],d[i][j+1])
    i=j=0;P=[]
    while i<n and j<m:
        if eq[i][j] and d[i][j]==d[i+1][j+1]+1:P.append((i,j));i+=1;j+=1
        elif d[i+1][j]>=d[i][j+1]:i+=1
        else:j+=1
    return P
idx=json.load(open(H+'index.json'))
ours=[]          # (book,k,i,no,tokens of all, tokens of the last teller + words)
for b,ks,*_ in idx['b']:
    for k in range(len(ks)):
        for i,h in enumerate(json.load(open(f'{H}{b}/{k}.json'))['h']):
            full=' '.join([h[2],h[3]]+([h[4]] if h[2] else []));t=END.sub('',' '+norm(full)).split()
            ours.append((b,k,i,h[0],t))
gram=lambda t:{' '.join(t[i:i+3]) for i in range(len(t)-2)}
inv=collections.defaultdict(lambda:collections.defaultdict(list))
for n,o in enumerate(ours):
    for g in gram(o[4]):inv[o[0]][g].append(n)
def split_he(t):      # "and in another wording" parts
    t=t.replace('\r','');p=re.split(r'\n|(?=وفي رواية)|(?=وفي لفظ)|(?=وفي روايه)',re.sub(r'[\u064b-\u0652\u0670]','',t));return [x for x in(tok(y) for y in p) if len(x)>3]
if __name__=='__main__':
    out=[]
    for id_,r in A.items():
        he=tok(r[3]);tk=norm(r[10]);parts=split_he(r[3])
        for b,rx in BK:
            if not re.search(rx,tk):continue
            c=collections.Counter()
            for g in gram(he):
                l=inv[b].get(g,())
                if len(l)<400:
                    for n in l:c[n]+=1/ (1+len(l))**.3
            for n,_ in c.most_common(14):
                o=ours[n];t=o[4]
                if len(t)>900 and len(he)<200:pass
                P=lcs(he,t)
                if not P:continue
                # start of the hadith in ours: the last teller. Drop lone early matches inside the chain
                s=0
                while s<len(P)-1 and P[s+1][1]-P[s][1]>6 and P[s][0]<14:s+=1
                j0=P[s][1];mi={i for i,_ in P};mj={j for _,j in P}
                ea=[w for i,w in enumerate(he) if i not in mi];eb=[w for j,w in enumerate(t) if j>=j0 and j not in mj]
                ea_=[w for w in ea if w not in NZ and var(w) not in NZ];eb_=[w for w in eb if w not in NZ and var(w) not in NZ]
                la=sum(w not in NZ for w in he) or 1;lb=sum(w not in NZ for w in t[j0:]) or 1
                out.append([id_,b,n,round(1-len(ea_)/la,3),round(1-len(eb_)/lb,3),ea,eb,j0])
    json.dump(out,open('enc-raw.json','w'),ensure_ascii=False)
    best={}
    for x in out:
        s=min(x[3],x[4]);k=(x[0],x[1]);best[k]=max(best.get(k,0),s)
    print('pairs hadith-book',len(best));print(collections.Counter(int(v*20)/20 for v in best.values()))
