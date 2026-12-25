"""Check both capture pairs and encode consecutive frames without interpolation."""
from pathlib import Path
import json,sys,subprocess
root=Path(sys.argv[1])
for a,b in [('old','final'),('approachOld','approach')]:
    before,after=[json.loads((root/name/'trace.json').read_text()) for name in (a,b)]
    assert len(before)==len(after)
    for u,v in zip(before,after):
        assert u['name']==v['name']
        assert abs(u['time']-9)<1e-6 and abs(v['time']-9)<1e-6
        for key in ['eye','camera']:
            assert max(abs(x-y) for x,y in zip(u[key],v[key]))<1e-6
    print(a,b,len(after))
for k,file in [('5','chairs'),('6','ship')]:
    folder=root/'player'/k
    rows=json.loads((folder/'trace.json').read_text())
    assert rows[-1]['clock']==0
    print(k,len(rows),max(r['error'] for r in rows),min(r['eye'][1] for r in rows),max(r['eye'][1] for r in rows))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','8','-i',str(folder/'%03d.jpg'),'-frames:v',str(len(rows)),'-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',str(root/(file+'.mp4'))],check=True)
