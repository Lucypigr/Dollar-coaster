# 0.6.7 月台實測

[擺錘入口](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.7-gate-14.mp4) · [小火車出口](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.7-rear-20.mp4)

gate-14.jpg 和 rear-20.jpg 上為 426c2aa，下為本版。固定滿載近鏡，每秒取 8 幀，共 25 幀，以 4 fps 無聲重播。擺錘 12 人收入 204，小火車 8 人收入 96 且全員下車。首輪火車錄影時頁面重載中斷，完成修改後重錄。重現方式如下，另啟 Vite 5166。

```sh
FESTIVAL_SCENES=/tmp/parks node tools/festival-test.mjs
PARK_URL=http://127.0.0.1:5166 BOARDING=1 GATE_VIEW=gate python tools/festival-film.py /tmp/parks /tmp 14
PARK_URL=http://127.0.0.1:5166 BOARDING=1 GATE_VIEW=rear python tools/festival-film.py /tmp/parks /tmp 20
node tools/festival-gate.mjs
```

滿載四列，15 款各三種出口偏移，兩款對站各一種。以實際座標與近景角色頂點每秒取 15 次，檢查柱、欄杆、圍欄末端保守包圍範圍。baseline.log 共 24427 人幀，入場 3064、出場 3155 次觸及。中途方案仍擋到偏移茶杯轉彎，保留標牌柱並移除分隔欄。after.log 共 20030 人幀，兩者皆零。通行時間不同使取樣量改變。對站閘口旅客中心最近距離，小火車 0.012 → 0.675 m，纜車 0.008 → 0.731 m。另以射線核對欄杆、踏面與對站箭頭。未涵蓋連續三角面碰撞或全路段人際距離。

npm run build、npm test 四組 153+9+4+31，無失敗或略過。見 test.log。自主 94 班有 9 班共 121 筆近距離，出口零。touch.log 與 views 為九款建造接路、乘坐、重載、拆除及混合園區。package、legacy 分別驗證自由軌道與合成舊檔，拒收錯誤月台並保留原存檔。

## 軟體渲染

tools/festival-cost.py 以 v060/mixed.json，Chromium 156 SwiftShader，844×390，155 人，暖機 3 幀後 12 幀。P95 取最近秩，等於本組最大值。

|版本及資料檔編號|FPS|P95 ms|模擬中位 ms|提交中位 ms|JS 峰值 MiB|繪製次數|
|---|---:|---:|---:|---:|---:|---:|
|0.6.6 5169|2.29|486.2|3.0|3.75|87.1|110|
|0.6.7 5166|2.19|508.3|3.4|4.2|81.4|110|

時間主要在軟體繪圖與同步讀回。短樣本不足以判斷長期變化。未驗硬體 GPU、iPhone 或最終美術。
