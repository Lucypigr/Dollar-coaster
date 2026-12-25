# 晴灣島美術規範 · Sunline

## 畫面方向

[原創概念稿](../art/Sunline.svg) 決定入口構圖、色彩與材質語言。低角度從石拱廊看向軸線盡端，左側朱紅軌道對應右側摩天輪，遠處保留山脊、林帶與天空。圖中使用海報式簡化構圖。美術驗收以同版 WebGL 2 遊戲的實際輸出為準。

- 建築以深海藍琺瑯、溫暖石灰石、朱紅漆及細黃銅線為主。文字置於深底琺瑯牌，黃銅用在包邊、鉚接和軸承。招牌應在遮棚之前，出口和排隊箭頭保持清楚。
- 以 1 公尺為模型單位，站立視線 1.74 公尺。檢查座高、肩背空間、上下客時的護欄、載具轉彎淨空、吊艙窗框，以及實際遊戲中不同身高觀感。座椅與乘坐相機共用變換，LOD 不得更動運轉相位或碰撞。
- 大面積植被須有冠層深度和枝幹連接，遠景樹影需與背景分離。柏油或鋪面不能浮在草皮上。磚縫應跨步道邊界連續，花台、路燈和商店須能從正常漫遊視角辨認。
- 固定入口以第二套 UV 接收離線反射光。可移動物件只用即時陰影。不可把地表磨損遮罩當間接光。日、暮、夜各驗一次金屬高光、玻璃透視、招牌亮度與視線遮擋。

## 不可破壞的基準

1. 保留 0.3 原始碼 caa978b、公開網站 ee83dd9 和 docs/evidence/v04/base-*。候選只在獨立分支工作。未獲主觀驗收前，不得取代已確認的版本或把候選標為 Q4。
2. 每項替換保留母版、授權、版本、製作及匯入指令，輸出至隔離目錄。改動骨架、錨點、LOD、光照、著色、貼圖、特效或動畫後要保留同場景對照及可回復版本。不得以占位品替換，或為達到效能目標全面降低品質。
3. 執行 npm test、npm run build 及 node tools/budget.mjs。幾何預算只統計各模型，不含場景環境、樹冠、人群及陰影通道。啟動 npm run dev 後逐項執行下列測試，資料保存至獨立版本目錄。先確認測試所使用的 5173 連接埠確實是本次候選。
4. 正式驗收需要六座設施運轉與近景、全景、步行、乘坐、無殘影的移動與拆除、烘焙開關、三時段、舊檔及完整玩家流程。截圖只證明對應時點，動畫另外檢查連續畫面及時間同步。手機另記裝置、系統、瀏覽器、實體解析度和熱狀態，在相同百人存檔下量測，不能套用軟體渲染結果。

```sh
python tools/compare.py http://127.0.0.1:5173/ sunline
python tools/art-review.py
python tools/relocate.py
python tools/rides.py
python tools/boarding.py
python tools/recovery.py
python tools/browser.py
python tools/offline.py ../Dreamscape-0.4.html
python tools/measure.py ../Dreamscape-0.4.html
```

Python 測試使用 Playwright 及 /usr/bin/chromium。先保存 /tmp 下各情境的圖片和 JSON，再進行下一版測試以免混用證據。切換建置測試時需等到資源完成載入，記錄失敗，不可用別版測試結果替代。

## 判定

十項驗收依序記錄於 docs/QUALITY.md。達標要有可重現的遊戲證據與使用者的最終美術確認。任何未通過項目留下情境與後續處理，不能用平均分抵銷。

## 月桂木馬與服飾 · 0.4.1

木馬的局部 +X 為前方。座位與眼位以同一錨點計算。支柱應在騎手後方，上臂、膝蓋和鞋底需在步行、上馬、乘坐及下馬時檢查。拍攝時比較耳朵、下頜、臀腿曲線、鬃毛與韁繩，避免只看單一色款。遠景也必須保存騎乘輪廓。衣袖終止於單一平面袖口，肩膀與手肘擺動時不應出現鋸齒形的膚色破口。

使用獨立的 0.4 原版及本次版本開啟 Vite。分別執行以下命令，保留舊圖再比較。檢查鏡頭調整渲染視線和人物位置，僅作造型檢查。搭乘與乘降以後兩項真實操作驗收。若使用其他埠，替換對應網址。

```sh
python tools/portrait.py /tmp/previous http://127.0.0.1:5184
python tools/portrait.py /tmp/current http://127.0.0.1:5191
PARK_URL=http://127.0.0.1:5191 RIDES=3,5 python tools/rides.py
PARK_URL=http://127.0.0.1:5191 python tools/boarding.py
python tools/sunline.py ../Dreamscape-0.4.1-gallery.html --041
```

對照頁使用已存入 docs/evidence/v041 的圖，與先前的 v04 圖片分開。替換素材時另存新版本，保留兩組證據。

## 海岸車站與林帶 · 0.4.2

- 保留 929e13e 的旋轉設施為幾何與運動基準。支架隨轉盤保持固定，懸索跟隨擺臂，載具依塗裝共用網格。任何新批次都要驗證材質參數、索引、法線、各座位相機與旋轉一周的世界座標。
- 比較站體時從步道面向入口，觀察拱撐與柱頭、扶手接點、屋脊百葉、分流動線、吊燈與欄柱燈點。固定鏡頭只供檢查。玩家搭乘必須從示範園選取，不可拿定位鏡頭當作搭乘證據。
- 外圍林帶只用於建造範圍外。樹形、色調、密度和落地位置要在地面與俯視皆能辨認。檢查側視線條與背面發黑。不要將遠景植被用在可建造的楓樹上。

比較前版時，先把 929e13e 和候選分別解壓至兩個隔離目錄，安裝鎖定版本的依賴，並分別啟動各版的 Vite。以下 previous 是已準備的前版目錄。新的測試輸出應保存在獨立目錄，對照頁讀取已提交的 evidence/v042。

```sh
node tools/rotors.mjs ../previous
python tools/midway.py /tmp/previous-station http://127.0.0.1:5192
python tools/midway.py /tmp/new-station http://127.0.0.1:5193
PARK_URL=http://127.0.0.1:5193 RIDES=1,3,5 python tools/rides.py
python tools/sunline.py ../Dreamscape-0.4.2-gallery.html --042
```

## 0.4.3 海岸列車

母版為 art.ts 的 coach、carrier 及 loft.ts。保留 05b27e8 的原始模型與 evidence/v043/before。車頭用奶油白導流罩接朱紅車側，金屬腰線繞過鼻端。禁止將輪架焊在車身中央切線。重新製作後執行 tools/coast.py <輸出目錄> <本機開發網址>，核對 bow、turn、wheel、rear 的相機矩陣及畫面。輪軸需在車站接縫及彎道保持貼軌。模型的離散截面須另看畫面，數值檢查無法保證視覺無縫。以 tools/rides.py 驗證真正的搭乘按鈕及返回。

## 0.4.4 海岸花園

母版 art.ts 的 blade、petalForm、leafForm、railPost、coach 和星燈剖面。淺色燈罩應在琺瑯框與黃銅環之內，金屬部件不可整片發光。日間保留乳白玻璃與溫暖石材色差。花葉與莖連接、花冠向上彎曲，避開同高度與整齊重複。高空可省略小於像素的柱腳凹槽，必須保留柱帽輪廓、通道、旗幟及欄杆間距。

從 98c4170 與候選分別啟動獨立開發站。用 python tools/garden.py <輸出目錄> <開發網址> 還原五個視角，對照 docs/evidence/v044。用 python tools/lamp.py <輸出目錄> <開發網址> 驗證夜間移動、拆除和復原。列車改動執行 node tools/clearance.mjs 及 node tools/axles.mjs <前版目錄>，並檢視實際車間距。前版可用 --report 輸出既有投影重疊供比較，候選必須使用預設斷言。

## 0.4.5 乘客與握把

保留 c7965b0 以及 docs/evidence/v045/base 的六個角度。安全桿軸與木馬握把分別以座椅或雕刻本體為基準。調整手臂長度及坐高必須核對左右拇指、前臂與桿面、雙腿和腳底。手掌中心與握把軸對齊不代表所有皮膚表面都無穿模。

驗證使用 npm test、node tools/hold.mjs <c7965b0 工作樹>、python tools/grip.py <輸出目錄> <開發網址>。固定檢查鏡頭只驗姿勢，乘降另以 PARK_URL 指定開發站執行 python tools/boarding.py。手指屬手工建模的握姿，未實作逐指物理碰撞。遠景無獨立手指。不可將此結果套用至新增設施或任意比例的遊客。

## 0.4.6 腿部淨空與鞋履

保留 17143e6 和 docs/evidence/v046/base。座椅曲線前緣要避開脛骨。飛車底盤在兩輪軸間保留鞋底空間與止滑踏板，車底不可穿越軌道。木馬腳鐙配合跨坐足部方向。檢查鞋頭、鞋跟、膝關節、鞋帶、腳鐙和不同距離切換，不可移動鏡頭掩蓋相交。

執行 node tools/steps.mjs 取樣有支撐面的四座設施，另執行 node tools/clearance.mjs。以 python tools/legroom.py <目錄> <開發站網址> 固定六個視角。中距離成本與近景分開量測，node tools/crowd-budget.mjs <前版目錄> 的數據不含環境和陰影通道。

## 0.4.7 出口動線

保留 f4b9977 與 docs/evidence/v047/old。檢查扶手、鞋底、肩寬與轉角。先在欄杆內分兩列，通過後才往兩側展開。不能以隱藏乘客、調減班次容量或改經營時間避免重疊。

以 python tools/egress.py <目錄> <Vite網址> 在相同鏡頭重拍木馬十人班次，核對 trace.json。node tools/egress.mjs 對照步道上的人物中心距離。這些採樣無法取代乘客和設施的連續碰撞檢查。

## 0.4.8 扇形欄杆與木馬踏面

保留 0db5784 和 docs/evidence/v048/old。尺寸由 gate.ts 和 art.ts 的 stationRail、threshold 控制。近景保留日輪弧、雙色射線、燈罩、金屬套環與踏面防滑線。遠景保留導向、立柱、燈與門檻輪廓。木馬階梯不得遮住指引或跟著轉盤轉動。夜間以現有材質的自發光處理燈罩，不在每個端點增加光源。

使用 node tools/gate-check.mjs 及 WALK_PHASE=.31 node tools/gate-check.mjs --partial 檢查滿載與半載。更換欄杆外形時須同步更新取樣邊界並重查端點接觸。以 python tools/portal.py <目錄> <Vite 網址> 重拍七視角，前後 trace.json 應相符。樹冠或旗幟遮擋時另補視角，保留原鏡頭。測試只覆蓋出口段，尚不能取代排隊、上車及整段動作的驗收。

## 0.4.9 林線與遠峰

保留 94fd9d4 與 docs/evidence/v049/old。以 range.ts 的稜線、林線、岩壁和大氣透視維持遠近層次。近坡偏綠，灰岩出現在陡坡及高處，遠峰保留天空留白。grove.ts 的圖集分針葉與闊葉，遠景卡片不得拿來替換可接近的園內樹木。樹幹要埋入網格表面，禁止把一整圈山林固定在同一高度。

用 python tools/range.py <目錄> <Vite網址> 拍攝八個視角，用 node tools/sightline.mjs 檢查山體和管理鏡頭的焦點。更改頂點位移時同步更新工具的計算與分區包圍盒，保留角度接縫與相機拉遠的檢查。重拍時監測細枝、岩紋閃爍和樹冠遮擋，另用 tools/range-play.py 驗證操作入口。

## 晴灣草地 · 0.4.10 候選
保留 meadow.ts 的週期葉紋母版、彎曲葉片與根部色階，finishes.ts 的雙尺度草坪染色與土路邊界，以及 ground.ts 的三角形對角線。草高不得為了俯視辨識度放大到遮住腳部。6–9 m 逐漸沉入地表，遠距保留草坪紋理。替換時用 tools/range.py --meadow 保留同鏡頭日夜對照，核對樹影、路緣、低角度及園界。使用 --wind 檢視草尖和根部的相對移動。不得用固定圖冒充移動中無跳變。回退基準 da4d6e6，原有烘焙圖不變。
