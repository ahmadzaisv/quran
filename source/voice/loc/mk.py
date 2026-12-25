# Dari (Musa, CC0) and Urdu (Fasih, MIT) guide voices, made here from recordings-trained free models
import unicodedata,sherpa_onnx as so,numpy as np,soundfile as sf,sys,re,os,time
from kokoro_onnx.tokenizer import Tokenizer
Z='/home/claude/voice/try/';T=Tokenizer()
def texts(l):
    V={}
    for i in(1,2,3,4):
        f=f'/home/claude/voice/loc/{l}-{i}.txt'
        if os.path.exists(f):
            for ln in open(f).read().split('\n'):
                if '|' in ln:k,t=ln.split('|',1);V[k]=t.strip()
    return V
PHR={'prs':{'بسم الله':'بسمالله','صلی الله علیه وسلم':'صلعم','اعوذ بالله':'اعوذبالله','الله اکبر':'اللهاکبر','علیه السلام':'علیهالسلام','علیهما السلام':'علیهماالسلام','رضی الله عنها':'رضیاللهعنها','السلام علیکم':'السلامعلیکم','ربیع الاول':'ربیعالاول','عام الفیل':'عامالفیل','امهات المؤمنین':'امهاتالمؤمنین','ذی الحجه':'ذیالحجه','الله تعالی':'اللهتعالی','اِلا الله':'الاالله','یرحمک الله':'یرحمکالله','اللهم اغفر لی':'اللهماغفرلی','رَبَّنا آتِنا':'ربناآتنا'},'ur':{'عید الفطر':'عیدالفطر','عید الاضحیٰ':'عیدالاضحیٰ','عام الفیل':'عامالفیل','اللہم اغفر لی':'اللہماغفرلی','امہات المؤمنین':'امہاتالمؤمنین','تحیت المسجد':'تحیتالمسجد','تحیت الوضو':'تحیتالوضو','حجۃ الوداع':'حجۃالوداع','ربیع الاول':'ربیعالاول','اعوذ باللہ':'اعوذباللہ','بسم اللہ':'بسماللہ','صلی اللہ علیہ وسلم':'صلیاللہعلیہوسلم','اللہ اکبر':'اللہاکبر','علیہ السلام':'علیہالسلام','علیہما السلام':'علیہماالسلام','رضی اللہ عنہا':'رضیاللہعنہا','ربنا آتنا':'ربناآتنا','یرحمک اللہ':'یرحمکاللہ','بیت الخلا':'بیتالخلا','ذی الحجہ':'ذیالحجہ','السلام علیکم':'السلامعلیکم','الا اللہ':'الااللہ','عبد مناف':'عبدمناف','ہم بستری':'ہمبستری','میں گواہی':'میںگواہی','میں نے':'میںنے','میں ایمان':'میںایمان','اے اللہ':'اےاللہ'}}
FIX={'prs':{},'ur':{}}
for l in FIX:
    f=f'/home/claude/voice/loc/fix-{l}.txt'
    if os.path.exists(f):FIX[l]=dict(x.split('=',1) for x in open(f).read().split('\n') if '=' in x)
def ph(l,t):
    for a,b in PHR[l].items():t=t.replace(a,b)
    if l=='prs':
        t=t.replace('_','\u200c').translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹','0123456789'))
        out=[]
        for w in re.findall(r'[^\s.,،:؛!؟]+|[.,،:؛!؟]+',t):
            if re.match('[.,،:؛!؟]',w):out.append({'،':',','؛':';','؟':'?'}.get(w[0],w[0]));continue
            if w in FIX[l]:p=FIX[l][w]
            else:
                p=T.phonemize(w,'fa').strip()
                # the way Dari says it: w for the Persian v, a for the silent he, long e in mi-
                keep=re.match('(که|چه|سه|به)$',w)
                p=re.sub('eˈ?ˌ?e$','e',p.replace('v','w'))
                if not keep:p=p.replace('eː','a')
                p=re.sub(r'^([ˈˌ]?n[eˈˌ]*)?mi',lambda m:('nˌa' if m[1] else '')+'meː',p) if re.match('(ن)?می\u200c',w) else p
            out.append(' '+p)
        return ''.join(out).strip()
    out=[]
    for w in re.findall(r'[^\s.,،:؛!؟۔]+|[.,،:؛!؟۔]+',t):
        if re.match('[.,،:؛!؟۔]',w):out.append({'،':',','؛':';','؟':'?','۔':'.'}.get(w[0],w[0]));continue
        out.append(' '+(FIX[l].get(w) or T.phonemize(w.replace('ظ','ز').replace('ص','س').replace('ط','ت'),'ur').strip()))
    return unicodedata.normalize('NFD',''.join(out).strip())
def engine(l):
    if l=='ur':
        V=Z+'vits-piper-ur_PK-fasih-medium';c=so.OfflineTtsModelConfig(vits=so.OfflineTtsVitsModelConfig(model=V+'/ur_PK-fasih-medium.onnx',tokens=V+'/tokens.txt'),num_threads=2)
    else:
        M=Z+'matcha-tts-fa_en-musa';c=so.OfflineTtsModelConfig(matcha=so.OfflineTtsMatchaModelConfig(acoustic_model=M+'/model.onnx',vocoder=Z+'vocos-22khz-univ.onnx',tokens=M+'/tokens.txt'),num_threads=2)
    return so.OfflineTts(so.OfflineTtsConfig(model=c))
def say(tts,l,t,speed=None):
    out=[]
    for q in re.split(r'(?<=[.!؟۔:])\s+',t):
        if not q.strip(' .:'):continue
        p=ph(l,q)
        if p[-1] not in '.!?:':p+='.'
        g=so.GenerationConfig();g.speed=speed or(.93 if l=='prs' else .95);g.phoneme_codepoints=[[ord(c) for c in p.replace(':',',')]]
        a=np.array(tts.generate(q,g).samples,np.float32)
        if not len(a):print('EMPTY',q,p);continue
        # trim the silence at both ends, then a natural pause
        e=np.where(np.abs(a)>.012)[0]
        if len(e):a=a[max(0,e[0]-600):e[-1]+1500]
        out+=[a,np.zeros(int(tts.sample_rate*(.42 if q[-1] in '.۔!؟' else .28)),np.float32)]
    x=np.concatenate(out);return x*(.9/max(.2,np.abs(x).max())),tts.sample_rate
if __name__=='__main__':
    l=sys.argv[1];only=sys.argv[2:];V=texts(l);O=f'/home/claude/voice/loc/{l}/';os.makedirs(O,exist_ok=True);tts=engine(l);t0=time.time();d=0
    for k,t in V.items():
        f=O+k.replace('/','_')+'.wav'
        if only and k not in only or not only and os.path.exists(f):continue
        x,sr=say(tts,l,t);sf.write(f,x,sr);d+=len(x)/sr
    print('DONE',l,round(d),'s in',round(time.time()-t0))
