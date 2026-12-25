"""Compare rendered pixels at matching camera and clock samples."""
import sys,json
from pathlib import Path
from PIL import Image,ImageChops
root=Path(sys.argv[1])
a,b=[json.loads((root/k/'poses.json').read_text()) for k in ('old',sys.argv[2] if len(sys.argv)>2 else 'final')]
assert len(a)==len(b)==10
rows=[]
for x,y in zip(a,b):
    assert all(x[k]==y[k] for k in ('name','cam','left'))
    name=x['name']
    old,new=[Image.open(root/k/(name+'.png')).convert('RGB') for k in ('old',sys.argv[2] if len(sys.argv)>2 else 'final')]
    assert old.size==new.size
    diff=ImageChops.difference(old,new)
    r,g,b=diff.split()
    hist=ImageChops.lighter(r,ImageChops.lighter(g,b)).histogram()
    rows.append(dict(name=name,changed=sum(hist[1:]),over8=sum(hist[9:]),peak=max(i for i,n in enumerate(hist) if n),bounds=diff.getbbox(),calls=[x['calls'],y['calls']],triangles=[x['triangles'],y['triangles']]))
print(json.dumps(rows,indent=2))
