# the English guide voice: Kokoro (Apache 2.0), voice am_michael. Reads every card of the English guides, the home screen and the duas' meanings
import json,re,os,sys,time,subprocess
import numpy as np,soundfile as sf
O='/home/claude/voice/en/';d=json.load(open('/home/claude/app/data/deen-en.json'));T={}
AR=re.compile(r'[«(]?[\u0600-\u06ff][\u0600-\u06ff\s…،]*[»)]?')
LTR={'ء':'hamzah','ا':'alif','ب':'baa','ت':'taa','ث':'thaa','ج':'jeem','ح':'haa','خ':'khaa','د':'daal','ذ':'dhaal','ر':'raa','ز':'zaay','س':'seen','ش':'sheen','ص':'saad','ض':'daad','ط':'heavy taa','ظ':'heavy zaa','ع':'ayn','غ':'ghayn','ف':'faa','ق':'qaaf','ك':'kaaf','ک':'kaaf','ل':'laam','م':'meem','ن':'noon','ه':'light haa','و':'waaw','ي':'yaa','ی':'yaa','ة':'round taa'}
def clean(t):
    t=t.replace('ﷺ',', peace be upon him,').replace('«ال»','al').replace('( ٓ )','').replace('–',' to ')
    t=re.sub(r'\((?:نْ|مْ|ء)\)','',t)
    t=re.sub(r'(?<![\u0600-\u06ff])((?:['+''.join(LTR)+r'] )+['+''.join(LTR)+r'])(?![\u0600-\u06ff])',lambda m:', '.join(m[1].split(' ')),t)   # a row of letters
    t=re.sub(r'(?<![\u0600-\u06ff])(['+''.join(LTR)+r'])(?![\u0600-\u06ff])',lambda m:LTR[m[1]],t)
    out=[]
    for q in re.split(r'(?<=[.!?])\s+',t):       # a sentence with Arabic words in it: they are heard elsewhere from people
        q=re.sub(r':\s*'+AR.pattern+r'\s*\.?$','.',q)
        if AR.search(q):
            q=re.sub(r'(?:, )?(?:Remember them by|as in|said clearly):?.*$',lambda m:'said clearly.' if 'said clearly' in m[0] else '',AR.sub('~',q)) if '~' in AR.sub('~',q) and re.search(r'Remember them by|as in|said clearly',q) else ''
        if q.strip(' .:,'):out.append(q.strip())
    t=' '.join(out)
    t=t.replace('…','.').replace('“','').replace('”','').replace('‘','').replace('’',"'").replace('~','')
    t=re.sub(r'\s+([,.:;?!])',r'\1',t);t=re.sub(r'([,:;])\s*(?=[,.:;])','',t);t=re.sub(r'\(\s*\)','',t);t=re.sub(r'[:,;]?\.{1,}',lambda m:'.',t);return re.sub(r'\s+',' ',t).strip(' ,')
def words(x):
    k=x[0];j='. '.join
    return {'ex':lambda:x[1]+'. '+x[2],'lt':lambda:x[1]+'. '+x[3],'h':lambda:x[1],'p':lambda:x[1],'n':lambda:x[1],'ul':lambda:j(x[1]),'ol':lambda:j(f'{i+1}: {t}' for i,t in enumerate(x[1])),'tb':lambda:j(', '.join(f'{x[1][i]}: {t}' if i else t for i,t in enumerate(r)) for r in x[2]),'ch':lambda:', then '.join((r[0]+(', '+r[2] if len(r)>2 and r[2] else '') if i else r[0]) for i,r in enumerate(x[1])),'tl':lambda:j(': '.join(r) for r in x[1]),'nm':lambda:''}.get(k,lambda:'')()
UI={'ui/H':'Assalamu alaikum, and welcome. This is the Quran and prayer app. Wherever you see the sound button, tap it and I will read that part to you. At the top, the gold button opens the Quran to read, and the button beside it starts the recitation. The pictures below open the prayer, wudu, tajweed and the duas. If you press the microphone and recite an ayah, the app will find it for you.',
'ui/Q':'Here are all the surahs and juz of the Quran. Tap one to open it. The round play button beside it starts the recitation at once. You can also press the microphone, recite a few words, and the app will find the ayah.',
'ui/L':'Here you can listen to the Quran. First choose a reciter. Then choose whether you want the recitation alone, or with the meaning after every ayah. Tap a surah to begin. The heart keeps a surah among your favourites, and the down arrow keeps it on your phone, so that you can listen without internet.',
'ui/N':'Here you can learn prayer and wudu step by step, see the prayer times, and find the qibla. In every lesson there is a large button at the top. Press it, and I will read the whole lesson to you.',
'ui/D':'Here are the duas for every day: for morning and evening, for sleep, home, travel and times of grief. Tap the sound button of a dua to hear it in Arabic, and then its meaning.',
'ui/Z':'This is the place for those who learn the Quran by heart. Each day you have a new lesson, the lessons of the past days, and your revision. Touch one of them to begin. On the page the words are hidden. Touch a word and it appears. Press the large microphone and recite from memory. The app follows you, and shows you if you leave out a word. When you have finished, press done.',
'ui/A':'Here are the six authentic books of hadith, complete: Bukhari, Muslim, Abu Dawud, Tirmidhi, Nasai, and Ibn Majah. At the top you can search for a word. Touch a book to open it. Beside every hadith you see its grade. Green means that it is sound.',
'ui/M':'Here you will find the lineage, the family and the life of the Messenger of Allah, peace be upon him, then the pillars of faith and the names of Allah. Below them are the settings and the guide to this app.'}
TILE=dict(hifz='For those who memorise the Quran.',hadith='The six books of hadith.',salah='Prayer, step by step.',wudu='Wudu, from beginning to end.',dome='The lineage of the Messenger of Allah, peace be upon him.',sun='Dhikr for morning and evening.',dua='Duas for every day.',tasbih='Tasbih. A counter for your dhikr.',kaaba='The qibla. The direction of the Kaaba.',names='The ninety nine names of Allah.',letter='Tajweed, in twelve short lessons.',qmic='Recite an ayah, and the app will find it.')
order=[*UI.items(),*(('tile/'+k,v) for k,v in TILE.items())]
for t in d['t']:
    for i,x in enumerate(t['b']):
        if x[0]=='st':order.append((f"{t['id']}/{i}",x[1]+'. '+' '.join(b[1] for b in x[3] if b[0]=='p')))
        elif x[0]=='nm':order.append((f"{t['id']}/{i}",'. '.join(r[1] for r in x[1])))
        else:
            w=words(x)
            if w:order.append((f"{t['id']}/{i}",w))
for k,v in d['d'].items():order.append(('d/'+k,v['p']))
OVER={'adhan/1':'In the fajr adhan, after come to success, the muezzin says twice: prayer is better than sleep. The iqamah is like the adhan, but after come to success it says twice: the prayer has begun. The adhan is said slowly, and the iqamah quickly.','adhan/3':'Repeat the same words after the muezzin. After come to prayer, and come to success, say instead: there is no power and no strength except with Allah.'}
order=[(k,OVER.get(k) or clean(t)) for k,t in order];order=[(k,t if t[-1:] in '.?!' else t.rstrip(' :,;')+'.') for k,t in order if len(re.sub('[^A-Za-z]','',t))>2]
# words of Arabic that the ordinary rules of English would misread
IPA=dict(hamza='hˈʌmzə',baa='bˈɑː',taa='tˈɑː',thaa='θˈɑː',jeem='dʒˈiːm',haa='hˈɑː',khaa='kˈɑː',daal='dˈɑːl',dhaal='ðˈɑːl',raa='ɹˈɑː',zaay='zˈɑː',seen_='sˈiːn',sheen='ʃˈiːn',saad='sˈɑːd',daad='dˈɑːd',zaa='ðˈɑː',ayn='ˈaɪn',ghayn='ɡˈaɪn',faa='fˈɑː',qaaf='kˈɑːf',kaaf='kˈæf',laam='lˈɑːm',meem='mˈiːm',noon='nˈuːn',waaw='wˈaʊ',yaa='jˈɑː',quran='kʊɹˈɑːn',allah='əlˈɑː',salah='səlˈɑː',salam='səlˈɑːm',salams='səlˈɑːmz',wudu='wʊdˈuː',dua='duːˈɑː',duas='duːˈɑːz',ruku='ɹʊkˈuː',sajdah='sˈʌdʒdə',sajdahs='sˈʌdʒdəz',sujud='suːdʒˈuːd',rakah='ɹˈʌkə',rakahs='ɹˈʌkəz',surah='sˈuːɹə',surahs='sˈuːɹəz',ayah='ˈɑːjə',ayahs='ˈɑːjəz',fajr='fˈʌdʒəɹ',dhuhr='zˈuːhəɹ',asr='ˈʌsəɹ',maghrib='mˈʌɡɹɪb',isha='ˈiːʃɑː',witr='wˈɪtəɹ',sunnah='sˈʌnə',sunnahs='sˈʌnəz',wajib='wˈɑːdʒɪb',qunut='kunˈuːt',thana='θˈʌnɑː',durood='dʊɹˈuːd',adhan='əðˈɑːn',iqamah='ɪkˈɑːmə',imam='ɪmˈɑːm',qibla='kˈɪblə',ghusl='ɡˈʊsəl',tayammum='tɐjˈʌməm',istinja='ɪstˈɪndʒə',nifas='nɪfˈɑːs',istihadah='ɪstɪhˈɑːdə',miswak='mɪswˈɑːk',bismillah='bɪsmɪlˈɑː',amin='ɑːmˈiːn',muhammad='muhˈʌməd',ibrahim='ɪbɹɑːhˈiːm',kaaba='kˈɑːbə',tajweed='tʌdʒwˈiːd',tashahhud='təʃˈʌhud',dhikr='ðˈɪkəɹ',juz='dʒˈuːz',tasbih='təsbˈiː',tasbihs='təsbˈiːz',takbir='tʌkbˈiːɹ',takbirs='tʌkbˈiːɹz',ramadan='ɹˈʌmədɑːn',eid='ˈiːd',eids='ˈiːdz',hajj='hˈʌdʒ',zakah='zəkˈɑː',janabah='dʒənˈɑːbə',fathah='fˈʌθə',kasrah='kˈʌsɹə',dammah='dˈʌmə',fathahs='fˈʌθəz',kasrahs='kˈʌsɹəz',dammahs='dˈʌməz',sukun='sukˈuːn',shaddah='ʃˈʌdə',tanwin='tʌnwˈiːn',madd='mˈʌd',ghunnah='ɡˈʊnə',qalqalah='kˈʌlkələ',ikhfa='ɪkfˈɑː',idgham='ɪdɡˈɑːm',izhar='ɪzhˈɑːɹ',iqlab='ɪklˈɑːb',tafkhim='tʌfkˈiːm',nun='nˈuːn',mim='mˈiːm',lam='lˈɑːm',alif='ˈʌlɪf',hamzah='hˈʌmzə',hafs='hˈʌfs',kalimah='kˈʌlɪmə',kalimahs='kˈʌlɪməz',iman='iːmˈɑːn',qadr='kˈʌdəɹ',istikharah='ɪstɪkˈɑːɹə',tahajjud='təhˈʌdʒud',tarawih='təɹɑːwˈiː',muezzin='muˈɛzɪn',mushaf='mˈʊshʌf',at='æt')
if __name__=='__main__':
    from kokoro_onnx import Kokoro
    import onnxruntime as rt
    print(len(order),sum(len(t) for _,t in order),flush=True)
    K=Kokoro(O+'kokoro-v1.0.onnx',O+'voices-v1.0.bin');os.makedirs(O+'wav',exist_ok=True)
    P=re.compile(r"\b("+'|'.join(sorted(IPA,key=len,reverse=True))+r")\b",re.I)
    def ph(t):
        out=''
        for i,s in enumerate(P.split(t)):
            if i%2:out+=IPA[s.lower()]
            elif s.strip():
                q=K.tokenizer.phonemize(s,'en-us');out+=(' ' if s[0]==' ' else '')+q.strip()+(' ' if s[-1]==' ' else '')
            else:out+=s
        return re.sub(r'\s+',' ',out).strip()
    only=sys.argv[1:];t0=time.time();dur=0
    for n,(k,t) in enumerate(order):
        f=O+'wav/'+k.replace('/','_')+'.wav'
        if only and k not in only or os.path.exists(f) and not only:continue
        parts=[];cur=''
        for s in re.split(r'(?<=[.?!:])\s+',t):       # at most ~380 phonemes at a time
            if len(cur)+len(s)>300 and cur:parts.append(cur);cur=s
            else:cur=(cur+' '+s).strip()
        parts.append(cur);au=[]
        for s in parts:
            a,sr=K.create(ph(s),voice='am_michael',speed=.94,is_phonemes=True);au+=[a,np.zeros(int(sr*.22),np.float32)]
        a=np.concatenate(au);sf.write(f,a,sr);dur+=len(a)/sr
        if n%25==0:print(n,k,round(dur),'s of speech in',round(time.time()-t0),flush=True)
    print('DONE',round(dur),round(time.time()-t0))
