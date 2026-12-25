"""Verify identical output, sun budgets and exact instance deltas for all cameras."""
from PIL import Image,ImageChops
from pathlib import Path
import json,sys
root=Path(sys.argv[1])
a,b=[json.loads((root/k/'trace.json').read_text()) for k in ['old','final']]
assert len(a)==len(b)==11
for x,y in zip(a,b,strict=True):
 k=x['name']
 assert x['camera']==y['camera'] and k==y['name']
 for key in ['sunwood','suncore','suntips','eyewood','eyecore','eyetips','eyegrass']:
  assert x.get(key,0)==y.get(key,0),(k,key)
 delta=x['eyeridge']-y.get('eyeridge',0)
 assert delta>0 and x['triangles']-y['triangles']==delta
 before,after=[Image.open(root/v/(k+'.jpg')).convert('RGB') for v in ['old','final']]
 diff=ImageChops.difference(before,after)
 print(k,x['eyeridge'],y.get('eyeridge',0),y.get('eyegrass',0),diff.getbbox())
 assert diff.getbbox() is None
wind=[json.loads((root/k/'trace.json').read_text()) for k in ('old-wind','breeze')]
assert len(wind[0])==len(wind[1])==5
prev=None
for x,y in zip(*wind,strict=True):
 k=x['name']
 assert k==y['name'] and x['camera']==y['camera']
 before,after=[Image.open(root/v/(k+'.jpg')).convert('RGB') for v in ('old-wind','breeze')]
 assert ImageChops.difference(before,after).getbbox() is None
 if prev:assert ImageChops.difference(prev,after).getbbox() is not None
 prev=after
 print(k,'matches')
