"""Compare the repainted tree atlases at fixed, lossless camera positions."""
from pathlib import Path
import json
import numpy as np
from PIL import Image

root = Path('docs/evidence/v0421')
old, new = root.parent/'v0420/final', root/'final'
a, b = [json.loads((p/'trace.json').read_text()) for p in (old,new)]
assert len(a) == len(b) == 15
result = {}
for x,y in zip(a,b,strict=True):
    name = x['name']
    assert x == y, (name, {k:(x.get(k), y.get(k)) for k in set(x)|set(y) if x.get(k)!=y.get(k)})
    before,after = [np.asarray(Image.open(p/(name+'.png')).convert('RGB'),dtype=np.int16) for p in (old,new)]
    assert before.shape == after.shape == (500,844,3)
    change=np.abs(after-before)
    n=int((change.max(axis=2)>0).sum())
    assert bool(n)==bool(x.get('cards')),name
    result[name]=dict(changed=n,mae=round(float(change.mean()),5))
(root/'comparison.json').write_text(json.dumps(result,indent=2)+'\n')
print(result)
