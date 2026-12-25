"""Measure the saved in-engine evidence. These numbers do not score art quality."""
import json
from pathlib import Path
from PIL import Image
import numpy as np
root=Path("docs/evidence/v04")
def load(name):
    with Image.open(root/(name+".jpg")) as image:
        return np.asarray(image.convert("RGB"),dtype=np.float32)
results={}
for shot in ["day","night","dusk","walk"]:
    previous,latest=load("base-"+shot),load(shot)
    assert previous.shape==latest.shape==(700,1120,3)
    results[shot]={"meanAbsDifferenceExcludingBars":float(abs(previous-latest)[110:610].mean())}
on,off=load('gate-on04'),load('gate-off04')
for side,x in [('left',260),('right',695)]:
    roi=np.s_[105:385,x-28:x+28]
    change=(on-off)[roi]
    results[side]={"meanChange8bit":float(change.mean()),"meanAbsDifference":float(abs(change).mean())}
    assert change.mean()>0, "Expected indirect response in each column"
with Image.open('public/gi.png') as lightmap:
    assert lightmap.size==(1024,1024)
    bounce=np.asarray(lightmap.convert('RGB'),dtype=np.float32)
    stats={'range':[float(bounce.min()),float(bounce.max())],'stddev':float(bounce.std())}
    assert stats['stddev']>0
    results['lightmap']=stats
before,moved,removed,restored=[load(x) for x in ['placed','moved','removed','restored']]
def diff(a,b):return float(abs(a-b)[110:390].mean())
results['relocate']={'move':diff(before,moved),'remove':diff(moved,removed),'undo':diff(before,restored)}
assert diff(before,restored)<diff(before,moved)
print(json.dumps(results,indent=2))
