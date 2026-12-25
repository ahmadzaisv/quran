# reads the clips back with speech recognition and compares them with the text, to find badly spoken ones
import sys,re,json,difflib,random,numpy as np,soundfile as sf,sherpa_onnx as so
l=sys.argv[1];n=int(sys.argv[2]);T='/home/claude/voice/try/sherpa-onnx-whisper-small/small'
sys.path.insert(0,'/home/claude/voice/'+('en' if l=='en' else 'loc'))
if l=='en':
    from make import order;V=dict(order);W='/home/claude/voice/en/wav/'
else:
    from mk import texts;V=texts(l);W='/home/claude/voice/loc/'+({'ur':'urk'}.get(l,l))+'/'
import os
K=[k for k in V if os.path.exists(W+k.replace('/','_')+'.wav')];random.seed(int(sys.argv[3]) if len(sys.argv)>3 else 1);K=sys.argv[4:] or random.sample(K,min(n,len(K)))
r=so.OfflineRecognizer.from_whisper(encoder=T+'-encoder.int8.onnx',decoder=T+'-decoder.int8.onnx',tokens=T+'-tokens.txt',language={'prs':'fa'}.get(l,l),task='transcribe',num_threads=2)
def norm(t):
    t=re.sub('[\u064b-\u0654\u0670]','',t).replace('_','').replace('\u200c','').lower().translate(str.maketrans('يكۀةئأؤ','یکهههاو'))
    return re.sub(r'\s+',' ',re.sub(r'[^\w ]',' ',t)).strip()
S=0;N=0
for k in K:
    x,sr=sf.read(W+k.replace('/','_')+'.wav',dtype='float32');x=x[:sr*28];s=r.create_stream();s.accept_waveform(sr,x);r.decode_stream(s)
    a=norm(V[k]).replace(' ','');b=norm(s.result.text).replace(' ','');a=a[:int(len(b)*1.1)+4]
    q=difflib.SequenceMatcher(None,a,b,autojunk=False).ratio();S+=q;N+=1
    print(f'{q:.2f}',k,'|',V[k][:150],'|',s.result.text[:170],flush=True)
print('MEAN',round(S/N,3),N)
