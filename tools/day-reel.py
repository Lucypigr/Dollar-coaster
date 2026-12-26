"""Join original frames, labelling the observed scenario in the bottom left."""
from pathlib import Path
import subprocess, sys, json
source, target = map(Path, sys.argv[1:3])
labels = dict(walk="散步與觀景", chat="朋友相遇", food="排隊、點餐與飲用", wc="洗手間", bench="長椅休息", cross="雙向交會", ride="排隊與平穩乘坐", sick="低耐受度・暈眩、嘔吐與恢復")
args, filters = [], []
for i, (name, text) in enumerate(labels.items()):
    video = source / (name + ".mp4")
    args.extend(["-i",str(video)])
    trace = json.loads(video.with_suffix(".json").read_text())
    assert all(not f["gl"] for f in trace)
    if name == "sick":
        assert any(f["action"] == "retch" for f in trace) and trace[-1]["health"] == 0
    filters.append(f"[{i}:v]drawtext=fontfile=/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc:text='{i+1:02}   {text}':x=19:y=349:fontsize=16:fontcolor=white:box=1:boxcolor=0x113137@0.93:boxborderw=8[v{i}]")
filters.append("".join(f"[v{i}]" for i in range(len(labels)))+f"concat=n={len(labels)}:v=1:a=0,scale=out_range=tv,format=yuv420p[out]")
subprocess.run(["ffmpeg","-v","error","-y","-filter_complex_threads","1",*args,"-filter_complex",";".join(filters),"-map","[out]","-c:v","libx264","-threads","2","-crf","24","-color_range","tv","-pix_fmt","yuv420p","-movflags","faststart",str(target)],check=True)
