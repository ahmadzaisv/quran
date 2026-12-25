# joins the clips of a guide voice into a few mp3 files and writes app/data/voice-<l>.json
import sys,os,re,json,hashlib,subprocess,glob,numpy as np,soundfile as sf
l=sys.argv[1];A='/home/claude/app/';name={'en':'english','prs':'dari','ur':'urdu'}[l]
sys.path.insert(0,'/home/claude/voice/'+('en' if l=='en' else 'loc'))
if l=='en':
    from make import order;keys=[k for k,_ in order];W='/home/claude/voice/en/wav/'
else:
    from mk import texts;keys=list(texts(l));W='/home/claude/voice/loc/'+({'ur':'urk'}.get(l,l))+'/'
R=lambda k:0 if re.match('ui/|tile/',k) else 1 if re.match('(wudu|ghusl|tayammum|najasa|khuff|women)/',k) else 2 if re.match('(times|rakats|adhan|salah|arkan|wajib|sunan)/',k) else 3 if re.match('(break|sahw|after|jamaat|witr|jumuah|eid|janazah|others|nafl)/',k) else 4 if re.match('(nasab|family|life|iman|names)/',k) else 5 if re.match('tj',k) else 6
G={}
for k in keys:
    f=W+k.replace('/','_')+'.wav'
    if os.path.exists(f):G.setdefault(R(k),[]).append((k,f))
    else:print('no clip',k)
for f in glob.glob(f'{A}audio/{name}-*'):os.remove(f)
files=[];clips={};tot=0
for g in sorted(G):
    au=[];t=0
    for k,f in G[g]:
        x,sr=sf.read(f,dtype='float32');e=np.where(np.abs(x)>.012)[0];x=x[max(0,e[0]-int(.06*sr)):e[-1]+int(.18*sr)]
        rms=np.sqrt(np.mean(x[np.abs(x)>.02]**2));x=np.clip(x*min(.12/rms,.97/np.abs(x).max()),-1,1)
        clips[k]=[len(files),round(t+.25,2),round(t+.25+len(x)/sr,2)];au+=[np.zeros(int(.25*sr),np.float32),x,np.zeros(int(.2*sr),np.float32)]
        t+=(int(.25*sr)+len(x)+int(.2*sr))/sr
    sf.write('/tmp/j.wav',np.concatenate(au),sr);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/j.wav','-ac','1','-ar','24000','-c:a','libmp3lame','-b:a','40k','-write_xing','1','/tmp/j.mp3'],check=True)
    h=hashlib.sha256(open('/tmp/j.mp3','rb').read()).hexdigest()[:8];n=f'audio/{name}-{len(files)+1}-{h}.mp3';subprocess.run(['cp','/tmp/j.mp3',A+n],check=True);files.append(n);tot+=t
json.dump({'files':files,'clips':clips},open(f'{A}data/voice-{l}.json','w'),separators=(',',':'))
print(l,len(clips),'clips',round(tot/60),'min',round(sum(os.path.getsize(A+f) for f in files)/1e6,1),'MB')
