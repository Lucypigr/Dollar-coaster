"""Check frozen camera output and count shadow and color submissions independently."""
import json,sys
from pathlib import Path
from PIL import Image,ImageChops
root=Path(sys.argv[1])
a,b=[json.loads((root/d/'trace.json').read_text()) for d in ('old','final')]
assert len(a)==len(b)==7
savings=[]
for x,y in zip(a,b,strict=True):
    key=x['name']
    assert key==y['name'] and x['camera']==y['camera']
    assert x['eyecore']==97*24*8
    for kind in ('core','wood','tips'):
        assert x.get('sun'+kind,0)==y.get('sun'+kind,0),key
        assert x.get('eye'+kind,0)>=y.get('eye'+kind,0),key
    delta=sum(x.get('eye'+k,0)-y.get('eye'+k,0) for k in ('core','wood','tips'))
    assert x['triangles']-y['triangles']==delta,key
    savings.append(delta)
    with Image.open(root/'old'/(key+'.jpg')) as old,Image.open(root/'final'/(key+'.jpg')) as new:
        assert old.size==new.size==(844,500)
        diff=ImageChops.difference(old,new)
        print(key,x['triangles'],y['triangles'],delta,diff.getbbox(),flush=True)
        assert diff.getbbox() is None,key
assert max(savings)>0
