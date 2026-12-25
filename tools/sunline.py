"""Pack reviewed captures for offline comparison without a CDN."""
from pathlib import Path
import base64,sys
root=Path("docs/evidence/v04")
def data(path,mime="image/jpeg"):
    return "data:"+mime+";base64,"+base64.b64encode(path.read_bytes()).decode()
def jpg(name):
    if name.endswith(".png"):return data(root/name,"image/png")
    return data(root/(name+".jpg"))
body="""<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><link rel="icon" href="data:,"><title>夢境樂園 ｜ Sunline 04</title>
<style>
*{box-sizing:border-box}html{background:#0c282d;color:#f7ecd5;font:16px/1.7 system-ui,sans-serif}body{margin:0 auto;width:min(1190px,94%);padding:2.5em 0 5em}
small{letter-spacing:.19em;color:#efbd71;font:600 12px system-ui}h1{font:normal clamp(45px,8.4vw,100px)/1 Georgia,serif;letter-spacing:-.04em;margin:.18em 0 .2em}h2{font-size:clamp(21px,3.2vw,34px);margin:0}p{max-width:57em;margin:.3em 0 1em;color:#b7cfc8}
section{margin-top:2.8em;padding-top:1.4em;border-top:1px solid #42625f}
button{color:inherit;border-radius:24px;border:1px solid #7b9f98;background:none;font:inherit;min-height:44px;padding:.36em 1em;margin:0 6px 10px 0;cursor:pointer}
button[aria-pressed=true]{background:#ffda93;color:#103137;border-color:#ffda93}button:focus-visible,input:focus-visible{outline:3px solid #fff}
img{display:block;width:100%;height:auto;border-radius:6px}img[hidden]{display:none}.pair{position:relative;overflow:hidden}.pair img+img{position:absolute;inset:0;clip-path:inset(0 0 0 var(--pct,50%))}
.pair:after{content:"";position:absolute;inset:0 auto 0 var(--pct,50%);width:2px;background:#ffdf98;pointer-events:none}
input{width:100%;height:32px;margin:0;accent-color:#ffcf83;cursor:ew-resize}label{display:flex;justify-content:space-between;color:#ffce85;font-size:14px;margin-top:.6em}
summary{color:#ffda93;cursor:pointer;padding:1em 0}details{margin-top:1em}a{color:#ffda93}
</style><header><small>DREAMSCAPE PARKS　 /　 VISUAL REVIEW 04</small><h1>Sunline</h1><h2>晴灣島　·　海岸長廊</h2>
<p>0.4 美術候選　／　Chromium 實際渲染　／　尚待驗收</p><p>此頁整合各輪試玩。全景、漫遊及搬移拍攝後曾細修旗幟與欄杆，極光塔及飛椅已補拍。</p></header>"""
def pair(title,note,left,right,choices):
    global body
    body+=f'<section><h2>{title}</h2><p>{note}</p>'
    for i,(label,a,b) in enumerate(choices):
        body+=f'<button aria-pressed="{str(i==0).lower()}">{label}</button>'
    for i,(label,a,b) in enumerate(choices):
        hide=" hidden" if i else ""
        body+=f'<div class="pair"{hide}><img src="{jpg(a)}" alt="{left} {label}"><img src="{jpg(b)}" alt="{right} {label}"></div>'
    body+=f'<label><span>{left}</span><span>{right}</span></label><input type="range" value="50" aria-label="{title}左右比較"></section>'
def strip(title,note,items):
    global body
    body+=f'<section><h2>{title}</h2><p>{note}</p>'
    for i,(label,name) in enumerate(items):
        body+=f'<button aria-pressed="{str(i==0).lower()}">{label}</button>'
    for i,(label,name) in enumerate(items):
        hide=" hidden" if i else ""
        body+=f'<img src="{jpg(name)}" alt="{label}"{hide}>'
    body+='</section>'
if "--0457" in sys.argv:
    root=Path("docs/evidence/v0457")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.57　／　月桂木馬與潮汐飛椅</p><p>旋轉篷布加入月桂枝、卷浪與羅盤繡紋。飛椅篷架抬高 1.1 公尺，讓吊桿轉軸能在篷下擺動。比較圖取自同一組遊戲鏡位。</p></header>"""
    for k,title in [(3,'月桂木馬'),(5,'潮汐飛椅')]:
        views=[('外側','edge-0'),('俯視','roof-0'),('乘坐','seat-0'),('黃昏','edge-1'),('夜晚','edge-2')]
        pair(title,'選擇視角再拖動滑桿。乘坐畫面使用座位鏡頭，飛椅朝外看到園景。','0.4.56','0.4.57',[(label,f'base457/{k}-{suffix}-380.png',f'woven/{k}-{suffix}-380.png') for label,suffix in views])
        body+=f'<p>模擬週期的 36% 到 42%，13 張連續實際渲染依模擬時間播放。影片不代表手機實測幀率。</p><video controls muted loop playsinline style="width:100%" src="{data(root/f"rotor{k}.mp4","video/mp4")}"></video>'
    strip('觸控搭乘','從示範園選擇設施後實際點按搭乘。',[('木馬上車','riders/board3'),('木馬乘坐','riders/seat3'),('飛椅上車','riders/board5'),('飛椅乘坐','riders/seat5')])
    strip('本機試玩','由入口走入園內，檢查直向與橫向操作。',[('園內','inside'),('入口','first'),('直向','portrait'),('開園','live-park'),('選單','live-menu')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0456" in sys.argv:
    root=Path("docs/evidence/v0456")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.56　／　晴灣島・固定鏡頭繪製</p><p>120 名遊客，四種視角。比較同一畫面中啟用與停用重複物件背面剔除的差異。這次的目標是保留相同畫面，同時減少送出的三角形。</p></header>"""
    pair('石拱門間接光','同一鏡位只切換第二組 UV 的間接光強度。注意柱頭下緣和拱圈內側，夜間差異較小。','關閉','開啟',[(t,'gi/'+k+'-off.png','gi/'+k+'-on.png') for t,k in [('白天','day'),('黃昏','dusk'),('夜間','night')]])
    pair('固定鏡頭','滑動分界檢查細小欄杆、路燈、店面與座椅。','完整索引','略過所有實例都背對鏡頭的面',[(label,name+'-old.png',name+'-new.png') for label,name in [('近景','close'),('全園','park'),('黃昏','dusk'),('夜間','night')]])
    strip('本機部署包','一般操作與活動人群量測。',[('園內','inside'),('入口','first'),('直向','portrait'),('開園','live-park'),('選單','live-menu'),('效能','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0455" in sys.argv:
    root=Path("docs/evidence/v0455")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.55　／　晴灣島・步道施工預覽</p><p>看畫面中央的轉角。加上右側步道時，原本的轉角在確認前就會改成丁字路口，並展開羅盤花磚。近景使用固定測試鏡位。</p></header>"""
    pair('同一個路口','拖動分界線，檢查中央圖案和兩側嵌邊。','0.4.54','0.4.55',[('施工預覽','before/draft','road/draft'),('確認完工','before/built','road/built')])
    strip('施工操作','一般管理視角，重疊位置使用紅框提示。',[('預覽','road/pending'),('重疊','road/blocked'),('取消','road/cancelled'),('完工','road/tee'),('拆除','road/corner'),('復原','road/restored'),('讀檔','road/loaded')])
    strip('本機部署包','實際漫遊與百人園區測量。',[('園內','inside'),('入口','first'),('直向','portrait'),('開園','live-park'),('選單','live-menu'),('效能','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0454" in sys.argv:
    import json
    root=Path("docs/evidence/v0454")
    report=json.loads((root/"comparison.json").read_text())
    assert all(report["v54"][k+"PngIdentical"] for k in ("load","add"))
    body=body.split('<p>0.4 美術')[0]+f"""<p>0.4.54　／　晴灣島・道路編輯</p><p>固定 120 名遊客，交替鋪設和拆除同一格共 30 次。編輯程式處理時間的中位數從 {report['v53']['editMs']} 毫秒降至 {report['v54']['editMs']} 毫秒。這項數據不包括繪製時間，無法推算手機幀率。</p></header>"""
    pair('新舊版本','載入與第一次鋪路的兩組 PNG 完全相同。拖動分界可檢查遊客、設施與陰影。','0.4.53','0.4.54',[(t,'v53/'+k+'.png','v54/'+k+'.png') for t,k in [('載入','load'),('新增一格','add')]])
    strip('道路編輯','新局鋪成丁字，拆除東側一格後復原，再重新載入。',[('鋪路','road/tee'),('拆除','road/corner'),('復原','road/restored'),('讀檔','road/loaded')])
    strip('本機部署包','觸控與漫遊操作，另測活動人群。',[('園內','inside'),('入口','first'),('直向','portrait'),('開園','live-park'),('選單','live-menu'),('效能','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0453" in sys.argv:
    import json
    root=Path("docs/evidence/v0453")
    old,new=[json.loads((root/k/'poses.json').read_text()) for k in ('before','after')]
    assert len(old)==len(new)==11
    for a,b in zip(old,new):
        assert all(a[k]==b[k] for k in ['name','cam','time'])
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.53　／　晴灣島・花磚大道</p><p>從拱門向園內走，沿著菱形嵌邊找到第一個十字路口。拖動分界比較兩版路面。</p></header>"""
    for title,note,items in [
        ('入口與主街','比較門檻、側邊磚縫和交會處的八角星。',[('園內','entry'),('門檻','joint'),('路緣','edge'),('十字路口','cross')]),
        ('街廓形狀','載入相同的測試存檔，觀察內彎、轉角、廣場邊界與盡頭。',[('彎道','bend'),('丁字路口','tee'),('廣場','plaza'),('盡頭','end')]),
        ('三個時段','示範園的俯視日景及黃昏、夜晚近景。',[('白天','wide'),('黃昏','dusk'),('夜晚','night')])]:
        pair(title,note,'0.4.52','0.4.53',[(t,'before/'+k+'.png','after/'+k+'.png') for t,k in items])
    strip('道路編輯','從新局鋪出丁字路口，拆除一格後復原，再讀取剛才的存檔。',[('鋪路','road/tee'),('拆除','road/corner'),('復原','road/restored'),('讀檔','road/loaded')])
    strip('本機部署包','模擬觸控、漫遊與軟體渲染測試。',[('園內','inside'),('入口','first'),('直向','portrait'),('開園','live-park'),('選單','live-menu'),('效能','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0452" in sys.argv:
    import json
    root=Path("docs/evidence/v0452")
    old,new=[json.loads((root/k/'poses.json').read_text()) for k in ('before','after')]
    assert len(old)==len(new)==10
    for a,b in zip(old,new):
        assert all(a[k]==b[k] for k in ['name','cam','time'])
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.52　／　晴灣島・羅盤步道</p><p>從入口沿著星紋嵌邊走向石拱門。選擇鏡位後拖動分界，左側為 0.4.51，右側為 0.4.52。</p></header>"""
    for title,note,items in [
        ('步道近景','比較中央的八角羅盤、兩側路緣和園內步道接縫。',[('鋪面','step'),('路緣','edge'),('接縫','joint'),('俯視','plan')]),
        ('地形改動','兩組合成存檔分別將步道外端升高四公尺或下挖兩公尺。',[('升高','rise'),('下挖','cut')]),
        ('穿過拱門','在白天、黃昏及夜間觀察入口。',[('入口','entry'),('回望','return'),('黃昏','dusk'),('夜晚','night')])]:
        pair(title,note,'0.4.51','0.4.52',[(t,'before/'+k+'.png','after/'+k+'.png') for t,k in items])
    pair('漫遊視線','拖動分界比較自由漫遊的返回按鍵位置。','置中','右下角',[('入口','centred','first')])
    strip('本機部署包','直向與橫向觸控、穿越拱門與管理模式量測。',[('園內','inside'),('直向','portrait'),('開園','live-park'),('選單','live-menu'),('效能','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0451" in sys.argv:
    import json
    root=Path("docs/evidence/v0451")
    old,new=[json.loads((root/k/'poses.json').read_text()) for k in ('before','after')]
    assert len(old)==len(new)==8
    for a,b in zip(old,new):
        assert all(a[k]==b[k] for k in ['name','cam','time'])
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.51　／　晴灣島・星紋門廊</p><p>拖動分界，比較石柱旁的接縫、釉面磚與黃銅扇形欄杆。左側為 0.4.50，右側為 0.4.51。</p></header>"""
    for title,note,items in [
        ('入口近景','從石拱門走向兩側，查看柱腳、扶手和扇形花飾。',[('柱燈','post'),('園內','reverse'),('側視','along'),('遠景','wide')]),
        ('三個時段','柱燈在黃昏亮起。夜間近景可查看燈罩和燈座的銜接。',[('入口','entry'),('黃昏','dusk'),('夜間','night'),('柱頭','brass')])]:
        pair(title,note,'0.4.50','0.4.51',[(t,'before/'+k+'.png','after/'+k+'.png') for t,k in items])
    body+=f'<h2>往返圍牆</h2><p>由園內距牆 23 公尺前進到 15 公尺再返回。固定時鐘，每公尺取樣一張，以每秒 5 張播放。觀察柱身深色飾板與扇形欄杆。這段影片僅供比較模型細節。</p><video controls muted playsinline loop style="width:100%" src="{data(root/"travel.mp4","video/mp4")}"></video>'
    strip('本機部署包','觸控開園、漫遊、返回管理及軟體渲染量測。',[('漫遊','first'),('開園','live-park'),('選單','live-menu'),('效能','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0449" in sys.argv:
    root=Path("docs/evidence/v0449")
    assert (root/'before/poses.json').read_bytes()==(root/'after/poses.json').read_bytes()
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.49　／　極光塔・上下客</p><p>觀察鞋底踏上五階木梯、穿過月台，再走到座位的過程。左側為舊版 0.4.48，右側為新版 0.4.49。</p></header>"""
    body+=f'<h2>往返站台</h2><p>固定鏡頭與模擬時鐘，單人示範。上車和離站各取 21 張，每 0.2 秒一張，以每秒 5 張播放。遊戲效能另測。</p><video controls muted playsinline loop style="width:100%" src="{data(root/"station.mp4","video/mp4")}"></video>'
    for way,title in [('enter','進站'),('exit','離站')]:
        pair(title,'選擇時間點，拖動下方滑桿比較。','0.4.48','0.4.49',[(f'{i/5:.1f} 秒',f'before/{way}-{i:02d}',f'after/{way}-{i:02d}') for i in (0,4,7,9,13,16,19)])
    strip('觸控搭乘','示範園選取極光塔後搭乘，升高後返回管理。',[('登乘','ride/board4'),('高處','ride/summit4'),('運轉','ride/seat4')])
    strip('管理畫面','軟體渲染與觸控模擬。',[('開園','live-park'),('選單','live-menu'),('效能','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0448" in sys.argv:
    import json
    root=Path("docs/evidence/v0448")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.48　／　極光塔・升降承載環</p><p>從下方看兩側滑靴沿著銀色導軌升降。六個座位與中央塔柱之間保留空間。拖曳分界比較相同高度的兩版模型。</p></header>"""
    old,new=[json.loads((root/k/'poses.json').read_text()) for k in ('base','revised')]
    assert old[0]['name']==new[0]['name']=='warmup'
    old,new=old[1:],new[1:]
    assert len(old)==len(new)==11
    for a,b in zip(old,new):
        assert all(a[k]==b[k] for k in ['name','cam','f','height','calls'])
    for title,note,views in [
        ('承載環','井架穿過中央開口。底部有環狀補強、座椅下方的肋板和兩側導靴。',[('下方','under'),('導軌','rail'),('俯瞰','top'),('側面','oblique')]),
        ('搭乘區','比較椅背、檢修蓋和腳下的防滑踏條。',[('座位','platform'),('起點','landing'),('下降','drop'),('回站','return')]),
        ('全塔與夜景','燈罩與光點共用塔柱和塔冠上的定位。',[('黃昏','dusk'),('夜間','night'),('遠景','far')])]:
        pair(title,note,'0.4.47','0.4.48',[(t,'base/'+k+'.png','revised/'+k+'.png') for t,k in views])
    body+=f'<h2>升降追蹤</h2><p>相機跟著升降台移動。運轉段每 0.4 秒取樣一次，共 41 張，以每秒 5 張播放。畫面約為兩倍速。</p><video controls muted playsinline loop style="width:100%" src="{data(root/"lift.mp4","video/mp4")}"></video>'
    strip('觸控搭乘','示範園選取極光塔後搭乘，升高後返回管理。',[('登乘','ride/board4'),('高處','ride/summit4'),('運轉','ride/seat4')])
    strip('管理畫面','軟體渲染與觸控模擬。',[('開園','live-park'),('選單','live-menu'),('效能','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0447" in sys.argv:
    import json
    root=Path("docs/evidence/v0447")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.47　／　晴灣島・海風與雲隙</p><p>從入口抬頭看雲影明暗，再從高處觀察遠山上方的雲層。拖動分界看同一時刻的兩版天空。左側 0.4.46，右側 0.4.47。</p></header>"""
    old,new=[json.loads((root/k/'sky.json').read_text()) for k in ('old','new')]
    assert old==new and len(old)==12
    phases=[('白天','day'),('黃昏','dusk'),('夜間','night')]
    for t,k in phases:
        pair(t,'視角與時間固定，最後一張為山嶺視角經過 60 秒。','0.4.46','0.4.47',[(title,'old/'+k+'-'+key+'.png','new/'+k+'-'+key+'.png') for title,key in [('入口','gate'),('山嶺','cross'),('迎光','sun'),('一分鐘後','drift')]])
    body+=f'<h2>黃昏縮時</h2><p>遊戲內每兩秒取一張，共 31 張，以每秒 6 張播放。影片為 12 倍速。</p><video controls muted playsinline loop style="width:100%" src="{data(root/"drift"/"wind.mp4","video/mp4")}"></video>'
    for key,i in [('cross',0),('drift',30)]:
        assert (root/'new'/('dusk-'+key+'.png')).read_bytes()==(root/'drift'/f'wind{i:02d}.png').read_bytes()
    strip('座位視角','六座設施在固定運轉時間的鏡頭。',[(t,'seats/ride-'+k+'.png') for t,k in [('飛車','coaster'),('摩天輪','wheel'),('木馬','side'),('極光塔','tower'),('飛椅','swing'),('海盜船','boat')]])
    strip('極光塔','從示範園觸控選取設施並搭乘。',[('登乘','tower/board4'),('升高','tower/summit4'),('運轉','tower/seat4')])
    strip('管理畫面','軟體渲染與觸控模擬。',[('開園','live-park'),('選單','live-menu'),('效能','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0446" in sys.argv:
    import json
    root=Path("docs/evidence/v0446")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.46　／　晴灣島・全園投影</p><p>本次保留原畫面，減少固定模型送往陰影貼圖的三角形。白天由 222,564 降至 182,514，黃昏與夜間分別降至 183,535 與 182,835。下方以同一遊戲時間與鏡位核對。</p></header>"""
    for folder in ['trial','high']:
        checks=json.loads((root/folder/'checks.json').read_text())
        assert len(checks)==9 and not any(x['changed'] for x in checks)
    old,new=[json.loads((root/folder/'poses.json').read_text()) for folder in ('old','new')]
    assert len(old)==len(new)==15
    for row,current in zip(old,new):
        assert all(row[k]==current[k] for k in ('name','time','cam'))
        delta=tuple(current[k]-row[k] for k in ('calls','triangles'))
        if delta!=(0,0):print(row['name'],'draw and triangle delta',delta)
        filename=row['name']+'.png'
        assert (root/'old'/filename).read_bytes()==(root/'new'/filename).read_bytes(),filename
    phases=[('白天','day'),('黃昏','dusk'),('夜間','night')]
    for _,name in phases:
        for i in (2,4):
            assert (root/'before'/f'{name}{i}.png').read_bytes()==(root/'trial'/f'{name}{i}.png').read_bytes()
    pair('百人園區','固定 120 名遊客，三個時段各兩張原始 PNG 逐位元組相同。','0.4.45','0.4.46',[(t,'before/'+k+'4.png','trial/'+k+'4.png') for t,k in phases])
    seats=[('雲霄飛車','coaster'),('摩天輪','wheel'),('旋轉木馬','side'),('自由落體','tower'),('飛椅','swing'),('海盜船','boat')]
    for prefix,title in [('', '近景'),('ride-', '座位視角')]:
        pair(title,'固定時間與攝影機的遊戲渲染。','0.4.45','0.4.46',[(t,'old/'+prefix+k+'.png','new/'+prefix+k+'.png') for t,k in seats])
    strip('本機管理畫面','Chromium 軟體渲染。',[('開園','live-park'),('選單','live-menu'),('效能','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0445" in sys.argv:
    import json
    root=Path("docs/evidence/v0445")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.45　／　晨曦之輪・上階與下階</p><p>左側 0.4.44，右側 0.4.45。影片取自遊戲實際渲染，每段 17 個時刻，以每秒 5 張慢放。影片播放速度不代表遊戲幀率。</p></header>"""
    old,new=[json.loads((root/k/'poses.json').read_text()) for k in ('before','after')]
    assert len(old)==34 and old==new
    for direction,label in [('enter','上階'),('exit','下階')]:
        body+=f'<h2 style="margin-top:1.6em">{label}慢放</h2><video playsinline muted loop controls style="width:100%;border-radius:6px" src="{data(root/(direction+".mp4"),"video/mp4")}"></video>'
        pair(label+'定格','選擇時間點，向左拉看新版。','0.4.44','0.4.45',[(str(i+1),'before/'+direction+'-%02d'%i,'after/'+direction+'-%02d'%i) for i in (0,3,6,9,12,16)])
    old,new=[json.loads((root/(k+'.json')).read_text()) for k in ('baseline','contact')]
    def total(rows,k):return sum(r[k] for r in rows)
    assert total(old,'frames')==total(new,'frames')==total(new,'contacts')
    body+=f"""<h2 style="margin-top:2em">鞋底間距</h2><p>在上階、三種出口下階及兩個觀看距離共取樣 {total(new,'frames'):,} 次。鞋底深入踏面超過 5 毫米的取樣由 {total(old,'buried')} 次降到 {total(new,'buried')} 次。雙腳同時離地超過 2 公分的取樣由 {total(old,'air'):,} 次降到 {total(new,'air')} 次。資料涵蓋直梯區段。</p>"""
    strip('搭乘驗證','以觸控從示範園選取晨曦之輪。',[('登車','rides/board2'),('升空','rides/seat2')])
    strip('本機管理畫面','Chromium 軟體渲染。',[('開園','live-park'),('選單','live-menu'),('效能','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0444" in sys.argv:
    import json
    root=Path("docs/evidence/v0444")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.44　／　晨曦之輪・登乘平台</p><p>向左拖動看新版，向右看舊版。從階梯前方、扶手旁和第一席觀察平台。</p></header>"""
    for left,right,count in [('old','final',15),('before','after',6),('control','after',6),('reference','roof-new',7)]:
        a,b=[json.loads((root/k/'poses.json').read_text()) for k in (left,right)]
        assert len(a)==len(b)==count
        for x,y in zip(a,b):
            assert all(x[k]==y[k] for k in ('name','cam','time'))
            name=x['name']+'.png'
            if left in ('control','reference'):
                assert (root/left/name).read_bytes()==(root/right/name).read_bytes()
                assert x['triangles']>y['triangles']
                if x['name']=='ride-wheel':
                    savings=f"第一席升空畫面從 {x['triangles']:,} 降到 {y['triangles']:,} 個三角形，繪製次數從 {x['calls']} 降到 {y['calls']}。"
            if left=='before':
                assert (root/left/name).read_bytes()!=(root/right/name).read_bytes()
    def platform_pair(title,note,choices):
        pair(title,note,'0.4.43','0.4.44',[(label,'before/'+key+'.png','after/'+key+'.png') for label,key in choices])
    platform_pair('登乘平台','木板、黃銅收邊、止滑條和扇形欄杆。',[('正面','stairs'),('側面','sidewalk'),('扶手','rail'),('第一席','ride-dock')])
    platform_pair('不同時段','兩側柱燈沿用園區照明。',[('白天','sidewalk'),('黃昏','dusk'),('夜間','night')])
    strip('踏階檢視','使用遊戲乘客模型和上車時序，分別取樣四個高度。',[(str(i+1)+' 階','steps/step'+str(i)+'.png') for i in range(4)])
    strip('實際搭乘','由示範園點選晨曦之輪後搭乘。',[('登車','rides/board2'),('升空','rides/seat2')])
    strip('吊艙剔除驗證','同版本開關鏡頭外吊艙剔除，13 組固定畫面相同。'+savings,[('升空','roof-new/ride-wheel.png'),('頂篷','roof-new/pivot.png'),('夜間','roof-new/night.png')])
    strip('本機驗證','Chromium 軟體渲染。',[('開園','live-park'),('選單','live-menu'),('效能','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0443" in sys.argv:
    import json
    root=Path("docs/evidence/v0443")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.43　／　晨曦之輪・八瓣頂篷</p><p>拖動滑桿比較吊艙外殼、轉軸與立柱接合。向左看完整新版，向右看舊版。</p></header>"""
    for left,right,count in [('old','final',15),('before','after',7)]:
        a,b=[json.loads((root/k/'poses.json').read_text()) for k in (left,right)]
        assert len(a)==len(b)==count
        for x,y in zip(a,b):
            assert all(x[k]==y[k] for k in ('name','cam','time'))
            name=x['name']+'.png'
            if left=='before':
                assert (root/left/name).read_bytes()!=(root/right/name).read_bytes()
            if x['name']=='ride-wheel':
                assert x['calls']==y['calls']
    def compare(title,note,choices,left='before',right='after'):
        pair(title,note,'0.4.42','0.4.43',[(label,left+'/'+key+'.png',right+'/'+key+'.png') for label,key in choices])
    compare('吊艙與懸吊接點','立柱藏入篷緣，輪軸穿過中央軸座。',[('吊艙','cabin'),('轉軸','pivot')])
    compare('乘坐視角','保留第一席原始鏡頭。仰角檢視使用相同座位高度。',[('往前','ride-wheel'),('篷緣','rim'),('抬頭','lining')])
    compare('光線變化','乳白玻璃隨園區照明亮起。',[('白天','cabin'),('黃昏','dusk'),('夜間','night')])
    compare('全園遠景','同一時刻和相機位置。',[('白天','day'),('黃昏','dusk'),('夜間','night')],'old','final')
    strip('示範園搭乘','從遊戲入口點選晨曦之輪並搭乘。',[('登車','rides/board2'),('升空','rides/seat2')])
    strip('本機驗證','Chromium 軟體渲染。',[('開園','live-park'),('選單','live-menu'),('效能','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0442" in sys.argv:
    import json
    root=Path("docs/evidence/v0442")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.42　／　晴灣島・座椅背面與頭墊</p><p>從海盜船第一席往前看。向左拉可看完整新版，向右拉可看改版前。</p></header>"""
    rides=[('海盜船','boat',6),('摩天輪','wheel',2),('極光塔','tower',4)]
    def compare(title,note,folders,choices):
        left,right=folders
        pair(title,note,'0.4.41','0.4.42',[(label,left+'/'+key+'.png',right+'/'+key+'.png') for label,key in choices])
    for left,right,count in [('old','final',15),('before','empty',8)]:
        a,b=[json.loads((root/k/'poses.json').read_text()) for k in (left,right)]
        assert len(a)==len(b)==count
        for x,y in zip(a,b):
            assert all(x[k]==y[k] for k in ('name','cam','time'))
            name=x['name']+'.png'
            if x['name'] in ('day','night','dusk','ride-coaster','ride-side','ride-swing'):
                assert (root/left/name).read_bytes()==(root/right/name).read_bytes()
            if x['name'] in ('boat','wheel','tower','ride-boat','rear-wheel','rear-boat','rear-tower'):
                assert (root/left/name).read_bytes()!=(root/right/name).read_bytes()
    compare('乘坐視野','以第一席檢查前排高度及視線。',('old','final'),[(label,'ride-'+key) for label,key,_ in rides])
    compare('椅背與頭墊','切換前後角度，查看星芒飾板、金屬肋條及頭墊邊緣。',('before','empty'),[(label+view,prefix+key) for view,prefix in [('後','rear-'),('前','')] for label,key,_ in rides])
    compare('乘客近景','保留原座位、背包與握桿位置。',('old','final'),[(label,key) for label,key,_ in rides])
    strip('觸控搭乘','透過示範園的搭乘按鈕進入。',[(label+view,'rides/'+prefix+str(i)) for label,_,i in rides for view,prefix in [('登車','board'),('途中','seat')]])
    strip('全園遠景','三個時段各自與舊版同鏡位比較。',[('白天','final/day.png'),('黃昏','final/dusk.png'),('夜間','final/night.png')])
    strip('本機驗證','Chromium 軟體渲染。',[('開園','live-park'),('選單','live-menu'),('效能','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0441" in sys.argv:
    import json
    root=Path("docs/evidence/v0441")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.41　／　晴灣島・座艙細節</p><p>拖曳分隔線比較扶手輪廓、側板與握桿。木馬和飛椅保留原設計，供對照。</p></header>"""
    rides=[('飛車','coaster'),('摩天輪','wheel'),('木馬','side'),('自由落體','tower'),('飛椅','swing'),('海盜船','boat')]
    a,b=[json.loads((root/k/'poses.json').read_text()) for k in ['old','final']]
    assert len(a)==len(b)==15
    for x,y in zip(a,b):
        assert all(x[k]==y[k] for k in ['name','cam','time'])
        name=x['name']+'.png'
        if x['name'] in ('tower','boat','coaster','wheel'):
            assert (root/'old'/name).read_bytes() != (root/'final'/name).read_bytes()
        if x['name'] in ('side','swing'):
            # Adjacent attractions are visible in the distance.
            from PIL import Image,ImageChops
            delta=ImageChops.difference(*(Image.open(root/k/name).convert('RGB') for k in ('old','final')))
            assert sum(any(c) for c in delta.get_flattened_data())<300
        if x['name'] in ('ride-side','ride-swing','ride-tower','ride-coaster'):
            assert (root/'old'/name).read_bytes()==(root/'final'/name).read_bytes()
    def geometry_pair(title,note,items):
        pair(title,note,"0.4.40","0.4.41",[(label,'old/'+key+'.png','final/'+key+'.png') for label,key in items])
    geometry_pair("乘客與座艙","觀察把手、座椅邊緣、金屬高光與木馬雕花。",rides)
    strip("空座檢視","前側與側後方的實際畫面。",[(label+view,'empty/'+prefix+key+'.png') for label,key in rides if key not in ('side','swing') for view,prefix in [('前',''),('後','rear-')]])
    geometry_pair("座位視角","在同一運轉進度，從第一席朝前看。",[(label,'ride-'+key) for label,key in rides])
    geometry_pair("全園遠景","下方為全園俯視，同一鏡位切換三種光線。",[('白天','day'),('黃昏','dusk'),('夜間','night')])
    strip("遊戲內觸控搭乘","從示範園點選各設施後按搭乘。這些影格保留了遊戲操作介面。",[(label,'rides/seat'+str(i+1)) for i,(label,_) in enumerate(rides) if i+1 in (1,2,4,6)])
    strip("本機管理畫面","Pages 候選包以本機子目錄測試。效能量測使用 Chromium 軟體渲染。",[("開園","live-park"),("選單","live-menu"),("效能量測","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0440" in sys.argv:
    import json
    root=Path("docs/evidence/v0440")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.40　／　晴灣島・六種設施模型比對</p><p>先選一種設施，再拖曳分隔線查看模型細節。15 組固定鏡位的原始 PNG 均相同。六種設施合計，近景頂點與索引資料減少 13.3%，遠景減少 8.8%。</p></header>"""
    rides=[('飛車','coaster'),('摩天輪','wheel'),('木馬','side'),('自由落體','tower'),('飛椅','swing'),('海盜船','boat')]
    a,b=[json.loads((root/k/'poses.json').read_text()) for k in ['old','final']]
    assert len(a)==len(b)==15
    for x,y in zip(a,b):
        assert all(x[k]==y[k] for k in ['name','cam','time'])
        name=x['name']+'.png'
        assert (root/'old'/name).read_bytes()==(root/'final'/name).read_bytes()
    def geometry_pair(title,note,items):
        pair(title,note,"0.4.39","0.4.40",[(label,'old/'+key+'.png','final/'+key+'.png') for label,key in items])
    geometry_pair("乘客與座艙","觀察把手、座椅邊緣、金屬高光與木馬雕花。",rides)
    geometry_pair("座位視角","在同一運轉進度，從第一席朝前看。",[(label,'ride-'+key) for label,key in rides])
    geometry_pair("全園遠景","下方為全園俯視，同一鏡位切換三種光線。",[('白天','day'),('黃昏','dusk'),('夜間','night')])
    strip("遊戲內觸控搭乘","從示範園點選各設施後按搭乘。這些影格保留了遊戲操作介面。",[(label,'rides/seat'+str(i+1)) for i,(label,_) in enumerate(rides)])
    strip("舊存檔漫遊","從舊存檔還原園區，重新儲存並載入後進入入口步道。",[("拱門前","legacy/guests"),("人群移動","legacy/guests2")])
    strip("本機管理畫面","Pages 候選包以本機子目錄測試。效能量測使用 Chromium 軟體渲染。",[("開園","live-park"),("選單","live-menu"),("單獨量測","solo"),("並行量測","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0439" in sys.argv:
    import json
    root=Path("docs/evidence/v0439")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.39　／　晴灣島・固定建物陰影</p><p>右側為手動啟用陰影快取的測試版，預設保留完整重畫。120 名遊客，固定模擬時刻與鏡頭。拖曳滑桿檢查兩版在同一光線下有沒有差異，再切換白天、黃昏與夜間。省電模式採 1024 × 1024 陰影貼圖。</p></header>"""
    choices=[('白天','day'),('黃昏','dusk'),('夜間','night')]
    for _,key in choices:
        for i in [2,4]:
            old,new=[(root/k/(key+str(i)+'.png')).read_bytes() for k in ('old','final')]
            assert old==new
    pair("光影一致性","每種光線各取兩幀，六組 PNG 均一致。兩版都保留動態陰影與原始光照貼圖。","0.4.38","0.4.39 快取測試",[(label,'old/'+key+'4.png','final/'+key+'4.png')for label,key in choices])
    strip("省電模式","快取可重用時，陰影繪製從 85 次降至 67 次。光源變動後會重新建立固定建物陰影。快取在軟體渲染交替計時中未加速。下方量測為預設版。",[("管理","live-park"),("選單","live-menu"),("量測","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0438" in sys.argv:
    import json
    root=Path("docs/evidence/v0438")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.38　／　月桂木馬・分列退場</p><p>示範園的右側出口，十位乘客離座後依座位方位分成兩列。拖曳分隔線觀察彎道與護欄間的距離。每格為固定時刻的實際遊戲取樣。</p></header>"""
    a,b=[json.loads((root/k/'poses.json').read_text()) for k in ['old','final']]
    assert len(a)==len(b)==21 and all(x['name']==y['name'] and abs(x['time']-y['time'])<1e-6 and x['cam']==y['cam'] for x,y in zip(a,b))
    pair("從木馬走向出口","注意原本在柱子旁交錯的乘客。時間從木馬停轉開始計算。","0.4.37","0.4.38",[(f"{2.6+i*.09:.2f} 秒",'old/out'+str(i),'final/out'+str(i))for i in (9,0,4,6,12,15,18,20)])
    strip("右側出口","每格相隔 0.09 秒，部分乘客步速仍偏快。",[(str(i+1),"final/out"+str(i))for i in range(21)])
    strip("實際搭乘與管理","示範園觸控操作及合成百人園區。",[("上座","rides/board3"),("搭乘","rides/seat3"),("管理","bench")])
    root=Path("docs/evidence/v0437")
    strip("上一版進場動作","0.4.37 的入口雙列與全身跨鞍畫面。",[(str(i+1),"final/body"+str(i))for i in range(11)])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0437" in sys.argv:
    import json
    root=Path("docs/evidence/v0437")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.37　／　月桂木馬・雙列進場</p><p>從閘口側面看後排乘客如何繞過前排。重點是第 1.68 秒，第四、五位乘客的水平中心距從 2 mm 增至 59.4 cm。拖曳分隔線查看相同時間與鏡位的遊戲畫面。</p></header>"""
    a,b=[json.loads((root/k/'poses.json').read_text()) for k in ['old','final']]
    assert len(a)==len(b)==32 and all(x['name']==y['name'] and abs(x['time']-y['time'])<1e-6 and x['cam']==y['cam'] for x,y in zip(a,b))
    pair("入場路線","十位乘客，五種服裝。欄杆與支柱會遮住部分動作。","0.4.36","0.4.37",[(f"{i*.12:.2f} 秒",'old/gate'+str(i),'final/gate'+str(i))for i in (14,5,7,9,12,16,20)])
    strip("閘口側視","每格相隔 0.12 秒。部分乘客仍走得很快，出口另待改善。",[(str(i+1),"final/gate"+str(i))for i in range(21)])
    strip("全身跨鞍","每格相隔 0.2 秒，檢查頭部、踏台與鞍座之間的相對位置。",[(str(i+1),"final/body"+str(i))for i in range(11)])
    strip("實際搭乘與管理","示範園觸控操作及合成百人園區。",[("上座","rides/board3"),("搭乘","rides/seat3"),("管理","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0436" in sys.argv:
    import json
    root=Path("docs/evidence/v0436")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.36　／　月桂木馬・停站升降踏台</p><p>觀察踏台怎麼托住外腳，再看內腳跨鞍與右手握桿。拖曳分隔線比較固定鏡頭下的兩版遊戲畫面。入口仍有乘客靠得太近。</p></header>"""
    a,b=[json.loads((root/k/'poses.json').read_text()) for k in ['old','final']]
    assert len(a)==len(b)==32 and all(x['name']==y['name'] and abs(x['time']-y['time'])<1e-6 and all(abs(u-v)<1e-6 for u,v in zip(x['cam'],y['cam'])) for x,y in zip(a,b))
    pair("踏台與騎姿","兩版各十位乘客，鏡頭固定在轉盤旁。","0.4.35","0.4.36",[(label,'old/'+key,'final/'+key)for label,key in [('靠近','in7'),('抬升','in10'),('跨鞍','in14'),('落座','in19'),('離座','out3'),('踏下','out6')]])
    strip("登乘最後兩秒","每格相隔 0.1 秒，乘客依席位錯開動作。",[(str(i+1),"final/in"+str(i))for i in range(21)])
    strip("下馬前兩秒","每格相隔 0.2 秒。這些定時取樣無法反映手機實際幀率。",[(str(i+1),"final/out"+str(i))for i in range(11)])
    strip("觸控操作","示範園實際搭乘與合成百人園區的管理畫面。",[("上座","rides/board3"),("搭乘","rides/seat3"),("管理","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0435" in sys.argv:
    import json
    root=Path("docs/evidence/v0435")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.35　／　月桂木馬・星紋鞍毯</p><p>朝著木馬轉動的方向看，騎手兩腳踩在黃銅鐙上，馬鬃從耳後沿頸部垂下。拖曳分隔線比較兩版。以下為 844 × 500 遊戲畫面，使用固定鏡頭與乘客。</p></header>"""
    a,b=[json.loads((root/k/'poses.json').read_text()) for k in ['old','final']]
    assert len(a)==len(b)==16 and all(all(x[f]==y[f] for f in ['cam','time','name','calls']) for x,y in zip(a,b))
    def laurel(title,note,items):
        pair(title,note,"0.4.34","0.4.35",[(label,"old/"+key,"final/"+key) for label,key in items])
    laurel("雕花與馬具","查看馬鬃、鼻帶、耳廓和韁繩，再切到空鞍檢查馬鐙與鞍毯。",[("側面","side"),("馬頭","face"),("鬃毛","crest"),("空鞍","bare"),("另一側","reverse")])
    laurel("乘坐間距","鞋底中心取樣到踏板約 0.44 mm，座位中央估算間距約 1 mm。",[("鞋面","spur"),("小腿","tack"),("正面","front"),("背面","back")])
    laurel("暮色與夜燈","用同一位置比較不同材質在黃昏和夜間的表現。",[("黃昏","dusk"),("夜間","night")])
    strip("滿載升降週期","鏡頭跟著轉盤旋轉，保持固定高度。逐格觀察 10 人乘坐時的馬鐙與鞋面，這些取樣不代表實機幀率。",[(str(i+1),"orbit/phase"+str(i)) for i in range(16)])
    strip("其餘設施乘坐檢視","用同款紅衫乘客核對座椅、肩帶與手握位置。",[("飛車","final/coaster"),("摩天輪","final/wheel"),("自由落體","final/tower"),("飛椅","final/swing"),("海盜船","final/boat")])
    strip("觸控操作","從示範園搭乘木馬。管理場景為合成百人存檔及 Chromium 軟體渲染。",[("搭乘","rides/board3"),("移動","rides/seat3"),("管理","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0434" in sys.argv:
    import json
    root=Path("docs/evidence/v0434")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.34　／　晴灣島的帆布背包</p><p>兩款配色共用海上日落徽章。拉動分隔線，從衣服正面看肩帶怎麼越過鎖骨，再切到側面看包底與椅背的距離。近景以 844 × 500 固定遊戲鏡頭擷取。</p></header>"""
    a,b=[json.loads((root/k/'poses.json').read_text()) for k in ['old','final']]
    assert len(a)==len(b)==11 and all(all(x[f]==y[f] for f in ['cam','time','name','calls']) for x,y in zip(a,b))
    def garments(title,note,items):
        pair(title,note,"0.4.33","0.4.34",[(label,"old/"+key,"final/"+key) for label,key in items])
    garments("從後方看包蓋","深藍配紅衫，焦糖配綠衫。近看皮革包底、圓角翻蓋和黃銅扣。",[("海藍","back"),("焦糖","angle"),("側面","profile"),("步道","day")])
    garments("從胸前看肩帶","比較口袋弧度、織紋和衣袖收邊。",[("紅衫","front"),("綠衫","teal"),("黃衫","pocket"),("黃昏","dusk"),("夜間","night")])
    garments("潮汐飛椅","依照椅殼網格從正面向後量測，舊包最近的取樣點穿入約 1.65 mm，新包最近點留有 16.71 mm。只涵蓋坐穩時的取樣點。",[("側面","seated"),("前方","shoulder")])
    strip("步態與轉身","同一位遊客在原地跑完一個步態週期，鏡頭固定。依序切換 12 個取樣，檢查擺臂和背帶。",[(str(i+1),"walk/step"+str(i)) for i in range(12)])
    strip("觸控操作","從示範園登上飛椅。百人場景使用合成存檔和 Chromium 軟體渲染。",[("上座","rides/board5"),("運轉","rides/seat5"),("管理","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0433" in sys.argv:
    import json
    root=Path("docs/evidence/v0433")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.33　／　海岸林帶散步</p><p>從大門外轉身，看樹幹間的光斑，再沿園界看向山脊。固定鏡位取自 800 × 480 的遊戲畫布，另有觸控操作實拍。手機實機表現待測。</p></header>"""
    strip("大門外的林蔭","使用搖桿前進，放開後停在林緣。",[("轉身","play/turn"),("靠近","play/near"),("回到管理","play/return")])
    pair("枝葉與投影","拖曳分隔線核對樹冠、細枝和地表投影。兩版固定同一時間，移除進場遊客。","0.4.32","0.4.33",[(label,'old/'+k+'.png','final/'+k+'.png') for label,k in [('林下','near'),('側面','side'),('轉向','turn'),('林緣','edge'),('高處','above'),('園區','high')]])
    strip("從林間回到園區","穿過大門前，回望入口廣場。",[("回望","final/back.png"),("廣場","final/park.png"),("全園","final/high.png")])
    body+="<h2>環視一圈</h2><p>每度取一次樣，共 360 次。以下為沿海近景林木提交數的加總，包含重複出現的樹。投影數量與更新次數取自場景資料，未量測 GPU 用時。</p>"
    a,b=[json.loads((root/k/'sweep.json').read_text()) for k in ['old','final']]
    for key,title in [('shown','主畫面樹木'),('triangles','主畫面林木三角形'),('updates','矩陣緩衝區有更新的批次'),('casters','保留投影的樹木')]:
        body+=f"<label><span>{title}</span><span>{a[key]:,} → {b[key]:,}</span></label>"
    strip("管理畫面量測","844 × 390，Chromium 軟體渲染，合成百人園區。",[("效能","bench"),("示範園","play/manage")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0432" in sys.argv:
    import json
    root=Path("docs/evidence/v0432")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.32　／　潮汐飛椅・五種琺瑯配色</p><p>12 張座椅共用一份模型。先看護桿收放，再看旋轉時五種椅殼與深藍色金屬包邊。以下取自 800 × 480 遊戲畫布，使用固定鏡頭與模擬時鐘。</p></header>"""
    strip("站台細節","從椅背後方的固定座一路看到轉軸。",[("後方","final/rear.png"),("吊架","final/collar.png"),("握把","final/front.png")])
    strip("滑動護桿","依序切換，看護桿從中央滑到乘客前方。",[("開啟","final/open.png"),("滑動","final/sliding.png"),("閉合","final/closed.png"),("回站","final/release.png")])
    strip("運轉與遠景","比較地面、俯視與遠距離的輪廓。",[("運轉","final/side.png"),("俯視","final/top.png"),("遠景","final/far.png")])
    diffs=json.loads((root/'pixels.json').read_text())
    body+="<h2>同鏡位比較</h2><p>逐張比對 0.4.31 和 0.4.32 的 RGB，10 張合計有 "+str(sum(r['changed'] for r in diffs))+" 個像素不同。以下只計飛椅模型，實際幀率仍受全園場景與裝置影響。</p>"
    for key,title in [('calls','模型批次'),('bytes','近景網格位元組'),('points','近景頂點數，依實例數加總')]:
        x,y=[sum(g[key] for g in json.loads((root/(name+'.json')).read_text())['costs'][0]['groups'].values()) for name in ['before','after']]
        body+=f'<label><span>{title}</span><span>{x:,} → {y:,}</span></label><div style="height:9px;background:#35585c"><div style="height:100%;width:{100*y/x:.2f}%;background:#ffda93"></div></div>'
    strip("實際操作","觸控模擬下從示範園搭乘飛椅。百人管理畫面使用合成存檔。",[("上座","rides/board5"),("搭乘","rides/seat5"),("管理","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0431" in sys.argv:
    root=Path("docs/evidence/v0431")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.31　／　潮汐飛椅的吊架與滑動護桿</p><p>選擇入座第 12 幀，拖動滑桿看外側空間。再看離座第 4 幀，觀察護桿朝中央收回。畫面來自同位置的第一席側面。</p></header>"""
    for title,key in [('入座','enter'),('離座','exit')]:
        pair(title,"固定遊戲時鐘，12 人共用出入口。每段取 16 幀，以每秒 6 幀播放，不代表裝置速度。","0.4.30","0.4.31",[(f"第 {i+1} 幀",f"old/{key}-{i:02}",f"final/{key}-{i:02}") for i in [1,3,8,11,13,15]])
        for label,file in [('新版',key),('舊版','old-'+key)]:
            body+=f'<h2>{title}　／　{label}</h2><video controls playsinline preload="metadata" style="width:100%" src="{data(root/(file+".mp4"),"video/mp4")}"></video>'
    strip("實際操作","觸控模擬下從示範園搭乘飛椅。百人管理畫面使用合成存檔。",[("上座","rides/board5"),("搭乘","rides/seat5"),("管理","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0430" in sys.argv:
    root=Path("docs/evidence/v0430")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.30　／　潮汐飛椅滿載轉乘</p><p>先看上樓第 7 幀，拖動滑桿看入口如何分成兩列。下樓第 10 幀可以比對平台轉身。兩版使用相同鏡位和時鐘，第一席保留給前方視角，其餘依動線調整。</p></header>"""
    for title,key in [('上樓','enter'),('下樓','exit')]:
        pair(title,"固定遊戲時鐘，12 人共用出入口。每段取 19 幀，以每秒 4 幀播放，不代表裝置速度。","0.4.29","0.4.30",[(f"第 {i+1} 幀",f"old/{key}-{i:02}",f"final/{key}-{i:02}") for i in [3,6,9,12,15]])
        for label,file in [('新版',key),('舊版','old-'+key)]:
            body+=f'<h2>{title}　／　{label}</h2><video controls playsinline preload="metadata" style="width:100%" src="{data(root/(file+".mp4"),"video/mp4")}"></video>'
    strip("實際操作","觸控模擬下從示範園搭乘飛椅。百人管理畫面使用合成存檔。",[("上座","rides/board5"),("搭乘","rides/seat5"),("管理","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0429" in sys.argv:
    root=Path("docs/evidence/v0429")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.29　／　潮汐飛椅的十級台階</p><p>先看腳跟，再看鞋尖越過銅邊的瞬間。左右為同一座位、鏡頭及轉乘進度。路徑調整後，遊客會在不同時間抵達每一階。</p></header>"""
    for title,key in [('上樓','enter'),('下樓','exit')]:
        pair(title,"固定遊戲時鐘，單人共用出入口。每段取 25 幀，以每秒 8 幀慢放，不代表裝置速度。","0.4.28","0.4.29",[(f"第 {i+1} 幀",f"old/{key}-{i:02}",f"final/{key}-{i:02}") for i in [4,8,12,16,20]])
        for label,file in [('新版',key),('舊版','old-'+key)]:
            body+=f'<h2>{title}　／　{label}</h2><video controls playsinline preload="metadata" style="width:100%" src="{data(root/(file+".mp4"),"video/mp4")}"></video>'
    strip("實際操作","觸控模擬下從示範園搭乘飛椅。百人管理畫面使用合成存檔。",[("上座","rides/board5"),("搭乘","rides/seat5"),("管理","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0428" in sys.argv:
    import json
    root=Path("docs/evidence/v0428")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.28　／　迎面而來的遊客</p><p>點「漫遊」，沿大門步道往人群走。第一組是在遊戲中載入 120 人測試存檔後按住 W 步行。兩次實際行走取樣點相差約 10 公分，遊客進度略有不同。</p></header>"""
    pairs=json.loads((root/'pairs.json').read_text())
    picks=sorted(pairs,key=lambda r:r[3])[:5]
    pair("步行穿越人群","選擇舊版離遊客最近的五幀。數字是舊版沿著步道的 Z 座標。","0.4.27","0.4.28",[(f"{z:.1f} m",f"pathOld/{i:02}",f"path/{j:02}") for i,j,z,_,_ in picks])
    for title,file in [('調整後','path'),('原版','pathOld')]:
        body+=f'<h2>{title}</h2><p>逐幀取自遊戲畫布，無聲，每秒 5 幀播放。影片播放速度無法代表實機幀率。</p><video controls playsinline preload="metadata" style="width:100%" src="{data(root/(file+".mp4"),"video/mp4")}"></video>'
    pair("繪製成本與陰影","這組固定站位用來檢查裁切，沒有啟動漫遊。相機可能位於行人內部。兩側輸出應完全一致。","裁切前","裁切後",[(t,f"old/{n}.png",f"final/{n}.png") for t,n in [("入口","all"),("側看","cross"),("回頭","back"),("邊界","edge"),("黃昏","dusk"),("夜間","night")]])
    body+='<h2>送往主畫面的三角形</h2><p>左為調整前，右為調整後。包含畫面中的其他設施和植被。投影仍保留完整人群。</p>'
    a,b=[json.loads((root/v/'data.json').read_text()) for v in ('old','final')]
    for label,i in [('入口',0),('側看',2),('回頭',3),('邊界',5),('黃昏',6),('夜間',7)]:
        x,y=a[i]['triangles'],b[i]['triangles']
        body+=f'<label><span>{label}</span><span>{x:,} → {y:,}</span></label><div style="height:9px;background:#35585c"><div style="width:{100*y/x:.2f}%;height:9px;background:#ffda93"></div></div>'
    strip("管理視角","844 × 390 百人測試，Chromium 軟體渲染。",[("本機量測","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0427" in sys.argv:
    root=Path("docs/evidence/v0427")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.27　／　晴灣島的訪客</p><p>從入口步道靠近遊客，或在海盜船上看看同行的乘客。下方的五位訪客在同一位置排開，讓你拖曳滑桿比對頭部、髮型和帽子。近拍為遊戲內固定姿勢測試。</p></header>"""
    names=["側分","黃帽","盤髮","短髮","紅帽"]
    for yaw,view in [('0','正面'),('1.15','側面'),('3.14','後方')]:
        pair("步道近拍 · "+view,"鏡頭距離 86 公分。觀察眼睛、眉毛、帽簷、髮束及後頸。","0.4.26","0.4.27",[(label,f"old/{i}-{yaw}-0.86-0",f"final/{i}-{yaw}-0.86-0") for i,label in enumerate(names)])
    pair("從初稿到修訂","後頸輪廓、髮髻收束與帽子的弧度。","初稿","修訂",[(label,f"study/{i}-{y}-0.86-0",f"final/{i}-{y}-0.86-0") for label,i,y in [("帽簷",1,1.15),("徽章",4,0),("髮髻",2,3.14),("額前",0,0)]])
    pair("光線與距離","入口步道上的五人組。37 公尺鏡位受樹林遮擋，另以網格與實例資料檢查遠景。","0.4.26","0.4.27",[(label+str(d)+" m",f"old/2-0.25-{d}-{i}",f"final/2-0.25-{d}-{i}") for i,label in enumerate(["日　","暮　","夜　"]) for d in [2.85,17,37]])
    pair("海盜船上","第一席固定朝向，其他十三位乘客就座。","0.4.26","0.4.27",[(label,f"../v0426/full/{t}--0.18",f"full/{t}--0.18") for label,t in [("停靠",0),("上仰",.45),("俯視",.55)]])
    strip("觸控複測","676 × 400 檢查提示，844 × 500 從示範園搭乘。",[("乘坐提示","final/hint"),("登船","rides/board6"),("啟動","rides/seat6"),("百人管理視角 · 軟體渲染","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0426" in sys.argv:
    root=Path("docs/evidence/v0426")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.26　／　星河海盜船</p><p>從示範園點選左側海盜船，再按「搭乘」。起始視線朝向兩根吊桿之間，拖曳仍可自由轉頭。</p></header>"""
    pair("滿載時的視線","同一座位與同一船身姿態。指定滿載的模型測試，省略玩家自己的身體。拖曳滑桿比較前後版本。","舊朝向","新朝向",[(title,f"full/{t}-0.78",f"full/{t}--0.18") for title,t in [("靠站",0),("上仰",.45),("俯視",.55)]])
    strip("選擇起始朝向","停靠時水平方向試拍。數值為弧度，這組尚未加入最終的抬頭角度。",[(t,"angles/0-"+n) for t,n in [("−0.30","-0.3"),("正前方","-0.0"),("0.15","0.15"),("0.32","0.32"),("0.78","0.78"),("1.57","1.57")]])
    body+=f'<h2>從發車到回站</h2><p>這段是實際觸控搭乘。閉園後出發，途中按兩倍速。影片以每秒 8 幀播放，沒有插幀與音軌。前後版本在不同時刻錄製，僅供檢視視野。</p>'
    for title,path in [("新朝向","ship.mp4"),("先前朝向 · 0.4.24","../v0424/ship.mp4")]:
        body+=f'<p>{title}</p><video controls playsinline preload="metadata" style="width:100%" src="{data(root/path,"video/mp4")}"></video>'
    strip("回站提示","畫面中的返回管理按鈕可離開設施。",[("新朝向","player/dock6"),("舊朝向","../v0424/player/dock6")])
    strip("六座設施 · 乘坐途中","同一輪示範園逐座透過觸控搭乘，保留當時的遊戲介面。",[(label,f"rides/seat{i}") for i,label in enumerate(["星環飛車","晨曦之輪","月桂木馬","極光塔","潮汐飛椅","星河海盜船"],1)])
    root=Path("docs/evidence/v0425")
    strip("0.4.25 管理視角","座椅批次及遠景階梯改版時錄製。",[(title+phase,f"final/{k}-58-{n}.png") for k,title in [(6,"船塢"),(5,"飛椅")] for n,phase in enumerate(["日","暮","夜"])])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0425" in sys.argv:
    root=Path("docs/evidence/v0425")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.25　／　遠景與第一排</p><p>兩座設施固定在運轉進度 45%，不放入遊客，避免隨機人流干擾對照。比較滑桿兩側應該非常接近。後面的百人測試另載入存檔。</p></header>"""
    for k,name,note in [(6,"星河海盜船","14 張座椅共用一個模型。全景由 74 次繪製降到 61 次。船上整批送出多 2,088 個三角形，少 4 次繪製。"),(5,"潮汐飛椅","遠景每一道踏面與金屬收邊共用 48 段圓弧。從 58 公尺拉近，45 公尺仍維持遠景，38 公尺已回到原來的 96 段。")]:
        for title,items in [("管理視角",[("白天","58-0"),("拉近","45-0"),("近景","38-0"),("夕陽","58-1"),("夜間","58-2")]),("乘坐視角",[("白天","3-0"),("夕陽","3-1"),("夜間","3-2")])]:
            pair(name+" · "+title,note if title=="管理視角" else "比較同一排乘坐視點。三個時段的兩版畫面逐像素相同。","0.4.24","0.4.25",[(t,f"old/{k}-{n}.png",f"final/{k}-{n}.png") for t,n in items])
    strip("百人園區","兩次獨立載入相同合成存檔，844 × 390 觸控模擬。Chromium 軟體渲染，未取得手機硬體幀率。",[("0.4.24","previous"),("0.4.25","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0424" in sys.argv:
    root=Path("docs/evidence/v0424")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.24 美術候選　／　從月台到空中</p><p>在示範園點選潮汐飛椅或星河海盜船，再按「搭乘」。以下比較採固定鏡頭與指定運轉進度。兩段短片另從遊戲介面實際出發。</p></header>"""
    for k,name,angles in [(5,"潮汐飛椅",[0,.25,.5,.75,1]),(6,"星河海盜船",[0,.27,.45,.5,.55,.75,1])]:
        pair(name,"拖曳滑桿比較滿載測試。留意階梯、支架與乘客的相對位置。","0.4.23","0.4.24",[(t,f"old/{k}-{n}",f"final/{k}-{n}") for t,n in [('停靠','side-0'),('升起','side-0.45'),('回擺','side-0.55'),('手與扶桿','joint-0.48'),('乘客視野','seat-0')]])
        pair("登乘通道","單人上車測試。百分比為登乘進度，部分路段在鏡頭外。","0.4.23","0.4.24",[(f"{round(t*100)}%",f"approachOld/{k}-gate-{t}",f"approach/{k}-gate-{t}") for t in [.24,.35,.5,.65,.83,.95,1]])
        strip("第一排視野","固定運轉進度，保留同車乘客。",[(f"{round(t*100)}%",f"final/{k}-seat-{t}") for t in angles])
        file='chairs.mp4' if k==5 else 'ship.mp4'
        body+=f'<h2>{name} · 乘坐一圈</h2><p>閉園後透過觸控發車，途中切至兩倍速。連續畫面以每秒 8 幀無聲播放，無法用來判斷手機幀率。</p><video controls playsinline preload="metadata" style="width:100%" src="{data(root/file,"video/mp4")}"></video>'
    strip("回到月台","實際操作後的到站提示。",[("飛椅","player/dock5"),("海盜船","player/dock6")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0423" in sys.argv:
    root=Path("docs/evidence/v0423")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.23 美術候選　／　透過針葉看遠山</p><p>從示範園開園，點「漫遊」，水平滑動半圈。先看近處針葉與蕨葉，再看透過枝條照到草地的光。下方滑桿可切換前後版本。</p></header>"""
    pair("林冠與樹根","比較林帶中央與樹幹邊緣的交錯點紋。固定鏡位、原始 PNG。","0.4.22","0.4.23",[(t,"../v0422/final/"+n+".png","final/"+n+".png") for t,n in [('北側','northGrove'),('南側','edge'),('東側','eastGrove'),('西側','westGrove'),('黃昏','evening'),('夜間','dark')]])
    pair("側枝的密度","第一輪花葉過於密集。比較兩次試作的枝條尖端，以及蕨葉與根部的交界。","試作","修訂",[(t,"study/"+n+".png","final/"+n+".png") for t,n in [('樹根','edge'),('枝簇','northGrove')]])
    body+="<style>.alphaReview .pair{background:#fff}</style><div class='alphaReview'>"
    pair("確認畫布不透明","用白色網頁背景重現試作版的淡色樹影。修訂版只讓透明度控制取樣，保留畫布原有的不透明度。","修正前","修正後",[(t,"alpha/"+n+".png","final/"+n+".png") for t,n in [('夜間','dark'),('拱門外','trail3')]])
    body+="</div>"
    pair("裝置取樣差異","Chromium，兩種圖形設定。關閉多重取樣會影響整張畫面，右圖使用原本的互補點陣。","多重取樣","單一取樣",[(t,"final/"+n+".png","fallback/"+n+".png") for t,n in [('北側','northGrove'),('西側','westGrove')]])
    strip("走向林下","六個固定位置從入口延伸到園界。",[(f"Z = {z}",f"final/trail{i}.png") for i,z in enumerate([42,46,50,54,58,60])])
    strip("觸控操作","實際示範園的選單和虛擬搖桿。",[(t,"play/"+n) for t,n in [('管理','manage'),('轉身','turn'),('走近','near'),('返回','return')]])
    import json,statistics
    body+='<h2>林下每幀間隔</h2><p>每組 24 幀，顯示中位數。橫條越短越好。百人園區的 Chromium 軟體渲染，不能推論 iPhone 效能。預先寫入深度的版本僅做實驗。</p>'
    for name,source in [('0.4.22','../v0422/after'),('先寫入深度','prepass'),('第一次調整','study/profile'),('0.4.23','profile')]:
        records=json.loads((root/(source+'.json')).read_text())
        median=statistics.median(r['interval'] for r in records)
        body+=f'<label><span>{name}</span><span>{median:,.1f} ms</span></label><div style="background:#30484c"><div style="height:9px;background:#e4bf7a;width:{min(median/16,100):.2f}%"></div></div>'
    strip("百人俯視","844 × 390 省電模式，管理視角。",[('上版','../v0422/bench'),('本版','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0422" in sys.argv:
    root=Path('docs/evidence/v0422')
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.22 美術候選　／　走向林下</p><p>從示範園按「漫遊」，水平滑動半圈，面向園外林帶。近處的樹幹有根系與分枝，光線能穿過枝葉。遠山保留原來的輪廓。</p></header>"""
    pair("園界四面與日夜","拖曳滑桿比較 844 × 500 的遊戲原圖。固定相機，使用同一份造景測試存檔。","0.4.21","0.4.22",[(t,("../v0421/final/" if n in ["edge","crest"] else "old/")+n+".png","final/"+n+".png") for t,n in [('南側','edge'),('西側','westGrove'),('北側','northGrove'),('東側','eastGrove'),('黃昏','evening'),('夜間','dark'),('高空','crest')]])
    strip("從拱門走向林帶","沿入口軸線向外，在 1.74 公尺視高取樣。14 至 22 公尺之間交替顯示樹片與立體樹木。樹叢重疊處仍有顆粒。",[(f"Z = {z}",f"final/trail{i}.png") for i,z in enumerate([42,46,50,54,58,60])])
    pair("受光與根部","同一位置的兩次立體模型試作。比較葉片下方亮度和樹根伸出草地的範圍。","初稿","修訂",[("南側","study/edge.png","final/edge.png")])
    pair("從林帶外緣到根部","立體版的兩次調校。前一版在 34 公尺外切回遠景，這次縮至 22 公尺。近處使用相同的立體模型。","34 公尺","22 公尺",[(t,f"wide/{n}.png",f"final/{n}.png") for t,n in [("入口外","trail3"),("走近","trail5"),("轉向前","edge")]])
    import json,statistics
    body+='<h2>林下漫遊的繪製成本</h2><p>同一個視角，百人園區。橫條越短表示每幀等待時間越少。每次暖機五幀後再取 24 幀。Chromium 軟體渲染，不能代表 iPhone。</p>'
    for name,source in [('上版樹片','before'),('立體林帶 34 m','wide/after'),('立體林帶 22 m','after')]:
        records=json.loads((root/(source+'.json')).read_text())
        median=statistics.median(r['interval'] for r in records)
        body+=f'<label><span>{name}</span><span>{median:,.1f} ms</span></label><div style="background:#30484c"><div style="height:9px;background:#e4bf7a;width:{min(median/16,100):.2f}%"></div></div>'
    strip("觸控漫遊","從示範園進入漫遊，轉身並用搖桿走向園界。",[(t,"play/"+n) for t,n in [('管理','manage'),('轉身','turn'),('走近','near'),('返回','return')]])
    strip("百人園區","844 × 390，Chromium 軟體渲染。管理俯視會關閉近景模型，量測未涵蓋林下漫遊。",[('上版','../v0421/bench'),('本版','bench')])
    strip("六項設施　／　0.4.21 歷史畫面","保留前一輪使用觸控搭乘的實拍。",[(name,f"../v0421/rides/seat{k}") for k,name in enumerate(["星環飛車","晨曦之輪","月桂木馬","極光塔","潮汐飛椅","星河海盜船"],1)])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0421" in sys.argv:
    root=Path("docs/evidence/v0421")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.21 美術候選　／　園界的林下視角</p><p>拖曳滑桿比較同一座園區。看左側闊葉樹的分枝、針葉間透出的天光，再轉向檢查樹冠接縫。林帶使用交叉樹片，近看部分角度仍有平面感。</p></header>"""
    pair("從林下到高空","844 × 500 實際遊戲擷取。人物暫停且移出，鏡位固定。","0.4.20","0.4.21",[(t,"../v0420/final/"+n+".png","final/"+n+".png") for t,n in [('園界','edge'),('山脊','crest'),('側坡','slope'),('回望','reverse'),('黃昏','dusk'),('夜間','night')]])
    body+="<style>.trees .pair{background:#c7d5c4}.trees .pair img:first-child{clip-path:inset(0 calc(100% - var(--pct,50%)) 0 0)}</style><div class='trees'>"
    pair("八種樹形","由兩版開發站直接擷取的透明圖集。每格 512 × 640，背景襯色方便檢查輪廓。","舊版","新版",[(t,"20/trees%d.png"%i,"21/trees%d.png"%i) for i,t in enumerate(["闊葉","針葉"])])
    body+="</div>"
    strip("樹根與分枝修整","初稿根部離外框太近。修訂版保留取樣邊距，分枝隨彎曲方向明暗變化。",[("初稿","study/edge.png"),("修訂","final/edge.png")])
    strip("向右轉","同一位置的五個連續角度。",[("原位","final/edge.png")]+[(f"角度 {i+1}",f"final/turn{i}.png") for i in range(4)])
    pair("搭乘視角","從示範園開園，依序點選設施並搭乘。左右是同一趟乘坐的兩個時間點。畫面可比較視野，無法據此判定連續幀率。","登乘","運轉中",[(name,f"rides/board{k}",f"rides/seat{k}") for k,name in enumerate(["星環飛車","晨曦之輪","月桂木馬","極光塔","潮汐飛椅","星河海盜船"],1)])
    strip("造景與存檔","觸控模擬從經營新局開始。",[(t,n) for t,n in [('放置','placed'),('移動','moved'),('拆除','removed'),('復原','restored'),('重讀','loaded')]])
    strip("百人園區","844 × 390 省電模式，Chromium 軟體渲染。",[('上版白天','../v0420/bench'),('本版白天','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0420" in sys.argv:
    import json
    root=Path("docs/evidence/v0420")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.20 美術候選　／　林帶輪廓</p><p>沿著園界看遠山。拖曳滑桿，檢查樹梢、枝葉空隙與林下的透光。兩版各拍攝 15 個固定視角，這裡選出其中六組。完整無損圖收錄在原始碼包。</p></header>"""
    pair("從園界到山脊","844 × 500，97 棵楓樹的測試園區。兩版的樹木數量、位置與風動時間一致。","0.4.19","0.4.20",[(t,"old/"+n+".png","final/"+n+".png") for t,n in [('山脊','crest'),('園界','edge'),('側坡','slope'),('入口','lane'),('黃昏','dusk'),('夜間','night')]])
    info=json.loads((root/"coverage.json").read_text())
    body+='<h2>樹影外的空白</h2><p>金線是新的樹片外框。綠色顯示四種樹形每隔 40 像素合併的非透明範圍。左為闊葉樹，右為針葉樹。</p><div style="display:flex;gap:4%;max-width:520px">'
    for atlas,profile in zip(info['atlases'][:2],[[(0,224),(352,240),(464,64),(640,48)],[(0,128),(640,256)]],strict=True):
        points=' '.join(f'{256+s*w},{y}' for s in [-1,1] for y,w in profile[::-s])
        body+='<svg width="48%" viewBox="0 0 512 640" style="background:#183b40">'
        for i,(l,r) in enumerate(atlas['bands']):
            if l>r:continue
            body+=f'<rect x="{l}" y="{40*i}" width="{r-l+1}" height="39" fill="#478974"/>'
        body+=f'<polygon points="{points}" fill="none" stroke="#ffd379" stroke-width="5"/></svg>'
    body+='</div><p>15 個視角加總，樹片投影面積減少 28.8%。此值包含重疊，未扣除遮擋。闊葉樹每片由 2 增至 6 個三角形，手機幀率仍待量測。</p>'
    strip("沿林帶轉向","逐格檢視轉向時的樹形。",[(f"角度 {i+1}",f"final/turn{i}.png") for i in range(4)])
    strip("近景風動","示範園楓樹的五個連續時間取樣，間隔 0.35 秒。",[("%0.2f 秒"%(i*.35),"breeze/gust%d"%i) for i in range(5)])
    strip("觸控造景","從經營新局放置、旋轉、抬高與移動楓樹，再拆除、復原並重新讀檔。",[(t,n) for t,n in [('放置','placed'),('移動','moved'),('拆除','removed'),('復原','restored'),('重讀','loaded')]])
    strip("百人園區","844 × 390 省電模式，Chromium 軟體渲染。上版取自 0.4.19 的量測。",[('上版白天','../v0419/bench'),('本版白天','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0419" in sys.argv:
    import json
    root=Path("docs/evidence/v0419")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.19 美術候選　／　林帶與風動</p>
    <p>97 棵楓樹測試園區。暫停並移除遊客，比較兩版同一相機。下方選擇機位，拖曳滑桿可檢查樹梢、山坡與步道投影。所有比較均取自實際遊戲。</p></header>"""
    names=dict(crest='山脊',edge='園界',slope='側坡',rim='仰望枝葉',overhead='俯視',lane='入口',cross='林間',under='樹下',reverse='回望',dusk='黃昏',night='夜間')
    info=json.loads((root/"coverage.json").read_text())
    body+='<h2>遠山林帶的繪製量</h2><p>每個機位原本送出 2,800 片。綠色顯示現在送出的比例。覆蓋量按畫面裁切後的面積估算，重疊處重複計數，尚未扣除深度遮擋及透明部分，無法直接換算為幀率。</p>'
    for row in info['rows']:
        n=row['drawn']
        body+=f'<label><span>{names[row["name"]]}　{n:,} 片</span><span>覆蓋 {row["before"]/10000:.1f} → {row["after"]/10000:.1f} 萬</span></label><div style="background:#30484c"><div style="height:8px;background:#61c7a4;width:{n/28:.3f}%"></div></div>'
    pair("同一畫面，兩版比較","固定畫面的 JPEG 解碼後逐像素一致。","0.4.18","0.4.19",[(names[n],"old/"+n,"final/"+n) for n in ["edge","crest","slope","rim","overhead","lane","cross","under","reverse","dusk","night"]])
    strip("近景風動","示範園楓樹的五個連續時間取樣，間隔 0.35 秒。",[("%0.2f 秒"%(i*.35),"breeze/gust%d"%i) for i in range(5)])
    strip("觸控造景","從經營新局放置、旋轉、抬高與移動楓樹，再拆除、復原並重新讀檔。",[(t,n) for t,n in [('放置','placed'),('移動','moved'),('拆除','removed'),('復原','restored'),('重讀','loaded')]])
    strip("百人園區","844 × 390 省電模式，Chromium 軟體渲染。上版取自 0.4.18 的量測。",[('上版白天','../v0418/bench'),('本版白天','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0418" in sys.argv:
    import json
    root=Path("docs/evidence/v0418")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.18 美術候選　／　牆角的光</p>
    <p>路燈設在冰果屋後方和洗手間側巷。從店面看向燈，光線會被牆和屋簷擋住。白天和沒有路燈時的相同機位用來核對原有照明。</p></header>"""
    body+='<style>.focus{aspect-ratio:2}.focus img{height:100%;object-fit:cover;transform-origin:0 0;position:absolute;inset:0}.focus .cut{position:absolute;inset:0;clip-path:inset(0 0 0 var(--pct,50%))}</style>'
    def comparison(title,desc,items,zoom=False):
        global body
        body+=f'<section><h2>{title}</h2><p>{desc}</p>'
        for i,(t,n,x,y) in enumerate(items):
            body+=f'<button aria-pressed="{str(i==0).lower()}">{t}</button>'
        for i,(t,n,x,y) in enumerate(items):
            hidden=' hidden' if i else ''
            src=[data(root/k/(n+'.png'),'image/png') for k in ('old','final')]
            if zoom:
                # Both layers use the same crop of the original 844 x 500 image.
                style=f'width:400%;height:auto;transform:translate({-100*(x-105.5)/844:.3f}%,{-100*(y-52.75)/500:.3f}%)'
                body+=f'<div class="pair focus"{hidden}><img style="{style}" src="{src[0]}" alt="{t} 原版"><div class="cut"><img style="{style}" src="{src[1]}" alt="{t} 新版"></div></div>'
            else:
                body+=f'<div class="pair"{hidden}><img src="{src[0]}" alt="{t} 原版"><img src="{src[1]}" alt="{t} 新版"></div>'
        body+='<label><span>0.4.17</span><span>0.4.18</span></label><input type="range" value="50" aria-label="左右對照"></section>'
    cases=[("後巷","alley",340,220),("展示櫃","angle",340,220),("店前地面","counter",180,420),("門前步道","door",180,420),("兩棟建築","street",580,300)]
    comparison("四倍局部比較","左右拖動滑桿看牆角、展示櫃和燈後步道。兩側使用相同定位的遊戲截圖，未拉高亮度。",cases,True)
    comparison("完整遊戲鏡位","同一座測試園區。關閉路燈的對照組保留壁燈、展示櫃和天光。",cases+[("移除路燈","unlit-alley",0,0),("單燈","isolated",0,0),("白天","day",0,0)])
    strip("觸控建造與存讀","經營新局放置星燈、旋轉抬高、移動、拆除、復原再重新讀檔。",[(t,'ui-'+n) for t,n in [('放置','placed'),('移動','moved'),('拆除','removed'),('復原','restored'),('重讀','loaded')]])
    strip("百人示範園","844 × 390 省電模式，Chromium 軟體渲染。前版取自 0.4.17 的量測。",[('上版夜間','../v0417/night'),('本版夜間','night'),('本版白天','bench')])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0417" in sys.argv:
    import json
    root=Path("docs/evidence/v0417")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.17 美術候選　／　晴灣夜燈</p>
    <p>沿步道看向冰果屋，拖動滑桿檢查招牌的金邊、紙杯和磚縫。兩版固定相機與時間，示範園暫停並移除測試畫面的遊客。路燈、壁燈與櫃燈現在按表面方向、距離及燈罩開口照亮附近材質。</p></header>"""
    pair("招牌與屋簷","招牌和右側簷口範圍內，夜間 RGB 三色皆達 245 的像素從 2,499 降為 0。白天的店面圖像保持一致。","0.4.16","0.4.17",[(t,"old/"+n,"final/"+n) for t,n in [("夜間","lit"),("黃昏","dusk"),("白天","day"),("屋簷","roof"),("側面","lamp"),("洗手間","wc")]])
    pair("沿著步道","檢查燈下地面的明暗、遠方燈具與雲層遮月。保留白天日照和設施燈飾。","0.4.16","0.4.17",[(t,"old/"+n,"final/"+n) for t,n in [("夜行","walk"),("黃昏","evening"),("白天","street"),("全景","park"),("月光","moon"),("日照","sun")]])
    body+='<section><h2>路燈移動測試</h2><p>從經營新局用觸控操作。夜間切到同一台測試相機，檢查左、右兩處的照明與草地。拆除後對照最初空地，復原後對照移動結果。</p>'
    choices=[('空地','empty'),('放置','placed'),('移動','moved'),('拆除','removed'),('復原','restored'),('重讀','loaded')]
    for i,(t,n) in enumerate(choices):
        body+=f'<button aria-pressed="{str(i==0).lower()}">{t}</button>'
    for i,(t,n) in enumerate(choices):
        hide=' hidden' if i else ''
        body+=f'<img src="{data(root/(n+".png"),"image/png")}" alt="{t}"{hide}>'
    body+='</section>'
    def result(n):
        r=json.loads((root/(n+".json")).read_text())
        return f"{r['version']} {r['minGuests']} 至 {r['maxGuests']} 人，平均 {r['fps']} FPS，P95 {r['p95Ms']} ms"
    strip("百人園區","844 × 390，Chromium 軟體渲染。夜間 "+result("before")+"。夜間 "+result("night")+"。白天 "+result("bench")+"。客流會變動，手機實機待驗。",[("原夜間","before"),("新夜間","night"),("新白天","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0416" in sys.argv:
    import json,subprocess
    root=Path("docs/evidence/v0416")
    old,new=[json.loads((root/n/"trace.json").read_text()) for n in ("old","final")]
    assert len(old)==3 and len(new)==42
    assert all(a["name"]==b["name"] and a["camera"]==b["camera"] for a,b in zip(old,new[:3]))
    assert all(f["seconds"]==i/10 and f["camera"]==old[2]["camera"] for i,f in enumerate(new[2:]))
    video=Path(sys.argv[1]).with_name("Dreamscape-0.4.16-order.mp4")
    subprocess.run(["ffmpeg","-loglevel","error","-y","-framerate","10","-i",str(root/"final/frame%02d.jpg"),"-frames:v","40","-c:v","libx264","-pix_fmt","yuv420p","-crf","16","-movflags","+faststart",str(video)],check=True)
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.16 美術候選　／　冰果屋點餐</p>
    <p>三位顧客各自抬起左手，指向玻璃櫃再收回。四秒服務時間取自遊戲，示範園暫停後以合成顧客逐格取樣，每秒十張。影片播放速度無法代表裝置幀率。</p></header>"""
    body+=f'<video muted loop controls playsinline preload="auto" style="width:100%;border-radius:8px" poster="{jpg("final/frame22")}" src="{data(video,"video/mp4")}"></video>'
    pair("選擇口味","拖曳滑桿檢查櫃內冰品、抬肘幅度與手指位置。第一組為櫃內特寫，第二組為同一時刻的三位顧客，後兩組以舊版站姿作為對照。","0.4.15","0.4.16",[("冰品","old/case","final/case"),("三人點餐","old/group","final/group"),("抬手","old/frame00","final/frame15"),("指向","old/frame00","final/frame23")])
    strip("四秒服務時間","近側顧客比第一位晚 0.6 秒開始。",[(f"{i/10:.1f} 秒",f"final/frame{i:02}") for i in (0,9,13,17,23,27,31,35,39)])
    strip("觸控實測","從經營新局建造，重新整理並讀檔後開園。開園時注入五名測試顧客，近景使用測試相機。",[("建造","built"),("讀檔","loaded"),("開園","busy"),("購物","guests")])
    strip("百人園區","兩次獨立執行。實際客流與環境負載會變動。",[("0.4.15","../v0415/bench"),("0.4.16","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0415" in sys.argv:
    root=Path("docs/evidence/v0415")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.15 美術候選　／　晴灣長廊</p><p>由立面設計到實際遊戲。拖曳滑桿對照兩版的同一座示範園，切換日照和拍攝角度。固定視角拍攝時暫停遊客活動。</p></header>"""
    body+=f'<img src="{data(Path("art/Promenade.svg"),"image/svg+xml")}" alt="原創立面概念稿">'
    pair("冰果屋","檢查玻璃展示櫃、波浪遮棚和屋頂甜筒。","0.4.14","0.4.15",[(t,"old/"+n,"final/"+n) for t,n in [("外觀","gelato"),("展示櫃","case"),("屋頂","roof"),("黃昏","dusk"),("夜間","lit")]])
    pair("洗手間與園區","檢查磁磚、拱窗、百葉及門前空間。","0.4.14","0.4.15",[(t,"old/"+n,"final/"+n) for t,n in [("立面","wc"),("門扇","door"),("側窗","side"),("夜間","night"),("全景","park")]])
    strip("觸控建造與營運","經營新局鋪路、建造、旋轉及存讀檔。讀檔後加入五名測試顧客，再從介面開園。服務近景使用測試鏡位。",[("建造","built"),("讀檔","loaded"),("營業","busy"),("近景","guests")])
    strip("百人園區","兩次獨立執行，遊客位置及人數會隨模擬改變。",[("0.4.14","../v0414/bench"),("0.4.15","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0414" in sys.argv:
    import json
    root=Path("docs/evidence/v0414")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.14 美術候選　／　林蔭步道</p>
    <p>這次用 97 棵楓樹檢查鏡頭外的繪製成本。第一組圖表比較主畫面提交的三角形總數。太陽陰影另行計算。拖動下方滑桿可檢查原有樹影與輪廓。</p></header>"""
    titles=dict(overhead="俯視",lane="入口",cross="林間",under="仰視",reverse="轉身",dusk="黃昏",night="夜晚")
    old,new=[json.loads((root/n/'trace.json').read_text()) for n in ('old','final')]
    peak=max(x['triangles'] for x in old)
    body+='<h2>七個視角的三角形數</h2><p>米色代表 0.4.13，青綠色代表 0.4.14。</p>'
    for x,y in zip(old,new,strict=True):
        name=x['name']
        a,b=x['triangles'],y['triangles']
        body+=f'<article style="margin:1.4em 0"><b>{titles[name]}</b>　{a:,} → {b:,}　少 {100*(1-b/a):.1f}%'
        for n,tint in [(a,'#ffda93'),(b,'#65d9bc')]:
            body+=f'<div style="margin-top:5px;height:8px;border-radius:2px;background:{tint};width:{n/peak*100:.2f}%"></div>'
        body+='</article>'
    pair("濃蔭下的步道","固定位置及時間，隱藏遊客以便比較樹影。","0.4.13","0.4.14",[(titles[n],"old/"+n,"final/"+n) for n in ('lane','cross','under','reverse','overhead')])
    pair("傍晚與夜間","比較主畫面和樹冠下方地表。","0.4.13","0.4.14",[(titles[n],"old/"+n,"final/"+n) for n in ('dusk','night')])
    strip("觸控建造","從新局建造並轉向，移動、拆除、復原後重讀存檔。",[("種植","placed"),("移動","moved"),("拆除","removed"),("復原","restored"),("讀檔","loaded")])
    strip("百人管理畫面","原始百人範例，Chromium 軟體渲染。",[("0.4.13","../v0413/bench"),("0.4.14","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0413" in sys.argv:
    root=Path("docs/evidence/v0413")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.13 美術候選　／　樹影之下</p>
    <p>沿步道走到楓樹下，向左拉看新版。前兩組為相同位置的遊戲實拍，視線高度為 1.74 公尺。請留意分枝與葉柄銜接、葉背透光和遠景樹形。</p></header>"""
    pair("從路旁仰看","示範園 (8,36) 的楓樹，依序比較葉尖、枝幹和輪廓。","0.4.12","0.4.13",[(t,"old/"+n,"final/"+n) for t,n in [("逆光","rim"),("枝下","under"),("步道","walk"),("樹形","full")]])
    pair("園區中的樹冠","日落與夜間同機位，另有入口大道和管理視角。","0.4.12","0.4.13",[(t,"old/"+n,"final/"+n) for t,n in [("黃昏","dusk"),("夜間","night"),("入口大道","avenue"),("管理","park")]])
    strip("風吹葉動","每次推進 0.35 秒的定點取樣。可逐張對照葉面和天空之間的縫隙。",[(f"{i*.35:.2f} s",f"gust/gust{i}") for i in range(5)])
    body+="""<button id="gustReplay" type="button">播放五張取樣</button>
    <script>
    const replay=document.querySelector('#gustReplay'),frames=replay.previousElementSibling.querySelectorAll('button');
    let timer;
    const stopReplay=()=>{clearInterval(timer);timer=null;replay.textContent='播放五張取樣'};
    replay.onclick=()=>{
      if(timer){stopReplay();return}
      let index=0;
      frames[index].click();
      replay.textContent='暫停取樣';
      timer=setInterval(()=>{
        frames[++index].click();
        if(index===frames.length-1)stopReplay();
      },350);
    };
    for(const frame of frames)frame.addEventListener('click',e=>{if(e.isTrusted)stopReplay()});
    document.addEventListener('visibilitychange',stopReplay);
    </script>"""
    strip("調整過程","從第一輪葉背過暗、第二輪水平分層到候選樹形。",[("第一輪","trial/full"),("第二輪","layers/full"),("候選","final/full")])
    strip("觸控建造","從新局建造並轉向，移動、拆除、復原後重讀存檔。",[("種植","placed"),("移動","moved"),("拆除","removed"),("復原","restored"),("讀檔","loaded")])
    strip("百人園區","Chromium 軟體渲染，尚待 iPhone 實測。",[("0.4.12","../v0412/bench"),("0.4.13","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0412" in sys.argv:
    root=Path("docs/evidence/v0412")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.12 美術候選　／　晴灣楓徑</p>
    <p>拖動滑桿看同一棵楓樹的變化。低機位用於檢查根部，步行視線高度為 1.74 公尺。下方另有建造操作及早期版本的光照紀錄。</p></header>"""
    pair("沿著樹幹往上看","示範園的楓樹位於 (8, 36)。留意土壤交界、樹皮紋理與枝梢。","0.4.11","0.4.12",[(t,"old/"+n,"final/"+n) for t,n in [("樹根","root"),("樹皮","trunk"),("分枝","fork"),("全樹","full")]])
    pair("步道與全景","同一視線下的日夜照明。最後一張可比較遠景輪廓。","0.4.11","0.4.12",[(t,"old/"+n,"final/"+n) for t,n in [("日間","walk"),("黃昏","dusk"),("夜間","night"),("管理","park")]])
    strip("根部修改過程","第一輪根部偏硬，第二輪加上的側根有接縫，最後統一使用連續曲面。",[("第一輪","trial/root"),("第二輪","spurs/root"),("候選","final/root")])
    strip("觸控建造","建造時調高 0.25 m 並轉向，移動後存檔。拆除、復原再讀取原存檔。",[("種植","placed"),("移動","moved"),("拆除","removed"),("復原","restored"),("讀檔","loaded")])
    strip("百人園區","Chromium 軟體渲染，尚待 iPhone 實測。",[("0.4.11","../v0411/bench"),("0.4.12","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0411" in sys.argv:
    root=Path("docs/evidence/v0411")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.11 美術候選　／　近景風動</p>
    <p>向左滑看新版。比較草葉根部、外葉弧度與行走時的遠近過渡。前兩組是相同時間及鏡頭的逐格取樣。</p></header>"""
    pair("風中的草葉","0.42 m 低機位。每張推進 0.35 秒，留意葉根與葉尖。","0.4.10","0.4.11",[(f"{i*.35:.2f} s",f"../v0410/wind/wind{i}",f"wind/wind{i}") for i in range(5)])
    pair("步行視線","1.74 m 高度，沿草坪前進至路燈旁。","0.4.10","0.4.11",[(f"位置 {i+1}",f"old/step{i}",f"stride/step{i}") for i in range(7)])
    pair("路側與園景","固定遊戲時鐘與示範園鏡頭。","0.4.10","0.4.11",[(t,"../v0410/final/"+n,"meadow/"+n) for t,n in [("樹影","verge"),("日間","low"),("黃昏","dusk"),("夜間","night"),("全景","park")]])
    strip("遊戲操作","觸控模擬，從管理畫面透過搖桿入園，再返回管理選擇摩天輪。",[("管理","manage"),("漫遊","avenue"),("登艙","dock"),("高處","summit")])
    strip("百人園區","Chromium 軟體渲染。",[("0.4.10","../v0410/bench"),("0.4.11","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--0410" in sys.argv:
    root=Path("docs/evidence/v0410")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.10 美術候選　／　晴灣草地</p>
    <p>向左拉看新版。比較近景的草葉、陰影交界及遠景的草色。前兩組為固定鏡頭，整地組從經營新局開始操作。</p></header>"""
    pair("路旁的草地","示範園 844 × 500，同一組鏡頭切換版本。","0.4.9","0.4.10",[(t,"old/"+n,"final/"+n) for t,n in [("草坪","lawn"),("步道","verge"),("日間","low"),("黃昏","dusk"),("夜間","night")]])
    pair("管理鏡頭","平坦區域合併網格，編輯過的地形保留原有精度。","0.4.9","0.4.10",[(t,"old/"+n,"final/"+n) for t,n in [("俯視","field"),("低角度","shallow"),("全景","park")]])
    strip("草尖的風動","固定低機位，遊戲時鐘每張推進 0.35 秒。",[(f"{i*.35:.2f} s",f"wind/wind{i}") for i in range(5)])
    strip("觸控模擬","連續升高兩次，鋪設入口步道並存檔。整平後鋪路，再復原並讀取原存檔。",[("升高","raised"),("整平鋪路","paved"),("讀檔","loaded")])
    strip("百人園區","Chromium 軟體渲染，尚待 iPhone 實測。",[("0.4.9","../v049/bench"),("0.4.10","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--049" in sys.argv:
    root=Path("docs/evidence/v049")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.9 美術候選　／　晴灣山林</p>
    <p>向左拉看新版。前兩組以相同相機固定取景，實際操作組從遊戲管理畫面進入。請留意山稜、樹冠與設施輪廓的分離。</p></header>"""
    pair("山脈與林線","示範園 844 × 500，包含高處視野與林線接縫。","0.4.8","0.4.9",[(t,"old/"+n,"final/"+n) for t,n in [("全景","park"),("摩天輪","wheel"),("東側","east"),("山口","pass")]])
    pair("北側步道","同一個 1.74 m 高度的視角，依序切換日光、晚霞和夜空。","0.4.8","0.4.9",[(t,"old/"+n,"final/"+n) for t,n in [("白天","north"),("黃昏","dusk"),("夜間","night")]])
    pair("低角度遮擋修正","同為 0.4.9 開發版本。拉遠鏡頭後壓低近側丘陵，避免遮住遊樂園。","修正前","修正後",[("低角度","blocked/shallow","final/shallow")])
    strip("實際操作","從管理模式進入漫遊，使用左側搖桿通過拱門，再返回管理搭乘晨曦之輪。",[("管理","manage"),("漫遊","avenue"),("登艙","dock"),("高處","summit")])
    strip("百人園區","Chromium 軟體渲染。兩次測試的遊客數略有差異。",[("0.4.8","../v048/bench"),("0.4.9","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--048" in sys.argv:
    root=Path("docs/evidence/v048")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.8 美術候選　／　月桂木馬 · 站口與踏階</p>
    <p>向左拉看新版。七組畫面均來自遊戲，鏡頭與乘客資料一致。入口及扶手使用 1.74 公尺視點。乘客畫面固定同一班 10 人。</p></header>"""
    pair("站口與日夜光線","觀察黃銅包邊、扇形欄杆與踏面指引。","0.4.7","0.4.8",[(t,"old/"+n,"final/"+n) for t,n in [("扶手","rail"),("入口","entrance"),("黃昏","dusk"),("夜間","night")]])
    pair("出口動線","三張取自班次結束前的不同時刻。俯視角有旗幟遮擋，可切換側面查看。","0.4.7","0.4.8",[(t,"old/"+n,"final/"+n) for t,n in [("俯視","high"),("分列","file"),("離場","exit")]])
    strip("六座設施搭乘","透過示範園點選設施、搭乘及返回管理。截圖用來檢視構圖，無法呈現實機流暢度。",[(label,"seat"+str(i)) for i,label in enumerate(["飛車","摩天輪","木馬","極光塔","飛椅","海盜船"],1)])
    strip("百人園區","Chromium 軟體渲染。遊客人數與負載不同。",[("0.4.7","../v047/bench"),("0.4.8","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--047" in sys.argv:
    root=Path("docs/evidence/v047")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.7 美術候選　／　月桂木馬出口</p>
    <p>移動滑桿比較同一班 10 名乘客。從出口藍色箭頭看向步道，觀察前排轉彎時後排的間距。兩版在五個時間點的鏡頭與模擬座標一致。左側樹冠遮住部分乘客。</p></header>"""
    pair("月桂木馬　／　出口至步道","固定班次，Chromium 844 × 500。向左拉可看新版。","0.4.6","0.4.7",[(t,"old/"+n,"new/"+n) for t,n in [("轉彎","walk"),("通過出口","gate"),("散開","apron"),("離場","release"),("前進","bend")]])
    strip("百人園區","兩次均為軟體渲染，遊客數及負載有所差異。",[("0.4.6","../v046/bench"),("0.4.7","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--046" in sys.argv:
    root=Path("docs/evidence/v046")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.6 美術候選　／　乘客與座艙</p>
    <p>將滑桿向左移可看新版。A 與 B 是 Chromium 844 × 500 固定座位相對鏡頭，使用同一名檢查乘客。下方另附實際搭乘及存讀檔操作紀錄。</p></header>"""
    views=[("極光塔","tower"),("星環飛車","coaster"),("晨曦之輪","wheel"),("星河海盜船","boat"),("潮汐飛椅","swing"),("月桂木馬","mount")]
    pair("A　座艙與腿部","檢查小腿與椅墊前緣、鞋底、飛車腳踏空間、吊艙踏板和木馬腳鐙。","0.4.5","0.4.6",[(t,"base/"+n,"final/"+n) for t,n in views])
    pair("B　鞋面及腳鐙","首次調整座艙後，再改褲管、鞋舌與鞋帶，為木馬加上皮帶及腳鐙。","第一輪","本輪候選",[(t,"trial/"+n,"final/"+n) for t,n in views])
    pair("B2　步道人群","同一組 25 名遊客與兩種固定視距。","0.4.5","0.4.6",[("近看","base/street4","final/street4"),("街景","base/street14","final/street14")])
    strip("C　排隊、乘降與存檔","透過讀取選單匯入排隊中的園區，乘客入座時閉園、存檔與讀檔。運轉期間改為 4 倍速。",[(t,n) for t,n in [("排隊","waiting"),("上車","boarding"),("運轉","running"),("乘坐","riders"),("離座","leaving"),("離場","exited")]])
    strip("D　百人園區","844 × 390、1 倍速、省電模式。兩次測試的遊客人數略有不同，均為軟體渲染。",[("0.4.5","../v045/production"),("0.4.6","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--045" in sys.argv:
    root=Path("docs/evidence/v045")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.5 美術候選　／　乘客與握把</p>
    <p>向左拉看新版。A 與 B 在 Chromium 844 × 500 暫停示範園，放置同一服裝的乘客並固定車廂相對鏡頭。C 則經遊戲存檔選單匯入排隊中的園區，觀察實際乘降。</p></header>"""
    views=[("星環飛車","coaster"),("月桂木馬","mount"),("晨曦之輪","wheel"),("極光塔","tower"),("潮汐飛椅","swing"),("星河海盜船","boat")]
    pair("A　六種乘坐姿勢","比較座椅高度、前臂與安全桿的位置。木馬新增跨過鬃毛的皮革握把。","0.4.4","0.4.5",[(t,"base/"+n,"verified/"+n) for t,n in views])
    pair("B　近看雙手","第一輪已接上手肘與手掌，後續增加左右拇指、不同指長、指尖和臉部表情。","第一輪","本輪候選",[(t,"first/"+n,"verified/"+n) for t,n in views])
    strip("C　從排隊到離場","手部共用最佳化前的實測。上車期間閉園，保存進度後重讀同一班次。以時間點截圖檢查各階段，不能用來推論手機幀率。",[(t,n) for t,n in [("排隊","waiting"),("上車","boarding"),("運轉","running"),("搭乘","riders"),("離座","leaving"),("離場","exited")]])
    strip("D　管理視角","單檔版載入相同起始存檔，844 × 390 省電模式，Chromium 軟體渲染。",[("0.4.4","../v044/bench"),("0.4.5","production")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--044" in sys.argv:
    root=Path("docs/evidence/v044")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.4 美術候選　／　海岸花園</p>
    <p>向左拖動分隔線看新版。固定相機、暫停示範園並清空遊客，844 × 500。下方另附玩家版百人量測畫面。</p></header>"""
    pair("A　街景與植栽","比較花瓣、葉片、花心及沿街燈具。夜間使用燈罩本身發光，金屬保留環境反射。","0.4.3","0.4.4",[(t,"before/"+n,"final/"+n) for t,n in [("花圃","border"),("燈具","lamps"),("夕陽","dusk"),("夜景","night"),("俯視","park")]])
    pair("B　花園細節切換","比較按高度與按距離選擇細節。近處保留完整模型，遠處減少花瓣細節。","第一輪","距離分組",[(t,"after/"+n,"final/"+n) for t,n in [("步行","border"),("街景","lamps"),("夜景","night")]])
    pair("C　列車前後間距","首輪實景。僅縮短座椅外側前後懸伸量，保留座位、輪距與運轉週期。","0.4.3","0.4.4 第一輪",[(t,"../v043/after/"+n,"train/"+n) for t,n in [("彎道","turn"),("車頭","bow"),("椅背","rear"),("輪組","wheel")]])
    strip("D　夜間星燈","從中央步道左側移動星燈，拆除後連續復原兩次。可核對原位置、地面光斑及周邊明暗。",[(t,"relocate/"+n) for t,n in [("原位","placed"),("移動","moved"),("拆除","removed"),("復原","restored")]])
    strip("E　觸控與管理","Chromium 軟體渲染。手機尺寸不等於實機。",[("實際搭乘","seat1"),("百人測試","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--043" in sys.argv:
    root=Path("docs/evidence/v043")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.3 美術候選　／　星環飛車</p>
    <p>向左拉看完整新版。四個角度均在 Chromium 844 × 500 暫停示範園、清空遊客後固定車廂相對鏡頭。車尾視角是檢查鏡頭，實際搭乘見下方。</p></header>"""
    pair("A　海岸列車","檢查車頭琺瑯、黃銅飾條、座椅外殼、輪架及側導輪。","0.4.2","0.4.3",[(t,"before/"+n,"after/"+n) for t,n in [("車頭","bow"),("輪軸","wheel"),("轉彎","turn"),("椅背","rear")]])
    strip("B　搭乘與人群","在觸控模擬中選取星環飛車並搭乘。百人園區另以單檔玩家版匯入存檔，效能為軟體渲染。",[("搭乘","seat1"),("管理","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--042" in sys.argv:
    root=Path("docs/evidence/v042")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.2 美術候選　／　海岸車站與林帶</p>
    <p>將金色分隔線向左移可看完整新版。固定鏡頭比較使用遊戲內實景，園區時間暫停、遊客清空，連續拍攝三種光照。下方另有實際搭乘及百人場景。</p></header>"""
    pair("A　星環飛車月台","比較屋脊、弧形支撐、樓梯止滑條、扶手、照明位置和乘車動線。","0.4.1","0.4.2",[(t,"before/"+n,"after/"+n) for t,n in [("白天","station"),("黃昏","dusk"),("夜景","night")]])
    pair("B　園界與管理視角","遠景使用八種原創樹形。全景檢查同一個無遊客視角，繪製呼叫由 147 降至 104。","0.4.1","0.4.2",[(t,"before/"+n,"after/"+n) for t,n in [("林帶","ridge"),("全景","park")]])
    pair("C　林下植被","第一輪調整樹冠後，仍可見整排尖形草叢。第二輪改為彎曲葉簇，再調整背面受光與側視輪廓。","第一輪","第二輪",[("樹冠","trial/ridge","after/ridge"),("林下受光","trial/dark","after/ridge")])
    strip("D　玩家搭乘","示範園中由觸控選取設施進入搭乘。此組攝於林帶最終受光調整之前。",[("星環飛車","seat1"),("月桂木馬","seat3"),("潮汐飛椅","seat5")])
    strip("E　百人測試","同一起始存檔、844 × 390 管理視角。SwiftShader 為雲端軟體渲染。",[("0.4.1","../v041/reviewbench41"),("0.4.2","bench")])
    body+="<h2>以下為 0.4 歷史畫面</h2>"
    root=Path("docs/evidence/v04")
elif "--041" in sys.argv:
    root=Path("docs/evidence/v041")
    body=body.split('<p>0.4 美術')[0]+"""<p>0.4.1 美術候選　／　月桂木馬與遊客服飾</p>
    <p>拖曳金色分隔線，向左看新版，向右看舊版。前三張使用遊戲內的檢查鏡頭固定時間、遊客位置和構圖，便於檢視接縫及乘坐姿勢。實際遊玩流程另列在下方。</p></header>"""
    pair("A　近看木馬與服裝","960 × 600。比較耳朵、頸線、馬具、膝蓋、袖口及手肘。","0.4","0.4.1",[(t,"before/"+n,"after/"+n) for t,n in [("木馬雕刻","carving"),("跨坐","rider"),("服裝","portrait")]])
    pair("B　支柱位置","第一輪將支柱移至鞍前，第二輪移至鞍後，第三輪逐根接上方支臂。","較早版本","最終候選",[("支柱","trial/rider","after/rider"),("頂部支臂","trial/unsupported","after/rider")])
    strip("C　玩家搭乘","從示範園點選月桂木馬或潮汐飛椅，再點搭乘。此處為正常遊戲相機。",[("木馬","seat3"),("飛椅","seat5")])
    strip("D　營運中的木馬","此組在修改上方支臂前拍攝。匯入排隊測試存檔，閉園後重新讀檔。這組時間序列用來檢查上下客，沒有加速播放。",[("等待","waiting"),("上車","boarding"),("運轉","running"),("乘坐","riders"),("下車","leaving"),("離場","exited")])
    strip("E　百人園區","844 × 390 觸控模擬。使用同一份 120 人存檔，軟體渲染無法代表手機硬體。",[("0.4","../v04/release04"),("修改支臂前","bench041"),("0.4.1","reviewbench41")])
    body+="<h2>以下為 0.4 歷史驗收畫面</h2>"
    root=Path("docs/evidence/v04")
pair("01　同一座園區","拖動滑桿，向左看完整新版，向右看舊版。同一預設視角、1120 × 700。遊客數與資金隨擷取時間略有不同。","0.3 已發布","0.4 美術候選",[(t,"base-"+s,s) for t,s in [("日間","day"),("黃昏","dusk"),("夜景","night"),("入口步行","walk")]])
strip("02　從石拱廊走上大街","由漫遊入口向園內步行，轉頭觀察花台、樹冠、店面和路燈。",[("廣場","plaza04"),("街角","kiosk04")])
pair("03　拱廊的間接光","對比柱頭、拱石縫及內側。兩張均有 HDR 環境光與即時直射光。只改變固定入口的 lightMapIntensity。","關閉間接光","開啟間接光",[("入口石材","gate-off04","gate-on04")])
strip("04　設施搭乘","由示範園內逐座選取，檢查座位視野。靜態截圖不代表真機幀率。",[(n,"seat"+str(i)) for i,n in enumerate(["星環飛車","晨曦之輪","月桂木馬","極光塔","潮汐飛椅","星河海盜船"],1)])
pair("04b　調整初始視線","同一座位調整起始朝向，保留拖曳轉頭。飛椅及極光塔另調整出口支架與旗幟。","較早的視角","修正後",[(n,"original-"+str(i),"seat"+str(i)) for i,n in enumerate(["極光塔","潮汐飛椅","星河海盜船"],4)])
strip("05　移動與拆除","暫停園區，將月桂木馬移到左前方，拆除後復原。檢查樹影、地表磨損及欄杆是否殘留。",[("原位","placed"),("移動","moved"),("拆除","removed"),("復原","restored")])
strip("06　同一班乘客","以木馬排隊存檔進入測試。檢查上下車、運轉、閉園重讀及離場。",[("排隊","waiting"),("上車","boarding"),("運轉","running"),("乘坐","riders"),("下車","leaving"),("離場","exited")])
strip("06b　舊存檔漫遊","匯入版本 1 存檔，再存讀一次，從入口回頭看遊客。近距離可看到袖口接縫與肩部稜角。",[("走近","guests"),("近距離","guests2")])
strip("07　從空地編軌","以下五張取自 0.4 第一輪的玩家流程，保留早期林帶及站台供查核。後續已調整遠景。",[("編輯","build"),("離站","ride"),("途中","ride2"),("擴建","before"),("拆除","after")])
strip("08　百人園區","同一台雲端機器的 SwiftShader 軟體渲染。第二輪加入遠近模型切換，最終封裝使用固定種子的 120 人存檔。各輪遊客人數略有差異，均未達 30 FPS。",[("第一輪","early"),("加入 LOD","metrics04"),("最終封裝","release04")])
body+=f'<details><summary>原創概念稿　·　非遊戲畫面</summary><img src="{data(Path("art/Sunline.svg"),"image/svg+xml")}" alt="海岸長廊概念設計"></details>'
body+="""
<script>
for(const section of document.querySelectorAll('section')){
 const buttons=section.querySelectorAll('button'),images=section.querySelectorAll(':scope > img,:scope > .pair'),bar=section.querySelector('input');
 buttons.forEach((btn,i)=>btn.onclick=()=>buttons.forEach((other,j)=>{other.setAttribute('aria-pressed',String(j===i));images[j].hidden=i!==j}));
 if(bar)bar.oninput=()=>section.style.setProperty('--pct',bar.value+'%')
}
</script></html>"""
Path(sys.argv[1]).write_text(body)
