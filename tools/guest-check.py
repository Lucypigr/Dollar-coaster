"""Compare identical camera, draw counts and far pixels across the guest study."""
import json,sys
from pathlib import Path
from PIL import Image,ImageChops
root=Path(sys.argv[1])
old,study,final=[json.loads((root/v/'poses.json').read_text()) for v in ['old','study','final']]
assert len(old)==len(study)==len(final)==24
for a,b,c in zip(old,study,final):
    name=a['name']
    for key in ('name','cam','time','calls'):
        assert a[key]==b[key]==c[key],(key,name)
    before,after=[Image.open(root/v/(name+'.jpg')) for v in ['old','final']]
    changed=ImageChops.difference(before,after).getbbox()
    if '-37-' in name:
        assert not changed and a['triangles']==c['triangles']
    elif '-0.86-' in name:
        assert changed
    print(name,a['calls'],a['triangles'],b['triangles'],c['triangles'],c['triangles']-a['triangles'])
