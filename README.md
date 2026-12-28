# Dollar-coaster

## 0.5.9 遊客與設施開發介面

[人群架構與註冊範例](docs/CROWD_ARCHITECTURE.md) · [六個試玩存檔](docs/crowd-scenes) · [回歸結果](docs/evidence/v059/README.md) · [實測 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.9-park.mp4)

## 0.5.8 遊客大腦與路口人流

[正式試玩](https://lucypigr.github.io/Dollar-coaster/) · [65 秒俯視與漫遊 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.8-park.mp4) · [驗收與限制](docs/evidence/v058/README.md)

從入口步道看分流，點遊客查看同行與需求，點「漫遊」看近距離動作。

## 0.5.7 人群通行

[正式試玩](https://lucypigr.github.io/Dollar-coaster/) · [手機直式 MP4 對照](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.7-compare.mp4) · [人流驗收](docs/evidence/v057/README.md)

開園後看入口到第一個十字路口。拉近可點選遊客，選「漫遊」可從地面看雙向通行。

## 0.5.6 遊客的一天

開園後拉近鏡頭點遊客，看他打算去哪裡。排隊、聊天、買點心、上洗手間、坐下休息和下車反應會隨需求改變。[直接看 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.6-life.mp4) · [驗收紀錄](docs/evidence/v056/README.md)

## 夢境樂園 · 晴灣島 0.5.5 長灣縱走與斷軌飛行

沙盒新局直接開放 180 × 180 公尺。經營模式與既有園區可在「＋ 建造」免費擴建。從大門往北鋪一格步道，在 (0,20) 建「星環飛車 → 自由軌道工坊 → 長灣縱走」。選「車站與配色」可更換閘口和四組雙色，橙色格要接回大門。兩種模式都能選段調推進，專業編輯可選第 4 段建立斷軌，按「定位問題段」近看，確認後親乘試車。先備份舊檔再使用新格式。

[0.5.5 驗證紀錄與 MP4](docs/evidence/v055/README.md)

建好自訂飛車後點「開始試車 → 觀察列車」查看八具假人，或選「親乘試車」從座位跟隨。可預選舒適視角，隨時返回管理。試車結束後看實測結果。[影片與驗證](docs/evidence/v054/README.md)

經營新局鋪設大門北側步道，在 (0,20) 選「星環飛車 → 自由軌道工坊」，點「專業編輯 → 從月台開始」，選模組並按「放置這段」。[觸控錄影](docs/evidence/v053/work/touch.mp4) 展示編輯、接軌和親乘試車。操作與存檔相容範圍見 [規格](docs/SPEC.md)。

以 WebGL 2 開啟示範樂園。點設施可查看票價、搭乘與派工。用 ☰ 選擇經營或沙盒空地，從入口往北接步道。建造面板中綠色代表已連通的入口，藍色代表已連通的分流出口，橘色表示尚未連通，紅框表示放置無效。出口可切換共用、右側與左側，兩端都要接到大門。編輯飛車時選擇節點後，按「插入節點」可在下一段增加控制點。建好飛車後點「開始試車」，再按「已閉園」開園。收支與維修員在上方資金按鈕。

管理時拖曳平移，滾輪縮放，右鍵或 Shift 拖曳旋轉。手機雙指縮放、轉動及調整俯仰。漫遊時以 WASD 或搖桿移動，拖曳轉頭。手動存檔前請注意不同瀏覽器與網域各自保存資料，跨裝置請匯出 JSON。

```sh
npm ci
npm test
npm run build
python tools/offline.py ../Dreamscape.html
npm run dev
```

[美術規範](docs/ART.md) · [工程規格](docs/SPEC.md) · [驗收紀錄](docs/QUALITY.md) · [素材及烘焙](ASSET_CREDITS.md) · [交接](HANDOFF.md)

### 實機量測

在示範園等待遊客超過 100 人，選擇 1×，點選右上角 ☰ → 本機效能 → 開始量測。保持畫面在前景 15 秒，完成後回同一面板查看結果或下載 JSON。計時期間可在同一視角模式內移動，請留意比較場景是否相同。資料不會自動上傳。

## 0.6.0 晴灣嘉年華

[24 種設施與截圖](docs/evidence/v060/README.md) · [混合園區](docs/evidence/v060/mixed.json) · [擺錘 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.0-14.mp4) · [泛木 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.0-24.mp4)

[0.6.1 旋轉月台驗證](docs/evidence/v061/README.md) · [高速迴旋盤上下車 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.1-17.mp4)

[0.6.2 旋轉月台分流](docs/evidence/v062/README.md)

[0.6.2 自主人流驗收與效能](docs/evidence/v062/flow/README.md)

[0.6.3 座面驗收](docs/evidence/v063/README.md)

[0.6.4 水上設施音效與測試](docs/evidence/v064/README.md)

[0.6.5 遊具腳踏與乘坐近景](docs/evidence/v065/README.md)

[0.6.6 月台轉身與相同鏡頭重播](docs/evidence/v066/README.md)

[0.6.7 閘口、乘客動線與實測](docs/evidence/v067/README.md)

[0.6.8 登車交會、24 款實測畫面與重播](docs/evidence/v068/README.md)

[0.6.9 搭乘視野與回程彎道](docs/evidence/v069/README.md)

[0.6.10 上下車與雙葉安全桿實測](docs/evidence/v0610/README.md)

[0.6.11 大型迴旋擺錘排隊與登車回歸](docs/evidence/v0611/README.md)

[0.6.12 月台避讓、對話與 17 款遊具乘坐錄影](docs/evidence/v0612/README.md)

[0.6.13 商服互動與驗收](docs/evidence/v0613/README.md) · 從「＋ 建造 → 商服」選餐廳、商店、急救站或露天舞台，接上步道後開園。

[0.6.14 午夜鐘樓與月兔追月](docs/evidence/v0614/README.md) · 在「＋ 建造 → 沉浸」選鬼屋或室內故事乘騎，接路後點選設施搭乘。

[0.6.15 乘坐互動與實測](docs/evidence/v0615/README.md) · 搭乘碰碰車或水上碰碰船後選內線、外線和衝刺。迷宮導覽車靠近花燈時點燈，試著收集四盞。

[0.6.16 月台讓路前後比較](docs/evidence/v0616/README.md) · 觀察大型迴旋擺錘上車時路人的反應。

[0.6.17 雙人水上滑道及 24 款畫面核對](docs/evidence/v0617/README.md) · 從水上分類搭乘，經過側傾彎道和兩段天窗隧道。

[0.6.18 晨曦熱氣球](docs/evidence/v0618/README.md) · 家庭分類的旋轉熱氣球改用升降塔和四組雙人懸吊籃。

[0.6.19 午夜無軌車](docs/evidence/v0619/README.md) · 沉浸分類的鬼屋改為側移轉向的四人無軌車，室內故事乘騎保留平穩軌道。

[0.6.20 商服街景](docs/evidence/v0620/README.md) · 在商服分類查看五款小店、海港餐廳與扇形舞台，接路後觀察顧客點餐、購物、休息和看表演。

[0.6.21 雙人滑筏登乘](docs/evidence/v0621/README.md) · 水上滑道停靠時伸出踏板，兩位遊客交替落腳再入座。

[0.6.22 手機試玩](https://lucypigr.github.io/Dollar-coaster/?trial=mixed) · 開啟後保持前景約 18 秒，查看本機效能。試玩園區存檔獨立。[其他人數與量測說明](docs/evidence/v0622/README.md)

[全 24 種同園試玩](https://lucypigr.github.io/Dollar-coaster/?trial=all24) · 入口有茶杯和迷你飛機，往內可搭小火車或纜車到中央步道，再去水上區與劇場。[驗收資料](docs/evidence/v0623/README.md)
