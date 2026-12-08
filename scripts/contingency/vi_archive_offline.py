import concurrent.futures as cf
import json, os, pathlib, re, sys, time, unicodedata
import ctranslate2, sentencepiece
m=pathlib.Path('../vi-mt-model')
sp=sentencepiece.SentencePieceProcessor(model_file=str(m/'sentencepiece.bpe.model'))
t=ctranslate2.Translator(str(m),device='cpu',compute_type='int8',inter_threads=1,intra_threads=5)
v=set(json.loads((m/'shared_vocabulary.json').read_text()))
langs=['en','es','fr','de','it','ar','fa','hi','ur','bn','tr','ru','id','vi','th','tl','zh','ja','ko','pl','he']
print('Supported',[(l, f'__{l}__' in v) for l in langs],flush=True)
def run(l,ts):
 src=[['__pt__']+sp.encode(x,out_type=str)+['</s>'] for x in ts]
 res=t.translate_batch(src,target_prefix=[[f'__{l}__']]*len(src),batch_type='tokens',max_batch_size=480,beam_size=1,max_decoding_length=370,disable_unk=True)
 return [sp.decode(item.hypotheses[0][1:]) for item in res]
print(run('en',['Um investidor tem R$ 100 mil e o dólar sobe 10% frente à sua moeda.','A Harpia utiliza dados do Federal Reserve.']),flush=True)
if '--check' in sys.argv: sys.exit()
root=pathlib.Path('content/insights'); out=root/'locales'; fns=sorted((root/'pt').glob('*.json'))
invariant={'slug','locale','translationKey','status','category','author','personaLead','datePublished','dateModified','scheduledAt','image','src','relatedPosts','type','id','kind','persona','url','weight'}
brand={'Varejo Investidor':'Varejo Investidor','Harpia':'Harpia','Lobo':'Lobo','Formiga':'Formiga'}
pattern=re.compile(r'(?<!\w)(Varejo Investidor|Harpia|Lobo|Formiga)(?!\w)')
def walk(x,fn):
 if isinstance(x,str): return fn(x)
 if isinstance(x,list): return [walk(v,fn) for v in x]
 if isinstance(x,dict): return {k:(v if k in invariant else walk(v,fn)) for k,v in x.items()}
 return x
def labels():
 return json.loads((out/'pt-labels.json').read_text())
def input_texts(records):
 buf=[]
 for r in records:walk(r,lambda s:buf.append(s))
 return list(dict.fromkeys(buf))
def pieces(s):
 if not s.strip(): return [s]
 # Split long fields at sentence boundaries to keep source and target below model limits.
 if len(sp.encode(s)) < 245: return [s]
 parts=re.split(r'(?<=[.!?])\s+(?=[A-ZÁÀÂÃÉÊÍÓÔÕÚÜÇ])',s)
 return parts
def translate(locale,records):
 start=time.monotonic()
 ss=input_texts(records)
 chunks={s:pieces(s) for s in ss}
 flat=list(dict.fromkeys(y for p in chunks.values() for y in p if len(y.strip())>0))
 # Keep brand suffix intact; the publishing and numeric data remain on this machine.
 protected={
 'Varejo Investidor':'Varejo Investidor','Formiga':'Formiga','Lobo':'Lobo','Harpia':'Harpia',
 }
 todo=[s for s in flat if s not in protected and not re.fullmatch(r'[\d\W]+',s)]
 output=run(locale,todo)
 mapping=dict(zip(todo,output))
 def result(s):
  arr=chunks[s]
  return ' '.join(mapping.get(y,y) for y in arr)
 translated=[walk(r,result) for r in records]
 print('Done',locale,len(todo),round(time.monotonic()-start,1),flush=True)
 return translated
if '--release-disk' in sys.argv:
 (m/'model.bin').unlink()
pack={l:{} for l in langs}
pending=set(fns)
for l in langs:
 existing=out/f'{l}.json'
 if not existing.exists(): continue
 pack_in=json.loads(existing.read_text())
 if pack_in.get('labels'): pack[l]['labels']=pack_in['labels']
 for a in pack_in.get('records',[]): pack[l][a['slug']]=a
def save(l):
 f=out/f'{l}.json'
 contents={'labels':pack[l].get('labels'), 'records':[pack[l][fn.stem] for fn in fns if fn.stem in pack[l]]}
 temp=f.with_suffix('.tmp');temp.write_text(json.dumps(contents,ensure_ascii=False,indent=2)+'\n');temp.replace(f)
with cf.ThreadPoolExecutor(max_workers=1) as pool:
 waiting={}
 for l in langs:
  if 'labels' in pack[l]: continue
  mini=labels(); mini['minutes']=mini['minutes'].replace('XQ000QX','777')
  waiting[pool.submit(translate,l,[mini])]=(l,'labels')
 while pending or waiting:
  for p in list(pending):
   a=json.loads(p.read_text())
   prose=a['introduction']+''.join(b.get('text','') for b in a['blocks'])
   if len(prose)<10100 and len(''.join(input_texts([{'introduction':a['introduction'],'blocks':a['blocks'],'faq':a['faq']} ])))<12200: continue
   pending.remove(p)
   for l in langs:
    if p.stem not in pack[l]: waiting[pool.submit(translate,l,[a])]=(l,p.stem)
  for f in list(waiting):
   if not f.done():continue
   l,key=waiting.pop(f)
   value=f.result()[0]
   if key=='labels':
    value['minutes']=re.sub(r'777|٧٧٧|۷۷۷|७७७|৭৭৭|๗๗๗','XQ000QX',value['minutes'])
   else:
    value['locale']=l
   pack[l][key]=value
   save(l)
  time.sleep(.8)
