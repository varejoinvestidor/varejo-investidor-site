"""Report candidate numerical and currency deviations in offline translation drafts.
This reports for review, never silently accepts/rewrites financial claims.
"""
import collections, json, pathlib, re, unicodedata
root=pathlib.Path("content/insights")
base={a['translationKey']:a for p in (root/'pt').glob('*.json') if (a:=json.loads(p.read_text()))}
names=r'(?<![A-Z])(?:USD|BRL|EUR|JPY|US\$|R\$)(?![A-Z])'
dr=r'(?<!\w)[−+\-]?\d+(?:[.,٫٬]\d+|[\u00a0\u202f ]\d{3}(?!\d))*\s*%?'
def standard(s):
 return ''.join(str(unicodedata.decimal(c)) if c.isdecimal() else c for c in s).replace('−','-')
def raw_number(s,mode):
 s=re.sub(r'[\s\u00a0\u202f]',r'',s).replace('٫','.').replace('٬',',')
 if mode=='pt': s=s.replace('.','').replace(',','.')
 elif ',' in s and '.' in s: s=s.replace(',' if s.rindex('.')>s.rindex(',') else '.', '').replace(',','.')
 elif ',' in s and len(s.split(',')[-1].replace('%',''))!=3: s=s.replace(',','.')
 elif ',' in s: s=s.replace(',','')
 if s.endswith('%'):return s
 return re.sub(r'\.0+$','',s)
def numbers(s,mode):
 return collections.Counter(raw_number(x,mode) for x in re.findall(dr,standard(s)))
def walk(a,b,trace):
 if isinstance(a,str) and isinstance(b,str):
  if trace.rsplit('.',1)[-1] not in {'locale','src','image','id','url','datePublished','dateModified','translationKey','slug'}: yield trace,a,b
 if isinstance(a,list) and isinstance(b,list):
  for i,(x,y) in enumerate(zip(a,b)): yield from walk(x,y,f'{trace}[{i}]')
 if isinstance(a,dict) and isinstance(b,dict):
  for k in a.keys()&b.keys(): yield from walk(a[k],b[k],f'{trace}.{k}')
total=collections.Counter()
for p in sorted((root/'locales').glob('*.json')):
 if p.stem=='pt-labels':continue
 for b in json.loads(p.read_text()).get('records',[]):
  for key,a,d in walk(base[b['translationKey']],b,b['slug']):
   if not re.search(dr,standard(a)):continue
   actual,expected=numbers(d,p.stem),numbers(a,'pt')
   source_money=set(re.findall(names,a))
   target_money=set(re.findall(names,d))
   brl_issue=bool(source_money&{'BRL','R$'}) and not bool(target_money&{'BRL','R$'})
   if actual!=expected or brl_issue:
    print(json.dumps({'locale':p.stem,'field':key,'source':a,'translation':d,'currency_maybe_lost':brl_issue},ensure_ascii=False))
    total[p.stem]+=1
print(json.dumps({'candidate_review_counts':total},ensure_ascii=False))
