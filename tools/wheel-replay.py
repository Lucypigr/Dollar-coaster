"""Join the two sets of real footfall captures at five samples per second."""
import json,subprocess,sys
from pathlib import Path
root=Path(sys.argv[1])
a,b=[json.loads((root/k/'poses.json').read_text()) for k in ('before','after')]
assert a==b and len(a)==34
for direction in ('enter','exit'):
    args=['ffmpeg','-nostdin','-y','-loglevel','error']
    for version in ('before','after'):
        args+=['-framerate','5','-i',str(root/version/(direction+'-%02d.jpg'))]
    graph='[0:v][1:v]hstack,pad=iw:ih+44:0:44:color=0x0c282d'
    for x,label in [(20,'0.4.44'),(724,'0.4.45')]:
        graph+=f",drawtext=text='{label}':x={x}:y=9:fontcolor=white:fontsize=23"
    graph+=f",drawtext=text='{direction.upper()}':x=(w-tw)/2:y=9:fontcolor=0xffda93:fontsize=23"
    subprocess.run(args+['-filter_complex',graph,'-an','-c:v','libx264','-crf','16',
        '-pix_fmt','yuv420p','-movflags','+faststart',str(root/(direction+'.mp4'))],check=True)
