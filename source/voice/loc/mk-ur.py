# the Urdu guide voice: Kokoro (Apache 2.0), voice hm_omega, with Urdu phonemes from mk.py
from mk import *
from kokoro_onnx import Kokoro
K1=Kokoro('/home/claude/voice/en/kokoro-v1.0.onnx','/home/claude/voice/en/voices-v1.0.bin');O='/home/claude/voice/loc/urk/';os.makedirs(O,exist_ok=True);V=texts('ur');t0=time.time();d=0;only=sys.argv[1:]
for n,k in enumerate(sorted(V,key=lambda k:not re.match('ui/|tile/|salah|wudu|d/',k))):
    f=O+k.replace('/','_')+'.wav'
    if only and k not in only or not only and os.path.exists(f):continue
    out=[]
    for q in re.split(r'(?<=[.!؟۔])\s+',V[k]):
        if not q.strip(' .:'):continue
        p=unicodedata.normalize('NFD',ph('ur',q)).replace('r.','ɽ');p=p if p[-1] in '.!?' else p+'.'
        parts=[p]
        if len(p)>420:          # at a comma, never in the middle of a word
            parts=[''];
            for w in re.split(r'(?<=[,:;])\s',p):
                if len(parts[-1])+len(w)>380:parts.append('')
                parts[-1]=(parts[-1]+' '+w).strip()
        for i,p in enumerate(parts):
            a,sr=K1.create(p,voice='hm_omega',speed=.95,is_phonemes=True);e=np.where(np.abs(a)>.01)[0];a=a[max(0,e[0]-700):e[-1]+1700] if len(e) else a
            out+=[a.astype(np.float32),np.zeros(int(sr*(.38 if i==len(parts)-1 else .15)),np.float32)]
    x=np.concatenate(out);sf.write(f,x,sr);d+=len(x)/sr
    if n%20==0:print(n,k,round(d),round(time.time()-t0),flush=True)
print('DONE',round(d),round(time.time()-t0))
