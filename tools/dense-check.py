from pathlib import Path
from PIL import Image,ImageChops
from statistics import median
import sys,json
root=Path(sys.argv[1])
before,after=[json.loads((root/s/'data.json').read_text()) for s in ('old','final')]
assert len(before)==len(after)==8
changed=[]
for a,b in zip(before,after):
    name=a['name']
    assert a['people']==b['people']==120 and a['time']==b['time']==9
    assert a['cam']==b['cam'] and name==b['name']
    images=[Image.open(root/d/(name+'.png')).convert('RGB') for d in ('old','final')]
    delta=ImageChops.difference(*images)
    if delta.getbbox():changed.append(name)
    print(name,a['calls'],b['calls'],a['triangles'],b['triangles'],*[round(median(r['ms']),1) for r in (a,b) if r['ms']],delta.getbbox())
    assert b['triangles']<=a['triangles'] and b['calls']<=a['calls']
assert not changed,changed
