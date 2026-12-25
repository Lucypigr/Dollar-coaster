"""Track lossless image changes including connected clusters of high contrast pixels."""
from pathlib import Path
from PIL import Image
from scipy import ndimage
import numpy as np,json,sys
d=Path(sys.argv[1])
rows=[]
for f in sorted((d/'final').glob('*.png')):
 a,b=[np.asarray(Image.open(d/v/f.name).convert('RGB'),dtype=np.int16) for v in ['old','final']]
 assert a.shape==b.shape==(500,844,3)
 diff=np.abs(a-b)
 peak=diff.max(axis=2)
 labels,count=ndimage.label(peak>=16,np.ones((3,3)))
 areas=np.bincount(labels.ravel())[1:]
 largest=0;box=[]
 if count:
  index=areas.argmax()
  largest=int(areas[index])
  y,x=ndimage.find_objects(labels)[index]
  box=[x.start,y.start,x.stop,y.stop]
 row=dict(name=f.stem,mae=round(float(diff.mean()),6),changed=int((peak>0).sum()),strong=int((peak>=16).sum()),max=int(peak.max()),largest=largest,box=box)
 rows.append(row)
 print(f.stem,row['mae'],row['strong'],largest,box)
if '--partial' in sys.argv:sys.exit()
a,b=[json.loads((d/v/'trace.json').read_text()) for v in ['old','final']]
assert len(a)==len(b)==len(rows)==15
for x,y in zip(a,b,strict=True):
 assert x['camera']==y['camera'] and x['name']==y['name']
 for k in ['cards','suncore','sunwood','suntips','eyecore','eyewood','eyetips','eyegrass','calls']:
  assert x.get(k,0)==y.get(k,0),(x['name'],k)
 assert x['triangles']-x.get('eyeridge',0)==y['triangles']-y.get('eyeridge',0)
 if not x.get('cards'):assert next(r for r in rows if r['name']==x['name'])['changed']==0
(d/'pixels.json').write_text(json.dumps(rows,indent=2)+'\n')
