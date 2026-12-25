"""Pair by camera position, not elapsed time. Encode the captured traversal as silent review clips."""
from pathlib import Path
import json,subprocess,sys
root=Path(sys.argv[1])
def trace(folder):
    rows=json.loads((root/folder/'trace.json').read_text())
    assert all(r['count']>=100 and r['gap'] is not None for r in rows)
    # Physics advances every .2s. Visual interpolation can move between ticks.
    ticks=[s['clock']-r['clock'] for r,s in zip(rows,rows[1:])]
    assert all(abs(dt)<1e-6 or abs(dt-.2)<1e-6 for dt in ticks) and sum(ticks)>=3
    assert all(r['z']>s['z'] for r,s in zip(rows,rows[1:]))
    return rows
old,new=[trace(n) for n in ('pathOld','path')]
assert min(r['gap'] for r in old)<.2
assert min(r['gap'] for r in new)>.67
for name,rows in [('pathOld',old),('path',new)]:
    print(name,len(rows),min(r['count'] for r in rows),min(r['gap'] for r in rows))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','5','-i',str(root/name/'%02d.jpg'),'-frames:v',str(len(rows)),'-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',str(root/(name+'.mp4'))],check=True)
pairs=[]
for i,a in enumerate(old):
    j=min(range(len(new)),key=lambda n:abs(new[n]['z']-a['z']))
    if abs(new[j]['z']-a['z'])<.11:
        pairs.append([i,j,a['z'],a['gap'],new[j]['gap']])
assert len(pairs)==len(old)==len(new) and len(set(p[1] for p in pairs))==len(new)
(root/'pairs.json').write_text(json.dumps(pairs,indent=2)+'\n')
