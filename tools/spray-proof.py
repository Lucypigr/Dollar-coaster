"""Replay the 26 forest views and check the fallback path separately."""
import json
from pathlib import Path
import numpy as np
from PIL import Image

root=Path('docs/evidence/v0423')
def frames(d):
    rows=json.loads((d/'trace.json').read_text())
    assert len({r['name'] for r in rows})==len(rows)
    return {r['name']:r for r in rows}
def rgb(path):
    im=Image.open(path)
    assert im.mode=='RGBA' and im.getchannel('A').getextrema()==(255,255),path
    return np.asarray(im.convert('RGB'),dtype=np.int16)
def speckles(a):
    # Local contrast diagnostic, not a rating. Fine twigs can also contribute.
    luma=(a.astype(float)@[.2126,.7152,.0722])
    c=luma[1:-1,1:-1]
    around=np.stack([luma[:-2,1:-1],luma[2:,1:-1],luma[1:-1,:-2],luma[1:-1,2:]])
    return int(((c-around.max(0)>25)|(around.min(0)-c>25)).sum())
before=root.parent/'v0422/final'
old,new=frames(before),frames(root/'final')
assert len(old)==26 and old.keys()==new.keys()
report={}
for n,r in new.items():
    if n=='northGrove':
        # A narrower bounding sphere can reject an additional out-of-frame
        # instance. Verify the entire visible image against a no-cull render.
        allTrees=frames(root/'unculled')[n]
        assert allTrees['camera']==r['camera']
        assert allTrees['stems']>r['stems']
        assert allTrees['eyetimber']==r['suntimber']==allTrees['suntimber']
        assert np.array_equal(rgb(root/'unculled'/(n+'.png')),rgb(root/'final'/(n+'.png')))
        assert old[n]['stems']-r['stems']==1
        for field in ('eyetimber','triangles'):
            assert old[n][field]-r[field]==1654
    for k in old[n]:
        if n=='northGrove' and k in ['stems','eyetimber','triangles']:continue
        assert r[k]==old[n][k], (n,k,r[k],old[n][k])
    if r.get('stems'):assert r['coverage']==(r['samples']>1)
    a,b=[rgb(d/(n+'.png')) for d in [before,root/'final']]
    changes=int((a!=b).any(axis=2).sum())
    if not r.get('suntimber'):assert changes==0,(n,changes)
    report[n]=dict(changes=changes,isolatedBefore=speckles(a),isolatedAfter=speckles(b))
fallback=frames(root/'fallback')
assert len(fallback)==5
for n,r in fallback.items():
    assert r['samples']<=1 and not r['coverage'] and r['stems']>0
    assert new[n]['camera']==r['camera']
    assert rgb(root/'fallback'/(n+'.png')).std()>10
(root/'comparison.json').write_text(json.dumps(report,indent=2)+'\n')
print('matched',len(new),'fallback',len(fallback),'samples',new['edge']['samples'])
print('unchanged',sum(not r['changes'] for r in report.values()))
for n in ['edge','northGrove','evening','dark']:print(n,report[n])
