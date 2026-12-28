# 0.6.5 · 乘坐腳踏與車體淨空

工程基準 2885cbd。從「＋ 建造 → 家庭 → 碰碰車」確認建造、接路後選搭乘。下列近景以測試鏡頭跟隨首座，發車後一秒拍攝。一般遊戲鏡頭見 views。正值為鞋底到踏面空隙，負值為射線先遇到的阻擋，單位 mm。

|遊具|0.6.4 範圍|0.6.5|近景|
|---|---:|---:|---|
|碰碰車|−337 至 −246|0|[前](before/18.jpg) / [後](after/18.jpg)|
|迷你飛機|−223 至 −213|0|[前](before/21.jpg) / [後](after/21.jpg)|
|水上碰碰船|−90|0|[前](before/25.jpg) / [後](after/25.jpg)|
|激流泛舟|−71 至 250|0|[前](before/23.jpg) / [後](after/23.jpg)|
|大型迴旋擺錘|345|0|[前](before/14.jpg) / [後](after/14.jpg)|

腳踏板直接連接原座柱，保留下層底板及黃銅包邊。碰碰車縮短前蓋，飛機保留腹部高度，碰碰船下移甲板，泛舟調整環形護舷。未改乘客、鏡頭、遊客決策、票價或存檔。

## 重現

Node 24 執行 node tools/seat-contact.mjs。把同一腳本套在 2885cbd 會失敗，見 baseline.log。before.log 僅為最初的腳踝中心調查。正式測試對 17 款 113 座各取 11 個運轉時點，使用實際近景小腿實例，沿膝至鞋底軸在足跟、踝及前掌三處發射射線，依網格下緣估算鞋底。兩腳共 7458 筆，取整至毫米後容差 1 mm。after.log 及 test.log 全為零，原有座面及握桿檢查保留。這不涵蓋足部全部頂點、上下車途中每個姿勢或遠距 LOD。

依 [0.6.0](../v060/README.md) 啟動 Vite，令 PARK_URL 指向該伺服器，輸出路徑可自行指定。
```sh
FESTIVAL_SCENES=/tmp/parks node tools/festival-test.mjs
FOOT_VIEW=1 python tools/festival-film.py /tmp/parks /tmp/detail 18 21 25 14 23
python tools/festival-play.py /tmp/parks /tmp/views $(seq 14 30)
python tools/festival-film.py /tmp/parks /tmp/film 18
node tools/seat-gallery.mjs docs/evidence/v065 /tmp/seats.html
python tools/festival-cost.py docs/evidence/v060/mixed.json /tmp/mixed.jpg
```

Chromium 156、SwiftShader、844×390。觸控操控 17 款遊具，預備步道、凍結時間及程式讀回，逐款拍攝俯視及第一人稱，另有 3 款夜景。預置滿載隊列的[碰碰車影片](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.5-18.mp4) 每模擬秒 2 幀，無聲。已檢視 81 幀縮圖，6 人共付 54，結束車上無人。另見 package/run.log 自由軌道、legacy/result.log 合成 0.4.58 存檔 120 人重載及錯誤月台保護。自主 94 班仍有 9 班近距離樣本。部分支架會進入乘坐視野。

## 同機混合園區

固定 155 人、相同種子視角，略過 3 幀後各取 12 幀。P95 用最近秩，短樣本等於最大值。FPS 為含同步讀回的平均幀時間倒數。CPU 模擬及提交取中位數，記憶體為 JS 堆積峰值。

|版本與原始資料|FPS|P95 ms|模擬 ms|提交 ms|堆積 MiB|繪製次數|三角形|
|---|---:|---:|---:|---:|---:|---:|---:|
|[0.6.4](cost-5167.json)|2.40|471.2|3.30|3.65|86.1|110|122235|
|[0.6.5](cost-5166.json)|2.36|472.5|2.90|3.75|83.7|110|122607|

[原畫面](mixed-5167.jpg) / [候選](mixed-5166.jpg)。未調低畫質或遊客數。等待軟體繪製與讀回佔多數，短樣本不足推論效能變化。iPhone Safari、實體 GPU、長時間熱負載與美術最終驗收待確認。
