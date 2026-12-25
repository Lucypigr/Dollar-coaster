"""Verify relative camera orientation throughout the real ship ride and pack the evidence."""
from pathlib import Path
from math import sin,cos
import json,sys,subprocess
root=Path(sys.argv[1])
folder=root/'player'/'6'
rows=json.loads((folder/'trace.json').read_text())
a,b=-.18/2,.085/2
expected=[cos(a)*sin(b),sin(a)*cos(b),-sin(a)*sin(b),cos(a)*cos(b)]
angle_error=max(1-abs(sum(x*y for x,y in zip(expected,r['head']))) for r in rows)
assert angle_error<1e-10
assert rows[0]['clock']>=rows[0]['cycle']-.2 and rows[-1]['clock']==0
assert max(r['error'] for r in rows)<1e-6
assert all(x['clock']>=y['clock'] for x,y in zip(rows,rows[1:]))
assert max(r['eye'][1] for r in rows)-min(r['eye'][1] for r in rows)>7
print('frames',len(rows),'max position error',max(r['error'] for r in rows),'max quaternion dot error',angle_error)
subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','8','-i',str(folder/'%03d.jpg'),'-frames:v',str(len(rows)),'-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',str(root/'ship.mp4')],check=True)
