"""Compare paired captures against the same view with only street lights removed."""
from pathlib import Path
import json,sys
from PIL import Image,ImageChops,ImageStat
root=Path(sys.argv[1])
old,new=[json.loads((root/d/'trace.json').read_text()) for d in ('old','final')]
assert len(old)==len(new)==11
def frame(d,n):
 return Image.open(root/d/(n+'.png')).convert('RGB')
for a,b in zip(old,new,strict=True):
 n=a['name']
 assert n==b['name'] and a['camera']==b['camera'] and a['calls']==b['calls']
 if n=='day' or n.startswith('unlit-'):
  assert frame('old',n).tobytes()==frame('final',n).tobytes()
for frameSet in (old,new):
 for a,b in zip(frameSet[1:6],frameSet[6:],strict=True):
  assert b['name']=='unlit-'+a['name'] and a['camera']==b['camera']
# Fixed pixel rectangles around the corner, fascia, and the illuminated rear wall.
regions=[
 ('counter',(160,400,200,440)),('door',(160,400,200,440)),
 ('angle',(320,200,360,240)),('alley',(320,200,360,240)),
 ('street',(560,280,600,320)),('alley',(452,179,500,219))]
for i,(name,rect) in enumerate(regions):
 values=[]
 for version in ('old','final'):
  on=frame(version,name).crop(rect)
  off=frame(version,'unlit-'+name).crop(rect)
  delta=ImageChops.difference(on,off)
  values.append(ImageStat.Stat(delta).mean[0])
 print(name,rect,*(round(v,3) for v in values))
 if i<5:assert values[1]<values[0]
for folder in ('old','final'):
 trace=json.loads((root/folder/'single.json').read_text())
 assert len(trace)==1 and trace[0]['camera']==next(a['camera'] for a in old if a['name']=='alley')
def control(name):
 a,b=[frame(version,name).crop(regions[-1][1]) for version in ('old','final')]
 diff=ImageChops.difference(a,b)
 print(name,'pixel differences',sum(p!=(0,0,0) for p in diff.get_flattened_data()),diff.getextrema())
 return a,b
# The second lamp illuminates a sliver of the wall around the corner.
# Use the isolated source for strict equality, record the two-source difference.
dual=control('alley')
assert values[0]>10
assert max(v for _,v in ImageChops.difference(*dual).getextrema())<=1
a,b=control('isolated')
assert a.tobytes()==b.tobytes()
