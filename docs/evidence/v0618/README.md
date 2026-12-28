# 0.6.18 晨曦旋轉熱氣球

2026-12-28 台灣，工程基準 ac32f51。「＋ 建造 → 家庭 → 旋轉熱氣球」選配色，接通步道後可點設施搭乘。5×5，建造 2,150，票價 11，八席，每輪運轉 30 秒，前後各 8 秒上下車。原存檔 ID 22 不變。

[同鏡頭上舊下新](compare.jpg) · [運轉 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.18-dawn.mp4) · [運轉記錄](film.log) · [音效](effects.log)

舊版 21、22 號共用六架飛機或四組吊籃的徑向升降臂。21 號仍以各自升降臂、雙翼、螺旋槳和滾轉表現飛行。22 號改為伸縮塔、桁架轉頭及四顆懸吊氣球。上升後吊艙外擺，轉頭旋轉兩周時雙人籃相對反轉一周，能看到中央塔、其他吊籃及園區。上升時風聲增強。四組吊籃與原有壓桿、座位、通道和票款連動。

## 驗證方法與限制

- dawn.ts 使用原有 driveAngle 和週期進度。升降套筒行程 6.05 m，吊點至吊籃原點 6.72 m。外傾隨角速率平方增加，加入微幅側擺。這是受控機械動畫，未模擬真實浮力、風場或鋼纜負載。
- tools/dawn.mjs 在 721 個時點檢查懸距、塔頂角與座籃角、回站八席座標及姿態。實測吊籃中心最小距離 7.49 m、最大半徑 6.73 m、最高 7.61 m。每步最大姿態變化 0.0185 rad。另以不同順序播放序列化後的模型，檢查相同時點沒有累積偏移。
- [固定結構距離](eyes.log)八席 1,928 個位置距固定三角面最近 1.745 m。僅涵蓋符合固定條件的網格，沒有測量手腳與所有動態物件的交集。初版近拍支柱靠近畫面中央，改為先垂直再收向轉軸，並調整測試鏡頭高度以納入塔頂。遊戲實際相機控制未改動。
- [原模型](before.log) 58,010 三角形、15 個網格。[新版](budget.log) 66,154 三角形、16 個網格。共用 Three.js 材質、合批、動態陰影，不改園區固定光照烘焙。

## 重播

Node 24、Chromium、Playwright、FFmpeg。另開 npm run dev，依實際埠號設定 PARK_URL。

```sh
mkdir -p /tmp/dawn-scenes
FESTIVAL_SCENES=/tmp/dawn-scenes node tools/festival-test.mjs
node tools/dawn.mjs
node tools/eye-clearance.mjs
node tools/ride-view.mjs 21 22
export PARK_URL=http://127.0.0.1:5194
python tools/festival-play.py /tmp/dawn-scenes /tmp/views 22
TRANSIT_SAVE=1 python tools/festival-film.py /tmp/dawn-scenes /tmp/dawn 22
RIDE_AUDIO=1 python tools/festival-film.py /tmp/dawn-scenes /tmp/dawn 22
python tools/motor-render.py /tmp/dawn/Dreamscape-0.6.18-22.mp4 /tmp/dawn.mp4
COST_RIDES=22 python tools/festival-cost.py docs/evidence/v060/mixed.json /tmp/mixed.jpg /tmp/dawn-scenes
```

## 結果

- [npm test](test.log) 共 226 項通過，失敗與跳過均為 0。另含腳本斷言，涵蓋 52、100、155 人園區和廣場。94 班自主發車共 531 人次，票收 6,873，同批下車過近取樣 0 次，跨群交錯仍可能發生。
- [觸控](touch.log) Chromium 156，844×390，24 種均建造、接路、重載與拆除，17 種乘騎進入第一人稱，另載入 155 人園區。[八席中途存讀](save.log)重整後各席世界矩陣最大差為 0，到站後每人一次造訪，票收維持 88。影片依模擬時間每秒 2 幀，46.5 秒共 93 幀，另合成同一音效引擎的聲音。已檢視逐格縮圖，不能代表實機播放流暢度。
- npm run build 成功。[ZIP 試車](release/run.log)通過自由軌道、交叉、儀表與存讀。[0.4.58 合成存檔](legacy/result.log)保留 125 個物件與 120 名遊客，拒絕損壞月台後遊戲和已存資料均保留。

## 同機軟體繪製

Chromium SwiftShader 844×390，同一混合存檔和熱氣球乘坐段落，暖機 3 幀後取 12 幀。FPS 用含同步讀回的平均幀時間換算，P95 按最近秩即樣本最大值。模擬、提交和繪製次數取中位數。提交包含畫面更新，無獨立 GPU 計時。

|場景|版本|FPS|P95 ms|模擬 ms|提交 ms|繪製次數|峰值 JS MiB|
|---|---|---:|---:|---:|---:|---:|---:|
|混合 155 人|[0.6.17](cost-5198.json)|2.04|576.1|3.35|4.55|113|85.7|
|混合 155 人|[0.6.18](cost-5194.json)|2.30|514.7|3.00|4.85|113|85.5|
|熱氣球|[0.6.17](mixed-5198-22.json)|2.90|696.3|0.10|2.45|13|91.4|
|熱氣球|[0.6.18](mixed-5194-22.json)|1.71|793.0|0.10|2.55|22.5|80.8|

熱氣球第一人稱在半程由朝外看步道改為朝內看塔和平台，繪製次數與含讀回的時間增加。模擬中位數相同。短樣本且視野不同，不能分離新模型的成本，亦不能據此推論手機變慢或混合園區變快。未強制回收記憶體。硬體 GPU、iPhone Safari 持續幀率及最終美術仍待驗收。
