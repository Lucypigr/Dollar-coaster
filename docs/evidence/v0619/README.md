# 0.6.19 午夜無軌車

2026-12-28（台灣），工程基準 1f75eed。＋ 建造 → 沉浸 → 鬼屋，選色、接通步道，點設施再點搭乘。7×7，建造 3,900，單人 16，四席，運轉 32 秒，上下車各 10 秒。

[兩版同鏡頭，上舊下新](compare.jpg) · [車身](car-5194/27-dock.jpg) · [鬼屋第一人稱](views/fp27.jpg) · [故事車](car-5194/29-dock.jpg) · [MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.19-midnight.mp4)

## 機構與驗收界線

原先 27、29 共用輪軸車架、鋼軌、轉向及移動路線。現在 27 使用平面球輪底盤與可轉向、傾斜的上艙。沿用原建築和中心參考曲線，三段由底盤往舞台側移 0.9 m 再退回，車艙另轉約 6°，依劇場燈光提示俯仰和側傾。屬於按時間驅動的車輛動畫，沒有模擬輪胎接觸力。月兔故事車保留軌道、平緩轉向與氣球追月。固定近拍四張 29 號新舊 JPEG 逐檔相同。

- tools/theatre.mjs 以 961 個時間點檢查轉盤車底四角相對地面與舞廳邊界，最小餘量 0.217 m，首席最大相鄰位移 0.129 m。初測發現強制底盤水平使回站視點有約 0.014 mm 差距，因此保留原有月台斜度並在離站後轉平。四席起終點矩陣與原車差值均小於 0.000001。另測三次演出、時間倒放與門簾通行。未涵蓋所有乘客肢體與物件的碰撞。
- [中央視野](test.log)兩款首席各測 101 個時點、九條射線。[固定結構](eyes.log)每款四席各 241 個時點，27 和 29 最近距離分別 1.969 和 1.749 m。固定鏡位僅供驗收，實際遊戲相機未修改。
- [幾何預算](budget.log)對照[上版](../v0618/budget.log)，鬼屋由 57,876 面、14 個網格變為 55,396 面、15 個網格。月兔維持 56,888 面、12 個網格。依[0.4.56 清單](baseline.log)核對 51 檔，13 個 TypeScript 檔已在後續版本演進，本次與 1f75eed 比對清單內零變更，未覆蓋歷史清單。
- [影片](film.log)全程經遊戲渲染，844×390，模擬每秒 2 幀，105 幀共 52.5 秒。另以同一引擎離線合成[效果音](effects.log)。已檢視逐幀縮圖。外觀鏡頭受屋頂遮擋，另提供室內定點近拍。無法據此評估實機平順度。

## 重播

Node 24、Chromium、Playwright、FFmpeg。另開 npm run dev，依實際連接埠設定 PARK_URL。

```sh
mkdir -p /tmp/nocturne
FESTIVAL_SCENES=/tmp/nocturne node tools/festival-test.mjs
node tools/theatre.mjs
node tools/eye-clearance.mjs
node tools/ride-view.mjs 27 29
export PARK_URL=http://localhost:5194
DARK_CAR=1 python tools/festival-film.py /tmp/nocturne /tmp/car 27 29
TRANSIT_SAVE=1 python tools/festival-film.py /tmp/nocturne /tmp/car 27 29
RIDE_AUDIO=1 python tools/festival-film.py /tmp/nocturne /tmp/car 27
python tools/motor-render.py /tmp/car/Dreamscape-0.6.19-27.mp4 /tmp/midnight.mp4
COST_RIDES=27,29 python tools/festival-cost.py docs/evidence/v060/mixed.json /tmp/mixed.jpg /tmp/nocturne
```

## 回歸

- [自動化](test.log)共 227 項通過，零失敗、零跳過，另有腳本斷言。重播 52、100、155 人園區和廣場。94 班自主發車，531 人次、票收 6,873，同批下車過近取樣 0，跨群仍可能交錯。
- [Chromium 156 觸控模擬](touch.log) 844×390，24 種建造、連通、重載及拆除，17 種第一人稱入口，另載入 155 人混合園區。兩款室內車各四席各 101 個時點，座面接觸間距為零。
- [兩車滿載中途存讀](save.log)經選單存檔、重新整理再讀檔，八席世界矩陣最大差均為 0，回站所有人一次造訪，收入分別維持 64 和 68。新版本同版測試。另以[0.4.58 合成舊檔](legacy/result.log)保留 125 物件和 120 名遊客，拒絕損壞月台且原檔保留。[ZIP](release/run.log)通過自由軌道、交叉、試車儀表和存讀。
- [運轉影片](film.log)為 27 號完整週期，29 號保留原有演出，另見[月兔畫面](views/fp29.jpg)。

## 效能

Chromium SwiftShader 844×390，各場景暖機 3 幀再取 12 幀。FPS 用含同步讀回的平均幀耗時換算，最近秩 P95 為樣本最大值。模擬、畫面更新與提交、繪製次數均為中位數。未強制回收 JS 記憶體。

|場景|版本|FPS|P95 ms|模擬 ms|提交 ms|繪製次數|峰值 JS MiB|
|---|---|---:|---:|---:|---:|---:|---:|
|155 人|[0.6.18](cost-5199.json)|2.31|480.0|3.00|4.65|113|87.1|
|155 人|[0.6.19](cost-5194.json)|2.17|568.4|3.35|5.30|113|79.1|
|鬼屋|[0.6.18](mixed-5199-27.json)|1.38|861.6|0.10|2.50|25|77.3|
|鬼屋|[0.6.19](mixed-5194-27.json)|1.50|748.5|0.10|2.35|25|75.7|
|故事|[0.6.18](mixed-5199-29.json)|1.48|711.0|0.20|2.80|23|86.3|
|故事|[0.6.19](mixed-5194-29.json)|1.54|740.5|0.10|2.10|23|59.0|

三組繪製次數均持平，混合園區 P95 增加，鬼屋 P95 降低。大部分時間在軟體繪製和同步讀回。未修改的月兔亦有波動，短樣本無法推論長期記憶體或硬體 GPU 效能。iPhone Safari 新版尚待真機驗收。
