"""Validate matched views, isolation of the near layer and main-pass costs."""
import json
from pathlib import Path

import numpy as np
from PIL import Image

root = Path('docs/evidence/v0422')
def frames(directory):
    return json.loads((directory/'trace.json').read_text())

sources = {r['name']:(p,r) for p in (root.parent/'v0421/final',root/'old') for r in frames(p)}
current = frames(root/'final')
assert len(current)==len(sources)==26
results={}
for y in current:
    name=y['name']
    old,x=sources[name]
    for key in ('camera','eyecore','eyetips','eyegrass','eyewood','sunwood','suntips','suncore','cards','eyeridge'):
        assert x.get(key)==y.get(key),(name,key,x.get(key),y.get(key))
    eye=y.get('eyetimber',0)
    sun=y.get('suntimber',0)
    assert y['triangles']==x['triangles']+eye, name
    assert 0<=y['calls']-x['calls']<=2
    assert eye<=sun
    before,after=[np.asarray(Image.open(p/(name+'.png')).convert('RGB'),dtype=np.int16) for p in (old,root/'final')]
    assert before.shape==after.shape==(500,844,3)
    change=np.abs(before-after)
    changed=int((change.max(axis=2)>0).sum())
    if not sun: assert changed==0,(name,changed)
    if name in ['edge','eastGrove','northGrove','westGrove','trail5','evening','dark']:
        assert changed and eye>0 and sun>0
    results[name]=dict(changed=changed,drawn=y.get('stems',0),calls=y['calls']-x['calls'],main=eye,shadow=sun)
    print(name,changed,eye,sun)
assert results['edge']['main']<results['edge']['shadow']
(root/'comparison.json').write_text(json.dumps(results,indent=2)+'\n')
