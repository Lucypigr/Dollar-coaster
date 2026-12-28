"""Caption two 49-frame first-person takes and time-compress the isolated game effects."""
import json
import math
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

source, output = map(Path, sys.argv[1:3])
version = sys.argv[3]
font = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
with TemporaryDirectory() as tmp:
    folder = Path(tmp)
    inputs, filters = [], []
    for i, (k, title) in enumerate([(27, "午夜鐘樓"), (29, "月兔追月")]):
        clip = source / f"Dreamscape-{version}-tour-{k}.mp4"
        scene = json.loads((Path(sys.argv[4]) / f"queue{k}.json").read_text())
        ride = scene['items'][-1]
        assert ride['k'] == k
        cycle = ride['cycle']
        probe = subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0',
            '-show_entries','stream=nb_frames,duration','-of','json',str(clip)])
        stream = json.loads(probe)['streams'][0]
        assert int(stream['nb_frames']) == 49 and float(stream['duration']) == 12.25
        # The game passes distance zero for first-person rides.
        link = folder / clip.name
        link.symlink_to(clip.resolve())
        Path(str(link)+'.json').write_text(json.dumps(dict(k=k,cycle=cycle,dwell=0,distances=[0]*(cycle*2))))
        take = folder / f"{k}.mp4"
        subprocess.run([sys.executable,'tools/motor-render.py',str(link),str(take)],check=True)
        inputs += ['-i',str(take)]
        speed = math.sqrt(cycle/12)
        filters += [
            f"[{i}:v]pad=844:456:0:0:color=0x10223a,"
            f"drawtext=fontfile={font}:text='0{i+1}  /  02':x=26:y=412:fontsize=21:fontcolor=0xffcc70,"
            f"drawtext=fontfile={font}:text='{title}':x=150:y=407:fontsize=27:fontcolor=white,"
            f"drawtext=fontfile={font}:text='第一人稱   ·   {cycle} 秒週期縮時':x=w-tw-24:y=411:fontsize=20:fontcolor=0x99dace[v{i}]",
            f"[{i}:a]atempo={speed},atempo={speed},afade=t=out:st=11.8:d=0.2,apad,atrim=duration=12.25[a{i}]"
        ]
    filters.append('[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]')
    subprocess.run(['ffmpeg','-y','-loglevel','error',*inputs,'-filter_complex',';'.join(filters),
        '-map','[v]','-map','[a]','-c:a','aac','-b:a','128k','-c:v','libx264','-crf','18',
        '-pix_fmt','yuv420p','-movflags','+faststart',str(output)],check=True)
