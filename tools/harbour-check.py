"""Compare published render metrics and original PNG pixels without resampling."""
from PIL import Image,ImageChops,ImageStat
import sys,json
from pathlib import Path
root=Path(sys.argv[1])
a,b=[json.loads((root/v/'data.json').read_text()) for v in ('old','final')]
assert len(a)==len(b)==16
for left,right in zip(a,b):
    name=left['name']
    assert name==right['name'] and left['cam']==right['cam']
    assert left['time']==right['time']==9
    images=[Image.open(root/v/(name+'.png')).convert('RGB') for v in ('old','final')]
    delta=ImageChops.difference(*images)
    print(name,left['calls'],right['calls'],left['triangles'],right['triangles'],round(sum(ImageStat.Stat(delta).mean)/3,5))
    assert right['calls']<=left['calls']
    if name.startswith('6-3-'):
        # Old individually culled seats were only partially in view.
        assert right['calls']<left['calls'] and right['triangles']-left['triangles']<=13*232
    elif name.startswith('6-'):
        assert right['calls']<=left['calls']-13
    if name.startswith('5-58-'):
        assert left['triangles']-right['triangles']>=3264
