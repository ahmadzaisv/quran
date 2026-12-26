# page index of each edition: which ayah stands where, where surahs and parts begin, and which ayah of the common (Kufi) count it belongs to
import json,re,os,difflib,unicodedata
E='/home/claude/ed/';R=E+'quran-ws__quran-svg/mushafs/'
KF={'hafs':'hafs','warsh':'warsh','qalon':'qaloon','douri':'doori','shubah':'shouba'}
def load(q):
    out={}
    for x in json.load(open(f'{E}kf-{q}.json')):
        s=x.get('sura_no',x.get('sora'));out.setdefault(s,[]).append((x['aya_no'],str(x['page']),x['jozz'],x['aya_text'],x['line_start']))
    return out
M={'\u0671':'ا','\u0670':'','\u06e5':'','\u06e6':'','ى':'ي','ئ':'ي','ؤ':'و','إ':'ا','أ':'ا','آ':'ا','ء':'','\u0640':'','ة':'ه','ے':'ي','\u06d2':'ي','ڪ':'ك','ک':'ك','ی':'ي','\u06cc':'ي','ں':'ن','ٮ':'ب','ڡ':'ف','ٯ':'ق'}
def bone(t):
    t=unicodedata.normalize('NFC',t);t=''.join(M.get(c,c) for c in t);return re.sub('[^\u0628-\u064aا ]','',t)
H=load('hafs')
def words(L):
    w=[];own=[]
    for i,(a,_,_,t,_) in enumerate(L):
        for x in bone(t).split():
            if x:w.append(x);own.append(a)
    return w,own
def vert(p): # the lines an ayah covers, as boxes [x,y,w,h] in tenths
    if p.strip().startswith('M'):
        o=[]
        for sub in p.split('Z'):
            n=[float(x) for x in re.findall(r'-?\d+(?:\.\d+)?',sub)]
            if n:xs,ys=n[::2],n[1::2];o.append([min(xs),min(ys),max(xs)-min(xs),max(ys)-min(ys)])
        return o
    n=[float(x) for x in re.findall(r'-?\d+(?:\.\d+)?',p)];P=list(zip(n[::2],n[1::2]));ys=sorted({y for _,y in P});o=[]
    for a,b in zip(ys,ys[1:]):   # a staircase: cut it into its bands
        m=(a+b)/2;X=[]
        for (x1,y1),(x2,y2) in zip(P,P[1:]+P[:1]):
            if min(y1,y2)<=m<max(y1,y2):X.append(x1)
        if len(X)>=2:o.append([min(X),a,max(X)-min(X),b-a])
    return o
for id,q in KF.items():
    K=load(q);bx=json.load(open(f'{E}out/{id}/box.json'));cnt=[len(K[s]) for s in range(1,115)];mk={}
    pages=[];seen={};odd=[]
    for p in range(1,605):
        ox,oy=bx['vb'][p-1][:2];row=[]
        for x in json.load(open(f'{R}{id}/kfqc/json/{p:03d}.json')):
            s,a=x['surahNumber'],x['ayahNumber'];r=[[round((b[0]-ox)*2),round((b[1]-oy)*2),round(b[2]*2),round(b[3]*2)] for b in vert(x['polygon'])]
            if not r:odd.append((p,s,a))
            row.append([s,a,*sum(r,[])]);seen.setdefault(s,[]).append(a)
        pages.append(row)
    n2=[len(set(seen[s])) for s in range(1,115)];mx=[max(seen[s]) for s in range(1,115)]
    diff=[(s+1,n2[s],mx[s],cnt[s]) for s in range(114) if not n2[s]==mx[s]==cnt[s]]
    # to the common count: words of both readings side by side
    mp={};low=1
    if cnt!=[len(H[s]) for s in range(1,115)]:
        for s in range(1,115):
            a,oa=words(K[s]);b,ob=words(H[s])
            if s==1 and False:pass
            sm=difflib.SequenceMatcher(None,a,b,autojunk=False);to=[None]*len(a)
            for i,j,n in sm.get_matching_blocks():
                for k in range(n):to[i+k]=ob[j+k]
            got=[]
            low=min(low,sum(x is not None for x in to)/max(1,len(to)))
            for c in range(1,len(K[s])+1):
                v=[to[i] for i in range(len(a)) if oa[i]==c and to[i]]
                if not v:v=[got[-1][1] if got else 1]
                got.append((v[0],v[-1]))
            mp[s]=got
    j=[];sp=[]
    for s in range(1,115):sp.append(int(K[s][0][1]))
    for k in range(1,31):
        f=next((s,a,p) for s in range(1,115) for (a,p,z,_,_) in K[s] if z==k);j.append([f[0],f[1],int(str(f[2]).split('-')[0])])
    bd={};bad=[]
    for s in range(3,115):
        p,l=int(str(K[s][0][1]).split('-')[0]),int(K[s][0][4]);h=l-(1 if s==9 else 2)
        if h<1:p-=1;h+=15
        if h<1 or h>15:bad.append((s,p,l))
        bd.setdefault(str(p),[]).append([s,h])
    if bad:print('bands',bad)
    if id=='douri':mp[67]=[(min(a,9) if a<10 else a-1,)*2 for a in range(1,32)];cnt[66]=31   # the printed page divides one ayah that the text file does not
    print(id,'pages',len(pages),'ayahs',sum(cnt),'different',diff[:8],len(diff),'no box',odd[:5],'least alike',round(low,3),'juz',j[1:4],'surahs',sp[:6],[m for s in(1,2,20) for m in mp.get(s,[])[:9]])
    json.dump({'p':pages,'n':cnt,'j':j,'s':sp,'m':mp,'b':bx['boxes'][:2],'h':bd},open(f'{E}out/{id}/ix.json','w'),separators=(',',':'))
