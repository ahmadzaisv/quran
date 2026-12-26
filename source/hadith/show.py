from enc3 import *
def show(r):
    h=r['he'].split();o=r['ou'].split();P=lcs(h,o);out=[];pi=pj=-1;K={'لا','ما','ليس','غير','لم','لن','الا'}
    for i,j in P+[(len(h),len(o))]:
        a=h[pi+1:i];b=o[pj+1:j];k=lambda l:[w for w in l if (w not in NZ and var(w) not in NZ) or w in K]
        if k(a) or k(b):out.append((h[pi] if pi>=0 else '^')+'['+' '.join(a)+'>'+' '.join(b)+']')
        pi,pj=i,j
    return ' '.join(out)
