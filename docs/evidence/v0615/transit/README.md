# 0.6.15 交通設施兩端驗收

工程基準 e471fd9。2026-12-28 台灣。從建造選家庭的觀光小火車，或沉浸的觀光纜車。正面上車、背面下車，兩端步道都須接回大門。載客方向固定，空車返回。兩站相距 40 m，不含延伸路線、反向售票或自行指定目的地。

## 重播

使用 Node 24、Chromium、Playwright、FFmpeg。另開 Vite 並按實際埠設定 PARK_URL。

```sh
node tools/transit.mjs
mkdir -p /tmp/transit-scenes
FESTIVAL_SCENES=/tmp/transit-scenes node tools/festival-test.mjs
export PARK_URL=http://127.0.0.1:5194
TRANSIT_SAVE=1 python tools/festival-film.py /tmp/transit-scenes /tmp/transit 20 30
python tools/festival-film.py /tmp/transit-scenes /tmp/transit 20 30
```

[四向測試](routes.log)每款每方向各發兩班，班次間閉園疏散，第二班重新開園。小火車 8 席、每人 12，64 人次共 768。纜車 6 席、每人 14，48 人次共 672。斷開其中一站會擋下發車，兩端連通後依現有排隊順序派車。確認每人扣一次、單次造訪、途中 JSON 往返座椅位置不變、下車位置距出口中心沿縱軸小於 2 m，閉園後可經現有導航離開。纜車每班交換纜線。

初測 180° 拆掉南側月台會同時斷開環道，兩端都無法抵達，遊戲優先提示入口未通。測試增加側路以獨立驗證出口阻斷，保留兩項提示斷言。未修改遊戲邏輯。

[瀏覽器存讀](save.log)以 Chromium 156 模擬 844×390 觸控，在原朝向預置滿載。從選單存檔，重新整理後點讀檔，核對計時、票款、纜線方向和每名乘客的 ID、座位、餘額、造訪數、狀態及位置。讀回後正常抵達且未再次扣款。首輪腳本等候已自動隱藏的「關閉」，改核對讀取後選單消失，兩款重跑成功。

[小火車](Dreamscape-0.6.15-20.mp4) · [纜車](Dreamscape-0.6.15-30.mp4) · [運轉記錄](film.log)。另以每秒 2 幀沿遊戲時間取樣，先俯視再切入首席、最後回管理畫面。兩段無聲，已抽看連續時序畫面。使用預置隊伍和受控時鐘，未測自由客流密度、全身碰撞、硬體 GPU 或 iPhone 實機。這是測試增量，重新建置的十個檔案均符合原 web.sha256。
