# 0.6.1 · 月台與上下車驗證

2026-12-28，工程基準 1774930。沿用 [24 種設施的實拍、混合園區及經營數據](../v060/README.md)。相同的 0.6.0 混合園區也作為本次舊檔。

## 六款旋轉遊具

固定朝向 90°、滿載、共用出口。以每模擬秒 30 個時點，沿 passenger 的進出站階段取樣實際渲染錨點。轉軸區定義為乘客中心與對應軸心的水平距離小於 1.58 公尺。雙臂旋轉機取最近的兩端轉軸。近距離計數以同一時點兩人中心距離小於 0.46 公尺為一筆，同一對可能連續計入。下列數字適用於測試隊形，不能換算成穿模人數。

|遊具|人次取樣|進入轉軸區，前 → 後|近距離配對，前 → 後|
|---|---:|---:|---:|
|大型迴旋擺錘|7224|210 → 0|7142 → 127|
|雙臂旋轉機|7224|236 → 0|5470 → 115|
|高速迴旋盤|6020|204 → 0|5468 → 66|
|旋轉茶杯|4820|29 → 0|3589 → 0|
|迷你飛機|2892|76 → 0|1324 → 0|
|旋轉熱氣球|3856|143 → 0|2597 → 0|
|合計|32036|898 → 0|25590 → 308|

[修改前](before.log) · [修改後](after.log) · [觸控](touch.log) · [影片過程](film.log) · [測試](test.log) · [幾何](budget.log) · [ZIP](package/run.log) · [0.4.58 舊檔](legacy/result.log) · [發布檔案](web.sha256)

- 工程分支以 Node 24 執行 node tools/platform-audit.mjs。將該檔複製至基準版 tools 目錄執行可重現前測。npm test 額外驗證左右偏移出口、每張座位的唯一性、舊版途中讀檔序號、踏板展收與原遊戲回歸。
- 視覺採 Chromium SwiftShader 844×390 觸控模擬。高速迴旋盤測試採 10 人預排隊伍，正常售票及派車。錄影每模擬秒取 4 幀，呈現前後各 12 秒，省略中間 20 秒運轉，無聲。這是轉場檢查，無法代替手機實機速度。保留 [0.6.0 完整運轉](../v060/README.md)。
- 仍有 308 筆近距離配對。轉軸區零侵入無法證明每個乘客的衣物、手腳、鄰座、欄杆或其他設施皆無相交。候選版仍待 iPhone Safari、硬體 GPU 與最終美術驗收。沒有降低畫質、減少訪客或修改派車容量。

## 重播

需 Node 24、Chromium、Python Playwright 與 ffmpeg。先在工程分支執行 npm run dev -- --host 127.0.0.1 --port 5163 --strictPort。另一個終端執行以下命令。原始試玩證據用 0.6.0 生成的空場、預排及混合檔，載客時才決定新一輪的投影方式。

```sh
mkdir -p /tmp/stations
FESTIVAL_SCENES=/tmp/stations node tools/festival-test.mjs
export PARK_URL=http://127.0.0.1:5163
BOARDING=1 python tools/festival-film.py /tmp/stations /tmp/film 17
python tools/festival-play.py /tmp/stations /tmp/views 14 16 17 19 21 22
```

單座高速迴旋盤近景幾何由 56,498 增至 59,090 個三角形，網格提交項目由 18 增至 20。新增項目是前後兩片可收回步道。此計數不等於手機 GPU 時間，前版的 FPS 數字不能用來宣稱本版真機通過。

## 3cfd3d3 驗證紀錄

六款遊具皆通過觸控模擬建造、接路、存讀、親乘與拆除。另重載 [155 人混合園區](views/mixed.jpg)。[高速迴旋盤 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.1-17.mp4) 的預排 10 人全部離座，票收 160。ZIP 版自由軌道、交錯、遙測與存讀通過，頁面錯誤 0。0.4.58 舊檔保留 120 名遊客，無效月台資料遭拒且未覆寫。

|遊具|俯視|親乘|
|---|---|---|
|大型迴旋擺錘|[俯視](views/park14.jpg)|[親乘](views/fp14.jpg)|
|雙臂旋轉機|[俯視](views/park16.jpg)|[親乘](views/fp16.jpg)|
|高速迴旋盤|[俯視](views/park17.jpg)|[親乘](views/fp17.jpg)|
|旋轉茶杯|[俯視](views/park19.jpg)|[親乘](views/fp19.jpg)|
|迷你飛機|[俯視](views/park21.jpg)|[親乘](views/fp21.jpg)|
|旋轉熱氣球|[俯視](views/park22.jpg)|[親乘](views/fp22.jpg)|
