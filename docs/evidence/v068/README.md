# 0.6.8 旅客交會實測

2026-12-28 台灣。從 art/stable 176e2e3 接續。「＋ 建造 → 家庭 → 迷你飛機」接通橙色道路，營業後靠近入口看同一班乘客通過。[迷你飛機 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.8-aisle-21.mp4)｜[同鏡頭上舊下新](compare.jpg)｜[六名乘客發車存檔](departure.json)

## 同班重播

- tools/voluntary.mjs 以種子 83、913、3742 重播六款遊具。94 班共 531 人、收入 6873，每班時間、票款與人數和舊紀錄相同。30 Hz 記錄 287022 人幀，兩人中心距離低於 0.46 m 的配對取樣從 121 筆降至 1 筆。原來九班受影響，現在僅剩種子 83 第 1059 步的擺錘第一幀。乘客起步前已靠近，不改原始位置。登車途中與下車皆為零。見 prior.log、test.log。
- 迷你飛機為種子 913 第 786 步的實際自主發車，154 人園區，非手動排位。tools/boarding-replay.mjs 在前四秒每秒檢查 60 次，最低中心間距 0.069 → 0.484 m，最大單幀位移 0.061 m。從 0.8 秒的序列化資料重建計畫，核對後續位移、起訖點與原始乘客資料。另以相同視角錄三秒，8 Hz 擷取 25 幀，4 fps 無聲播放。影片沒有模擬真機幀率。
- tools/full-load.mjs 以合成四列滿載隊伍和實際座位驗證 17 款，15 款中央與兩側出口，加兩款交通對站。center-before.log 為 0.6.7 中央配置，依序記設施、過近配對取樣數、最大步幅（公尺）。另跑 tools/festival-gate.mjs 的近景模型頂點與閘口範圍檢查。
- 侷限包括號誌前尚未購票的其他旅客、跨班人群、乘客肢體與車殼的連續接觸。中心距離及固定樣本無法排除所有穿模。

## 重現

在 Node 24 環境執行 npm test、npm run build。啟動 Vite 5179 後另開終端機，使用 Chromium、Playwright 與 ffmpeg。

```sh
export PARK_URL=http://localhost:5179
FESTIVAL_SCENES=/tmp/parks node tools/festival-test.mjs
GATE_VIEW=aisle python tools/festival-film.py docs/evidence/v068/departure.json /tmp 21
python tools/festival-play.py /tmp/parks /tmp/views
python tools/festival-gallery.py docs/evidence/v068 /tmp/gallery.html 0.6.8
python tools/festival-cost.py docs/evidence/v060/mixed.json
```

## 畫面與玩家入口

Chromium 156，844×390 觸控模擬。由建造面板操作配色與建造，檢查道路連通。序列化重載後點搭乘，逐款以 101 個時點檢查第一座鏡頭，回管理畫面拆除。各一張實際乘坐畫面，不代表人工觀看全部週期。另以 ZIP 操作自由軌道，以及單檔 HTML 匯入 120 人合成舊檔並拒收錯誤月台。

|設施|建造後|乘坐|夜景|
|---|---|---|---|
|大型迴旋擺錘|[查看](views/park14.jpg)|[查看](views/fp14.jpg)|[查看](views/night14.jpg)|
|360度翻轉機|[查看](views/park15.jpg)|[查看](views/fp15.jpg)|—|
|雙臂旋轉機|[查看](views/park16.jpg)|[查看](views/fp16.jpg)|—|
|高速迴旋盤|[查看](views/park17.jpg)|[查看](views/fp17.jpg)|—|
|碰碰車|[查看](views/park18.jpg)|[查看](views/fp18.jpg)|—|
|旋轉茶杯|[查看](views/park19.jpg)|[查看](views/fp19.jpg)|—|
|觀光小火車|[查看](views/park20.jpg)|[查看](views/fp20.jpg)|—|
|迷你飛機|[查看](views/park21.jpg)|[查看](views/fp21.jpg)|—|
|旋轉熱氣球|[查看](views/park22.jpg)|[查看](views/fp22.jpg)|—|
|激流泛舟|[查看](views/park23.jpg)|[查看](views/fp23.jpg)|[查看](views/night23.jpg)|
|急流泛木|[查看](views/park24.jpg)|[查看](views/fp24.jpg)|—|
|水上碰碰船|[查看](views/park25.jpg)|[查看](views/fp25.jpg)|—|
|水上滑道|[查看](views/park26.jpg)|[查看](views/fp26.jpg)|—|
|鬼屋|[查看](views/park27.jpg)|[查看](views/fp27.jpg)|—|
|迷宮|[查看](views/park28.jpg)|[查看](views/fp28.jpg)|—|
|室內故事乘騎|[查看](views/park29.jpg)|[查看](views/fp29.jpg)|[查看](views/night29.jpg)|
|觀光纜車|[查看](views/park30.jpg)|[查看](views/fp30.jpg)|—|
|漢堡店|[查看](views/park31.jpg)|—|—|
|烘焙甜點店|[查看](views/park32.jpg)|—|—|
|咖啡店|[查看](views/park33.jpg)|—|—|
|紀念品店|[查看](views/park34.jpg)|—|—|
|主題餐廳|[查看](views/park35.jpg)|—|—|
|急救站|[查看](views/park36.jpg)|—|—|
|露天表演舞台|[查看](views/park37.jpg)|—|[查看](views/night37.jpg)|

[155 人混合園區](views/mixed.jpg) · [實測記錄](touch.log)

npm run build、npm test 四組 153+9+4+31，無失敗或跳過。另驗證座椅、轉身、47 組閘口及滿載路線。17 款中央配置的過近取樣總數由 4271 降至零，含側出口共 47 組也均為零。這是固定隊列測試，與自主客流的剩餘一筆分開計算。

## 相同場景效能

以 v060/mixed.json、Chromium 156 SwiftShader、844×390、155 人、110 次繪製測量。暖機三幀後每次取十二幀，P95 取最近秩即最大值，第二次反轉執行順序。cost-5178 為 0.6.7，5179 為 0.6.8。

|版本|次序|FPS|P95 ms|模擬中位 ms|提交中位 ms|JS 峰值 MiB|
|---|---|---:|---:|---:|---:|---:|
|0.6.7|第一輪先|2.06|515.8|3.3|5.65|85.8|
|0.6.8|第一輪後|1.80|609.5|4.1|6.75|81.5|
|0.6.8|第二輪先|1.94|566.2|3.7|4.60|80.4|
|0.6.7|第二輪後|2.13|516.8|3.1|3.90|81.6|

兩輪軟體渲染都有回退，模擬及提交時間較長，主要時間仍落在軟體繪圖與同步讀回。短樣本不足以歸因或判斷記憶體洩漏。未測硬體 GPU 及 iPhone。支架遮擋、肢體與機構接觸及商業級美術仍待驗收。
