"""Stack both 60 s runs on a single clock. No resampling or interpolated frames."""
import sys,subprocess,json
from pathlib import Path
p=Path(sys.argv[1])
args=[];filters=[]
for i,(name,caption) in enumerate([("before","0.5.6   原版"),("aerial","0.5.7   新版")]):
    trace=json.loads((p/(name+".json")).read_text())
    assert len(trace)==121 and trace[0][1:3]==[52,0]
    assert all(abs(row[0]-33.2-j*.5)<.11 and row[5]==0 for j,row in enumerate(trace))
    args+=["-i",str(p/(name+".mp4"))]
    filters.append(f"[{i}:v]crop=360:320:242:36,scale=540:480:flags=lanczos,drawtext=fontfile=/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc:text='{caption}':x=16:y=16:fontsize=22:fontcolor=white:box=1:boxcolor=0x114342@0.95:boxborderw=7[{name}]")
filters.append("[before][aerial]vstack=inputs=2[out]")
subprocess.run(["ffmpeg","-loglevel","error","-y",*args,"-filter_complex",";".join(filters),"-map","[out]","-c:v","libx264","-threads","2","-crf","19","-pix_fmt","yuv420p","-movflags","faststart",str(p/"compare.mp4")],check=True)
