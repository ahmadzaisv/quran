# the guides in the other languages: the Pashto file with every text replaced. deen/<language>.txt holds "number|text" for deen-keys.json
def _deen():
    ks=json.load(open(T+'/deen-keys.json'));src=json.load(open(A+'/data/deen.json'));words=json.load(open(T+'/deen-words.json')) if os.path.exists(T+'/deen-words.json') else None
    for l in LANGS:
        f=f'{T}/deen/{l}.txt'
        if not os.path.exists(f):continue
        M={}
        for ln in open(f).read().split('\n'):
            if '|' in ln:i,t=ln.split('|',1);M[ks[int(i)]]=t.strip()
        if l!='prs':
            for k in ks:
                if k not in M and re.fullmatch('[۰-۹ ]+',k):M[k]=k.translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹','0123456789'))
        miss=[i for i,k in enumerate(ks) if k not in M and len(k)>4]
        if miss:print('guides',l,'as in Pashto:',' | '.join(ks[i] for i in miss)[:1500])
        g=lambda x:M.get(x,x) if isinstance(x,str) else[g(y) for y in x] if isinstance(x,list) else x
        o={**src,'g':{k:[[g(t),ids] for t,ids in v] for k,v in src['g'].items()},'t':[{**t,**{k:g(t[k]) for k in('t','d','s','b')}} for t in src['t']],'d':{}}
        for k,v in src['d'].items():
            d={q:(g(x) if q in('t','x','p','s') else x) for q,x in v.items()}
            if 'w' in d:
                w=words and words[l].get(k);d.pop('w')
                if w:assert len(w)==len(v['w']),(l,k);d['w']=w
            o['d'][k]=d
        json.dump(o,open(f'{A}/data/deen-{l}.json','w'),ensure_ascii=False,separators=(',',':'))
_deen()
