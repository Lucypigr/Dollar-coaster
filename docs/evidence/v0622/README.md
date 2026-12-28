# 0.6.22 試玩、設施與人群驗收

2026-12-28（台灣），從 76c59c3 接續。開啟試玩連結前先保存個人進度，建議另開分頁。四個入口只讀取專案隨附的指定場景。一般遊戲不下載場景。請保持橫向、前景與 1 倍速度，先別開面板或建造。載入約 3 秒後自動開始，量測約 15 秒。完成可下載 JSON 或關閉繼續遊玩。量測取消時可從「☰ → 本機效能」重測。

- [混合園區](https://lucypigr.github.io/Dollar-coaster/?trial=mixed)包含多款新設施。人流基準可選 [52 人](https://lucypigr.github.io/Dollar-coaster/?trial=52)、[100 人](https://lucypigr.github.io/Dollar-coaster/?trial=100)、[155 人](https://lucypigr.github.io/Dollar-coaster/?trial=155)。園區保持營業，人數會改變。
- [正式遊戲](https://lucypigr.github.io/Dollar-coaster/)維持原有鍵名。試玩存檔使用 dreamscape.trial.場景代號，備份、藍圖亦分開。重開試玩網址會載入原始場景，從選單讀檔才會還原該試玩進度。試玩連結適用於 Pages 或架站版，離線單檔只含一般入口。沒有上傳量測資料。
- FPS、P95 採 requestAnimationFrame 間隔。simMeanMs 是模擬迴圈的平均牆鐘時間，含未觸發固定步進的幀。submitMeanMs 含場景更新、繪製提交及可能的等待。兩者未隔離 GPU，不能相加當作完整幀時間。JS 堆積為末幀瀏覽器回報值，無支援時為 null。trialEntry 僅指進入時選用的連結，匯入或開新局後需重新開啟網址才可比較。
- [觸控腳本](https://github.com/Lucypigr/Dollar-coaster/blob/art/stable/tools/trial-package.py)使用生產 ZIP 掛在子路徑，未知代號不載入其他資源。模擬混合園區首次回傳 503，點重試後再驗證四份報告。早期測試誤以示範園已閉園為前提，確認 fresh(true) 為營業中後更正。首版按鈕需捲動，縮短文字後增加可見範圍檢查。

## 交錯評估

[月台](https://github.com/Lucypigr/Dollar-coaster/blob/art/stable/docs/evidence/v0611/queue.json)場景，種子 83、8 名乘客。每次模擬 10 秒，乘客與路人中心小於 46 cm 算一次，並記錄最短距離及單一配對最長連續幀。頻率是更新率，並非硬體 FPS。試作使用最近兩次乘客座標向前外推 0.24 秒、最多 45 cm，額外保留預測落點。三組最近距離均變差，故未發布。另一個在 12 個方向挑選最大空間的試作在 95 幀獨立重播出現 95 次過近，亦未採用。保留 0.6.21 的 gate-space.ts，回歸新增最小距離保護。0.13 m 只是特定短窗的歷史下限。擁擠時仍有短暫交錯。此測量無法檢出所有全身碰撞。

|Hz|版本|過近次數|最近 cm|最長連續幀|路人彼此|步幅 cm|
|---|---|---:|---:|---:|---:|---:|
|15|[0.6.21](gate-5203-15.json)|36|15.70|8|9|28.46|
|15|[未採用](gate-rejected-15.json)|30|8.15|8|9|28.58|
|15|[0.6.22](gate-5194-15.json)|36|15.70|8|9|28.46|
|30|[0.6.21](gate-5203-30.json)|71|13.23|15|14|15.11|
|30|[未採用](gate-rejected-30.json)|57|8.93|13|14|15.11|
|30|[0.6.22](gate-5194-30.json)|71|13.23|15|14|15.11|
|60|[0.6.21](gate-5203-60.json)|160|7.97|34|26|13.53|
|60|[未採用](gate-rejected-60.json)|118|5.26|28|26|13.53|
|60|[0.6.22](gate-5194-60.json)|160|7.97|34|26|13.53|

## 手機尺寸試玩

Chromium 156、SwiftShader、844×390，觸控模擬。[發行包紀錄](trial/run.log)。有其他測試同時執行，只用來驗證面板、重試、下載和存檔隔離，不能當作機型比較。未使用硬體 GPU 或 iPhone。

|入口|量測人數|幀數|FPS|P95 ms|模擬 ms|提交 ms|結果|
|---|---|---:|---:|---:|---:|---:|---|
|[52](trial/52.json)|53–56|6|0.36|3883.2|5.28|52.02|[實拍](trial/52.jpg)|
|[100](trial/100.json)|100–102|7|0.44|3349.8|1.73|11.89|[實拍](trial/100.jpg)|
|[155](trial/155.json)|155–155|6|0.39|3383.2|3.05|15.15|[實拍](trial/155.jpg)|
|[mixed](trial/mixed.json)|155–155|10|0.65|1933.2|4.35|9.12|[實拍](trial/mixed.jpg)|

## 設施逐項核對

[畫面操作](touch.log)從準備好的道路場景開始，觸控建造、選色、接路、存讀與拆除，遊具另進首座。[營運測試](test.log)將一名遊客放入隊伍，確認收費時點、營運中序列化重載、週期結束、收入、訪次與成本。另有自主選擇與混合園區測試。金額為單次收費。乘坐圖為單一時點，之前 0.6.21 的完整週期影片可供對照，發布補驗已重錄全部 17 款。此版未改遊具、動畫或人流。

|ID|設施|建造費|單次收費|觸控與營運|視角|
|---|---|---:|---:|---|---|
|14|[大型迴旋擺錘](views/park14.jpg)|$3950|17|通過|[首座](views/fp14.jpg)|
|15|[360度翻轉機](views/park15.jpg)|$3200|16|通過|[首座](views/fp15.jpg)|
|16|[雙臂旋轉機](views/park16.jpg)|$4100|17|通過|[首座](views/fp16.jpg)|
|17|[高速迴旋盤](views/park17.jpg)|$3750|16|通過|[首座](views/fp17.jpg)|
|18|[碰碰車](views/park18.jpg)|$1750|9|通過|[首座](views/fp18.jpg)|
|19|[旋轉茶杯](views/park19.jpg)|$1400|8|通過|[首座](views/fp19.jpg)|
|20|[觀光小火車](views/park20.jpg)|$4800|12|通過|[首座](views/fp20.jpg)|
|21|[迷你飛機](views/park21.jpg)|$1750|10|通過|[首座](views/fp21.jpg)|
|22|[旋轉熱氣球](views/park22.jpg)|$2150|11|通過|[首座](views/fp22.jpg)|
|23|[激流泛舟](views/park23.jpg)|$3750|15|通過|[首座](views/fp23.jpg)|
|24|[急流泛木](views/park24.jpg)|$4250|17|通過|[首座](views/fp24.jpg)|
|25|[水上碰碰船](views/park25.jpg)|$2150|11|通過|[首座](views/fp25.jpg)|
|26|[水上滑道](views/park26.jpg)|$3650|15|通過|[首座](views/fp26.jpg)|
|27|[鬼屋](views/park27.jpg)|$3900|16|通過|[首座](views/fp27.jpg)|
|28|[迷宮](views/park28.jpg)|$2550|12|通過|[首座](views/fp28.jpg)|
|29|[室內故事乘騎](views/park29.jpg)|$4600|17|通過|[首座](views/fp29.jpg)|
|30|[觀光纜車](views/park30.jpg)|$5200|14|通過|[首座](views/fp30.jpg)|
|31|[漢堡店](views/park31.jpg)|$390|7|通過|商服|
|32|[烘焙甜點店](views/park32.jpg)|$340|6|通過|商服|
|33|[咖啡店](views/park33.jpg)|$360|6|通過|商服|
|34|[紀念品店](views/park34.jpg)|$480|9|通過|商服|
|35|[主題餐廳](views/park35.jpg)|$1250|13|通過|商服|
|36|[急救站](views/park36.jpg)|$580|0|通過|商服|
|37|[露天表演舞台](views/park37.jpg)|$1450|8|通過|商服|

## 回歸與重播

- [npm test](test.log) 結束碼 0，229 通過、0 失敗、0 跳過，另含獨立檢查。自主派車 94 批、531 人、收款 6,873。同批近距離計數為零，跨群另見上表。面板文案收短後重新建置並重測前端，Node 測試與面板文案無相依。TypeScript 及 Vite 通過，有大型套件提醒。
- [發行 ZIP](release/run.log)測自由雲霄飛車、雙灣交錯、遙測和存讀。[單檔](legacy/result.log)讀入 0.4.58 的 125 物件、120 人，無效月台不覆寫現有園區。兩組頁面無例外。
- [月台實拍 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.22-dispatch.mp4)取遊戲兩秒，25 幀、4 fps、無聲慢放。已看連續縮圖，派車後乘客逐一往右，行人仍會擠在同一側。影片從派車前開始，量測由派車當步開始。第一人稱另對照[上版逐時點證據](https://github.com/Lucypigr/Dollar-coaster/tree/main/docs/evidence/v0621)。

以下在工程根目錄執行。另以 Vite 啟動開發版。基準工作樹使用獨立 Vite 快取，避免共用依賴快取時發生 504。

```sh
npm run build
(cd dist && zip -qr /tmp/game622.zip .)
python tools/trial-package.py /tmp/game622.zip /tmp/report622
mkdir -p /tmp/scenes622
FESTIVAL_SCENES=/tmp/scenes622 node tools/festival-test.mjs
export PARK_URL=http://127.0.0.1:5194
python tools/festival-play.py /tmp/scenes622 /tmp/views622
for hz in 15 30 60; do
  RATE=$hz python tools/dispatch-neighbours.py docs/evidence/v0611/queue.json
done
QUEUE_VIEW=1 python tools/festival-film.py docs/evidence/v0611/queue.json /tmp/replay622 14
python tools/festival-cost.py docs/evidence/v060/mixed.json /tmp/mixed622.jpg
```

## 同機同鏡頭

Chromium 156、SwiftShader 844×390，155 人混合園，獨立順序執行。暖機 3 幀、取 12 幀，含同步讀回，最近秩 P95 為最大值。模擬、提交與繪製次數用中位數。未啟動自動量測。

|版本|FPS|P95 ms|模擬 ms|提交 ms|繪製次數|峰值 JS MiB|畫面|
|---|---:|---:|---:|---:|---:|---:|---|
|[0.6.21](cost-5203.json)|2.32|531.7|3.20|4.35|113|83.1|[舊](mixed-5203.jpg)|
|[0.6.22](cost-5194.json)|2.06|537.4|3.20|4.80|113|81.0|[新](mixed-5194.jpg)|

本次新版短測較慢，兩張圖未見明顯缺件。模擬中位數與繪製次數一致。大部分耗時仍在軟體繪製和讀回。樣本不足以推論長期效能、硬體 GPU 或手機流暢度。

## 發布補驗

[17 款第一人稱連續縮圖](tour.jpg)與[重播結果](tour.log)。以 bd6a675 執行 TOUR_VIEW=1，每款觸控搭乘，完整週期取 25 幀，檢查首座與攝影機對位、乘客數及返回管理後卸客。已看連續縮圖，未做逐幀人體碰撞檢查。tools/tour-reel.py 合輯 425 幀、17 章、106.25 秒，4 fps 無聲快轉。另附於對話，SHA256 與上版一致，為 dc754c070b268fb8f17c13782953a4dcd67864bf83ebbbdf3989f0b9877cf2dc。
