# our own Pashto translations -> data/h/<book>/<k>-ps.json, one string for each hadith ('' where there is none yet)
import sys,glob,os
sys.path.insert(0,'/home/claude/ps');os.chdir('/home/claude/ps')
from pick import *
SMALL={'النبي','رسول','الله','نبي','قال','قالت','يقول','تقول','انه','ان','انها','عن','سمعت','سمع','و','تعالي','عز','وجل','تبارك','ثم','ف','وهو'}
OPEN=re.compile(r'(?<!\S)(?:كان يقول|زوج النبي|ام المومنين|اخبره|حدثه|اخبرهم|حدثهم|اخبرته|حدثته|هي)(?!\S)')
def core(t):
    t=OPEN.sub(' ',t);return sorted(var(x) for x in END.sub('',' '+t).split() if x not in SMALL)
PRO=re.compile(r'(?<!\S)(?:النبي|رسول الله|رسول|نبي الله|ابو القاسم|ابي القاسم)(?!\S)')
# before the companion there must be nothing but the chain
STORY=re.compile(r'(?<!\S)(?:فقال|فقالت|كنت|كنا|سالت|سالنا|سال|دخلت|دخلنا|فقلت|قلت|قلنا|اتيت|اتينا|لما|خرجت|خرجنا|رايت|راي|جا|جات|خطب|خطبنا|كتب|كتبت|ذكر|ذكرت|ذكروا|بينما|بينا|مر|مررت|صليت|صلي|لقيت|لقيني|قيل|شهدت|كان يقول|كانوا|كانت|ليس|هل|يا|اما|انطلقت|انطلقنا|قدمت|قدمنا|امر|وفد|جلست|جلسنا|انكرت|فاتيت|زعم)(?!\S)')
def before(q):
    t=norm(rows[q][4]);return t[:len(t)-len(S[q][2])]
G_={'m':'رضي الله عنه','f':'رضي الله عنها','d':'رضي الله عنهما'}
def frame(q,kind,t):
    n,g,_=S[q];w=f'له {n} {G_[g]} څخه روایت دی'
    if kind=='R':return f'{w} چې رسول الله ﷺ وفرمایل: «{t}»'
    if kind=='S':return f'{w} چې رسول الله ﷺ {t}'
    if kind=='V':return f'{w}، ویې ویل: «{t}»'
    if kind=='N':return f"{w}{'، وایي' if re.match('(?:ما|موږ|زه|زما) ',t) else ''}: {t}"
    raise SystemExit(kind)
GK={g[0]:g for g in G}
OUT={}
skip=collections.Counter();why=collections.defaultdict(list)
def put(q,t):OUT.setdefault(q,t)
ENDN=re.compile(r' (?:وفي الباب|قال وفي الباب|قال هذا حديث|هذا الصواب|خالفه|قال سفيان|قال وكيع|قال يحيي|قال محمد|قال اسحاق|قال شعبه|واللفظ|لفظ|زاد|وزاد|وفي حديث|وفي روايه).*$')
for f in sorted(glob.glob('out/*.txt')):
    K=json.load(open(f[:-4]+'.keys.json'))
    for l in open(f).read().strip().split('\n'):
        n,t=l.split('|',1);kind,t=t[0],t[2:].strip();kk=K[int(n)];kk,q0=kk if isinstance(kk,list) else (kk,None);g=GK.get(kk)
        if not g:raise SystemExit(('no group',f,n))
        a=S[g[1][0] if q0 is None else q0][2];ca=core(ENDN.sub('',a));pa=bool(PRO.search(a))
        for q in g[1]:
            b=S[q][2];pb=bool(PRO.search(END.sub('',' '+b)))
            if core(ENDN.sub('',b))!=ca:skip['words']+=1;why['words'].append((n,a[:90],b[:120]));continue
            if STORY.search(before(q)):skip['story']+=1;why['story'].append((n,before(q)[-160:],b[:60]));continue
            k=kind
            if pa!=pb:
                if kind=='R' and not pb:k='V'
                elif kind=='V' and pb:k='R'
                else:skip['prophet']+=1;why['prophet'].append((n,a[:80],b[:80]));continue
            put(q,frame(q,k,t))
# where the text of HadeethEnc has a slip of spelling, our own translation goes before it
if os.path.exists('slip.json'):
    Q={(r[0],r[1],r[2]):q for q,r in enumerate(rows)};SL=json.load(open('slip.json'));TX={}
    for f in ('slip1.txt','slip2.txt'):
        for l in open(f).read().strip().split('\n'):n,t=l.split('|',1);TX[int(n)]=(t[0],t[2:].strip())
    WHO={4:'بریده|m',32:'ابو سعید خدري|m',70:'ام حبیبې|f',72:'عبدالله بن عمرو|d',77:'ابن عمر|d',81:'ابو قتاده|m',82:'عبدالله بن شخیر|m',96:'مقدام بن معدیکرب|m',103:'ابو مالک اشعري|m',112:'عایشې|f',121:'ایاس بن عبدالله|m',128:'مقداد بن اسود|m'}
    OWN={}
    for l in open('slip3.txt').read().strip().split('\n'):
        a,t=l.split('|',1);b,k,i=a.split();OWN[b,int(k),int(i)]=t.strip()
    for n,(_,u) in enumerate(SL):
        for b,k,i,f in u:
            q=Q[b,k,i];kind,t=TX[n]
            if (b,k,i) in OWN:t=OWN[b,k,i]
            elif f and n!=26:raise SystemExit(('no own text',n,b,k,i))
            elif kind!='F':
                if not S[q]:
                    if n not in WHO:raise SystemExit(('who',n,rows[q][4][:200]))
                    S[q]=(*WHO[n].split('|'),'')
                t=frame(q,kind,t)
            OUT[q]='!'+t
# whole parts, hadith by hadith: "book part place|kind text" (a line that begins otherwise goes on with the one before)
RX_=re.compile(r'(?m)^(?=(?:bukhari|muslim|abudawud|tirmidhi|nasai|ibnmajah) \d+ \d+\|)');PL={(r[0],r[1],r[2]):q for q,r in enumerate(rows)};MIS=[]
for f in sorted(glob.glob('out/*.rows')):
    for x in RX_.split(open(f).read()):
        if not x.strip():continue
        a,t=x.split('|',1);b,k,i=a.split();q=PL[b,int(k),int(i)];kind,t=t[0],' '.join(t[2:].split())
        if kind=='F':OUT[q]=t
        elif S[q]:
            if STORY.search(before(q)):MIS.append(('story before',a,before(q)[-150:]))
            OUT[q]=frame(q,kind,t)
        else:MIS.append(('no teller',a,rows[q][4][:160]))
# the same words told by another, or in another book
for f in sorted(glob.glob('out/*.rows')):
    for x in RX_.split(open(f).read()):
        if not x.strip() or x.split('|',1)[1][0]=='F':continue
        a,t=x.split('|',1);b,k,i=a.split();q=PL[b,int(k),int(i)];kind,t=t[0],' '.join(t[2:].split())
        if not S[q]:continue
        a=S[q][2];ca=core(ENDN.sub('',a));pa=bool(PRO.search(END.sub('',' '+a)))
        for z in cl.get(key(a),[]):
            if z not in OUT and core(ENDN.sub('',S[z][2]))==ca and bool(PRO.search(END.sub('',' '+S[z][2])))==pa and not STORY.search(before(z)):put(z,frame(z,kind,t))
n1=len(OUT)
# "the like of it": a chain that only points to the hadith before it
LIKE=re.compile(r'^(?:(?:عن|ان|قال|قالت|يقول|انه|انها|سمعت|رفعه|يرفعه|زوج|ام المومنين) ?|(?:النبي|رسول الله|نبي الله|ابو القاسم) ?)*(?:(?:فذكر|وذكر|ذكر|في|بهذا|هذا|الاسناد|الحديث|المعني) ?)*(?:بمثله|نحوه|بنحوه|مثله|مثل ذلك|بمثل ذلك|بنحو ذلك|نحو ذلك|بمثل هذا|بنحو هذا|نحو هذا|بهذا الحديث|بمثل هذا الحديث|بهذا المعني|بمعناه|(?:بمثل|مثل|بنحو|نحو|بمعني) (?:حديث|معني حديث|حديثهم|حديثهما)(?: \S+){0,4})(?: (?:سوا|بمعناه|في معناه|الحديث|بهذا الاسناد))?$')
LK=re.compile(r'(?:نحو|مثل|معن|بهذا)')
for q,r in enumerate(rows):
    s=S[q]
    if q in OUT or not s or not s[2]:continue
    b=END.sub('',' '+s[2]).strip()
    if LK.search(b) and LIKE.match(b) and not STORY.search(before(q)):put(q,f'له {s[0]} {G_[s[1]]} څخه هم د مخکیني حدیث په څېر روایت شوی دی.')
TAIL=re.compile(r'(?<!\S)(?:(?:فذكر|وذكر|ذكر|ثم ذكر|فذكروا|فذكرا|وساق|ساق|وساقا|الحديث|بهذا الاسناد|في هذا الاسناد|هذا الاسناد|بهذا|باسناده|باسنادهم|عن النبي|جميعا|كلهم|كلاهما|عن رسول الله|الاسناد|و) ?)*(?:نحوه|مثله|بمثله|بنحوه|بمعناه|مثل ذلك|بمثل ذلك|بنحو ذلك|نحو ذلك|نحو هذا|مثل هذا|بهذا الاسناد|في هذا الاسناد|بهذا الحديث|بهذا|هذا الحديث|نحوا? (?:من )?حديث(?:هم|هما|ه)?(?: \S+){0,4}|(?:بمثل|مثل|بنحو|نحو|بمعني|بمثل معني|بنحو معني) (?:معني )?حديث(?:هم|هما|ه)?(?: \S+){0,4})(?: (?:سوا|بمعناه|في معناه|الحديث|بهذا الاسناد|نحوه|مثله|بهذا))*$')
CH='حدثنا|حدثني|حدثناه|حدثنيه|اخبرنا|اخبرني|اخبرناه|اخبرنيه|سمعت|انبانا|عن|حدثه|حدثهم|حدثاه|حدثوا|سمعنا|سمع|انا'
OKQ=re.compile(rf'(?<!\S)(?:قال|قالا|قالوا|يقول|قالت|وقال|يعني|يعنون|وهو|ان)(?: (?!قال|رسول|النبي)\S+){{0,6}}? (?={CH})')
def chain(p):
    p=OKQ.sub(' ',p);p=OKQ.sub(' ',p);return not re.search(r'(?<!\S)(?:قال|قالا|قالوا|يقول|قالت|رسول|النبي|لا|في|من|علي|كان|الي|اذا|ما|انه|انها|غير|الا|زاد|وزاد|قوله|باب)(?!\S)',re.sub(r'(?<!\S)(?:عن النبي|عن رسول الله)(?!\S)',' ',p)) and re.search(r'(?<!\S)(?:%s)(?!\S)'%CH,p)
for q,r in enumerate(rows):
    if q in OUT:continue
    t=END.sub('',norm(r[4])).strip();m=TAIL.search(t)
    if not m or STORY.search(t):continue
    a=t[:m.start()].strip()
    if not a or not chain(a):continue
    s=S[q];n=s and not re.search(r'(?<!\S)(?:عن|سمعت|سمع) (?!النبي|رسول|نبي)',t[len(t)-len(s[2]):]) and s[2] or None
    put(q,f'له {s[0]} {G_[s[1]]} څخه هم د مخکیني حدیث په څېر روایت شوی دی.' if n is not None and s else 'دا حدیث له یوه بل سند سره هم د مخکیني حدیث په څېر روایت شوی دی.')
n2=len(OUT)
# every hadith that took its Pashto from HadeethEnc takes ours now (enc/*.txt); some have a story or another wording and so a text of their own (enc-rows.txt)
import enct
ENC=enct.done();ENX=json.load(open(H+'enc/index.json'))['m'];Q3={(r[0],r[1],r[2]):q for q,r in enumerate(rows)};ERO={}
for l in open('/home/claude/ps/enc-rows.txt').read().strip().split('\n'):
    a,t=l.split('|',1);b,k,i=a.split();ERO[Q3[b,int(k),int(i)]]=t.strip()
for b in ENX:
    for k in ENX[b]:
        for i,r in ENX[b][k].items():
            q=Q3[b,int(k),int(i)]
            if not r[0] or OUT.get(q,'').startswith('!'):continue
            if q in ERO:OUT[q]='!'+ERO[q]
            elif q in OUT:OUT[q]='!'+OUT[q]
            elif str(r[0]) in ENC:OUT[q]='!'+ENC[str(r[0])]
            else:MIS.append(('HadeethEnc still',b,k,i,r[0]))
if MIS and __name__=='__main__':[print('LOOK',x) for x in MIS]
if __name__=='__main__':
    print('translated',n1,'like the one before',n2-n1,'left out',dict(skip))
    import random;R=random.Random(4)
    for k in why:
        print('--',k)
        for x in R.sample(why[k],min(12,len(why[k]))):print('  ',x)
    print('-- like');L=[q for q in OUT if 'مخکیني' in OUT[q]]
    for q in R.sample(L,min(30,len(L))):print('  ',norm(rows[q][4])[-210:],'=>',OUT[q][:60])
def write():
    # the same for the pages by subject: number at HadeethEnc -> our text
    own={}
    for n,(i,u) in enumerate(SL):
        w=[x for x in u if not x[3]] or u
        own[i]=OUT[Q[tuple(w[0][:3])]].lstrip('!')
    for l in open('slip4.txt').read().strip().split('\n'):i,t=l.split('|',1);own[i]=t.strip()
    own['66518']=own[SL[127][0]]
    for i,t in ENC.items():own.setdefault(i,t)
    import encown;encown.build(own)
    enc=json.load(open(H+'enc/index.json'))['m'];sizes=collections.Counter((r[0],r[1]) for r in rows);T=collections.defaultdict(dict)
    for q,t in OUT.items():
        r=rows[q]
        if has(r) and t[0]!='!':continue
        T[r[0],r[1]][r[2]]=t
    for f in glob.glob(H+'*/[0-9]*-ps.json'):os.remove(f)
    X=json.load(open(H+'index.json'));N=collections.Counter()
    for r in rows:
        if has(r) or r[2] in T[r[0],r[1]]:N[r[0],r[1]]+=1
    for b,k in N:m=T[b,k];json.dump([m.get(i,'') for i in range(sizes[b,k])],open(f'{H}{b}/{k}-ps.json','w'),ensure_ascii=False,separators=(',',':'))
    X['own']={'ps':{b:[N[b,k] for k in range(len(ks))] for b,ks,*_ in X['b']}};json.dump(X,open(H+'index.json','w'),ensure_ascii=False,separators=(',',':'))
    print('cards in Pashto now',sum(N.values()),'of',len(rows),'| ours',sum(map(len,T.values())))
if __name__=='__main__' and 'write' in sys.argv:write()
