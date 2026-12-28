"""Build an offline review copy using the touch run and its actual screenshots."""
import base64
import html
from pathlib import Path
import sys

root, destination = map(Path, sys.argv[1:3])
version = sys.argv[3]
groups = {14: '刺激', 18: '家庭', 23: '水上', 27: '沉浸', 31: '商業與服務'}
lines = (root / 'touch.log').read_text().splitlines()
assert lines[-1] == 'mixed 155'
rows = [line.split()[:3] for line in lines if 'built linked reloaded removed' in line]
assert [int(row[0]) for row in rows] == list(range(14, 38))


def picture(key, label, folder='views'):
    data = base64.b64encode((root/folder/f'{key}.jpg').read_bytes()).decode()
    return f'<figure><img loading="lazy" alt="{label}" src="data:image/jpeg;base64,{data}"><figcaption>{label}</figcaption></figure>'


parts = ['''<!doctype html><html lang="zh-Hant"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta charset="utf-8"><title>夢境樂園｜遊園圖集</title>
<style>
body{max-width:980px;margin:auto;padding:18px;background:#faf5e9;color:#133f41;font:16px/1.6 system-ui}
img{width:100%;display:block;border-radius:10px}figure{margin:10px 0}figcaption{font-size:14px;margin-top:6px}
section{padding:14px;background:white;border-radius:18px;margin:18px 0}h1,h2,h3{margin:.4em 0;line-height:1.25}
h2{margin-top:2em}nav{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0}a,summary{color:#09695b;font-weight:bold}
nav a{border:1px solid;border-radius:24px;padding:6px 14px;text-decoration:none}summary{cursor:pointer;padding:10px 0}
small{color:#9e431d;font-weight:bold}span{float:right}
</style><body id="top"><small>DREAMSCAPE PARKS · '''+html.escape(version)+'''</small><h1>夢境樂園｜24 款設施</h1>
<p>Chromium 觸控模擬實拍。點選類別跳到設施，展開遊具下方的「第一人稱」查看乘坐視角。畫面來自雲端軟體渲染，未測 iPhone。</p>''',
'<nav>'+''.join(f'<a href="#g{i}">{g}</a>' for i,g in groups.items())+'</nav>',
picture('mixed','混合園區 · 155 人')]
for key, name, price in rows:
    i = int(key)
    name = html.escape(name)
    if i in groups:
        parts.append(f'<h2 id="g{i}">{groups[i]}</h2>')
    parts.append(f'<section><small>{i-13:02} / 24</small><h3><span>{html.escape(price)}</span>{name}</h3>')
    parts.append(picture(f'park{i}',name+' · 建造後'))
    for prefix, label in [('fp','第一人稱'),('night','夜景')]:
        if (prefix=='fp' and i<31) or (prefix=='night' and (root/'views'/f'night{i}.jpg').is_file()):
            parts.append(f'<details><summary>{label}</summary>'+picture(f'{prefix}{i}',name+' · '+label)+'</details>')
    if i>=31 and (root/f'{i}.jpg').is_file() and (root/f'{i}-wide.jpg').is_file():
        parts.append('<details><summary>滿載服務與店面近拍</summary>'+picture(f'{i}-wide',name+' · 外觀','.')+picture(i,name+' · 服務中','.')+'</details>')
    parts.append('<a href="#top">回到分類</a></section>')
destination.write_text(''.join(parts)+'</body></html>')
