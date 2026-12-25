"""Compare the paired views, then encode the exact sampled simulation times."""
from pathlib import Path
import json, subprocess, sys
root=Path(sys.argv[1])
def rows(name):
    return json.loads((root/name/'frames.json').read_text())
before=rows('base457')
after=rows('woven')
assert len(before)==10 and len(after)==34
for name,old in before.items():
    new=after[name]
    assert old['eye']==new['eye'] and not new['error'],name
    print(name,old['triangles'],new['triangles'],old['calls'],new['calls'])
for k,seconds in [(3,19),(5,24)]:
    frames=[(root/'woven'/f'{k}-edge-0-{i}.png').read_bytes() for i in range(360,421,5)]
    assert len(set(frames))==len(frames)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate',f'200/{seconds}','-vcodec','png','-i','-','-an','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',str(root/f'rotor{k}.mp4')],input=b''.join(frames),check=True)
