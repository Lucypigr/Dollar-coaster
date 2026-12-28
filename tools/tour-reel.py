"""Package all 17 game captures with a separate caption rail and chapter marks."""
import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

source, destination, log = map(Path, sys.argv[1:4])
version = sys.argv[4]
names = {int(row.split()[0]): row.split()[1] for row in log.read_text().splitlines()
         if 'built linked reloaded removed' in row}
font = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
duration = 6250
with TemporaryDirectory() as tmp:
    folder = Path(tmp)
    manifest = []
    marks = [';FFMETADATA1']
    for i, k in enumerate(range(14, 31)):
        mp4 = source / f'Dreamscape-{version}-tour-{k}.mp4'
        title = names[k]
        assert all(x not in title for x in ("'", ":", "%", "\\"))
        manifest.append(f"file '{mp4.resolve()}'")
        start = i * duration
        marks.extend(['[CHAPTER]', 'TIMEBASE=1/1000', f'START={start}',
                      f'END={start + duration}', f'title={title}'])
    listing = folder / 'list.txt'
    listing.write_text('\n'.join(manifest)+'\n')
    metadata = folder / 'marks.txt'
    metadata.write_text('\n'.join(marks)+'\n')
    filters = ['pad=844:456:0:0:color=0x0d3034']
    for i, k in enumerate(range(14, 31)):
        when = f"enable='between(n,{25*i},{25*i+24})'"
        filters.append(f"drawtext=fontfile={font}:text='{i+1:02} / 17':x=22:y=411:fontsize=23:fontcolor=0xfbd072:{when}")
        filters.append(f"drawtext=fontfile={font}:text='{names[k]}':x=133:y=409:fontsize=26:fontcolor=white:{when}")
    filters.append(f"drawtext=fontfile={font}:text='第一人稱   ·   週期取樣快轉':x=w-tw-23:y=413:fontsize=18:fontcolor=0xb0e8da")
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',str(listing),
                    '-i',str(metadata),'-map','0:v','-map_chapters','1','-vf',','.join(filters),
                    '-pix_fmt','yuv420p','-c:v','libx264','-threads','2','-crf','18',
                    '-movflags','+faststart',str(destination)],check=True)
    probe = json.loads(subprocess.check_output(['ffprobe','-loglevel','error','-show_chapters',
                      '-show_streams','-of','json',str(destination)]))
    stream = probe['streams'][0]
    assert len(probe['chapters'])==17 and int(stream['nb_frames'])==425
    assert abs(float(stream['duration'])-106.25)<.01
    print(stream['duration'],stream['nb_frames'],len(probe['chapters']))
