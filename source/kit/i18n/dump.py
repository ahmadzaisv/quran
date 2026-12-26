# every text of the app with its Dari beside it, for reading through
import re,sys,json
s=open('/home/claude/kit/build.py').read();i=s.index('for d in(');j=s.index('# files that change')
src=s[:i]+"for f in PARTS:tr(f)\nh=open(A+'/index.html').read();PS=re.compile(r'[\\u0620-\\u064a\\u066e-\\u06d3]')\nfor t in re.findall(r'>([^<>]+)<',h)+re.findall(r'(?:aria-label|placeholder)=\"([^\"]+)\"',h):\n    if PS.search(t):KEYS.setdefault(t.strip(),'html')\nDICT=tongue()\n"
exec(src)
if __name__=='__main__':
    json.dump({k:[DICT['prs'].get(k),DICT['en'].get(k)] for k in KEYS},open('/tmp/all.json','w'),ensure_ascii=False)
    print(len(KEYS))
