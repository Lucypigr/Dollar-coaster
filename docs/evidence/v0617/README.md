# 0.6.17 雙人水上滑道與全席視線檢查

2026-12-28 台灣。基準 45f7b43。從「＋ 建造 → 水上 → 水上滑道」選擇配色，建造並接通步道。點設施搭乘，會經過三個側傾區和兩段帶天窗的隧道，出隧道後濺水。雙人座、票價 15、成本 3,650、7×7 占地、20 秒運轉、兩端各 10 秒上下車與原存檔 ID 26 不變。

[同畫面上舊下新](compare.jpg) · [40.5 秒實拍](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.17-slide.mp4) · [動作紀錄](film.log) · [音效](effects.log) · [聲音切換](sound.log)

舊版 24、26 號雖有不同高程和座位數，近似的直條船舷與矩形水槽讓兩者很難辨認。26 號現在使用獨立掃掠截面、裙邊、分段採光拱、交叉支架、橢圓充氣筏和四個把手。保留既有路線、派車、聲音和落水位置。依路線進度調整傾角，並讓水花、白沫、座標與視角沿用同一組變換。這是預先設計的運轉動畫，沒有即時計算流體或浮力。24 號仍為原木舟。新部件使用既有 Three.js 材質、合批及動態陰影，未替換固定烘焙或全園光照。

## 驗證範圍

- [原版視線](lens-before.log)與新版 npm test 均以每款首席 101 個時點、九方向射線探測兩公尺。原版中心未命中，碰碰車和泛木各有 6、5 次周邊命中，最近約 1.92 m。檢查不含乘客模型與可自由轉頭的所有方向。
- [113 席](eyes.log)各取 241 個時點，共 27,233 次。使用 node tools/eye-clearance.mjs，以起點可見、三個不同時相世界矩陣均不變的非實例化網格近似固定結構，計算眼睛到三角面的最短距離。滑道最近 1.0346 m，全部最近為迷宮第四席 0.3668 m。0.18 m 僅為近距警示，未覆蓋手腳、其他乘客、動態交會或每個視線方向。
- [月台](gate.log)保留共用、左、右出口。tools/flume.mjs 驗證三種配置的八階踏面和登筏平台，連續 721 個時點核對兩席間距 1.28 m、側傾與回正。座椅接觸驗證每席增至 101 個時點。
- [實拍](media.log)為預置滿載隊伍的遊戲畫面，先俯視、切入首席、回到管理畫面。每秒兩張，另以遊戲 MotorBus 依實際鏡頭距離重製效果音，沒有背景音樂。兩人共付款 30，到站後清空，最強水聲在第 23.15 秒。行動版瀏覽器模擬兩次開關聲音，兩次啟用均有 running 音訊節點。
- [原模型](before.log) 59,918 三角形，[新模型](budget.log) 81,482，模型網格數維持 15。這是完整模型統計，與單一鏡頭實際提交量不同。

## 重播

Node 24、Chromium 156、Playwright、FFmpeg，另開 npm run dev 並調整埠號。

```sh
mkdir -p /tmp/slide-scenes
FESTIVAL_SCENES=/tmp/slide-scenes node tools/festival-test.mjs
node tools/flume.mjs
node tools/eye-clearance.mjs
node tools/ride-view.mjs
export PARK_URL=http://127.0.0.1:5194
python tools/festival-play.py /tmp/slide-scenes /tmp/views
RIDE_AUDIO=1 python tools/festival-film.py /tmp/slide-scenes /tmp/slide 26
python tools/motor-render.py /tmp/slide/Dreamscape-0.6.17-26.mp4 /tmp/slide.mp4
BOARDING=1 python tools/festival-film.py /tmp/slide-scenes /tmp/slide 26
python tools/water-touch.py /tmp/slide-scenes/queue26.json
COST_RIDES=26 python tools/festival-cost.py docs/evidence/v060/mixed.json /tmp/mixed.jpg /tmp/slide-scenes
```

## 24 款畫面核對

每列可開啟實際建造截圖。最近距離單位為公尺，跨該款所有座位取最小值。商服沒有搭乘視角。這份清單記錄辨識特徵及剩餘問題，仍需最終美術驗收。

|設施|座位|眼睛最近距離|視角|觀察|
|---|---:|---:|---|---|
|[大型迴旋擺錘](views/park14.jpg)|12|1.7043|[首席](views/fp14.jpg)|擺臂帶動座排，俯仰高點主要見天空|
|[360度翻轉機](views/park15.jpg)|6|1.527|[首席](views/fp15.jpg)|雙塔翻轉，部分角度見壓桿邊緣|
|[雙臂旋轉機](views/park16.jpg)|12|2.2867|[首席](views/fp16.jpg)|雙臂座艙，轉向時中柱進入左側視野|
|[高速迴旋盤](views/park17.jpg)|10|1.776|[首席](views/fp17.jpg)|滑行盤上下起伏並自轉|
|[碰碰車](views/park18.jpg)|6|1.5587|[首席](views/fp18.jpg)|場內輪車，天線偶爾進入周邊視野|
|[旋轉茶杯](views/park19.jpg)|10|1.745|[首席](views/fp19.jpg)|五杯自轉及公轉|
|[觀光小火車](views/park20.jpg)|8|1.6587|[首席](views/fp20.jpg)|雙站環形鐵道，前柱位於邊側|
|[迷你飛機](views/park21.jpg)|6|1.745|[首席](views/fp21.jpg)|雙翼機側傾，與熱氣球共用升降臂架構|
|[旋轉熱氣球](views/park22.jpg)|8|1.745|[首席](views/fp22.jpg)|雙人吊籃，升程較飛機大，機構差異仍需擴大|
|[激流泛舟](views/park23.jpg)|6|1.5648|[首席](views/fp23.jpg)|圓筏沿水道旋轉|
|[急流泛木](views/park24.jpg)|4|1.277|[首席](views/fp24.jpg)|單排原木舟俯衝，周邊有近距水面|
|[水上碰碰船](views/park25.jpg)|5|1.6222|[首席](views/fp25.jpg)|船艇浮動與碰撞，和陸上碰碰車共用操控|
|[水上滑道](views/park26.jpg)|2|1.0346|[首席](views/fp26.jpg)|雙人滑筏與側傾採光隧道|
|[鬼屋](views/park27.jpg)|4|1.7486|[首席](views/fp27.jpg)|鐘樓幽靈場景，與故事乘騎共用底盤和路線|
|[迷宮](views/park28.jpg)|4|0.3668|[首席](views/fp28.jpg)|導覽式點燈，部分鏡位正對綠牆|
|[室內故事乘騎](views/park29.jpg)|4|1.7486|[首席](views/fp29.jpg)|月兔氣球場景，與鬼屋共用底盤和路線|
|[觀光纜車](views/park30.jpg)|6|0.606|[首席](views/fp30.jpg)|雙纜線往返，單向售票|
|[漢堡店](views/park31.jpg)|—|—|—|屋頂漢堡與條紋棚，店體共用|
|[烘焙甜點店](views/park32.jpg)|—|—|—|蛋糕招牌，店體共用|
|[咖啡店](views/park33.jpg)|—|—|—|杯形招牌，店體共用|
|[紀念品店](views/park34.jpg)|—|—|—|禮盒招牌，店體共用|
|[主題餐廳](views/park35.jpg)|—|—|—|露台餐桌與燈塔，和小店有明顯占地差異|
|[急救站](views/park36.jpg)|—|—|—|十字招牌，與商店共用屋體|
|[露天表演舞台](views/park37.jpg)|—|—|—|舞台開口、表演者與觀眾區|

## 完整回歸

[測試](test.log) Node 24 共有 224 通過、0 失敗、0 跳過，另有獨立腳本。包含 52、100、155 人、四方向交通、94 班自然派車共 531 人次與 6,873 票款。26 號兩席 202 次檢查共 1,212 道足底射線，四捨五入後最大間隙 0 mm，判定保留 1 mm 容許值。左中右出口各 1,204 次滿載取樣，兩名乘客間的過近計數均為零。

[側面上下筏](Dreamscape-0.6.17-dock.mp4)每秒 4 張、無聲，截取兩端各約 12 秒，省略行駛中段。原正面鏡位被招牌擋住，已換側面重播。檢視上下筏與運轉連續畫面後仍見跨過筏緣時腳底短暫離開支撐面。乘坐中的足底射線不涵蓋跨步過程。沒有逐幀鞋底貼階或全身無穿插的證據。

[24 款觸控](touch.log) Chromium 156、844×390，建造、接路、重載、拆除、17 款搭乘與 155 人混合場景。[正式 ZIP](release/run.log) 子目錄試車、自由軌道與存讀通過，頁面錯誤為零。[合成舊檔](legacy/result.log) 0.4.58 兩次保留 125 物件、120 人，異常月台被拒絕，既有園區未覆寫。

## 效能比較

Chromium 156 SwiftShader，844×390，同一存檔、暖機 3 幀、取樣 12 幀，含同步讀回。P95 取最近秩，模擬、提交與繪製次數取中位數。滑道為單一乘客中段。已比對日、昏、夜鏡頭，兩段隧道在彎道上可辨識。

|場景|版本|FPS|P95 ms|模擬 ms|提交 ms|繪製次數|峰值 JS MiB|
|---|---|---:|---:|---:|---:|---:|---:|
|混合 155 人|[0.6.16](cost-5197.json)|2.20|501.1|3.20|4.35|113|87.5|
|混合 155 人|[0.6.17](cost-5194.json)|2.23|503.0|3.15|5.05|113|86.0|
|滑道|[0.6.16](mixed-5197-26.json)|3.29|469.7|0.10|2.05|13.5|82.0|
|滑道|[0.6.17](mixed-5194-26.json)|2.85|494.3|0.10|2.05|13.5|91.5|

滑道鏡頭軟體繪製較慢，JS 峰值增加 9.5 MiB。測試間未強制回收，不能判定為長期常駐增量。繪製和同步讀回占多數時間，模擬與提交中位數相同。混合園區只作整體回歸對照。未測硬體 GPU 或 iPhone Safari。
