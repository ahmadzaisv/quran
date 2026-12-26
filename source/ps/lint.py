# every one of our texts: brackets in pairs, only letters of Pashto outside the Arabic pieces, no known slips
from apply import *
bad=0;AR=re.compile(r'[\u064b-\u0652\u0670]')
for q,t in OUT.items():
    t=t.lstrip('!');e=[]
    if t.count('«')!=t.count('»') or t.count('(')!=t.count(')') or t.count('﴿')!=t.count('﴾'):e.append('pairs')
    p=re.sub(r'﴿[^﴾]*﴾','',t);p=re.sub(r'«[^«»()]*[\u064b-\u0652][^«»()]*»','',p)
    p=re.sub(r'«?(?:لا إله إلا الله|والله أكبر|الله أكبر|أشهد أن[^»]*|السلام عليكم[^»]*|أعوذ بالله[^»]*|إذا السماء انشقت|اقرأ باسم ربك)','',p)
    if AR.search(p.replace('مَنّ','').replace('قُلّتین','').replace('مُد','').replace('دُبّاء','').replace('رُقبی','').replace('مُدَبَّر','').replace('مُشکو','')):e.append('marks:'+' '.join(w for w in p.split() if AR.search(w))[:60])
    for w in re.findall(r'\S*[يكىةؤإأ]\S*',p):
        w=w.strip('«»،.:؛()!؟')
        if re.search('[كىةإأ]',w) or re.search('ي(?=[ء-ی])',w):e.append('letter:'+w)
    for w in ('وایې چې','روایت دي','په خپلې ','  ',' ،',' .','رسول الله وفر'):
        if w in t:e.append('slip:'+w)
    if e:bad+=1;print(rows[q][0],rows[q][3],e[:4]) if bad<25 else 0
print('texts',len(OUT),'to look at',bad)
