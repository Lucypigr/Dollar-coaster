# 0.6.9 搭乘視野與淨空

2026-12-28 台灣。對照 art/stable a2719b1。由「＋ 建造」選刺激或沉浸，完成設施後接路、點搭乘，保持預設視角。自由拖曳仍可轉頭。

|遊具|變動與證據|
|---|---|
|大型迴旋擺錘|支架及軸端外移，兩側眼位到支柱內側保守水平間距 1.56 → 3.01 m。[外觀](views/park14.jpg)|
|360 度翻轉機|主軸兩圈與座艙世界角五圈不變，改在高處翻轉。最低眼位 0.46 → 2.52 m。[同鏡頭](compare-15.jpg) · [影片](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.9-lens-15.mp4)|
|鬼屋|塔身後移，回站前轉向出口。[同鏡頭](compare-27.jpg) · [影片](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.9-lens-27.mp4)|
|室內故事乘騎|共用轉向與塔樓座標。兩款車廂眼位離塔身外緣最小水平距離由 0.09 增至 1.91 m。[夜景](views/night29.jpg)|
|觀光纜車|預設視線沿車廂前方，窗柱保留。原先稀疏射線未測到畫面中間偏左的柱子，另以實拍比對。[前](../v068/views/fp30.jpg) · [後](views/fp30.jpg)|

## 方法

- tools/ride-view.mjs 在模型第一座位沿預設方向、左右偏移 0.18、上下偏移 0.12 的 3×3 網格取射線，101 個週期時點，距離 0.06 至 2 m。before.log 為舊版，final.log 為本版。hits 為相交射線次數，center 是正中央，peak 是同時命中數，min 等於 2 代表沒有測到更近物件。這是本設施模型的幾何檢查，不包含遊客與鄰近設施。
- 鬼屋及故事乘騎另測週期 61% 到 76% 的正中央 5 m 視線。舊版各 6 次遮擋。第一輪只移塔樓，錄影仍見大面牆，於是提早回正。見 bend-before.log 及 final.log 的 bendCenter。
- tools/ride-clearance.mjs 以 720 等分取樣各座位。擺錘取支柱半跨度扣半徑與座位水平位移，塔樓取水平中心距離減 1.7 m。這些是眼位檢查，不能取代全車廂或肢體表面的連續碰撞檢測。翻轉機初試每步最大角變化超過 0.14 rad，調整後為 0.0944 rad，舊版為 0.0873 rad。保留週期和轉數，局部轉速有所改變。
- 影片以滿載隊伍及模擬時鐘，分別取翻轉機 50% 和鬼屋 71% 前後 1.5 秒，8 Hz 共 25 幀，以 4 fps 無聲播放。對照截圖上為舊版，下為新版。翻轉機影片攝於修正室內乘騎回正前，該場景無室內乘騎。鬼屋已按最終設定重錄。兩段均逐幀檢視縮圖。

## 重現

在 Node 24 執行 npm test、npm run build。啟動 Vite 5181，再用 Chromium、Playwright 及 ffmpeg 執行下列命令。

```sh
node tools/ride-view.mjs
node tools/ride-clearance.mjs
FESTIVAL_SCENES=/tmp/parks node tools/festival-test.mjs
export PARK_URL=http://127.0.0.1:5181
python tools/festival-play.py /tmp/parks /tmp/views 14 15 27 29 30
for k in 15 27; do LENS_VIEW=1 python tools/festival-film.py /tmp/parks /tmp/video "$k"; done
python tools/festival-cost.py docs/evidence/v060/mixed.json
```

## 驗證與限制

建置成功。npm test 四組 153+9+4+31，無失敗或跳過。另跑 47 組閘口與滿載、轉身和座椅接觸等檢查。17 款預設正中央皆未取樣到兩公尺內本體遮擋。兩款室內遊具 5 m 回程中央皆為零。外圍八條射線在急流泛木、水上碰碰船仍有 5 與 8 次相交，和前版相同。不能據此排除側視、外景、旅客、所有姿勢和取樣間的遮擋。

Chromium 156、844×390 觸控模擬完成修改五款建造、配色、接路、重載、乘坐、拆除及 155 人混合園區。release 為 ZIP 自由軌道試車與讀檔，legacy 為 120 人合成舊檔及錯誤匯入保護。

混合園區同鏡頭、155 人、110 次繪製。SwiftShader 暖機 3 幀後取 12 幀，P95 取最近秩。本次軟體繪圖與同步讀回佔主要時間，短窗不足以證明效能提升。

|版本及資料編號|FPS|P95 ms|模擬中位 ms|提交中位 ms|JS 峰值 MiB|
|---|---:|---:|---:|---:|---:|
|0.6.8 5180|2.05|535.2|3.4|4.1|89.2|
|0.6.9 5181|2.21|488.6|3.2|4.0|84.3|

未測硬體 GPU 與 iPhone。最終全身接觸及美術仍待驗收。
