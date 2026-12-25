"""Write a self-contained screenshot gallery, with no network dependencies."""
from pathlib import Path
from base64 import b64encode
import sys
root=Path('docs/evidence')
html="""<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>晴灣島｜遊戲實測</title>
<style>
body{margin:0 auto;max-width:1060px;background:#f8f4ea;color:#143f40;padding:4vw;font:16px/1.65 system-ui}
h1{font-size:clamp(28px,6vw,53px);margin:.3em 0;letter-spacing:.03em}b{font-size:13px;letter-spacing:.18em;color:#a43c20}
h2{margin-top:2em;font-size:22px}p{max-width:46em;margin:.4em 0 1.2em}
img{display:block;max-width:100%;max-height:78vh;margin:0 auto;border-radius:12px}
figure{margin:0}button{font:inherit;padding:.42em 1em;margin:0 .5em .8em 0;border:1px solid #17494a;border-radius:1.4em;color:#134a4a;background:none;cursor:pointer}
button[aria-pressed=true]{background:#17494a;color:white}
img[hidden]{display:none}section{border-top:1px solid #c1c8b8;margin-top:2.4rem}
</style><b>DREAMSCAPE PARKS　/　0.3</b><h1>晴灣島實測圖集</h1>
<p>乘降、最新搭乘視角與效能屬 0.3，其他歷史對照取自 0.2。以下均為 Chromium 輸出的遊戲畫面。按圖上方的選項切換比較。行動裝置尺寸使用觸控模擬，尚未在 iPhone 實機驗證。</p>"""
def group(title,note,images):
    global html
    html+=f'<section><h2>{title}</h2><p>{note}</p>'
    for i,(name,path) in enumerate(images):
        html+=f'<button aria-pressed="{str(i==0).lower()}">{name}</button>'
    for i,(name,path) in enumerate(images):
        data=b64encode((root/(path+'.jpg')).read_bytes()).decode()
        hide=' hidden' if i else ''
        html+=f'<img alt="{name}"{hide} src="data:image/jpeg;base64,{data}">'
    html+='</section>'
group('從排隊到離場','同一批乘客在上車期間閉園、存檔並重新讀取。點擊下列選項比較各階段。',[('排隊','v03/waiting'),('上車','v03/boarding'),('開始運轉','v03/running'),('乘坐','v03/riders'),('下車','v03/leaving'),('離場','v03/exited')])
group('晴灣島的一天','切換光照，檢查設施與步道的辨識度。', [('白天','v02/day'),('黃昏','v02/dusk'),('夜間','v02/night')])
group('從空地建造星環飛車','編輯節點後完成試車。兩張乘坐畫面拍自同一趟車。',[('編輯軌道','v02/build'),('離站','v02/ride'),('行進','v02/ride2')])
group('六種搭乘視角','觸控選取設施，進入實際運轉的座位鏡頭。', [(name,'v03/seat'+str(i)) for i,name in enumerate(['星環飛車','晨曦之輪','月桂木馬','極光塔','潮汐飛椅','星河海盜船'],1)])
group('摩天輪視野調整','左圖與右圖的吊艙位置不同，僅供觀察輪框相對於鏡頭的位置。',[('修正前','v02/wheel-before'),('高空視野','v02/seat2')])
group('第一人稱漫遊','由入口走入園區，轉身觀察遊客。',[('入口','v02/walk'),('步行 A','v02/guests'),('步行 B','v02/guests2')])
group('入口拱廊的間接光','比較柱身和拱頂內緣。兩張圖的遊客位置及資金會隨時間變動。',[('關閉烘焙','v02/unlit'),('開啟烘焙','v02/gate')])
group('拆除後的光影','左側木馬拆除後，原位置回復草地，飛車與車站留在原地。',[('拆除前','v02/before'),('拆除後','v02/after')])
group('手機觸控模擬','橫向檢查百人園區，直向開啟建造面板。',[('橫向','v02/mobile'),('直向','v02/portrait')])
group('本機效能','此圖由 Chromium 軟體渲染取得，實體 iPhone 仍待驗證。',[('量測結果','v03/metrics03')])
html+="""<script>document.querySelectorAll('section').forEach(s=>{let buttons=s.querySelectorAll('button'),images=s.querySelectorAll('img');buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach((v,j)=>{v.setAttribute('aria-pressed',String(i===j));images[j].hidden=i!==j})})})</script></html>"""
Path(sys.argv[1]).write_text(html)
