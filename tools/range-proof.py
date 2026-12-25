from pathlib import Path
import hashlib,json
d=Path('docs/evidence/v049')
def load(name):return json.loads((d/name/'trace.json').read_text())
def sha(name,view):return hashlib.sha256((d/name/(view+'.jpg')).read_bytes()).hexdigest()
old=load('old')
same=load('new')
final=load('final')
data=[]
for i,row in enumerate(final):
 key=row['name']
 base=old[i-1] if i else load('blocked')[0]
 assert same[i]['camera']==row['camera']==base['camera']
 assert sha('new',key)==sha('final',key)
 assert row['calls']==same[i]['calls']
 data.append(dict(view=key,reference='0.4.8' if i else '0.4.9 before cutaway',referenceTriangles=base['triangles'],unculled=same[i]['triangles'],final=row['triangles'],calls=row['calls'],unculledSHA256=sha('new',key),finalSHA256=sha('final',key)))
print([(x['view'],x['referenceTriangles'],x['unculled'],x['final']) for x in data])
(d/'compare.json').write_text(json.dumps(data,indent=2))
