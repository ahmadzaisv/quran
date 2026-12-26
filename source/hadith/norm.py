import re,unicodedata,sys,json
H=re.compile('[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200b-\u200f\u202a-\u202e\ufeff]')
SL=re.compile(r'صلي? الله عليه وسلم|رضي الله عنهما|رضي الله عنهم|رضي الله عنها|رضي الله عنه|عليه السلام|ﷺ')
def norm(t):
    t=unicodedata.normalize('NFKC',t);t=H.sub('',t)
    t=re.sub('[إأآٱ]','ا',t).replace('ى','ي').replace('ة','ه').replace('ؤ','و').replace('ئ','ي').replace('ء','')
    t=re.sub(r'[^\u0621-\u064a\s]',' ',t);t=re.sub(r'\s+',' ',t).strip();t=SL.sub(' ',t);return re.sub(r'\s+',' ',t).strip()
