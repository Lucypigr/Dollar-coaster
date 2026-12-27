## 0.4.56 固定視角下的實例背面剔除 · 2026-12-26

基準 32c3541 使用 tools/draw-cost.py 在動態百人園區記錄一次 238360 個主畫面三角形與 191270 個陰影三角形。各自的繪製量不能換算成 GPU 時間。候選版以 python tools/batch-profile.py URL docs/evidence/v0456 在 Vite 回應注入量測，凍結同一 120 人場景。舊組只停用擺設的主鏡頭篩選，新組啟用。每一鏡位先暖機三幀再比較。每組 PNG 逐位元組相同。主鏡頭以外的即時光影仍然正常運算。

|鏡位|完整批次三角形|篩選後三角形|兩組繪製次數|
|---|---:|---:|---:|
|日間|238504|228954|105|
|黃昏|212975|201225|102|
|夜間|238504|228954|106|
|近景|328226|324448|107|

日間以完整、篩選、篩選、完整為一輪，共八輪。從提交到同步讀回單一像素的耗時，包含等待繪製。完整組中位數 870.25 ms，範圍 797.6–1017.2 ms。篩選組中位數 876.80 ms，範圍 783.8–946.4 ms。
初次試驗 first.log 近景繪製次數不等。凍結重繪 frozen.log 仍出現 108 與 107 次，diagnostic.log 排除空索引。原因是對照組同時停用樹木視錐剔除。依固定擺設獨有的陰影回呼縮小對照範圍，保留原繪製次數相同的斷言。前三次均排除於結論外。完整保留原索引，符合條件的實例多配置一段等長索引。效能取樣有波動，僅能確認提交量減少。

### 極光塔離線曲線試驗

tools/tower-spacing.mjs 每秒 100 次掃描 36 種組合。用 OPENBLAS_NUM_THREADS=1 執行 tools/aurora-paths.py，重建的 aurora-lanes.ts 與原檔相同。tower.json 為原始資料，lanes/regenerated.json 為重建後結果。最大離站速度 6.564 m/s 在左側出口三人組的第三位，第 0.93 秒。

隔離測試只改生成器速度懲罰，將原本每 50 ms 的距離門檻 0.236、代價係數 400 及兩倍係數的梯度，分別改為 (0.208,1600)、(0.22,800)、(0.235,2400)、(0.21,600)、(0.19,350)。結果依序見 lanes/sample0 至 sample4。五組最小離站間距皆低於 0.60 m。另以 sample0 進站、右出口三人和四人採 sample4，其餘離站保持原路徑，見 lanes/mixed.json。進站最高速度由 4.961 降至 4.535 m/s，離站最差案例仍無改善。候選均未寫入遊戲。下一輪應優先檢查轉彎處、閘口和離散點間的插值速度，再驗鞋底與階梯。

觸控開園、漫遊、穿過拱門與返回通過。固定百人場景逐像素核對四組畫面。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 126–131 人，15549.4 ms 取樣 21 幀，平均 1.35 FPS，P95 883.3 ms。僅代表軟體渲染，GPU 硬體與 iPhone 實機待測。

## 0.4.55 花磚步道施工預覽 · 2026-12-26

在 4929cda 與候選版各啟動 Vite。以 python tools/paving-play.py docs/evidence/v0455/before URL --baseline 捕捉舊版，再對新版執行 python tools/paving-play.py docs/evidence/v0455/road URL。Chromium 觸控視窗 844×500，經營新局在 (0,44) 和 (-4,44) 鋪路，預覽 (4,44)。近景使用測試相機 (0,12,52) 朝 (0,0,44)，一般視角另存。實際選格與確認沿用玩家觸控流程。

舊版預覽保留左側彎道，右側為獨立灰磚，確認後才出現羅盤。新版施工時正式鋪面呈現丁字路口。透過 renderer.renderBufferDirect 讀回實例數及中心格左右北南連接值，預覽為 4 格 [1,1,0,1]，經營資料仍只有 3 格。重疊與取消後為 3 格 [1,0,0,1]。確認、拆除、復原與重載再次檢查。移動原有格的排除邏輯另有單元測試。格線、選框與周圍泥土在完工前後不同，地表磨損和草叢遮罩在提交後才生效。

觸控開園、漫遊、穿過拱門與返回通過。新局鋪路、拆除、復原及讀檔檢查通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–130 人，15832.7 ms 取樣 19 幀，平均 1.2 FPS，P95 950 ms。未達 30 FPS，iPhone 實機待測。

## 0.4.54 道路編輯與記憶體對照 · 2026-12-26

Chromium 156，844×390，依序在 Vite 啟動 0.4.52（0d869dc）、0.4.53（80a0147）和本版。對各站執行 python tools/edit-profile.py URL docs/evidence/v0454/v52，依版本更換輸出目錄為 v53、v54。以 python tools/compare-edits.py docs/evidence/v0454 核對。測試僅在瀏覽器回應注入探針，固定時間、120 名遊客，在 (4,48) 交替鋪拆 15 組。初次嘗試 (4,44) 有花圃，斷言中止，未納入。每版一輪。計時含編輯開始、預覽、提交、快照和介面處理，繪製另行觸發。未涵蓋實際觸控到顯示的延遲。

|版本|鋪路／拆路／合計中位數 ms|第 30 次 GC 後 JS／外部緩衝 MB|GC 前外部緩衝取樣最大 MB|
|---|---|---|---|
|0.4.52|905.6／884.2／894.9|14.41／42.23|147.85|
|0.4.53|804.2／774.3／790.1|14.46／42.25|144.22|
|0.4.54|2.5／3.1／3.0|14.00／42.26|43.98|

使用 CDP Runtime.getHeapUsage 分開讀取 usedSize 與 backingStorageSize，指定節點執行 HeapProfiler.collectGarbage。表內採十進位 MB。取樣最大值可能低於實際尖峰。第 18 次達復原上限後，新版第 18、24、30 次 GC 後 JS 為 13.878、13.916、14.001 MB。上版為 14.349、14.413、14.464 MB。此測試未重現動態效能測量時舊兩版約 37 MB 的差距，無法判定單次差異成因或排除長時間洩漏。

三版穩定後皆為 110 組幾何和 27 張貼圖。六組設施在新版每次操作都保留原節點，前兩版均重新建立。載入和首次鋪路 PNG 與 0.4.53 逐位元組一致。首次鋪路提交的三角形由 252213 降至 238516，繪製次數不變。保留原模型使固定鏡頭剔除狀態能沿用。道路容量按倍數成長，拆除不收縮。讀檔與復原保留完整重建。

動態管理模式 JS heap 單次讀值 61.01 MB。前版 P95 1116.7 ms，本版 1500 ms，尾端延遲增加。樣本僅 18 和 19 幀，無法由平均值推論流暢度改善。

觸控開園、漫遊、穿過拱門與返回通過。新局鋪路、拆除、復原及讀檔檢查通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–127 人，15166 ms 取樣 19 幀，平均 1.25 FPS，P95 1500 ms。未達 30 FPS，iPhone 實機待測。

## 0.4.53 花磚大道 · 2026-12-26

基準 0d869dc。兩版 Vite 以 python tools/paving-review.py URL OUT 取得 docs/evidence/v0453 的 before 和 after。844×500，時鐘固定為 9，十一組名稱、時間、相機矩陣、主畫面繪製次數與三角形數量一致。示範園七組包括入口接縫、低角度路緣、直路、十字、俯視與黃昏和夜晚。另由匯入流程載入合成的轉角、丁字、廣場和盡頭。初稿 trial 的路緣側面取樣拉長，最終沿高程延伸紋理。這些鏡頭只用於檢視靜態鋪面。

npm test 101 項通過。新增測試核對全部 256 種鄰接排列及各實例的方向、母版隔離、孤立斜角、增刪連接和入口。npm run build 成功。python tools/measure.py ../Dreamscape-0.4.53.html OUT/bench 量測管理模式。三角形總數相同不代表著色成本相同，仍需 iPhone 實機量測。

python tools/paving-play.py OUT URL 以 844×500 觸控操作新局。在 (0,44) 與兩側鋪路後存檔，拆掉東側再復原，重新載入後讀檔。從遊戲實際送入渲染的道路幾何讀取中心格資料。依西、東、北、南順序，側向連接從 1101 → 1001 → 1101 → 1101。實例數 4 → 3 → 4 → 4，畫面與 park.items 同步。詳見 road.log。

以本機 /Dollar-coaster/ 路徑執行 tools/arrival-play.py，測試開園、音訊、直橫向、進入園區與返回。python tools/sunline.py gallery.html --0453 可重建圖庫。
本版 JS heap 單次取樣 96766973 bytes，首幀 11430 ms，0.4.52 為 60373684 bytes、8030 ms。兩次取樣未控制 GC 時點與著色器快取，仍需同條件重複取樣及連續增刪道路後的記憶體追蹤。

觸控開園、漫遊、穿過拱門與返回通過。新局鋪路、拆除、復原及讀檔檢查通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 121–128 人，15716.1 ms 取樣 18 幀，平均 1.15 FPS，P95 1116.7 ms。未達 30 FPS，iPhone 實機待測。

## 0.4.52 羅盤步道 · 2026-12-26

基準 9a71e49。兩版 Vite 使用 python tools/arrival-review.py URL OUT 取 844×500 的同時鐘影像。docs/evidence/v0452 的 before、after 各十張，poses.json 中名稱、時刻與相機矩陣逐組一致。升高、下挖使用遊戲檔案匯入流程，讀入示範園的合成副本，land 的 0,15 分別設為 4、-2。舊版升高會蓋住入口，低窪時步道懸空。trial 的側邊 UV 拉長，最終展開側邊並補上十圈深藍釉磚。每組增加 140 個三角形，主畫面繪製次數不變。極端地形會產生陡坡，未改動地形編輯規則。

npm test 共 100 項通過。新增案例對比鋪面和地面實際網格交點，在平地、升高、下挖、混合、復原五個狀態各檢查 154 個位置，復原後核對全部頂點。npm run build 成功。重建圖庫使用 python tools/sunline.py gallery.html --0452。python tools/measure.py ../Dreamscape-0.4.52.html OUT/bench 量測獨立檔管理模式。iPhone 記憶體與熱降頻尚無實測。

python tools/terrain-play.py OUT URL 於 844×500 觸控模擬，經由地形和鋪路介面升高、存檔、整平、鋪路、復原並重載，讀回兩格高度與兩塊道路。見 terrain.log。十個固定無介面畫面及地形測試完成後僅調整漫遊返回鍵 CSS。調整前 first 原圖保留為 centred.jpg。最終本機站點另測 390×844 直向與 844×390 橫向的按鍵範圍和搖桿位置，從「漫遊」用 W 穿過拱門再點擊「返回管理」。未驗證 iOS 實際瀏海和手勢區。
圖庫以 390×844 觸控模擬驗證 72 張圖片、15 組切換與分界控制。部署後的操作檢查可在輸出目錄以 python <專案>/tools/arrival-play.py URL 重現。

觸控開園、漫遊、穿過拱門與返回通過。自由漫遊時將返回鍵移至右下角以免遮住羅盤。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–126 人，15532.7 ms 取樣 19 幀，平均 1.22 FPS，P95 1050 ms。未達 30 FPS，iPhone 實機待測。

## 0.4.51 入口圍牆與燈柱 · 2026-12-26

基準 13e18ce。兩版分別啟動 Vite，以新版工具 python tools/entrance-review.py URL OUT 取得 docs/evidence/v0451 的 before、after。試作 trial 中星紋過密、遠景燈座缺失，修正後重拍。844×500、固定時鐘，核對八組 poses.json 的 time、cam、name 和渲染圖。門內外、柱側、正面、沿牆、遠景及黃昏與夜間皆有取樣。屬於靜態鏡位，未對移動時的細微跳動作出驗收結論。

主畫面三角形數量與原版相比，入口 268130 → 268830，柱側 262585 → 261837，反面 83435 → 88745，沿牆 193670 → 201812，遠景 237604 → 237504。各鏡位增加一到兩次繪製。近遠單跨各 1436 與 354 個三角形，索引與頂點屬性共 89931 與 26304 bytes，不含實例矩陣和驅動配置。

npm test 99/99。新增案例用 38 組定位矩陣確認鏡頭來回後無重複或遺失，以兩種細節等級的模型射線檢查拱門兩側、燈座高度和中間開口。npm run build 成功。部署包在本機 /Dollar-coaster/ 測試「開園 → 音訊 → 漫遊 → 返回管理 → 選單」。python tools/sunline.py gallery.html --0451 可建立比較圖庫。python tools/measure.py ../Dreamscape-0.4.51.html OUT/bench 測量活動人群。

上版 122–127 人時 1.18 FPS，兩次取樣都很短，不能歸因於單一材質或模型。390×844 Chromium 觸控模擬通過圖庫 65 張圖片解碼、13 組切換與分界拖曳。

延伸程序 python tools/entrance-review.py URL OUT --travel 固定高度 1.74 m 從園內沿 Z 軸拍攝，與圍牆距離從 23 m 縮至 15 m 再返回。初次腳本傳錯 add_init_script 的引數而中止，修正後重跑。travel.mp4 以每秒 5 張播放，每張相差 1 m，僅用於細節切換，不能代表即時效能。

初次往返影片 early-travel.mp4 中遠景柱身失去深色飾板。遠景補回飾板、金線、柱腳與頂部金屬帶，改版前的 282 個三角形增加到每跨 354 個。重看 travel.mp4 全 17 張，柱身飾板持續可見。細欄與放射線數量在切換時仍會改變。另執行 node --experimental-strip-types tools/pier-check.mjs，實際網格 32 個深度斷言通過，數據見 pier.json。這些截圖與影片未驗證 iPhone 的抗鋸齒、閃爍或熱降頻。

觸控開園、漫遊與返回通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–126 人，15932.7 ms 取樣 17 幀，平均 1.07 FPS，P95 1116.6 ms。未達 30 FPS，iPhone 實機待測。

## 0.4.50 固定網格渲染 · 2026-12-26

基準 5210bb6。以 Vite 啟動兩版，證據在 docs/evidence/v0450。Chromium 156、SwiftShader、844×390、日間管理模式。

- 舊版 python tools/draw-cost.py URL OUT 和 python tools/frame-cost.py URL OUT。draw.json 含主畫面與陰影繪製資料，石拱門 17108 和 14313 個三角形。profile.json 的同步讀回中位數為全畫面 794.35 ms、重用陰影 768.20 ms、縮至 84×39 後 408.85 ms。兩次載入的模擬時間不同。
- 新版 python tools/stationary-view.py URL OUT 固定相同一幀，輪流提交完整及過濾後的主畫面索引。view.json 的 120 人園區三角形 251436 → 234450。交替六對、每幀讀回一像素，兩組中位數 986.35 → 920.95 ms。包含同步等待，樣本少且波動大，無法從中推算真機速度。每個啟用的網格增加相當於原索引大小的快取，鏡頭變動時直接提交完整索引。
- park、gate、walk、rear、aerial 各有啟用與略過剔除（-old）的 PNG，五對檔案逐位元組相同。測試刻意沿用俯視細節等級，只驗證剔除。first.jpg 另以本機部署包觸控「漫遊」進入第一人稱後拍攝。
- npm test 98/98，npm run build 通過。新增測試涵蓋鏡頭轉向、視口改變、物件旋轉、陰影交替、雙面及完整索引範圍還原。python tools/measure.py ../Dreamscape-0.4.50.html OUT/bench 量測動態園區。

0.4.49 動態樣本為 1.31 FPS、251988 個三角形，新樣本為 1.18 FPS、235110 個三角形。兩次皆取樣約 15 秒，活動人數與負載有差異，無法確定幀率差異的原因。後續應在同一台實機做多輪交錯比較。入口第一人稱基準見 first.jpg，兩側仍有大片純色牆面及簡化柱頭。

觸控開園、漫遊與返回通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–127 人，15266.1 ms 取樣 18 幀，平均 1.18 FPS，P95 983.3 ms。未達 30 FPS，iPhone 實機待測。

## 0.4.49 極光塔進出站 · 2026-12-26

基準 8026b36。docs/evidence/v0449 收錄下列檢查。使用相同依賴，將舊版置於 $OLD。重製路線用 OPENBLAS_NUM_THREADS=1 python tools/aurora-paths.py > /tmp/lanes.ts，再比對 aurora-lanes.ts。

- node --experimental-strip-types tools/tower-spacing.mjs . 和以 "$OLD" 取代末項的結果見 sp3.json、sp0.json。36 組進出站、載客量與出口組合，每秒 100 次。進站最小中心距離由 0.038 m 提高至 0.613 m，離站由 0.261 m 提高至 0.608 m。中心距離無法排除所有肢體交錯。最高離站速度約由 13.5 降至 6.6 m/s，仍偏快。
- node --experimental-strip-types tools/tower-feet.mjs . 與舊版參數 "$OLD" --old 分別產出 foot3.json、baseline.json。檢查鞋底頂點對踏面高度，近中景各測滿載進站及三個出口。依站內範圍篩選，兩版樣本數不同。舊版 8590 筆中陷入超過 5 mm 有 5089 筆，離地超過 20 mm 有 3446 筆。新版 9308 筆均在容差內。踏面模型未逐一涵蓋板縫及檢修蓋，另有網格射線測試。
- node --experimental-strip-types tools/lift-check.mjs "$OLD" 產出 sweep.json，兩個細節等級未發現升降干涉，1926 組座椅變換一致。
- 分別啟動兩版 Vite，以 python tools/stair-film.py "$URL" "$OUT" --tower 拍攝。station.mp4 並排 42 對同時點影像，左舊右新。單人定時演示，欄杆遮擋部分出口。另以 PARK_URL="$URL" RIDES=4 python tools/rides.py 操作觸控入口。
- npm test 97/97，npm run build 成功。python tools/sunline.py gallery.html --0449 重建圖庫。Pages 站點封包僅在本機子路徑驗證。

極光塔觸控選取、升高與返回通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–126 人，15232.8 ms 取樣 20 幀，平均 1.31 FPS，P95 983.3 ms。未達 30 FPS，iPhone 實機待測。

# 0.4.48 · 極光塔 · 2026-12-26

以 bf1dc93 為基準。node --experimental-strip-types tools/lift-check.mjs 基準目錄 比較兩版，321 個時間點 × 6 席，1926 組世界矩陣相同。對每個固定三角面取軸對齊包圍盒，外擴 4.9 mm，沿升降軸反向掃過 1 至 27 m 的完整行程。測試移動組件每個三角面，保守計數可能相交的面，不代表實際穿模次數。近景升降台及座椅分別由 64、584 面降至 0，遠景由 64、104 面降至 0。此檢查涵蓋固定結構與活動機件，不含遊客肢體。滑靴的 5 mm 是模型設計值。

以兩版 Vite 分別執行 python tools/lift-review.py URL OUT，取得 old 和 check 的 11 組固定鏡位。另以 --film 取 cycle 完整運轉段。ffmpeg -framerate 5 -i cycle/frame%02d.png -c:v libx264 -crf 17 -pix_fmt yuv420p -movflags +faststart lift.mp4。每 0.4 秒取樣，影片供觀察相對運動，不作即時流暢度證據。初版追蹤鏡頭低於地面，重拍時改到升降台上方 0.77 m。

起初柱燈沿用舊座標，夜間懸空。改為共用定位後射線測試發現塔冠兩處光點被飾條擋住，已將燈罩移到外圈。npm test 的新增測試一項涵蓋近遠近切換、井口與高度，一項檢查 62 個近景燈位，驗證從外向內的第一個交點。光暈在鏡頭背面可受遮蔽。

首次對照的首張停站繪製次數為舊版 70、新版 69，其餘 10 張相同。保留 old、check 的原始紀錄。另加一張同位置暖機畫面，結果存於 base 與 revised，11 組時間、高度、相機世界矩陣與繪製次數皆一致。兩版此次暖機幀也都是 70 次，下一幀皆 69 次。未確定首幀差異來源。相同鏡位的全畫面三角形增加近景 5488、遠景 368，含井架、燈罩與升降組件。影片以 41 幀逐格檢查。

npm test 94 項通過，跳過與失敗各 0。npm run build 成功，主 JS 820.89 kB，有超過 500 kB 提示。Pages 候選 9 個網站檔案通過校驗。RIDES=4 搭配 PARK_URL、RIDE_DIR 執行 python tools/rides.py 在 844 × 500 模擬觸控，實際乘坐鏡頭高度 28.52 m。

首輪效能量測外層腳本與輸出記錄誤用同一暫存路徑，外層狀態碼 1。首次下載資料保留於 bench-first.json，122–126 人、18 幀、1.15 FPS。後續直接以 python tools/measure.py 執行獨立測試並將記錄寫至 bench.log，以下列重測資料為準。

極光塔觸控選取、升高與返回通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 121–129 人，15032.7 ms 取樣 18 幀，平均 1.2 FPS，P95 950.1 ms。未達 30 FPS，iPhone 實機待測。

# 0.4.47 · 海風雲層 · 2026-12-26

基準 d42b818。npm test 92 項通過，失敗和跳過各 0。npm run build 成功，JS 817.97 kB，仍有 500 kB 提示。Pages 候選包 9 個網站檔案通過 SHA256SUMS。Chromium 156 在本機 /Dollar-coaster/ 載入，開園、音訊按鈕、選單版本 0.4.47 均通過。

在基準版 Vite 執行 python tools/frame-cost.py URL OUT。844 × 390 固定百人園區，暖機一輪後正反順序各四輪，同步讀取一像素。完整渲染中位數 838.5 ms，重用陰影的主畫面 774.0 ms，主畫面縮到 84 × 39 為 435.5 ms，主畫面移除地面為 682.7 ms，主畫面延後繪製草地為 833.8 ms。完整渲染從開始到呼叫返回的時間中位數 3.25 ms，下游工作仍需等待。這些是單機診斷，不能把各組差值相加或視為精確 GPU 時間。保留原繪製順序、畫素與模型。雲層增加天空片段採樣，沒有額外繪製呼叫，未證明速度提升。

python tools/sky-review.py URL OUT 在基準與新版各取 12 張，對照 docs/evidence/v0447 的 old 和 new，時間、鏡頭、時段一致。另執行 python tools/ride-views.py URL OUT 取得 seats，與 v0446/new 相同的 15 組時間和鏡頭，其中全園日夜三張原始 PNG 相同。首輪試作白天雲量偏大，調高密度門檻並降低亮邊強度。效果為二維天空投影，沒有體積雲或移動的地面雲影。

python tools/sky-review.py URL OUT --film 在固定黃昏鏡位每兩秒取樣一次，9 到 69 秒共 31 張，12 倍速影片逐格檢視，首尾兩張與獨立對照相同。RIDES=4 搭配 PARK_URL、RIDE_DIR 執行 python tools/rides.py，844 × 500 觸控模擬經由示範園選取極光塔、搭乘、操作速度按鈕與返回，攝影機高度達 28.53 m。未驗收升降台與井架接合，須處理實心圓盤與立柱交疊。

六座設施固定鏡位與三時段全園共 15 張，三張全園 PNG 與基準相同。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–126 人，15449.5 ms 取樣 20 幀，平均 1.29 FPS，P95 916.7 ms。未達 30 FPS，iPhone 實機待測。

# 0.4.46 · 固定模型投影 · 2026-12-26

art/coast04 基準 78c83c9。npm test 92 項通過，失敗與跳過各 0。新增案例涵蓋方向相反的實例、實例數量、矩陣版本、光源轉向、穩定重用、原始索引與完整繪製。npm run build 成功，JS 816.87 kB，仍有 500 kB 提示。Pages 網站 9 個檔案通過 SHA256SUMS。

在基準目錄與候選目錄各啟動 Vite。以 python tools/sun-cost.py URL OUT、python tools/ride-views.py URL OUT 分別輸出 before/trial 及 old/new。資料見 docs/evidence/v0446。管理視角固定 120 人與時間。主畫面 104 次呼叫共 250278 個三角形。陰影 85 次呼叫，白天、黃昏、夜間由各 222564 個三角形降到 182514、183535、182835。6 張同時刻全園 PNG 逐位元組相同。全園主畫面中花圃批次 17808，入口 17108，樹冠兩批合計 8096，遠景遊客 186 及 234 頂點批次合計 13368。物件統計依材質、實例數與頂點格式等分組，可能合併同類物件。

node tools/compare-rides.mjs 基準目錄 --fixtures 核對 k1–13 近遠近的頂點屬性與順序。k7–13 可見幾何的陣列合計近景 3419426 → 2924438 bytes，遠景 890394 → 797184 bytes。另以 node --experimental-strip-types tools/shadow-budget.mjs 模擬示範園投影註冊，25 組幾何另預留 1355220 bytes 索引空間，未計暫存與驅動程式成本。不能據此推斷整體記憶體降低。

python tools/sun-timing.py URL OUT 在預設候選版交錯完整重繪與篩選，各 16 次，121 人，同步讀回一像素。中位數 813.85 → 789.45 ms，平均 827.07 → 783.42 ms。只供軟體渲染診斷。python tools/verify-sun.py URL OUT 及附加 --high 分別讀回 1024² 及 2048²，兩次皆載入百人存檔。旋轉、移動、移除、還原以場景操作驗證，黃昏與夜間以光源方向驗證。正式三時段色彩另見 sun-cost。
首張旋轉木馬近景有一筆額外繪製（65 → 66 次，271058 → 271070 個三角形），原因待追蹤。其餘 14 張繪製量一致，15 張攝影機、時間及原始 PNG 一致。

六座設施的固定近景、座位視角與三時段全園共 15 張 PNG 與基準相同。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 121–128 人，15316.1 ms 取樣 20 幀，平均 1.31 FPS，P95 850 ms。未達 30 FPS，iPhone 實機待測。

# 0.4.45 · 晨曦之輪步態 · 2026-12-25

art/coast04 對照 c33186c。npm test 91 項通過，失敗與跳過各 0。新測試涵蓋鞋底頂點、旋轉及墊高的設施、三種出口、支撐腳固定、膝踝接合和骨盆高度變化。npm run build 成功，JS 814.53 kB，仍有 500 kB 提示。Pages 候選包 9 個網站檔案通過 SHA256SUMS。

## 重現

OLD 指向 c33186c 工作樹，兩版分別在 5550、5551 啟動 Vite。候選搭乘測試用 5552。

```sh
d=docs/evidence/v0445
node --experimental-strip-types tools/wheel-feet.mjs "$OLD" > "$d/baseline.json"
node --experimental-strip-types tools/wheel-feet.mjs . > "$d/contact.json"
node --experimental-strip-types tools/stair-scan.mjs "$PWD" > "$d/tide.json"
python tools/stair-film.py http://127.0.0.1:5550 "$d/before" --wheel
python tools/stair-film.py http://127.0.0.1:5551 "$d/after" --wheel
python tools/wheel-replay.py "$d"
PARK_URL=http://127.0.0.1:5552 RIDES=2 RIDE_DIR="$d/rides" python tools/rides.py
python tools/offline.py ../Dreamscape-0.4.45.html
python tools/measure.py ../Dreamscape-0.4.45.html "$d/bench"
python tools/sunline.py ../Dreamscape-0.4.45-gallery.html --0445
```

固定局部 z=3.24–5.08 m 的直梯範圍，從 3 m 和 18 m 檢查遊戲實際繪製的鞋底頂點，與踏面、止滑條及地板高度比較。上階與下階左、中、右出口共 2592 個取樣。舊版有 981 次深入超過 5 mm、1095 次雙腳離地超過 20 mm。新版兩者各 0 次，最近鞋底頂點約高 1.5 mm。另跑飛椅 13098 個取樣，未檢出相同異常。測量不含遠景人形、整段排隊路線或全身碰撞。

相同時刻、同鏡位上階與下階各 17 張，逐格檢視新版並與舊版比較。慢放每秒 5 個樣本，實際取樣間隔分別為模擬時間 50 和 40 毫秒。影片由指定時刻的遊戲渲染組成，不代表裝置即時幀率。

晨曦之輪的 844×500 觸控搭乘、鏡頭移動及返回管理通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 124–135 人，15599.4 ms 取樣 24 幀，平均 1.54 FPS，P95 766.6 ms。未達 30 FPS，iPhone 實機待測。

# 0.4.44 · 晨曦之輪登乘平台與鏡頭外吊艙 · 2026-12-25

art/coast04 對照 64be326。npm test 89 項通過，失敗與跳過各 0。新增三種出口、雙向踏面和扶手間距測試，以及三段運轉位置的乘坐、背向和遠距鏡頭切換。舊版最低階定位 y=0.3388，踏面 y=0.41，原案例失敗。調整後四階中央取樣偏差小於 1 cm。路徑中心至扶手中心線最短約 0.653 m。四張上階圖使用固定運轉時刻，檢驗角色整體高度。前後腳跨階仍沿用原步態，未逐腳求解落腳點。

npm run build 成功，JS 813.64 kB，仍有 500 kB 提示。Pages 候選包 9 個網站檔案通過 SHA256SUMS。

## 重現

old、roof-old 分別沿用 docs/evidence/v0443/final、after。先用 64be326 的 Vite 服務 5540 取得 before，候選版用 5541。測試工具在指定鏡位鎖定遊戲時間及乘客。平台及吊艙固定畫面使用已坐定乘客，與後續僅變更上下階高度的修正無關。修正後另拍四階和實際觸控搭乘。

```sh
d=docs/evidence/v0444
node tools/budget.mjs
python tools/ride-views.py http://127.0.0.1:5540 "$d/before" --platform
python tools/ride-views.py http://127.0.0.1:5541 "$d/after" --platform
python tools/ride-views.py http://127.0.0.1:5541 "$d/control" --platform --unculled
python tools/ride-views.py http://127.0.0.1:5541 "$d/roof-new" --canopy
python tools/ride-views.py http://127.0.0.1:5541 "$d/reference" --canopy --unculled
python tools/ride-views.py http://127.0.0.1:5541 "$d/final"
python tools/ride-views.py http://127.0.0.1:5541 "$d/steps" --steps
PARK_URL=http://127.0.0.1:5541 RIDES=2 RIDE_DIR="$d/rides" python tools/rides.py
python tools/offline.py ../Dreamscape-0.4.44.html
python tools/measure.py ../Dreamscape-0.4.44.html "$d/bench"
python tools/sunline.py ../Dreamscape-0.4.44-gallery.html --0444
```

同版開關剔除的 13 組影像 PNG 位元組完全相同。以 renderer.info.render 的主畫面統計，第一席升空時從 304766 降到 221966 個三角形，繪製次數 52 降至 48。碼頭第一席從 387868 降到 305068，57 降至 53。其他視角及全輪陰影仍有成本。相較 0.4.43，平台本身讓整座摩天輪近景增加 4660 個三角形，遠景增加 312 個，模型批次仍為 13。俯視日間從 234452 到 234764，主鏡頭可見全輪，無剔除效益。

晨曦之輪的 844×500 觸控搭乘、鏡頭移動及返回管理通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–126 人，15216 ms 取樣 17 幀，平均 1.12 FPS，P95 1383.4 ms。未達 30 FPS，iPhone 實機待測。

# 0.4.43 · 晨曦之輪頂篷 · 2026-12-25

art/coast04 對照 1a1f128。npm test 87 項通過，失敗與跳過各 0。對五組烤漆實例依序切換近遠近，從內外兩側在 24 個方向與五種半徑檢查篷面，另查四支立柱上方與內環、中心乳白玻璃。npm run build 成功，JS 811.56 kB，仍有 500 kB 提示。Pages 候選包 9 個網站檔案通過 SHA256SUMS。

## 重現

舊版沿用 docs/evidence/v0442/final 作為 old。把 1a1f128 的 Vite 開在 5531，候選版開在 5532 和 5533。固定鏡位由工具控制時刻及乘客。玩家入口另外用觸控測試。

```sh
d=docs/evidence/v0443
node tools/budget.mjs
python tools/ride-views.py http://127.0.0.1:5531 "$d/before" --canopy
python tools/ride-views.py http://127.0.0.1:5532 "$d/after" --canopy
python tools/ride-views.py http://127.0.0.1:5532 "$d/final"
PARK_URL=http://127.0.0.1:5533 RIDES=2 RIDE_DIR="$d/rides" python tools/rides.py
python tools/offline.py ../Dreamscape-0.4.43.html
python tools/measure.py ../Dreamscape-0.4.43.html "$d/bench"
python tools/sunline.py ../Dreamscape-0.4.43-gallery.html --0443
```

22 組同時刻同鏡位比較。原頂篷為截錐與圓環，四支立柱穿出外皮。首輪曲面每瓣六段，摩天輪近景合計 127010 個三角形。第二輪改五段加上乳白玻璃，近景 121634 個，比 0.4.42 多 15104 個。遠景 26356 個，少 480 個。模型批次仍為 13。七組吊艙視角的實際畫面繪製次數不變，其他鏡位中木馬側景較舊版多一次，畫面統計會包含遊客和其他模型。軟體渲染無法外推手機效能。

晨曦之輪的 844×500 觸控搭乘、鏡頭移動及返回管理通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–126 人，15366 ms 取樣 19 幀，平均 1.24 FPS，P95 966.6 ms。未達 30 FPS，iPhone 實機待測。

# 0.4.42 · 曲面頭墊與椅背 · 2026-12-25

art/coast04 對照 77dd79f。npm test 86 項通過，失敗與跳過各 0。新測試驗證布面朝向、前方倒角遮蓋、徽章接合、左右肋條與兩套背包。海盜船座位近景兩套服裝各取樣 532 點，最小間距 16.71 mm，街景各 50 點，最小間距 24.62 mm。測點僅涵蓋指定範圍與姿態。npm run build 成功，JS 809.90 kB，仍有 500 kB 提示。Pages 候選包 9 個網站檔案通過 SHA256SUMS。本機 /Dollar-coaster/ 以 Chromium 156 觸控 844×390 開園、啟用音訊與確認選單 0.4.42 通過，無頁面錯誤。

## 重現

舊版沿用 docs/evidence/v0441/final 與 empty，分別放在本版 old 與 before。候選在 5525 啟動 Vite，固定鏡位由測試工具安排乘客和時刻。觸控測試用同一版 5522 埠。

```sh
d=docs/evidence/v0442
node tools/budget.mjs
node --experimental-strip-types tools/pack-clearance.mjs . --ship
python tools/ride-views.py http://127.0.0.1:5525 "$d/final"
python tools/ride-views.py http://127.0.0.1:5525 "$d/empty" --empty
PARK_URL=http://127.0.0.1:5522 RIDES=2,4,6 RIDE_DIR="$d/rides" python tools/rides.py
python tools/offline.py ../Dreamscape-0.4.42.html
python tools/measure.py ../Dreamscape-0.4.42.html "$d/bench"
python tools/sunline.py ../Dreamscape-0.4.42-gallery.html --0442
```

23 組同鏡位同時刻比較。第一輪頭墊繞序錯誤，後方射線先碰原椅殼，修正後補足飾板厚度。第二輪極光塔空座正面露出兩個椅殼角，加入 0.726 m 控制點並補拍。海盜船視野可見新頭墊。三時段全園遠景與對照版 PNG 位元組相同。36 席近景各增加 324 個三角形，六設施近景合計 496874 個，遠景 141664 個，模型繪製批次仍為 66。此處為模型總數，實際負載依鏡位、剔除和陰影而異。

三種設施的 844×500 觸控搭乘、鏡頭移動及返回管理通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–127 人，16166 ms 取樣 22 幀，平均 1.36 FPS，P95 866.7 ms。未達 30 FPS，iPhone 實機待測。

# 0.4.41 · 座艙與壓桿 · 2026-12-25

art/coast04 對照 af9f753。npm test 84 項通過，失敗與跳過各 0。新增海盜船實際座椅批次的射線測試，近遠近切換後核對左右手位、握套材質、端蓋與雙座間隙。npm run build 成功，JS 808.01 kB，仍有 500 kB 警告。Pages 候選包 9 個網站檔案 SHA256SUMS 全符。Chromium 156 在本機 /Dollar-coaster/ 以 844×390 觸控開園、啟用音訊與確認選單 0.4.41 通過，無頁面錯誤。

## 重現

舊版沿用 docs/evidence/v0440/final，候選在 5512 啟動 Vite。固定鏡位由測試工具控制乘客與運轉進度，實際觸控搭乘另外取證。

```sh
d=docs/evidence/v0441
node tools/budget.mjs
python tools/ride-views.py http://127.0.0.1:5512 "$d/final"
python tools/ride-views.py http://127.0.0.1:5512 "$d/empty" --empty
PARK_URL=http://127.0.0.1:5512 RIDES=1,2,4,6 RIDE_DIR="$d/rides" python tools/rides.py
python tools/offline.py ../Dreamscape-0.4.41.html
python tools/measure.py ../Dreamscape-0.4.41.html "$d/bench"
python tools/sunline.py ../Dreamscape-0.4.41-gallery.html --0441
```

15 組同鏡位同時刻 PNG。飛車、摩天輪、極光塔、海盜船近景分別有 90564、64718、77082、99131 個像素改變。木馬、飛椅近景背景設施分別影響 36、239 個像素，兩者乘坐鏡頭仍逐像素一致。另有 8 個空座視角。六種設施合計近景三角形從 441210 增至 485210，每個新版座位多 1000 個。初版增加 1120 個，隱藏端面移除後省 120 個。六種設施遠景合計從 143560 降至 141664，模型繪製批次合計仍為 66。以上是所有模型的幾何統計，實際畫面另受剔除、鏡位及陰影影響。

四種設施的 844×500 觸控搭乘、鏡頭移動及返回管理通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 125–131 人，15482.6 ms 取樣 23 幀，平均 1.49 FPS，P95 783.3 ms。未達 30 FPS，iPhone 實機待測。

# 0.4.40 · 六種設施的頂點資料 · 2026-12-25

art/coast04 對照 e5fc61b。Node 24.22.3，npm test 83 項通過，失敗與跳過各 0。新增測試驗證獨立車廂姿態、預覽與正本隔離、近遠切換及每份幾何只釋放一次。npm run build 完成，主 JS 806.45 kB，仍有 500 kB 提示。Pages 候選包 9 個網站檔案 SHA256SUMS 全符。Chromium 156 在本機 /Dollar-coaster/ 觸控開園、啟用音訊與確認選單 0.4.40 通過，未見頁面錯誤。live-park.jpg、live-menu.jpg 來自本機。

## 重現

OLD 指向 e5fc61b 工作樹。舊版與候選分別在 5501、5502 啟動 Vite，5503、5505 同為候選。以本機軟體渲染執行，原始檔存於 docs/evidence/v0440。

```sh
d=docs/evidence/v0440
node tools/budget.mjs
node tools/compare-rides.mjs "$OLD"
node --expose-gc tools/build-rides.mjs "$OLD"
python tools/ride-views.py http://127.0.0.1:5501 "$d/old"
python tools/ride-views.py http://127.0.0.1:5502 "$d/final"
PARK_URL=http://127.0.0.1:5503 RIDES=1,2,3,4,5,6 RIDE_DIR="$d/rides" python tools/rides.py
python tools/reload-geometry.py http://127.0.0.1:5505 "$d/memory.json"
python tools/offline.py ../Dreamscape-0.4.40.html
python tools/measure.py ../Dreamscape-0.4.40.html "$d/bench"
python tools/sunline.py ../Dreamscape-0.4.40-gallery.html --0440
python tools/pages/package.py ../Dreamscape-0.4.40-pages.zip
```

## 幾何與影像對照

- geometry.json 比對 6 種設施在距離 3、80、3 的順序切換。逐一核對有索引網格展開後的頂點屬性、繪製範圍、分組、實例矩陣和世界變換。各距離以幾何物件去重，計算索引及屬性陣列的 byteLength，未計入材質、紋理、實例變換或驅動程式記憶體。
- 近景 13784495 → 11948930 bytes，少 13.32%。遠景 5497860 → 5012859 bytes，少 8.82%。各算一次，不把兩個距離相加。三角形總計分別保持 441210 與 143560。飛椅沿用已有的頂點合併，不重複計算收益。
- construction.json 交替建立六種設施，兩版各先暖機一次，再各量五次。舊版中位 1066.3 ms，新版 1078.0 ms，與本機渲染同時執行，無建模加速結論。
- 844 × 500 以固定時鐘檢查六種設施的乘客近景、第一席視角及三種日照的全園遠景。15 組相機矩陣、時間及 PNG 逐位元相符。第一張木馬圖實際場景繪製由 65 次、270970 三角形變成 66 次、270982 三角形，原因未確認。其餘 14 張統計一致。固定機位圖不代表完整玩家操作或動態幀率。

## 操作及生命週期

- Chromium 156，844 × 500 觸控模擬。六座設施皆從開園、點選、搭乘、確認視角矩陣變動至返回管理逐一通過。檢視 rides 內各兩幀的操作截圖。兩個時點可證明相機移動，仍不足以確認整段動畫節奏或 iPhone 幀率。
- Chromium 844 × 390 連續四次匯入同一份合成 120 人園區。四節車身每次只有一份幾何，WebGL 幾何物件數 108、109、109、109，紋理數全為 26，未見 GL 錯誤。短測未觀察到持續累積，不能推論長期記憶體上限。
- tools/recovery.py 使用 tools/v01.json.gz，將本機埠改至 5506 並將圖片存至 legacy 目錄。初次匯入與再次儲存、重載皆維持 89 人、收入 169、相同現金與飛車剩餘週期比 0.755332，並已檢查漫遊前進、轉向與返回。只覆蓋這份舊檔。
- 百人測試紀錄 bench.json 與漫遊並行。Chromium SwiftShader 省電管理 844 × 390，120–122 人，15.233 秒 8 幀，0.53 FPS，P95 5383.2 ms。另以相同命令改輸出至 solo 取得獨立測值。
- 單獨執行 solo.json，126–131 人，15.049 秒 20 幀，1.33 FPS，P95 899.9 ms。軟體渲染不能推論 iPhone 效能。390 × 844 圖庫 87 張圖、16 區切換、滑桿及展開歷史紀錄通過。

# 0.4.39 · 固定日光投影 · 2026-12-25

art/coast04 對照 449fcd6，Three.js 0.180.0，Node 24.22.3。npm test 82 項通過，無失敗或跳過。新增的模擬渲染器檢查動態更新、固定物搬移、LOD、日光方向、切換 2048、附件不完整時的回退及資源釋放。npm run build 通過，主 JS 806.33 kB，仍有 500 kB 提示。Pages 候選包 9 個網站檔案 SHA256SUMS 通過。本機 /Dollar-coaster/ 觸控開園、音訊及選單版本通過，無頁面錯誤。live-park.jpg、live-menu.jpg 屬本機驗證。

## 重現

舊版與候選分別在 5491 與 5492 啟動 Vite，5493 為候選。以 Chromium 156 SwiftShader 在本機執行。

```sh
d=docs/evidence/v0439
python tools/sun-cost.py http://127.0.0.1:5491 "$d/old"
python tools/sun-cost.py http://127.0.0.1:5492/?sunCache=1 "$d/final"
python tools/verify-sun.py http://127.0.0.1:5493/?sunCache=1 "$d/final"
python tools/offline.py ../Dreamscape-0.4.39.html
python tools/sun-trial.py ../Dreamscape-0.4.39.html
python tools/sun-timing.py http://127.0.0.1:5495/?sunCache=1 "$d/final"
python tools/measure.py ../Dreamscape-0.4.39.html "$d/bench"
python tools/sunline.py ../Dreamscape-0.4.39-gallery.html --0439
python tools/pages/package.py ../Dreamscape-0.4.39-pages.zip
```

- 844 × 390 省電模式，合成 120 人園區，固定時刻 50。首次兩次獨立載入時模擬剩餘時間不同，畫面存在差異。改成固定模擬初始時刻及影格時間，白天、黃昏、夜間各取第 3 和第 5 幀，六組 PNG 逐位元一致。draw.json 的 interval 包含截圖開銷，不能作為效能基準。
- Three.js 在主畫面前重設 renderer.info，新增工具直接計算 renderBufferDirect 的統計差。主畫面白天 104 次、黃昏夜間 105 次，皆為 252342 三角形。可重用時投影 85 → 67 次，224628 → 121692 三角形，另需一次 RGBA 與深度複製。日光改變首幀會重新繪製 224628 個投影三角形。不代表幀率提升。
- 工具曾直接呼叫 shadowMap.render，缺少完整渲染狀態，已改為透過 renderer.render 檢查。verify-sun.py 在示範園內直接調整場景物件，主畫面縮至 160 × 90，讀回完整 1024 × 1024 投影貼圖。每次先暖機，再修改場景，與當下強制完整重畫的 RGBA 比對。原場景、木馬轉動、平移、移除、放回、近景、遠景、黃昏及夜間九組差異都為零。此為渲染層驗證，未經建造介面實際拆除。
- 390 × 844 觸控圖庫 54 張圖、12 區切換與滑桿檢查通過。主畫面 98 calls、252666 三角形。
快取試作版 Chromium SwiftShader 844 × 390，省電管理，合成 121–125 人。15.499 秒 19 幀，平均 1.23 FPS、P95 1766.5 ms。上版 1.43 FPS，遊客數與執行條件不同，無法歸因或推論 iPhone 表現。
- 交替測量工具 sun-timing.py 在相同 120 人畫面依完整／快取／快取／完整順序重複兩輪，每組暖機一次再量四次。每次讀回一像素等待 GPU。完整與快取各 16 次，時間中位數 767.30、785.95 ms，平均 760.54、763.06 ms。減少投影幾何未使本環境變快。保留完整重畫為預設，僅 ?sunCache=1 及獨立 -shadow.html 開啟試作。投影讀回、交替計時及 trial.json 來自增加開關前的同一快取實作。整合開關後重新建置與測試，預設版跑玩家入口，快取選項與 0.4.38 比較六組固定畫面。
- 開關整合後，重拍工具曾在匯入存檔後沿用上一幀時鐘差，造成畫面時刻 134.2，已捨棄。將測試時刻明確設為 50，並逐幀檢查後再取對照圖。
- node tools/compact-budget.mjs 僅在複本量測去重潛力。飛車近距離可少 501111 bytes、遠景少 129870 bytes，仍需評估實際載入時間和逐頂點正確性。尚未改變遊戲模型。
預設版在另一個 Chromium 測試同時執行時，以 120–124 人量得 0.90 FPS，P95 1783.2 ms，14 幀。此數據受共用 CPU 影響，未達 30 FPS，不能與獨立運行的結果直接比較。

# 0.4.38 · 月桂木馬退場 · 2026-12-25

art/coast04 對照 ebb3e29。Node 24.22.3，npm test 81 項通過，無失敗或跳過。npm run build 成功，JS 803.99 kB，Vite 仍提示大於 500 kB。Pages 候選包解壓後 9 個網站檔案 SHA256SUMS 全符。本機子目錄 /Dollar-coaster/ 以 Chromium 156 開園、啟用音訊、讀取選單版本 0.4.38 通過。live-park.jpg、live-menu.jpg 是本機結果。

## 重現

OLD 為 ebb3e29 工作樹，Vite 分別於 5481、5482 啟動舊版與新版，5483 為相同新版。NumPy 2.3.5、SciPy 1.17.0。在本機以同一母版再次求解並以 cmp 確認逐位元相符。

```sh
d=docs/evidence/v0438
OPENBLAS_NUM_THREADS=1 python tools/exit-bake.py tools/exit-guide.txt >/tmp/exit-check.ts
cmp /tmp/exit-check.ts exits.ts
node tools/exit-motion.mjs "$OLD"
node tools/exit-motion.mjs .
node tools/mount-spacing.mjs . --all
node --input-type=module -e 'import {scan} from "./tools/mount-fit.mjs";for(const k of [-4,0,4])console.log(JSON.stringify((await scan(".",true,k)).filter(r=>r.phase==="exit")))'
python tools/exit-film.py http://127.0.0.1:5481 "$d/old"
python tools/exit-film.py http://127.0.0.1:5482 "$d/final"
PARK_URL=http://127.0.0.1:5483 RIDES=3 RIDE_DIR="$d/rides" python tools/rides.py
python tools/offline.py ../Dreamscape-0.4.38.html
python tools/measure.py ../Dreamscape-0.4.38.html "$d/bench"
python tools/sunline.py ../Dreamscape-0.4.38-gallery.html --0438
python tools/pages/package.py ../Dreamscape-0.4.38-pages.zip
```

- motion.json 依出口 −4、0、+4，分別取載客 1 到 10 人。五秒每 5 ms 一次，共 30 組，統計同一時刻乘客兩兩之間的水平中心距。低於 53 cm 的配對取樣數從 3079、1584、2556 皆降至零，最近距離由 6.7 mm 增至 53.6 cm。三種出口直段中心至欄杆軸線至少 42.2 cm。此檢查未覆蓋所有肢體或排隊人群。
- 中間版本誤取已開始散開的橫向座標作為護欄內引導點，修正為固定雙列。把插值終點改回直線開始處，解決出閘突然加速。三種出口的最高水平速度分別由 10.43、8.70、9.83 降至 6.96、6.65、7.31 m/s。原五秒限制下遠端座位仍有快跑，需改善步幅與步頻。
- 初版第 8 席在離座進度 35% 時測到 5.65 mm 網格穿入，延後側移至站穩後再轉彎。三種出口各 10 席，3 m、17 m 各 71 姿勢，合計 4260 組離座姿勢。dismount 系列報告的指定方向取樣均無超限穿入，見 0.4.36 的容差與限制。
- 844 × 500 示範園右側出口，10 人五套服裝，停轉後 2.60 至 4.40 秒每 90 ms 取一幀，21 組時間與相機矩陣相符。FFmpeg hstack 左舊右新，100/9 fps，H.264 CRF 16 無音軌。逐格查看新版可見兩列分流。前景柱遮擋部分肢體，較早的速度峰值亦不在影片內。
- 844 × 500 觸控上座與返回管理通過，390 × 844 畫廊 96 張圖、14 區切換及滑桿通過。省電管理模式 100 calls、252966 三角形。node tools/ride-budget.mjs 產出 budget.jsonl，距離 80 時飛車與木馬分別為 34000、30888 個三角形。此為模型統計，不含視錐剔除或多次繪製。
Chromium SwiftShader 844 × 390，省電管理，合成 123–126 人，15.366 秒 22 幀，1.43 FPS、P95 783.4 ms。無法推論 iPhone 效能。

# 0.4.37 · 月桂木馬入口 · 2026-12-25

art/coast04 對照 f429a68。Node 24.22.3，npm test 通過 80 項，失敗、跳過均 0。新增三門進場間距與 200 Hz 補間檢查。初次由測試啟動子程序遇到 spawnSync EPERM，改成在測試內直接呼叫相同量測。npm run build 成功，JS 794.33 kB，Vite 仍提示超過 500 kB。Pages 候選包核對 9 個網站檔案 SHA256SUMS。Chromium 156 本機子路徑觸控開園、音訊、版本及頁面錯誤檢查通過。live-park.jpg 和 live-menu.jpg 均屬本機。

## 重現

OLD 為 f429a68 工作樹。工具在新版執行，舊版、新版 Vite 分別在 5471、5472 啟動。5473 為相同新版。NumPy 2.3.5、SciPy 1.17.0 單執行緒重算，結果與提交的動畫資料逐位元相符。

```sh
d=docs/evidence/v0437
node tools/gate-motion.mjs "$OLD" --trace > /tmp/entrance.txt
cmp /tmp/entrance.txt tools/boarding-trace.txt
OPENBLAS_NUM_THREADS=1 python tools/gate-bake.py tools/boarding-trace.txt >/tmp/entrance.ts
cmp /tmp/entrance.ts boarding.ts
for base in "$OLD" .; do
  node tools/gate-motion.mjs "$base"
  node tools/mount-spacing.mjs "$base" --all
done
python tools/gate-film.py http://127.0.0.1:5471 "$d/old"
python tools/gate-film.py http://127.0.0.1:5472 "$d/final"
PARK_URL=http://127.0.0.1:5473 RIDES=3 RIDE_DIR="$d/rides" python tools/rides.py
python tools/offline.py ../Dreamscape-0.4.37.html
python tools/measure.py ../Dreamscape-0.4.37.html "$d/bench"
python tools/sunline.py ../Dreamscape-0.4.37-gallery.html --0437
python tools/pages/package.py ../Dreamscape-0.4.37-pages.zip
```

- spacing.json 在出口位移 −4、0、+4，各取 251 幀、每幀 45 對，進場中心距小於 53 cm 的次數從 355、263、355 全降到零。退場仍為 248、122、125。所有樣本均為十人指定隊列，未涵蓋下一輪候車人群。
- motion.json 每秒 200 次，共用閘口最小水平中心距由 2.1 mm 增至 54.1 cm。第 1.68 秒座號 3、4 間距增至 59.4 cm。在欄杆直段範圍內乘客中心至欄杆軸線至少 39.3 cm。尚未逐頂點檢查肩膀、手臂或背包。第一輪插值速度峰值 6.07 m/s，重新求解後由舊版 5.69 降至 5.40 m/s。部分動作仍偏快，需檢查腳步同步。
- 844 × 500 固定時間與鏡位的遊戲取樣，進場 21 張相隔 120 ms，全身 11 張相隔 200 ms。原俯視被頂篷遮擋，重拍兩版側面。逐格檢視新版，近柱仍有局部遮擋。影片以 FFmpeg hstack 左舊右新合成，H.264、CRF 16，無音軌，取樣速率不能代表實機幀率。
- 844 × 500 觸控上座與返回管理通過，390 × 844 畫廊 94 張圖、14 區切換及滑桿通過。省電管理模式 100 calls、253506 三角形。
Chromium SwiftShader 844 × 390，省電管理，合成 125–131 人，15.199 秒 23 幀，1.51 FPS、P95 766.6 ms。無法推論 iPhone 效能。

# 0.4.36 · 停站與跨鞍 · 2026-12-25

art/coast04 對照 17e4873。Node 24.22.3，npm test 78 項通過，失敗、跳過均為 0。初測發現護欄批次改變、骨盆終點差 3 mm、分流轉向過早，已按分組範圍核對開口、修正高度及直行段。右手提前抬起曾超過每 1/40 混合進度 6 cm 的既有位移限制。改為分段伸手及延後橫移，保留限制。npm run build 通過，主 JS 790.73 kB，仍有 500 kB 提示。Pages 包解壓 9 個網站檔案 SHA256SUMS 全符。

## 重現

OLD 指向 17e4873 工作樹。以同一套依賴分別在 5462 和 5463 啟動 Vite，5464 同為新版。

```sh
d=docs/evidence/v0436
for base in "$OLD" .; do
  node --experimental-strip-types tools/mount-fit.mjs "$base" --all
  node --experimental-strip-types tools/mount-spacing.mjs "$base"
done
python tools/mount.py http://127.0.0.1:5462 "$d/old"
python tools/mount.py http://127.0.0.1:5463 "$d/final"
PARK_URL=http://127.0.0.1:5464 RIDES=3 RIDE_DIR="$d/rides" python tools/rides.py
python tools/offline.py ../Dreamscape-0.4.36.html
python tools/measure.py ../Dreamscape-0.4.36.html "$d/bench"
python tools/sunline.py ../Dreamscape-0.4.36-gallery.html --0436
python tools/pages/package.py ../Dreamscape-0.4.36-pages.zip
```

- fit.json 於 3 m 和 17 m 取十席上下馬各 71 姿態，共 2,840 組。沿側向以三角形第一個交點估算穿入，容差 0.5 mm，另記握桿接觸。鞋部命中次數合計由 1,017 降至 0。此檢查只覆蓋指定方向與網格，不代表完整體積碰撞或鞋底全程貼合。
- spacing.json 每個五秒時窗取 251 幀，每幀 45 對。水平中心距小於 53 cm 的次數，進場 1170 → 263，出口位移 −4、0、+4 分別為 386 → 248、246 → 122、265 → 125。登乘最後兩秒和離座最初兩秒皆為零。閘口附近仍擁擠。
- 844 × 500 固定鏡位，10 人五套服裝，32 組時間與相機矩陣相符。進場末段 10 Hz，退場開頭 5 Hz，左右影片以 ffmpeg hstack、H.264、CRF 16 編碼。檢視全部新圖，外腳離開踏台、再落鐙可見。近鏡抬升會裁掉頭部，仍需全身視角核對。試作圖留在 trial。繪製呼叫範圍由 66–81 降至 65–80，三角形範圍由 284143–307791 增至 288551–311751。
- Chromium 觸控操作 844 × 500 搭乘與返回通過。390 × 844 圖庫 92 張圖、14 區切換與滑桿檢查通過。本機解壓掛載 /Dollar-coaster/，Chromium 156 開園、音訊與選單版本 0.4.36 通過，無頁面錯誤。live-park.jpg 和 live-menu.jpg 為本機驗證。
- SwiftShader 844 × 390 省電管理，合成園區 125–132 人，15.649 秒僅 22 幀，平均 1.41 FPS，P95 766.7 ms，100 calls、253614 三角形。iPhone 30 FPS、線上部署、全園美術與使用者確認待驗。

# 0.4.35 · 月桂木馬 · 2026-12-25

art/coast04 對照 9ddb34e。Node 24.22.3，npm test 76 項通過，失敗 0、跳過 0。新增髖部、雙腳間距、側向樣本、遠近切換與五組配色驗證。npm run build 通過，主 JS 788.30 kB，Vite 仍提示超過 500 kB。離線版與 ZIP 已建立，Pages 候選包解壓核對 SHA256SUMS 的 9 個檔案。

## 重現

OLD 為 9ddb34e 工作樹。相同依賴，舊版與本版各啟動一個 Vite。測試檔保存在 docs/evidence/v0435。

```sh
d=docs/evidence/v0435
node --experimental-strip-types tools/saddle-fit.mjs "$OLD"
node --experimental-strip-types tools/saddle-fit.mjs .
node --experimental-strip-types tools/laurel-budget.mjs "$OLD"
python tools/laurel.py http://127.0.0.1:5457 "$d/old"
python tools/laurel.py http://127.0.0.1:5458 "$d/final"
python tools/laurel.py http://127.0.0.1:5458 "$d/orbit" --orbit
ffmpeg -framerate 96/19 -i "$d/orbit/phase%d.jpg" -c:v libx264 -threads 2 -preset medium -crf 16 -pix_fmt yuv420p -an -movflags +faststart "$d/laurel.mp4"
PARK_URL=http://127.0.0.1:5458 RIDES=3 RIDE_DIR="$d/rides" python tools/rides.py
python tools/offline.py ../Dreamscape-0.4.35.html
python tools/measure.py ../Dreamscape-0.4.35.html "$d/bench"
python tools/sunline.py ../Dreamscape-0.4.35-gallery.html --0435
python tools/pages/package.py ../Dreamscape-0.4.35-pages.zip
```

## 乘坐和渲染證據

紅衫第一席，在木馬座標中對臀部中心向下射線，扣除坐姿髖軸與褲面距離，估計 −24.91 mm → +1.00 mm。鞋底前掌沿本地法線量測，兩側各 2.18 → 0.44 mm。橫向射線從批次頂點出發，向外遇到背面且距離超過 0.5 mm 記一次疑似穿入。3 m 身體 11 → 0，小腿含鞋 32 → 0，17 m 小腿含鞋 8 → 0。不是封閉體積檢查，面內、其他服裝、轉身上下馬和牽繩接觸仍需獨立測試。

初次拍攝在取樣結束後多執行一幀，發生 undefined is not iterable，已還原 tick 並重拍。16 組 844 × 500 新舊配對的時鐘、鏡頭矩陣和呼叫數相同。另五設施固定乘坐鏡頭 JPEG 解碼 RGB 各無差異，不能替代完整回歸。trial 側面顯示吊帶接點缺口，已延長並加固定扣。逐格檢視 16 張滿載畫面，依 19 秒週期的六次升降取其中一次，保留實際取樣間隔，短片 3.167 秒，沒有補幀。另以觸控模擬開園、搭乘木馬、確認相機移動並返回管理。

## 幾何與效能

十匹馬分成五批，單匹近景三角形由 4456 增至初版 9100，調整小型飾件後為 7920。五份近景幾何資料合計 767040 → 1235610 bytes。單匹遠景 1266 → 1562 三角形。這是可見細節的成本，未來需在保留馬具和剪影的前提下降低提交量。

844 × 390 Chromium 156 SwiftShader，省電管理白天、1 倍速，合成 125 建物，122–124 人，15.03 秒，平均 1.26 FPS，P95 983.3 ms。與舊版人數不完全一致，不能推論效能改善或 iPhone 真機表現。390 × 844 畫廊解碼 91 圖，驗證 16 區及比較滑桿。本機 /Dollar-coaster/ 開園、點音效、讀取 0.4.35 選單，頁面無錯誤。live-park.jpg、live-menu.jpg 為本機。新版遠端 Actions 和 Pages 未執行。

# 0.4.34 · 帆布包與乘坐接觸 · 2026-12-25

art/coast04，對照 ac6cd06，證據 docs/evidence/v0434。Node 24.22.3，npm test 74 項通過，無失敗或跳過。子程序同步執行第一次遇到 EPERM，改由測試直接匯入同一量測函式。npm run build 成功，主 JS 784.16 kB，保留 Vite 超過 500 kB 警告。離線版及網站 ZIP 已建立。Pages 包解壓核對 9 檔 SHA256。

## 重現

OLD 為 ac6cd06 工作樹，共用相同鎖檔依賴。在本機 5452 和 5453 各啟動一版 Vite。

```sh
d=docs/evidence/v0434
node --experimental-strip-types tools/pack-clearance.mjs "$OLD"
node --experimental-strip-types tools/pack-clearance.mjs .
node --experimental-strip-types tools/guest-bands.mjs "$OLD"
node --experimental-strip-types tools/yoke.mjs . 3
node --experimental-strip-types tools/yoke.mjs . 17
python tools/satchel.py http://127.0.0.1:5452 "$d/old"
python tools/satchel.py http://127.0.0.1:5453 "$d/final"
python tools/satchel.py http://127.0.0.1:5453 "$d/walk" --walk
PARK_URL=http://127.0.0.1:5453 RIDES=5 RIDE_DIR="$d/rides" python tools/rides.py
python tools/offline.py ../Dreamscape-0.4.34.html
python tools/measure.py ../Dreamscape-0.4.34.html "$d/bench"
python tools/sunline.py ../Dreamscape-0.4.34-gallery.html --0434
python tools/pages/package.py ../Dreamscape-0.4.34-pages.zip
```

## 影像與間距

首拍以固定秒數取樣抓到進站中途，改用設施週期和實際插值對齊落座。trial 的扣帶末端穿出翻蓋，已縮短並重新收邊，胸袋移向衣襟。舊版與最終版均用 844 × 500，11 組相機、時間與繪製批次相同，含日暮夜與落座。另檢視同一位遊客原地轉身與擺臂 12 幀，使用真實姿態更新及受控時間，不代表完整尋路。觸控模擬經開園、搭乘飛椅、鏡頭移動和返回管理。390 × 844 畫廊測試 82 張圖片、15 區與比較滑桿。

在飛椅座標沿 −Z 射線量測背部頂點到共用椅殼的前後間距。每個配色近景由 65 點中的 2 點穿入、最小 −1.65 mm，改為 532 點未見穿入、最小 16.71 mm。中景 29 點至 50 點，最小 9.46 至 24.62 mm。網格改變造成點數不同，未涵蓋面內全部位置。yoke 近中景各記錄 6631 個站台範圍樣本，依原工具過濾遠離吊桿的前段姿勢，未偵測到吊桿與小腿座面干涉。尚未驗收所有車廂與木馬。

## 成本與限制

初版依顏色選布料造成 37 m 代理材質不同，改用近景衣料標記。guest-bands 對照五人步行與乘坐，骨架變換、批次和 37 m 資料一致。3 m 步行三角形 32402 → 35930，乘坐 39242 → 42770。17 m 各多 900。844 × 390 Chromium 軟體渲染管理模式，合成 122–128 人、125 建物，省電、白天、1 倍速，15.666 秒平均 1.15 FPS，P95 1283.3 ms。沒有真機證據，不據此推論手機效能。

本機 /Dollar-coaster/ 經 Chromium 156 開園、點音效、讀取選單顯示 0.4.34。live-park.jpg 和 live-menu.jpg 來源均為本機，見 local.log。正式站、Actions 與 Notion 未更新。

# 0.4.33 · 林帶邊界與投影 · 2026-12-25

art/coast04，基準 96535c2。npm test 72 項通過，0 失敗、0 跳過。新增沿海樹木旋轉、鏡射、22 m 邊界、7 m 眼高、微移、逆向及回到原視角的投影與顏色配對檢查。npm run build 通過，Vite 主 JS 780.56 kB 仍有分包警告。輸出見 docs/evidence/v0433。

以相同依賴分別啟動 96535c2 和候選 Vite。固定日間時鐘，使用 Chromium 156 SwiftShader。首次比較有 1,433 個入口像素變化，截圖 initial.jpg 顯示一位遊客只在其中一版出現。保留 initial-diff.json，改在兩版暫停、閉園並清空測試現場遊客，再比較林帶。獨立的正常觸控測試保留遊客。

```sh
d=docs/evidence/v0433
python tools/wood-review.py http://127.0.0.1:5448 "$d/old"
python tools/wood-review.py http://127.0.0.1:5449 "$d/final"
python tools/wood-diff.py "$d"
python tools/timber-play.py "$d/play" http://127.0.0.1:5449
python tools/offline.py ../Dreamscape-0.4.33.html
python tools/measure.py ../Dreamscape-0.4.33.html "$d/bench"
python tools/sunline.py ../Dreamscape-0.4.33-gallery.html --0433
python tools/pages/package.py ../Dreamscape-0.4.33-pages.zip
```

10 組 800 × 480 RGB 差異為 0。沿入口外橢圓移動並環視 360 度，每度以遊戲 coast 重新計算一次場景提交資料。主畫面林木 2919 → 2608 樹次，三角形減少 577394，矩陣版本有變化的批次 720 → 61。兩版均保留 8365 樹次投影。這是提交量，實際陰影另有 10 張 WebGL 畫面的 onBeforeShadow 計數。管理高處沒有近景林帶，這項修改無法直接改善管理模式幀率。

844 × 500 觸控模擬從管理進漫遊、轉往林帶、向前走、放開停下並返回成功。844 × 390 合成百人管理存檔，省電、白天、1 倍速，122 至 132 位遊客，15.50 秒平均 1.16 FPS，P95 1000 ms。軟體渲染無法驗收 iPhone。390 × 844 畫廊解碼 65 圖，測試 14 區及滑桿。

Pages 候選包沿用獨立 main 發布目錄，含 site、SHA256SUMS、checks/live.py 和兩個 workflow。驗證改在部署成功後執行，核對發布來源版本及 0.4.33 選單，後續改版同步更新 checks/live.py。兩份 YAML 可解析，9 檔 SHA256 通過，解壓逐檔相同。本機僅替換測試網址及 Chrome 執行路徑，在 /Dollar-coaster/ 開園、點音效、讀選單，無頁面錯誤。live-park.jpg、live-menu.jpg 來自本機，見 local.log。未執行遠端 Actions 或發布。

# 0.4.32 · 飛椅幾何與材質共用 · 2026-12-25

art/coast04，基準 897365e。Node 24.22.3，npm test 71 項通過，無失敗或跳過。新增硬邊、色界、精度、索引區間、重複時間點、獨立護桿更新與座位配色檢查。原本的全週期乘坐矩陣檢查改用新批次的 12 個連續索引，批次上限由 14 收緊至 8。初次型別檢查遇到 TS2339，Three.js 安裝版本有 defines 但 MeshStandardMaterial 宣告未包含，已在飛椅專用材質補型別。npm run build 成功，主 JS 779.70 kB 仍有分包警告。ZIP 與 dist 逐檔核對成功。

## 重現

將 897365e 解到 OLD，使用相同鎖檔依賴。兩版本分別用 Vite 綁定本機 5444 和 5447。輸出存於 docs/evidence/v0432。

```sh
node tools/tide-cost.mjs "$OLD"
node tools/tide-cost.mjs "$PWD"
node tools/chair-diff.mjs "$OLD"
node tools/fence-diff.mjs "$OLD"
node tools/hold.mjs "$OLD"
node tools/yoke.mjs "$PWD" 3
node tools/yoke.mjs "$PWD" 18
python tools/tide-review.py http://127.0.0.1:5444 /tmp/review/old
python tools/tide-review.py http://127.0.0.1:5447 /tmp/review/final
python tools/tide-diff.py /tmp/review
RIDES=5 PARK_URL=http://127.0.0.1:5447 RIDE_DIR=/tmp/rides python tools/rides.py
python tools/offline.py ../Dreamscape-0.4.32.html
python tools/measure.py ../Dreamscape-0.4.32.html /tmp/bench432
python tools/sunline.py ../Dreamscape-0.4.32-gallery.html --0432
```

## 成本

共用出口、12 席。頂點按各網格頂點數乘實例數加總，網格資料量按實際屬性與索引 TypedArray 長度計算，含新增逐席顏色及材質欄位，不含矩陣、紋理、JS 物件與驅動配置。批次是模型網格數。

|距離|批次|三角形|頂點|網格資料量 bytes|
|---|---:|---:|---:|---:|
|3 m|12 → 8|67422 → 67422|82104 → 66402|1998569 → 1654486|
|80 m|12 → 8|25084 → 25084|31563 → 28425|853331 → 787862|

每種狀態跑 8 組各 1200 次 tick，第一組暖機，取其餘中位數。停站 6.46 → 0.05 ms，轉動 6.78 → 6.40 ms，護桿移動 7.58 → 3.17 ms。矩陣版本增加次數分別從 8400 到 0、3600、1200。僅量測 Node 的模型更新，不含 GPU、畫面和模擬，不代表實際上傳次數或遊戲幀率。

## 畫面與回歸

逐席核對 28152 個索引的座標、法線、線性色彩、金屬度與粗糙度等輸入，兩級皆與舊版相同。圍欄工具原先假設四個群組，首次讀取合批版時 0 !== 4。已支援四段連續索引，另用合批前的 2ca813c 比對。吊架、鞋與座墊檢查通過。

最初移除部分管件端面，每張有 2–127 個像素不同，資料在 openEnds 和 openEnds.json。獨立保留端面重測後恢復一致，最終保留全部端面。使用固定時鐘和合成滿載乘客，Chromium 800 × 480 十組新舊鏡位 RGB 全部一致，涵蓋護桿開合、座椅背面、轉軸、旋轉、俯視與遠景。已逐組檢視。只覆蓋指定時點及日間，未驗證所有動態畫面或夜間。另以觸控模擬 844 × 500 實際開園、選取、搭乘、觀察相機改變、返回管理通過。

離線版省電管理場景，Chromium SwiftShader 844 × 390，124–132 人，15.22 秒共 22 幀，1.45 fps，P95 899.9 ms。未達 30 fps，未實測 iPhone。390 × 844 圖冊 58 張圖片解碼、14 組觸控切換與比較控制、頁寬正常。尚待跨平台日夜、全園與玩家驗收。

# 0.4.31 · 飛椅吊架與滑動護桿 · 2026-12-25

art/coast04，基準 2ca813c。Node 24.22.3。npm test 69 項通過，0 失敗或跳過。npm run build 成功，主 JS 777.60 kB 仍有分包警告。部署 ZIP 與 dist 比對成功。證據在 docs/evidence/v0431。

## 重現

將 2ca813c 解到 OLD，使用同一鎖檔依賴。從新版執行下列工具，兩版本 Vite 各綁定本機 5441 和 5443。

```sh
node tools/yoke.mjs "$OLD" 3
node tools/yoke.mjs "$OLD" 18
node tools/yoke.mjs "$PWD" 3
node tools/yoke.mjs "$PWD" 18
node tools/fence-diff.mjs "$OLD"
node tools/lanes.mjs "$PWD"
node tools/steps.mjs
node tools/hold.mjs "$OLD"
node tools/transfer-check.mjs "$OLD"
node tools/stair-scan.mjs "$PWD" --full
node tools/stair-scan.mjs "$PWD"
python tools/flight-film.py http://127.0.0.1:5441 /tmp/old-seat --close
python tools/flight-film.py http://127.0.0.1:5443 /tmp/new-seat --close
RIDES=5 PARK_URL=http://127.0.0.1:5443 RIDE_DIR=/tmp/rides python tools/rides.py
python tools/offline.py ../Dreamscape-0.4.31.html
python tools/measure.py ../Dreamscape-0.4.31.html /tmp/bench431
python tools/sunline.py ../Dreamscape-0.4.31-gallery.html --0431
```

## 實例頂點與動作

滿載十二席，以進度的 1/300 為間隔，固定步行時鐘 9，取平台半徑 4.85 m 內的上車與三種出口離場姿勢。每個距離每版 6631 筆，按姿勢計算是否有任何乘客頂點進入吊桿圓柱或小腿及鞋頂點進入座墊內部測試盒。外層裝飾、三角形內部、背包對椅背、動態手指對護桿仍未完整覆蓋。

|檢查|0.4.30|0.4.31|
|---|---:|---:|
|3 m 吊桿|2689|0|
|18 m 吊桿|2481|0|
|3 m 座墊內盒|1630|0|
|18 m 座墊內盒|1587|0|

最初只後移吊桿仍有鄰座碰撞。改走外圈，提前轉身、收步並繞過座墊。首輪加快轉身造成每 0.001 進度最大轉角 0.05071 rad，超過 0.05，修正後 0.02349 rad。重新掃描乘客最近中心距離 0.53146 m，滿載及單人共 25164 個踏階姿勢無鞋底穿入超過 5 mm。握把檢查為閉合位置。另檢查遠近景 12 席護桿開啟、半程、起轉及停止時位置。

四面固定圍欄合批後，舊測試依賴四個場景物件，後續樓梯射線又因選到圍欄而失敗。保留 first-test.log 和 second-test.log。改為逐段檢查四個索引區間、近遠景界限、端帽、旗幟高度和還原，樓梯測試排除圍欄。另將原版及新版三種出口近遠景逐索引比較，材質和顏色相同，位置及法線最大差 2.63e-8。共用出口模型批次 14 → 12，近景三角形 44238 → 67422，遠景 19324 → 25084。需再降低新增幾何成本。

704 × 420 固定時鐘、12 人共用入口，32 組鏡頭與時間一致，已檢查全部縮圖與部分放大畫面。影片為 6 fps 取樣播放。另用 844 × 500 觸控模擬開園、選取、搭乘飛椅、確認鏡頭移動、回到管理通過。舊存檔回歸沿用同一存檔格式的自動測試，未重做上輪瀏覽器舊檔測試。

離線版省電管理場景，Chromium SwiftShader 844 × 390，124–130 人，15.25 秒共 20 幀，1.31 fps，P95 900 ms。未達 30 fps，iPhone 實機待驗證。390 × 844 圖冊觸控檢查通過，72 張圖片可解碼，13 組切換、比較控制、影片起播、頁寬皆正常。

# 0.4.30 · 飛椅滿載轉乘 · 2026-12-25

art/coast04 基準 34e7843。Node 24.22.3。npm test 68 項通過，0 失敗或跳過，含旋轉 90 度的站台、兩列乘客中心間距、髖踝距離和舊行程切換。npm run build 成功，主 JS 775.05 kB，仍有分包警告。dist 與部署 ZIP 已逐檔核對。證據在 docs/evidence/v0430。

## 比較與重現

將 34e7843 解到 OLD，沿用相同鎖檔依賴。以下工具從新版本執行。兩個 Vite 站台分別啟動於 5439 和 5440。

```sh
node tools/lanes.mjs "$OLD"
node tools/lanes.mjs "$PWD"
node tools/stair-scan.mjs "$PWD" --full
node tools/stair-scan.mjs "$PWD"
node tools/steps.mjs
node tools/hold.mjs "$OLD"
node tools/transfer-check.mjs "$OLD"
python tools/flight-film.py http://127.0.0.1:5439 /tmp/old-flight
python tools/flight-film.py http://127.0.0.1:5440 /tmp/new-flight
RIDES=5 PARK_URL=http://127.0.0.1:5440 RIDE_DIR=/tmp/rides python tools/rides.py
python tools/offline.py ../Dreamscape-0.4.30.html
node tools/flight-save.mjs "$OLD" >/tmp/flight430.json
python tools/flight-save.py ../Dreamscape-0.4.30.html /tmp/flight430.json
python tools/measure.py ../Dreamscape-0.4.30.html /tmp/bench430
python tools/sunline.py ../Dreamscape-0.4.30-gallery.html --0430
```

每版以 1/60 秒間隔觀察上下車各 6 秒。每批 2 至 12 人，三種出口共 66 組。每一時間點取全部乘客兩兩的水平中心距離，共 619476 筆。站台、階梯、閘口及外部步道分區，未經過的區域 total 為 0，min 的 99 代表無樣本。

|指標|0.4.29|0.4.30|
|---|---:|---:|
|最近中心距離|1.31 cm|53.75 cm|
|小於 53 cm|99060|0|
|小於 30 cm|46983|0|

早期放大樓梯轉向的版本曾使髖踝距離達 90.6 cm，超出總骨長 62.5 cm，已淘汰。改採後方座位先行、離場反向排序與縮小橫移，最後最大髖踝距離 62.1 cm。鞋底取樣滿載 12066 筆、單人 13098 筆，階梯內每筆最小間距在 4 mm 內，無穿入超過 5 mm 的取樣。未對背包、手肘、吊桿或非乘客做網格碰撞驗證。停站時間固定，步頻與部分平台轉身仍偏快。

Chromium 704 × 420，共用出入口、合成 12 人，固定時鐘上下車各 19 張，每 0.3 秒一張。兩版鏡頭矩陣及時間完全相同。已檢視全部縮圖和部分放大畫面。另以 844 × 500 觸控模擬從示範園開園，選取飛椅、搭乘、確認鏡位改變並返回管理通過。影片以 4 fps 播放，不用於評估即時流暢度。

離線版 844 × 390 觸控模擬。由 34e7843 的 sim.ts 合成載有十二名乘客的存檔，使用匯入檔案欄位及存檔、讀檔、再存檔，確認舊行程 paired 為 false、時鐘 20 秒、12 個座號、個人餘額、設施收入 132 及園區資金不變。非真實玩家舊檔。另以省電管理模式、Chromium SwiftShader、123–128 人測得 15.20 秒共 20 幀，1.32 fps，P95 833.3 ms。未達 30 fps，未實測 iPhone。圖冊 390 × 844 檢查 68 張圖片、13 組切換及比較控制、4 段影片起播與寬度通過。待全園回歸、CI、正式站及最終美術驗收。

# 0.4.29 · 潮汐飛椅分腳踏階 · 2026-12-25

art/coast04，基準 053a790。Node 24，npm test 通過 66 項，失敗與跳過均為 0。新增左右轉向及上下行的承重腳鎖定、骨長與接點測試。npm run build 通過，主 JS 774.32 kB 仍有分包警告。ZIP 已核對 dist 內容。詳見 docs/evidence/v0429。

## 重現方式與範圍

將 053a790 解至獨立目錄 OLD 並安裝相同鎖檔依賴。使用新版工具執行以下檢查。兩個 Vite 站台分別執行在 5435 和 5436。掃描器用共用且未改動的 dock.ts 和 sim.ts，分別載入兩版 art、transfer 和 crowd。

```sh
node tools/stair-scan.mjs "$OLD" --baseline
node tools/stair-scan.mjs "$PWD"
node tools/steps.mjs
node tools/hold.mjs "$OLD"
node tools/transfer-check.mjs "$OLD"
python tools/stair-film.py http://127.0.0.1:5435 /tmp/old-stairs
python tools/stair-film.py http://127.0.0.1:5436 /tmp/new-stairs
RIDES=5 PARK_URL=http://127.0.0.1:5436 RIDE_DIR=/tmp/rides python tools/rides.py
python tools/offline.py ../Dreamscape-0.4.29.html
python tools/measure.py ../Dreamscape-0.4.29.html /tmp/bench429
python tools/sunline.py ../Dreamscape-0.4.29-gallery.html --0429
```

每條路線將轉乘進度等分 600 段，只取角色半徑位於 4.85–7.73 m 的樣本，讀回兩腳實例矩陣及鞋面、鞋底頂點，以各頂點下方階高計算全體最小間距。12 席、共用入口與三種出口各在 3 m 及 18 m 重複。舊版 10068 筆中，5187 筆穿入超過 5 mm、3541 筆兩腳都離地超過 20 mm，最深穿入 124.94 mm。新版 13098 筆皆有腳落在 4 mm 內，最小間距約 1.5 mm，穿入與雙腳懸空均為零。樣本數受路徑在階梯區的停留時間影響。沒有檢查鞋底三角面內部、護欄、平地銜接或乘客間碰撞。

704 × 420 Chromium 單人受控時間取樣，已看過舊版與新版上下樓各 25 幀的縮圖和部分放大畫面。50 組鏡頭矩陣及轉乘進度相同。首輪拍攝結束後測試程式未解除時鐘覆寫，取空陣列出錯，修正後重拍兩版。MP4 以每秒 8 幀編碼，實際步頻仍偏快。觸控模擬 844 × 500 經開園、選取、搭乘、相機移動與返回管理通過。乘坐截圖接近發車，未涵蓋完整運轉週期。

844 × 390 省電管理離線版，Chromium SwiftShader，合成存檔 122–130 人，15.20 秒共 22 幀，1.45 fps、P95 833.3 ms。這個測試未達 30 fps，無法推論 iPhone 表現或改版效益。390 × 844 觸控圖冊檢查通過，68 張圖片可解碼，13 組切換與滑桿、4 段影片起播和頁面寬度正常。尚待全園回歸、CI、實機及美術確認。

# 0.4.28 · 人群視野裁切與步道避讓 · 2026-12-25

art/coast04 接續 d0c6c4d。Node 24.22.3，沿用鎖檔與離線安裝的依賴。npm test 65 項通過，0 失敗或跳過。新增反轉相機、邊界球、膚色對位、投影數量、清空批次及兩向路緣、暫停和模擬獨立性檢查。第一次 npm run build 出現 TS2339，Foot 與推斷的物件聯集缺少沿路方向欄位，已補上 Foot 型別註記並重跑測試和建置，保留 first-build.log。Vite 主程式超過 500 kB 警告仍在。部署壓縮檔已與 dist 逐檔核對。證據在 docs/evidence/v0428。

## 固定視角

對兩版分別啟動 Vite。python tools/dense-walk.py 開發站網址 輸出目錄，分別寫入 old 和 final。python tools/dense-check.py docs/evidence/v0428。Chromium SwiftShader，844 × 390，120 人固定在步道，套用相同的步行動畫時刻。這組未啟動漫遊，包含故意放進頭部的極近相機，僅驗證主畫面裁切與陰影，不能代替玩家路線。

八組 PNG 的 RGB 逐像素相同，包括黃昏、夜晚及邊界。量測完整場景的主畫面提交。每個下列視角暖機一次，再重畫四次並同步讀回一點，毫秒數為中位數。這是軟體渲染的同步重畫時間，不含模擬、相機移動及批次整理。

|鏡位|繪製次數|三角形|同步重畫 ms|
|---|---|---|---|
|入口|139 → 139|643666 → 635594|2591.8 → 1999.8|
|正向|133 → 133|964447 → 805583|3083.2 → 3000.2|
|側向|64 → 48|979660 → 259792|1540.7 → 1257.7|

## 實際行走

python tools/crowd-route.py 開發站網址 輸出目錄。以遊戲內選單匯入 120 人離園合成存檔，觸控漫遊後按住 W，從入口向內走至 Z 小於 29，再返回管理。分別輸出 pathOld、path。python tools/crowd-route-check.py docs/evidence/v0428 核對逐幀軌跡及產生兩段無聲短片。FFmpeg 每秒 5 幀依序播放，不補幀。

兩版各 19 幀，全部維持 120 人。近處遊客軀幹實例中心與相機的水平最短距離由 0.00545 m 變為 0.69739 m。這是本次取樣的中心距離，不是模型表面間距。逐幀縮圖檢查，舊版可見帽子內面，新版此路線未見頭部遮滿畫面。初次分析誤設每幀模擬時間都要增加，實際 0.2 秒一步且畫面可內插，改查時鐘步長、累積時間與攝影機持續前進。兩次手動輸入路線採樣差約 0.10 m，所有取樣依最近 Z 一對一配對，記錄於 pairs.json。此處不做像素相同的推論。

避讓僅用於時間推進時、漫遊者附近在路網上行走的遊客。暫停時不重排，排隊或乘坐不變。尚未排除其他人流密度、彎道交會與低幀率下的快速側移。

## 管理與乘坐

python tools/measure.py ../Dreamscape-0.4.28.html docs/evidence/v0428/bench。844 × 390 白天管理省電模式，125 建物、126–134 人，15.566 秒共 20 幀，Chromium SwiftShader 1.28 fps，P95 899.9 ms，105 次繪製，240958 三角形。非 iPhone 實機，無法確認 30 fps。python tools/ship-view.py 開發站網址 docs/evidence/v0428/full --full -.18。滿載海盜船三張 JPEG 解碼後與 v0427/full 同姿勢像素相同，保留原有乘客。此項為姿勢檢查，本輪未重錄完整搭乘。

python tools/sunline.py ../Dreamscape-0.4.28-gallery.html --0428。390 × 844 觸控模擬，68 張圖片解碼、兩段影片啟動、13 區切換、比較滑桿與頁面寬度檢查通過。

# 0.4.27 · 遊客頭部與模式提示 · 2026-12-25

art/coast04 基準 f550c88。Node 24.22.3，沿用既有鎖檔與依賴。npm test 通過 63 項，0 失敗、0 跳過。新增兩種精度九組曲面閉合、索引方向、體積、色階、法線與邊界檢查。npm run build 完成型別檢查與 Vite 建置，主程式超過 500 kB 警告仍在。ZIP 逐檔對照 dist。證據目錄 docs/evidence/v0427。

## 近景修訂

在兩個 Vite 站對 f550c88 和候選執行 python tools/guest-portraits.py 開發站網址 輸出目錄。old、study、final 各 24 張。Chromium SwiftShader 844 × 500 觸控模擬，正式渲染器與遊客模型，固定步道上五位遊客與相機。水平距離 0.86 m 各拍正面、側面及後方。初稿呈現齒狀後頸、耳朵被遮與過厚帽簷，修訂版重塑髮際線、微調五官、收束盤髮並加上曲面帽簷與星章。仍屬風格化角色，肩帶、衣料與手臂動作有改善空間。

python tools/guest-check.py docs/evidence/v0427 核對三輪鏡頭矩陣、光照時間、繪製數及遠景影像。compare.log 依序為鏡位、繪製數、舊版、初稿、修訂版的三角形數及最終差額。白天、黃昏與夜間 2.85 m 各增加 10476 三角形，17 m 增加 1452，37 m 不變。24 個角度的繪製次數均相同。37 m 鏡頭有樹木遮擋，另以 node tools/guest-bands.mjs 加上前版絕對路徑檢查步行及乘坐變換、37 m 網格索引和頂點屬性。五人近距離步行從 21926 至 32402 三角形，乘坐從 28766 至 39242，近距離人群成本增加，仍需實機密集視角測試。

python tools/ship-view.py 開發站網址 docs/evidence/v0427/full --full -.18。刻意配置其他 13 名遊客，保留玩家第一席視點。與 v0426/full 比較靠站、上仰和俯視，髮圈與後頸可辨識，前方旅客仍占部分視野。這三張為固定時刻，與正常觸控搭乘分開記錄。

## 點按當下的提示

python tools/guest-hud.py 開發站網址 輸出目錄。舊版加 --baseline。676 × 400 Chromium 觸控模擬，閉園後按漫遊、返回管理、選取飛椅再搭乘、返回管理。在按鈕 click 冒泡到 document 當下讀取文字。舊版 0/4 符合當前模式，新版 4/4。main.ts 在 enter 及返回管理時同步呼叫 hud，不改動原本每 240 ms 更新的背景節奏。計時訊息與量測依舊優先。

初次複測在等待「搭乘」時逾時，見 early-tap.log。提示已在按鈕處理時改變，測試原先在提示切換後立即用鏡頭座標定位設施，可能早於管理鏡頭回復。改為另外等候俯視鏡頭高度回復後再投影設施位置，保留原始點擊當下的提示斷言。另以 RIDES=6、PARK_URL 和 RIDE_DIR 執行 python tools/rides.py，844 × 500 觸控選取海盜船、搭乘、鏡頭移動與返回通過。本版未重錄完整週期。

## 效能與圖集

python tools/measure.py ../Dreamscape-0.4.27.html docs/evidence/v0427/bench。844 × 390，Chromium SwiftShader 省電管理視角，匯入合成存檔。125 建物、122–128 人，15.083 秒共 18 幀，1.19 fps，P95 1016.7 ms，105 次繪製，240310 個三角形。管理視角大量採用遠景代理，結果無法推論密集步道近拍與 iPhone 30 fps。python tools/sunline.py ../Dreamscape-0.4.27-gallery.html --0427 產出圖集。390 × 844 觸控模擬核對 111 張圖片解碼、17 區切換、比較滑桿和頁寬。

# 0.4.26 · 船身初始視線 · 2026-12-25

art/coast04 接續 8e547e8。Node 24.22.3，npm test 62 項通過，0 失敗與跳過。npm run build 通過，保留 Vite 主程式超過 500 kB 警告。Web 壓縮檔已與建置目錄逐檔比對。證據見 docs/evidence/v0426。

## 角度研究

node tools/ship-rays.mjs 在 13 個時間、每個時間各 45 條方向取樣。比較舊版水平 0.78、俯仰 0 及新版水平 −0.18、俯仰 0.085 弧度。4 m 內碰到船身合併網格從 117 降至 0。剩餘射線在 12 m 內碰到固定建築由 51 增至 101。中間三欄合計從 23 降到 22。這組數字排除座位和遊客，只用來定位吊桿，不能視為整體遮蔽率。另測 −0.30 時中間三欄碰到結構 36 次，故選 −0.18。

python tools/ship-view.py 開發站網址 輸出目錄 -.3 0 .15 .32 .78 1.57 可重做水平視線研究。初次零角度被瀏覽器記為負零，檔名保留。加 --full -.3 -.18 .78 比較相同配置的 13 位其他乘客。固定靠站姿態、上仰及俯視，保留船體、前方頭部、座位與支架。第一輪靠站出現遊客仍在上車的狀況，已統一模擬剩餘時間與幀內插值，重拍滿載。滿載時前方髮髻仍占左下部分視線，旅客五官、髮絲與衣料仍待細化。

## 實際觸控搭乘

在 Vite 開發站設定 PARK_URL，RIDES=6 及 RIDE_DIR=docs/evidence/v0426/player，執行 python tools/voyage.py，再執行 python tools/ship-check.py docs/evidence/v0426。Chromium SwiftShader 844 × 500，閉園後點海盜船、搭乘、速度切至兩倍、等到站、返回管理。80 幀相機位置差為 0，四元數內積距 1 最大 2.23 × 10⁻¹⁶ 以內。連續縮圖已逐格檢視。影片為原始 JPEG 依序用 FFmpeg 編碼 H.264，每秒 8 幀，無補幀、無音訊，不能據此推論硬體流暢度。

python tools/sunline.py ../Dreamscape-0.4.26-gallery.html --0426。390 × 844 觸控模擬，71 張圖解碼，兩段影片可啟動，15 個區塊切換、滑桿及寬度檢查通過。前一版影片取自 0.4.24。0.4.25 百人測試僅為該版的管理視角紀錄，未當作本版實機證明。

另設 PARK_URL 和 RIDE_DIR=docs/evidence/v0426/rides，移除 RIDES 篩選，執行 python tools/rides.py。依序從示範園選取六種設施、搭乘、確認模擬時鐘及鏡頭矩陣變化，再按返回管理。六項通過。已看過 12 張登乘及乘坐截圖，木馬與飛椅剛進入時仍短暫沿用管理提示文字，後續畫面已恢復。除獨立海盜船完整驗證外，其餘僅驗證介面和移動。這些畫面無法證明 iPhone 實機效能及全園商業美術品質。

# 0.4.25 · 座椅批次與階梯遠景 · 2026-12-25

art/coast04 基準 24b04c5。Node 24.22.3，沿用鎖檔與上次離線安裝的依賴。npm test 通過 62 項，失敗 0，跳過 0。npm run build 通過型別檢查與 Vite 相對路徑建置，主程式大於 500 kB 警告仍在。部署 ZIP 已逐檔比對。資料位於 docs/evidence/v0425。

## 影像與幾何

分開啟動兩個版本的 Vite。python tools/harbour.py 開發站網址 證據目錄 對舊版指定 old，新版指定 final。python tools/harbour-check.py docs/evidence/v0425 讀取兩組圖及相機紀錄。compare.log 依序為場景、舊新版繪製次數、舊新版三角形、RGB 每通道平均絕對差。場景名由設施編號、距離及日夜階段組成，3 表示第一排。固定 45% 運轉進度，排除遊客隨機變動。16 組 844 × 500 PNG，含白天、黃昏、夜間、遠近切換及第一排。

- 飛椅白天 58 m，195944 降至 192680 三角形。45 m 保留遠景，38 m 切回近景，近景逐像素相同。遠景最大平均差 0.066/255，保留所有踏面。新增檢查在相鄰頂點中間對十階的踏板與金屬唇取樣，驗證材質、海拔與縮放回切。
- 海盜船白天 58 m，繪製由 74 次降到 61 次。38 m 和 45 m 也各省 13 次。第一排三時段像素相同，白天 31 次降至 27 次，原先被個別裁切的九張座椅現在一起繪製，增加 2088 三角形。最初以全景的 13 次減幅套用第一排，觸發檢查失敗。改為依可見座位區分，第一排仍須省下繪製且增加量不得超過一組其餘座椅。全景維持 13 次的要求。
- node tools/steps.mjs、node tools/hold.mjs 與 node tools/transfer-check.mjs，後兩者帶入 24b04c5 原始碼絕對目錄。檢查腳底、握把與轉身。新增測試以四個視距各 41 個時刻檢查 14 個實例矩陣，並驗證陰影設定。

## 百人與圖集

python tools/measure.py 依序載入兩個單檔版本，輸出 previous 及 bench。Chromium SwiftShader，844 × 390 觸控模擬，白天省電管理模式，載入同一合成存檔。每版各一次 15 秒。0.4.24 為 123–129 人，17 幀，1.10 fps，P95 1183.3 ms，118 次繪製，243682 三角形。0.4.25 為 121–129 人，18 幀，1.16 fps，P95 1200 ms，105 次繪製，240418 三角形。訪客數與軟體渲染負載會波動，樣本不足以宣稱幀率改善。iPhone 30 fps 未驗證。

python tools/sunline.py ../Dreamscape-0.4.25-gallery.html --0425。390 × 844 觸控檢查 79 張影像解碼、15 區切換和比較滑桿。完整遊玩錄影見 0.4.24，這輪固定姿勢比較不驗證連續動作。

# 0.4.24 · 飛椅環階與海盜船登乘淨空 · 2026-12-25

art/coast04 接續 b9d9d18。原始紀錄在 docs/evidence/v0424。Node 24.22.3，npm test 通過 60 項，無失敗及跳過。npm run build 完成型別檢查及 Vite 相對路徑建置，主程式超過 500 kB 的警告仍在。Web ZIP 已與 dist 逐檔核對。

## 模型、動畫與鏡頭

- 在另一目錄解出 b9d9d18，連到相同 node_modules。以該絕對路徑為參數執行 node tools/dock-proof.mjs、node tools/hold.mjs 及 node tools/transfer-check.mjs。另跑 node tools/steps.mjs。核對 geometry.json、hands.log、transfer.log 與 steps.log。
- 海盜船在平台上方從 y=4.13 m 向上量 1.95 m。三條橫線共 549 點，舊版 42 處遇到支架，新版 0 處。兩個細節距離結果一致。前排 31 個時刻各取 91 條方向射線，12 m 內與固定網格相交從 529 降至 240。這包含階梯和其他固定物，不包含旋轉吊桿，也未計算其他遮擋。前排仍可看見近處金色吊桿。
- 飛椅踏面每組 240 點，取樣偏離三角形共邊以免浮點漏判。首次沿接縫取樣曾穿透至地面，移至同一踏面內側後誤差低於 0.001 mm。每組 12 席各 121 個時刻，坐姿小腿及鞋底網格最低點比最高嵌條高 43.2 mm。這是保守淨空，步行上階採根節點平滑升降，未做兩腳獨立踏階解算。
- 分別啟動前後版 Vite。以 python tools/sail.py docs/evidence/v0424/old 舊站網址 --both 及 final 對應新站重拍。記錄相同光照時間、座位及鏡頭矩陣。指定乘客、時刻及視點的測試圖，與真實玩家操作分開。前排視角略去本座乘客。靠站細節需放大檢視。

## 觸控與播放

PARK_URL 指向開發站，RIDE_DIR 指向證據目錄下的 player，執行 python tools/voyage.py。Chromium SwiftShader 844 × 500 觸控模擬，閉園後選擇設施、搭乘、切換 2 倍速、等到站、返回管理。飛椅 73 幀，視高 3.21 至 5.01 m。海盜船 79 幀，視高 3.99 至 11.69 m。每幀相機與座位視點位置差 0。以連續縮圖檢視整趟，另查靠站及擺動近景。python tools/voyage-pack.py docs/evidence/v0424 核對 34 對相機與座位矩陣，再用 FFmpeg 將逐幀 JPEG 以 8 fps 編為無聲 H.264，無補幀。播放器速度無法代表裝置效能。

搭乘錄製後另修 676 × 400 的點擊穿透。舊版選取飛椅時畫布 pointerup 打開設施面板，隨後瀏覽器相容 click 落在新出現的搭乘按鈕。canvas 的 touchend 取消預設動作，保留原指標事件。python tools/tap-panel.py 開發站網址 重現並驗證第一次只選取，第二次按搭乘才發車。此修正後重跑測試、建置及指定時刻對照，完整旅程錄影保留修正前版本。

python tools/sunline.py ../Dreamscape-0.4.24-gallery.html --0424 產出圖集。在 390 × 844 觸控模擬驗證 107 張圖解碼、兩段影片可播放、17 區切換與比較滑桿，無水平溢出。

## 效能限制

python tools/measure.py ../Dreamscape-0.4.24.html docs/evidence/v0424/bench 載入舊格式合成存檔。Chromium SwiftShader 844 × 390 觸控模擬，白天管理省電模式，125 個建物。120 至 127 人，15.116 秒內 17 幀，1.12 fps，P95 1033.3 ms，123 次繪製，243634 個三角形。0.4.23 同模式另一次量測為 1.26 fps、118 次繪製、235030 個三角形。這次樣本較慢，訪客數和主機負載有差異，編碼曾與啟動重疊。仍須分析遠景階梯、軸套、陰影與林帶成本及 iPhone 百人實測。

# 0.4.23 · 林冠透光與取樣 · 2026-12-25

art/coast04 接續 fcbfb28。Node 24.22.3，npm ci --offline --ignore-scripts --no-audit、npm test、npm run build 通過。58 項無失敗或跳過。新增主畫面與陰影著色器分支及畫布 Alpha 保護檢查。Vite 主程式超過 500 kB 警告仍在，Web ZIP 已對照 dist 逐檔檢查。原始紀錄 docs/evidence/v0423。

### 凍結相機的診斷

tools/forest-cost.py 在 0.4.22 開發站固定南側相機，於同一個 JS 工作中重畫場景，以讀回單像素等待結束。每個條件先畫兩次，再計算五次的中位數。只有開發站診斷暫時修改林帶材質、繪製範圍與陰影參與狀態，結束前恢復設定。測的是同步整幀耗時，非 GPU 計時器。後續的預寫深度試作啟動時間與最後恢復樣本可能重疊，該組不可作為獨立基準。

|條件|中位數 ms|
|---|---:|
|完整畫面|1001.3|
|停用近樹投影|1020.5|
|停用近樹接收陰影|921.8|
|兩者皆停用|890.3|
|兩者皆停用且近樹只畫木質結構|585.0|
|隱藏近樹|440.6|
|恢復原狀|1288.1|

未觀察到只移除投影就能顯著改善。未啟用陰影的兩組對照中，移除枝葉和蕨葉後少 305.3 ms，包含幾何、透明度取樣與重疊像素，不能單獨歸因於某個 GPU 階段。故保留動態投影及接收陰影。frond-area.mjs 逐三角形對照兩版母版。木質結構頂點相同，各材質三角形數相同。闊葉與針葉的枝簇幾何表面積分別縮小 22.4% 及 31.1%，不含透視縮放與透明裁切，並非螢幕重疊量或幀率。

### 重現

在獨立目錄啟動 fcbfb28 舊站 5424 和修訂版 5426。舊站目錄含對應的 Node 依賴。預寫深度試作如需重播，於另一份 fcbfb28 副本套用 prepass.patch，再以 frame-profile.py --timber 執行。正式包不含開發介面。

```sh
d=docs/evidence/v0423
url=http://127.0.0.1:5426
python tools/forest-cost.py http://127.0.0.1:5424 "$d/isolation.json"
node tools/frond-area.mjs /tmp/old423 "$d/area.json"
python tools/range.py "$d/final" "$url" --orchard --foliage --outline --timber
python tools/range.py "$d/fallback" "$url" --orchard --foliage --outline --timber --study --no-msaa
python tools/range.py "$d/unculled" "$url" --orchard --foliage --outline --timber --study --all-timber
python tools/spray-proof.py
python tools/timber-play.py "$d/play" "$url"
python tools/frame-profile.py "$url" "$d/profile.json" --timber
python tools/offline.py ../Dreamscape-0.4.23.html
python tools/measure.py ../Dreamscape-0.4.23.html "$d/bench"
python tools/sunline.py ../Dreamscape-0.4.23-gallery.html --0423
```

### 實際操作與回歸

- 844 × 500 Chromium 觸控模擬從示範園開園，進入漫遊，滑動 628 px 轉向園界，推動及放開搖桿，Z 由 59 至 60.057，確認停止。返回管理後恢復原鏡位。已檢視 play 目錄四張截圖。
- 切換多重取樣覆蓋率後，試作版夜間最低 Alpha 163，拱門外最低 174，部分樹木透出網頁底色。保留 alpha/dark.png 與 alpha/trail3.png 供重現。修正採 RGB 取來源、Alpha 保留目的值，並將畫布不透明檢查加入 tools/spray-proof.py。接收陰影及投影仍啟用。
- 最初比較所有機位的提交量，北側發現闊葉樹由 21 棵近樹中的一棵被額外剔除。枝簇伸展範圍改變後，北側送出 20 棵，少 1,654 個三角形。保留原陰影量。另用 --all-timber 關閉主畫面的近樹視錐剔除，強制提交 22 棵。兩張畫面逐像素一致。驗證程式對此鏡位另查強制重繪證據與三角形差，其他機位保留原全部數量檢查。
- 修訂版 26 組四倍 MSAA 固定機位、5 組強制無 MSAA 相容性機位以及北側全樹版的 Alpha 皆為 255。無 MSAA 不使用覆蓋率，點紋仍可見。12 組遠景與上版逐像素一致。南側孤立高反差像素 9,192 → 1,415，北側 9,908 → 2,292。量測定義為亮度比上下左右四個鄰點都高或都低超過 25/255，不排除細枝及葉面亮點，僅用於找出取樣紋理。已檢視兩組修正前後、四個方位、黃昏與夜間；枝簇局部仍偏平，夜間細部較難辨識。

### 844 × 390 百人效能

林下開發站暖機五幀後，量測 24 幀。每個版本單次量測，訪客數略有差異。以下皆為 Chromium SwiftShader，並非 iPhone 實機。

|方案|訪客|幀間隔中位數 ms|平均 FPS|
|---|---:|---:|---:|
|0.4.22|121–129|1046.25|0.942|
|預寫深度試作|120–127|1235.40|0.802|
|第一輪枝葉|121–128|968.40|1.028|
|修訂並修復畫布 Alpha|120–128|1008.95|0.988|

修訂版最長幀間隔 1569.9 ms。第一輪與修訂版除取樣外亦調整了樹葉和蕨葉，不能單獨歸因。差距不足以證明真機加速。未通過手機 30 FPS 驗收。

獨立 HTML 省電管理，125 建物，121–129 名遊客，15.08 秒 19 幀，平均 1.26 FPS，P95 1016.6 ms。圖集於 390 × 844 觸控模擬，81 張解碼、17 組切換、滑桿與頁寬檢查通過。未執行遠端 CI、全園完整回歸及發布。

# 0.4.22 · 園界立體林帶 · 2026-12-25

本機 art/coast04，基準 8596956。原始檔 docs/evidence/v0422。Node 24.22.3，npm ci --offline --ignore-scripts --no-audit、npm test、npm run build 通過。56 項無失敗或跳過。新增固定種子、幾何、接地、UV 邊距及切換權重檢查。主程式仍觸發 Vite 500 kB 警告。ZIP 與 dist 逐檔位元組核對通過。

測試使用 Chromium SwiftShader。重現時先啟動兩個 Vite 開發站，舊版 8596956 在 5423，候選版在 5422。舊版額外 11 組搭配 v0421/final 固定的 15 組，同用 97 棵楓樹的測試園區，暫停並清除遊客。study 的 edge 是同鏡位白天初稿，其餘試作圖是黃昏，不拿來比較白天。相機與繪製統計保留於 trace.json。

```sh
d=docs/evidence/v0422
old=http://127.0.0.1:5423
new=http://127.0.0.1:5422
python tools/range.py "$d/old" "$old" --orchard --foliage --outline --timber --extra
python tools/range.py "$d/final" "$new" --orchard --foliage --outline --timber
python tools/timber-proof.py
python tools/timber-play.py "$d/play" "$new"
python tools/offline.py ../Dreamscape-0.4.22.html
python tools/measure.py ../Dreamscape-0.4.22.html "$d/bench"
python tools/frame-profile.py "$old" "$d/before.json" --timber
python tools/frame-profile.py "$new" "$d/after.json" --timber
python tools/sunline.py ../Dreamscape-0.4.22-gallery.html --0422
```

- 26 組 844 × 500 PNG 相機、舊樹片張數、遠景三角形、楓樹和草叢繪製統計對應。12 組像素相同，含高空山脊、側坡、管理俯視。立體林帶在南側園界新增 43,292 個主畫面三角形，陰影另新增 46,950 個。較寬範圍試作分別新增 78,918 與 101,216 個。四個方向及入口軸線六張取樣已檢視，過渡有顆粒，枝葉部分角度仍顯片狀，黃昏及夜間偏暗。此輪改善了樹幹與地面接合，仍待美術確認。
- 844 × 500 觸控模擬從開園進入漫遊，向右滑動 628 px，確認方向反轉，搖桿走近林帶並放開，Z 由 59 至 60.057，放開後停止，返回管理恢復原相機座標。四張截圖和日誌在 play/ 與 play.log。

### 百人林下獨立測試

tools/frame-profile.py --timber 於開發站固定入口外視角 (0,1.74,60)，844 × 390，暖機五幀再取 24 幀。三次依序運行，使用同一初始存檔。數據取自 before.json、wide/after.json、after.json。

|方案|遊客|幀間隔中位數|三角形中位數|平均 FPS|
|---|---:|---:|---:|---:|
|0.4.21 遠景樹片|121–128|437.30 ms|69,884|2.26|
|試作 24–34 m|123–128|1,435.75 ms|152,820|0.70|
|修訂 14–22 m|121–129|1,046.25 ms|116,514|0.94|

修訂版另將完全被立體樹取代的樹片在頂點階段移出畫面。相比寬範圍試作，幀間隔中位數減少 27.1%，仍是上版樹片的約 2.39 倍。無法由本試驗分離兩項調整的影響。修訂版 JS 準備與繪製提交中位數各為 2.4 和 3.1 ms，主要等待發生於提交後至下一幀回呼前，無法據此確定實機 GPU 成本。此處未通過手機效能驗收。wide/ 留存試作原圖、統計和操作紀錄，不能用於替代修訂版驗收。

修訂版獨立 HTML，省電管理 844 × 390，125 建物、124–131 人，15.0162 秒 21 幀，平均 1.40 FPS，P95 800 ms，最慢 850 ms。圖集 390 × 844 觸控模擬通過 85 圖解碼、17 組切換與滑桿及寬度檢查。尚未重驗全部搭乘、舊檔與實機。未發行。

# 0.4.21 · 園界林下 · 2026-12-25

art/coast04，基準 aa5f221。原始檔於 docs/evidence/v0421。Node 24.22.3，npm ci --offline --ignore-scripts --no-audit、npm test、npm run build。55 項通過，無失敗或跳過。Vite 主程式大於 500 kB 的警告仍在。Web ZIP 與 dist 逐檔比對一致。

- 初稿闊葉樹根在底端僅留 4 px，收窄根張後重新擷取。八種樹形於 16 個水平區段保有 12 px 邊距。原本嘗試從正式單檔讀取場景，因 debugPark 限於開發站而失敗。改從兩版 Vite 站以同一視窗讀取，確認兩組矩陣、色調、圖集索引緩衝摘要吻合。當下提交 304 張闊葉樹片與 640 張針葉樹片。此測試使用存檔的量測記錄，重繪時必須重新擷取。
- Chromium SwiftShader 844 × 500，匯入 97 棵楓樹合成園區，暫停且無遊客。15 組鏡位前後相機矩陣、各樹片提交量、陰影批次、總三角形與繪製呼叫相同。13 組有遠山樹片的畫面均有改變，另兩組逐像素一致。園界 245,869 / 422,000 像素改變。此值量測影響範圍，無法代表品質。檢視轉向連拍、山脊與側坡可見針葉層高低交錯。部分樹冠交叉接縫、根部與草地的硬邊仍明顯。
- 經營新局觸控模擬造景，放置、移動、存檔、拆除、復原及重載通過。檢查五張圖與實例記錄。楓樹從 (-12,28) 移至 (0,28)，讀回高度偏移 0.25、方向 2，拆除後畫面與樹木批次均清除。

重現方式。先在 5420 啟動 aa5f221、5421 啟動候選版的 Vite 站。安裝與測試依 AGENTS.md。對照組的鏡位重用 v0420/final。

```sh
d=docs/evidence/v0421
url=http://127.0.0.1:5421
python tools/leaf-source.py http://127.0.0.1:5420 "$d/20.json" "$d/20"
python tools/leaf-source.py "$url" "$d/21.json" "$d/21"
npm test
python tools/range.py "$d/final" "$url" --orchard --foliage --outline
python tools/ridge-proof.py
python tools/maple-play.py "$d" "$url"
npm run build
python tools/offline.py ../Dreamscape-0.4.21.html
python tools/measure.py ../Dreamscape-0.4.21.html "$d/bench"
PARK_URL="$url" RIDE_DIR="$d/rides" python tools/rides.py
python tools/sunline.py ../Dreamscape-0.4.21-gallery.html --0421
```

離線檔 844 × 390，省電管理，1 倍速、125 建物，122–128 名遊客。Chromium SwiftShader 15.4827 秒共 20 幀，平均 1.29 FPS，P95 866.6 ms，最慢 866.7 ms，第一幀 7,412 ms。上版 123–130 人時 1.35 FPS。此次較低，單次取樣與遊客數差異不足以歸因。iPhone 30 FPS 仍未驗收。

示範園觸控點選六項設施，星環飛車、晨曦之輪、月桂木馬、極光塔、潮汐飛椅與星河海盜船均進入乘坐，運轉計時器啟動，相機矩陣改變且能返回管理。已檢視 12 張乘坐畫面，海盜船斜撐佔據部分視野，飛椅兩次取樣的差距很小，須再檢查完整運轉週期。此項未涵蓋各設施新建與舊檔全回歸。圖集 390 × 844 觸控模擬解碼 87 張，17 組切換、滑桿及頁寬通過。未執行遠端 CI 或正式發布。

# 0.4.20 · 林帶輪廓 · 2026-12-25

本機 art/coast04 接續 fc886b5。證據位於 docs/evidence/v0420。Node 24.22.3，npm ci --offline --ignore-scripts --no-audit、npm test、npm run build 成功。54 項通過，無失敗或跳過。新增檢查涵蓋八種樹形的原圖範圍、外框、UV 與法線。主程式仍有 Vite 500 kB 警告。Web ZIP 已與 dist 核對。

- 兩版各以 tools/range.py --orchard --foliage --outline 拍攝 844 × 500 PNG。合成舊檔含 97 棵楓樹，暫停且無遊客。15 組相機矩陣、草木批次、楓樹投影量、樹片張數與繪製呼叫一致。遠山樹片三角形合計 15,112 → 25,328，山脊全畫面三角形 249,710 → 251,186。
- 重播含重疊、已裁出視窗外部分的投影面積。園界 4,763,314 → 3,394,663 px²，入口 863,894 → 618,146 px²。15 組合計減少 28.8%，含相鄰轉向，無法代表玩家時間分布、深度測試、片段耗時或 FPS。11 個既有視角的起始值均符合上版結果。
- pixels.json 記錄 8 鄰接區塊，任一 RGB 通道差至少 16/255 即計入。單張最多 268 / 422,000 像素達此差距，最大連通區域 6 像素，最高單張平均絕對差 0.056073 / 255。山脊、園界和轉向局部放大未見連續缺枝。兩張未畫遠山樹片的畫面完全一致。不同三角形的邊界取樣仍可能造成閃爍，需要實機動態檢視。
- 示範園近景五張風動 JPEG 每隔 0.35 秒取樣。解碼後各張與上版一致，相鄰張不同。Chromium 觸控模擬經營新局，楓樹旋轉、升高、放置、移動、存檔、拆除、復原、重讀均成功。重讀後座標 (0,28)，升高 0.25，方向 2。

重播時從專案根目錄執行。矩陣源自 efdcae6 未剔除林帶的 tools/leaf-source.py 擷取資料。

```sh
d=docs/evidence/v0420
gzip -dc "$d/matrices.json.gz" >/tmp/sunline-matrices.json
node tools/leaf-area.mjs /tmp/sunline-matrices.json "$d" --outline
python tools/outline-proof.py "$d"
python tools/sunline.py ../Dreamscape-0.4.20-gallery.html --0420
```

Chromium SwiftShader 844 × 390 省電管理，125 建物、123–130 人，15.55 秒 21 幀，1.35 FPS，P95 816.6 ms。前版 1.31 FPS，訪客數與執行環境有變動，不能推論加速。手機 30 FPS 未驗。圖集初次打包混入兩組非林帶圖集，已限定兩套林帶且略過空白列。390 × 844 觸控模擬確認 73 圖解碼，15 組切換、滑桿及寬度皆正常。

# 0.4.19 · 林帶與風動 · 2026-12-25

本機 art/coast04，基準 efdcae6。原始輸出於 docs/evidence/v0419。

- Node 24.22.3，npm ci --offline --ignore-scripts --no-audit、npm test、npm run build。53 項通過，無失敗或跳過。新增 49 個相機取樣，檢查視錐外判定、側面透明度、近坡退讓、原圖集與樹色配對、靜止更新和空批次。主程式仍超過 Vite 的 500 kB 警告值。建置 ZIP 已與 dist 逐檔核對。
- 初次統計腳本嘗試改寫 const，導致相機回呼中斷。修正分類變數並加入 30 秒擷取逾時後，兩版均從頭重拍。
- Chromium 844 × 500，tools/range.py --orchard --foliage。97 棵可建造楓樹、1,400 棵遠山樹，拍照時清空遊客並暫停。tools/leaf-proof.py 確認 11 組 JPEG 解碼後逐像素相同，主畫面草叢、楓樹樹幹、樹冠、細枝與楓樹投影提交量均不變，總三角形差異與遠山樹片減量相符。另以 --gust 核對五張相隔 0.35 秒風動圖，前後版逐幀相同、相鄰畫面有變化。
- 以 tools/leaf-source.py 擷取原版矩陣，用 tools/leaf-area.mjs 重播新版提交量。下表計算視錐裁切後的樹片投影面積，含重疊，不扣深度測試與 alpha。原本每個機位均送出 2,800 片，每片兩個三角形。數據無法代表實際執行的片段數或 GPU 耗時。

|機位|新提交片數|原投影面積 px²|新投影面積 px²|
|---|---:|---:|---:|
|crest|1,131|941,231|893,593|
|edge|283|4,925,605|4,763,314|
|slope|968|747,225|713,211|
|rim|0|0|0|
|overhead|365|447,183|420,856|
|lane|822|863,894|863,894|
|cross|816|1,032,186|1,021,150|
|under|0|0|0|
|reverse|426|2,552,867|2,518,397|
|dusk|816|1,032,186|1,021,150|
|night|816|1,032,186|1,021,150|

- 闊葉圖集 386,798 / 1,310,720 像素、針葉圖集 349,998 / 1,310,720 像素通過基礎透明度門檻。coverage.json 記錄四個變體合併的非零範圍，每帶高 40 像素。闊葉下方 200 像素的樹幹集中在 x=240…271，針葉上方 80 像素有內容的區域為 x=203…312。下一輪可測保守收窄輪廓，須檢查 mip 邊緣，保留原圖集。
- tools/maple-play.py 觸控模擬驗證經營新局楓樹建造、旋轉抬高、移動、拆除、復原、存檔及重載。390 × 844 審圖頁通過 79 圖解碼、14 組切換、版寬及滑桿測試。
- tools/measure.py，獨立版 HTML，Chromium SwiftShader 省電管理 844 × 390，124–129 位遊客、15.23 秒 20 幀，1.31 FPS，P95 866.7 ms，最慢 899.9 ms。前版白天 1.22 FPS，各一次且負載不同。iPhone 30 FPS、長時間遊玩、完整全園回歸及美術確認仍未完成。

# 0.4.18 · 屋簷與側巷 · 2026-12-25

本機 art/coast04，基準 29b8534。原始輸出於 docs/evidence/v0418。

- Node 24.22.3，npm ci --offline --ignore-scripts --no-audit、npm test、npm run build。52 項通過，0 失敗，0 跳過。新增旋轉、抬高、移動、刪除遮擋體、候選編碼與遠處排除測試。Vite 主程式超過 500 kB 警告仍存在。網頁壓縮檔與 dist 逐檔相符，雜湊見 web.sha256。
- tools/arcade.py 用合成 v1 園區、Chromium 844 × 500 固定相機，暫停且無遊客。星燈位於冰果屋後方，另一盞抬高 0.5 m，照向旋轉 90 度、抬高 0.25 m 的洗手間。tools/arcade-proof.py 檢查相機矩陣、呼叫次數、白天與移除兩盞星燈的對照。兩版白天及五張移除星燈的 PNG 逐像素相同。選取受遮擋影響的局部區域，量測有無路燈時像素紅色通道平均絕對差，範圍 0 到 255。這些樣本只描述局部變化，不代表全園光線皆正確。

|測試區|左上座標|0.4.17|0.4.18|
|---|---|---:|---:|
|店前地面|160,400|14.578|4.512|
|洗手間門前|160,400|13.179|8.403|
|展示櫃側視|320,200|4.937|0|
|後巷牆角|320,200|13.805|5.405|
|全景步道|560,280|14.190|8.216|

- 初次檢查雙燈後牆 (452,179) 至 (500,219) 失敗。兩版 1,920 像素中有四個像素各差一個通道等級。原先假定此區只受後牆星燈影響，實際還有另一盞燈。移除第二盞並重拍相同機位後，兩版單燈牆面區域逐像素相同。保留兩盞燈的差異數據與單燈精確對照。
- 390 × 844 觸控模擬審圖頁，79 張圖解碼、14 組切換、四倍局部圖、滑桿與版寬檢查通過。
- tools/lantern-play.py 觸控模擬，經營新局建造星燈、轉向抬高、移動、存檔、拆除、復原、重新讀檔。拆除後地面與放置前、復原後與移動後皆逐像素相同。此項針對路燈操作，建築遮擋資料異動另由單元測試覆蓋。

## 百人示範園

tools/measure.py，獨立 HTML，Chromium SwiftShader 軟體渲染，844 × 390，省電，1×，管理模式，120 位遊客合成存檔。前版取自 v0417。不同批次客流、系統負載有差異，每組一次，無法推論真機效能。

|版本|時段|遊客|秒數|幀|FPS|P95 ms|最慢 ms|呼叫|三角形|
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
|0.4.17|夜間|126–132|15.77|20|1.27|883.2|916.6|121|237,448|
|0.4.18|夜間|125–130|15.57|19|1.22|983.3|983.3|121|237,232|
|0.4.18|白天|124–125|15.60|19|1.22|966.6|966.6|120|236,692|

只對星燈與兩種店面牆身、屋簷做遮擋近似。單路徑最多八個候選建築，極密集區及其餘物件仍可能有漏光。未驗證 iPhone 30 FPS、全園長時間玩法回歸或遠端部署。Q4 尚待驗收。

# 0.4.17 · 晴灣夜燈 · 2026-12-25

本機 art/coast04，基準 3e29262。原始輸出於 docs/evidence/v0417。

- Node 24.22.3，npm ci --offline --ignore-scripts --no-audit、npm test、npm run build。51 項通過，0 失敗，0 跳過。新增燈位追蹤、旋轉抬高、無關更新、清除與 961 盞燈密集資料驗證。密集測試只涵蓋空間索引。Vite 主程式仍超過 500 kB。網站 ZIP 與 dist 逐檔核對，雜湊見 web.sha256。
- 初次型別檢查時 import 排在 Vite 型別指令前，修正後開發站熱重載中斷首次拍攝。重跑 tsc 與完整拍攝成功。
- tools/range.py --light，Chromium 844 × 500，暫停示範園並清空畫面中的遊客。tools/night-proof.py 檢查 13 組矩陣，三個白天畫面與日夜往返逐像素相同。以 JPEG 解碼後的 x=204…631、y=112…223 區域統計，三通道均至少 245 的像素在黃昏由 5,083 減至 0，夜間由 2,499 減至 0。此數據只用來定位招牌周圍亮斑，不推論全景品質。
- 390 × 844 觸控模擬審圖頁，78 張圖解碼、14 組切換、滑桿與版寬檢查通過。
- tools/lantern-play.py，844 × 500 觸控模擬。經營新局切換夜間，建造星燈、旋轉抬高 0.25 m、由 (-12,28) 移至 (0,28)、存檔、拆除、復原、重載。測試相機擷取 PNG，地面區域 (85,225) 到 (760,407) 在拆除後與初始、復原後與移動時逐像素相同。讀檔後左側紅色通道平均絕對差 0.009、右側 13.156，與移動時一致。

## 百人量測

tools/measure.py，獨立 HTML，Chromium SwiftShader 軟體渲染，844 × 390，省電，1×，管理模式。同一合成存檔起始 120 位遊客。記錄期間人數及系統負載有變化，每組取樣一次。

|版本|時段|遊客|秒數|幀|FPS|P95 ms|最慢 ms|呼叫|三角形|
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
|0.4.16|夜間|128–134|15.77|22|1.4|766.7|1283.2|122|237,688|
|0.4.17|夜間|126–132|15.77|20|1.27|883.2|916.6|121|237,448|
|0.4.17|白天|122–126|15.53|20|1.29|883.3|899.9|120|236,800|

夜間固定機位減少一次呼叫與 24 個三角形，另增加分區取樣計算及 1.5 MiB GPU 資料紋理。無逐燈遮擋，可能有穿牆光，超過 12 個局部光源重疊時有截斷風險。未驗證 iPhone 30 FPS、長時間穩定性、完整全園回歸或遠端部署。Q4 尚待驗收。

# 0.4.16 · 冰果屋點餐 · 2026-12-25

本機 art/coast04，基準 eb5a9e6。檔案及原始量測位於 docs/evidence/v0416。

- Node 24.22.3，npm ci --offline --ignore-scripts --no-audit、npm test、npm run build。50 項通過，無失敗或跳過。主程式超過 500 kB 的 Vite 警告仍存在。建置 ZIP 已與 dist 逐一核對，見 web.sha256。
- tools/test.mjs 在 3 m 與 19 m 各取 241 個時間點，檢查前臂及指尖網格頂點、櫃面與玻璃淨空、起訖矩陣、連續性及離開後實例歸零。這項測試使用未旋轉建築的局部坐標。
- tools/order.py 以 Chromium 844 × 500 示範園三名合成顧客重拍櫃內、三人、側面。兩版前三組相機矩陣完全相同。新版本從 0 到 3.9 秒逐 0.1 秒調整服務時計，觀察抬手、指向與收回。固定取樣影片不代表即時 FPS。單座冰果屋近景由 11,982 增至 19,132 個三角形，遠景由 4,736 降至 4,286 個。

|相同機位|0.4.15 主畫面三角形|0.4.16 主畫面三角形|
|---|---:|---:|
|case|298,325|321,663|
|group|340,208|349,326|
|frame00|317,942|327,060|

- 390 × 844 審圖頁觸控模擬，68 張圖解碼、14 組切換、滑桿、版寬及影片播放檢查通過。ffprobe 核對 H.264、40 幀、4.0 秒，無音軌。
- tools/shop-play.py 844 × 500 觸控模擬，經營新局鋪路、建造、轉向、存讀及開園，三名購物及兩名如廁顧客採合成隊列。五名訪客皆完成服務，冰果屋收入 $15。
- tools/order-fixture.mjs 以 eb5a9e6 的 sim.ts 建立 order-v1.json，tools/order-load.py 從新版遊戲檔案選單匯入。驗證三人座位、剩餘兩秒、結算後個人餘額 $45、各一次服務與收入 $15。合成檔未涵蓋真實玩家歷史存檔。
- tools/measure.py 封裝版省電管理模式，844 × 390 Chromium SwiftShader，122–128 位遊客，15.10 秒 21 幀，平均 1.39 FPS，P95 783.4 ms，最慢 799.9 ms。上一版 1.26 FPS。客流及系統負載並非完全相同。手機 30 FPS、全園操作回歸、使用者美術驗收及遠端 CI 均未完成。

# 0.4.15 · 晴灣長廊 · 2026-12-25

本機 art/coast04，基準 7bae860。原始輸出於 docs/evidence/v0415。

- Node 24.22.3，npm ci --offline、npm test、npm run build。49 項通過，無失敗、無跳過。Vite 主程式 746.02 kB，超過 500 kB 警告值。網站 ZIP 與 dist 逐檔相符，雜湊見 web.sha256。
- 初次實拍發現杯緣漏傳 z 座標，圓柱頂部半徑變為 12 m。修復後檢查近遠網格、四向格位、櫃前淨空、透明櫃面及磁磚凹凸，並測試兩棟建築各一次結算與需求回補。
- tools/range.py --shops，Chromium 844 × 500，暫停示範園並移除測試畫面的遊客，old 和 final 各十張相機矩陣一致。以下為整個可見場景的主畫面提交量。

|機位|原三角形|新三角形|原呼叫|新呼叫|
|---|---:|---:|---:|---:|
|gelato|347,033|340,371|80|83|
|case|376,537|370,775|82|85|
|wc|331,605|307,977|68|71|
|door|288,441|264,813|63|66|
|roof|317,587|299,837|56|59|
|side|288,409|269,505|71|74|
|park|230,674|210,402|105|108|
|dusk|347,057|341,295|82|85|
|night|331,629|308,001|70|73|
|lit|349,129|343,367|82|85|

- tools/shop-play.py，844 × 500 觸控模擬。經營新局接路、放置、旋轉、存檔、重新整理、讀檔及開園。首次閉園注入排隊顧客會被模擬取消，手動中止，改在開園事件加入三名購物和兩名如廁測試顧客。五人完成服務，冰果屋累計 $15。顧客近景由測試相機擷取。
- tools/measure.py 獨立 HTML，省電管理模式，844 × 390，SwiftShader 軟體渲染 122–129 位遊客，15.05 秒 19 幀，平均 1.26 FPS，P95 933.2 ms，最慢 933.2 ms。原 0.4.14 平均 1.45 FPS。兩次客流和執行環境負載可能不同，未證實手機幀率。
- 390 × 844 審圖頁觸控模擬通過 72 圖解碼與 14 組切換，滑桿及版寬檢查通過。最初相機在細節判定之後才移到櫃前，錯用遠距遊客模型。已改在判定前定位並重跑操作與拍攝，近景顯示帽子、背包和衣飾。購物時仍為站姿。
- 尚待 iPhone 30 FPS、實際歷史存檔、全園操作回歸、近景及主觀美術確認。未公開發布。

# 0.4.14 · 林蔭步道 · 2026-12-25

本機 art/coast04，基準 0bc0819。原始輸出於 docs/evidence/v0414。

- Node 24.22.3，npm ci --offline、npm test、npm run build。47 項全過，無失敗或跳過。新增 24 個方向的相機轉向、顏色配對、視野範圍、風動包圍球、距離剔除與陰影提交數恢復測試。Vite 主程式仍超過 500 kB。網站 ZIP 與 dist 逐檔相符，雜湊見 web.sha256。
- tools/orchard.mjs 產生 97 棵楓樹的合成 v1 存檔，載入時 120 位遊客。tools/range.py --orchard 拍攝時暫停並隱藏遊客。最初量測會混入截圖後的額外幀，已修正計數時機，兩版重新取樣。tools/orchard-proof.py 比對七組相機矩陣，844 × 500 JPEG 解碼後各像素相同，三類楓樹陰影的提交數分別不變。此項僅驗證固定角度輸出，並非連續動畫逐幀一致性。

|視角|主畫面原三角形|候選三角形|減少|兩版楓樹投影三角形|
|---|---:|---:|---:|---:|
|overhead|254,306|254,050|0.1%|35,696|
|lane|507,457|345,345|31.9%|172,404|
|cross|584,388|312,520|46.5%|321,816|
|under|458,484|213,900|53.3%|287,192|
|reverse|415,573|171,501|58.7%|326,848|
|dusk|657,316|385,448|41.4%|326,848|
|night|657,316|385,448|41.4%|326,848|

- tools/frame-profile.py --orchard 使用未隱藏遊客的同一測試檔，固定林間機位。Chromium SwiftShader 844 × 390，暖機 5 幀後記錄 24 幀。初測與其他工作重疊，另以候選再基準順序單獨複測。間隔包含瀏覽器等待，並非 GPU 獨立計時。初測保留供診斷。

|執行|遊客數|幀間隔中位數|最慢間隔|更新中位數|提交中位數|三角形中位數|
|---|---:|---:|---:|---:|---:|---:|
|初測 0.4.13|122–130|1738.7 ms|2109.6 ms|2.4 ms|4.6 ms|616,629|
|初測 0.4.14|122–125|2176.9 ms|3652.4 ms|2.5 ms|4.7 ms|500,753|
|單獨 0.4.13|121–131|1783.6 ms|1861.5 ms|2.7 ms|4.4 ms|614,951|
|單獨 0.4.14|121–126|1707.1 ms|2107.8 ms|2.3 ms|4.3 ms|352,517|

- tools/measure.py 獨立 HTML，原始示範園省電管理視角，844 × 390，軟體渲染 123–129 位遊客，15.18 秒 22 幀，平均 1.45 FPS，P95 733.3 ms，最慢 733.3 ms。兩種場景及各次人數有差異，不推估實機 FPS。
- tools/maple-play.py 844 × 500 觸控模擬。新建、調高、轉向、移動、存檔、拆除、復原及重新載入，核對樹木資料、木質批次與葉叢。iPhone、真實舊版存檔及完整玩法回歸仍待驗。
- 審圖頁以 390 × 844 觸控模擬，66 圖解碼、14 組切換與滑桿通過。初測與單獨複測的候選版三角形中位數也有差異，原因尚未確認。單獨複測幀間隔中位數略低，最慢幀反而更久。暫不主張已取得穩定的幀率提升。下輪需在動態量測同時記錄相機矩陣、各批次與 LOD 狀態。

# 0.4.13 · 樹影之下 · 2026-12-25

本機 art/coast04，基準 de091b7。原始輸出於 docs/evidence/v0413。

- Node 24.22.3，npm ci --offline、npm test、npm run build。45 項全過，零失敗或跳過。新增近景旋轉、高度、18 組枝端及剔除後恢復驗證。逐片比對葉柄基點、風動權重與枝段插值。Vite 仍提示主程式超過 500 kB，部署 ZIP 已與 dist 逐檔比對，雜湊見 web.sha256。
- tools/range.py --canopy，在 Chromium SwiftShader 844 × 500 示範園移除遊客後拍攝。八組相機矩陣相符。第一輪葉背偏暗，第二輪下層貼圖平行，調整透光、葉脈、傾角及曲率。6.5–11 m 逐漸收起細枝，入口大道比第二輪少繪製 24,624 個三角形。主樹冠近距離仰視仍見部分平面。--gust 下固定相機，從第 9 秒起每 0.35 秒取樣共五張。已檢視葉脈與葉尖的相對位移，未以此宣告連續動畫達標。

|機位|前版三角形|候選三角形|前版呼叫|候選呼叫|
|---|---:|---:|---:|---:|
|under|184712|201128|18|19|
|rim|183256|199672|18|19|
|walk|263302|279718|62|63|
|full|344330|360746|89|90|
|avenue|360290|368498|97|98|
|park|231450|231450|105|105|
|dusk|253738|270154|65|66|
|night|253738|270154|65|66|

- tools/maple-play.py 844 × 500 觸控模擬。經營局新建楓樹、調高、旋轉、移動、存檔、拆除、復原並重載。核對樹木 ID、位置、實例根部、樹冠批次數與遠景剔除狀態。真實舊版手機檔及完整玩法回歸未覆蓋。
- tools/measure.py 獨立 HTML 省電管理，844 × 390，軟體渲染 125–132 位遊客，15.27 秒 21 幀，平均 1.38 FPS，P95 783.3 ms，最慢 816.6 ms。
- tools/frame-profile.py --avenue 以相同百人樣本、相同入口機位量測開發站。暖機五幀後記錄 24 幀。固定視線位於 (0,1.74,44)，模擬仍運作。兩次人數與系統排程可有不同，不能從短樣本推論 iPhone FPS。

|版本|遊客數|幀間隔中位數|最慢間隔|更新中位數|提交中位數|三角形中位數|
|---|---:|---:|---:|---:|---:|---:|
|0.4.12|121–124|1388.0 ms|1488.1 ms|2.0 ms|3.8 ms|456,769|
|0.4.13|123–127|1414.1 ms|1706.2 ms|2.0 ms|4.0 ms|472,507|

兩版各測一次。新版幀間隔中位數增加約 26 ms，最慢幀間隔 1,706.2 ms，不能據此認定達到手機效能要求。審圖頁使用 390 × 844 觸控模擬，已驗證 76 圖解碼、16 組切換、比較滑桿及五張風動取樣播放。

# 0.4.12 · 晴灣楓徑 · 2026-12-25

本機 art/coast04，基準 6f1189d。原始輸出位於 docs/evidence/v0412。

- Node 24.22.3，npm ci --offline、npm test、npm run build。最初近景末梢高至 4.969 m，超出 4.61 m 主梢，失敗紀錄見 height-failure.log。修正高枝後 43 項通過，零失敗或跳過。驗證四種高度、根部接地、UV 接縫、近遠切換及旋轉矩陣。主程式分包仍有 Vite 提醒。網站 ZIP 已逐檔比對 dist，雜湊見 web.sha256。
- tools/range.py --maple，Chromium SwiftShader 844 × 500，同一時刻、移除遊客的示範園。已核對八組矩陣。原版外露截面，第一輪根頸偏尖，第二輪側根有接線。最終版本的趾根與主幹共用頂點，日間、黃昏及夜間仍可見樹幹輪廓。樹冠葉片在仰視時仍顯平面。tools/budget.mjs 楓樹木質部近景 556 → 2,692 個三角形，遠景 188 → 176，未計原有樹冠。實際繪製如下。

|機位|前版三角形|候選三角形|前版呼叫|候選呼叫|
|---|---:|---:|---:|---:|
|root|314028|317016|67|68|
|trunk|312976|315964|67|68|
|fork|309350|312338|65|66|
|full|341342|344330|88|89|
|park|236010|231450|105|105|
|walk|262681|263153|63|64|
|dusk|262705|263177|65|66|
|night|262705|263177|65|66|

- tools/maple-play.py 844 × 500 觸控模擬。從經營新局建造楓樹，設定高度 0.25 m、旋轉、從 (-12,28) 移到 (0,28) 後存檔。拆除後木質批次及樹木資料皆為空，復原和重新讀檔後 ID=2、根部世界高度為 0。新建 v1 檔，尚缺真實舊版 iPhone 存檔驗證。
- tools/measure.py，獨立 HTML，844 × 390 省電管理，SwiftShader 125–129 位遊客，15.02 秒 19 幀，平均 1.27 FPS，P95 1350 ms，最慢 1350 ms。短樣本僅供診斷。尚無 iPhone 30 FPS 證據，未重跑整園回歸。
- 390 × 844 審圖頁觸控模擬通過，71 張圖片、15 組切換和滑桿。前版管理量測 1.48 FPS，本次 1.27 FPS。兩次遊客數與排程不同，無法單獨歸因於楓樹。

# 0.4.11 · 葉片風動 · 2026-12-25

art/coast04，本機候選基準 280f2a6，證據見 docs/evidence/v0411。

- npm ci --offline、Node 24.22.3、npm test 共 42 項通過，失敗及跳過皆為零。新增坡面葉根、葉鞘寬度、靜止相機資料上傳及編輯失效驗證。npm run build 通過，Vite 主程式 729.41 kB 分包提醒仍在。網站 ZIP 與 dist 逐檔相符。
- tools/range.py 在 Chromium 844 × 500 取樣。--wind、--stride、--meadow 共 20 組新舊相機矩陣及繪圖次數相符，基準為 v0410/wind、v0411/old 和 v0410/final。葉根收窄、葉尖隨風偏移。檢視 7 個步行位置未見大面積突變。這些是固定時鐘或指定時刻的離散取樣，無法判定真機連續幀流暢度。步行增加 7,542–10,404 個三角形，樹影旁增加 11,880 個，管理全景不變。
- tools/range-play.py 觸控模擬從管理漫遊，搖桿走到 z=41.03 並放開停下。返回管理選取晨曦之輪，從月台升至 22.10 m 並返回。上版整地、讀檔的瀏覽器案例本輪未重跑。
- tools/measure.py 測獨立 HTML 省電管理，Chromium SwiftShader 844 × 390，127–133 人，15.58 秒 23 幀，平均 1.48 FPS，P95 783.3 ms，最慢 783.4 ms。短樣本，不推估 iPhone 表現。
- python tools/frame-profile.py 開發站網址 輸出.json 使用相同百人資料另跑 24 幀，暖機五幀後記錄。幀間隔中位數 665.5 ms（最大 1244.5 ms）、更新中位數 1.7 ms（最大 5.3 ms）、提交中位數 3.4 ms（最大 8.2 ms）、提交後到下次回呼中位數 658.5 ms（最大 1238.3 ms）。更新含模擬、相機及可見性工作，提交含 WebGL 呼叫及可能的同步等待。外部間隔含瀏覽器排程和渲染等待，沒有獨立 GPU 計時。
- 390 × 844 審圖頁模擬測試通過，85 張影像可解碼，15 組切換與滑桿可操作。另測的最慢幀主要時間在提交後至下一次回呼，尖峰尚未消除。

# 0.4.10 · 晴灣草地 · 2026-12-25

本機候選，基準 da4d6e6。詳見 docs/evidence/v0410。額外費用 NT$0。

- Node 24，npm test 共 40 項全過，無跳過。新增完整細網格對照、接縫邊數、法線、射線高度與整平復原，以及步道及設施排除、拆除後草叢重生。npm run build 通過，Vite 提醒主 JS 約 729 kB。網站 ZIP 與 dist 逐檔相符，雜湊見 web.sha256。
- python tools/range.py 輸出目錄 測試站網址 --meadow。Chromium 844 × 500，凍結示範園時間、清空遊客，old 與 final 的八組相機矩陣逐項相同。park 由 277,194 降至 236,010 三角形，105 次繪製不變。lawn 從 205,320 降至 179,742，54 次繪製增為 55 次。trial 保留第一輪較疏、偏暗的草叢。新地表增加紋理取樣，三角形減少不保證幀率提升。
- python tools/terrain-play.py 輸出目錄 測試站網址。844 × 500 觸控模擬，於 (-12,28) 升高兩次，於 (0,44) 鋪路後存檔。整平後同位置鋪路、復原、重載遊戲及讀檔。恢復高度值 2 與入口步道。此為新建 v1 存檔，尚缺跨版本實機範例。
- python tools/measure.py ../Dreamscape-0.4.10.html docs/evidence/v0410/bench。Chromium SwiftShader 844 × 390 省電管理，124–132 人，15.97 秒 22 幀，平均 1.38 FPS，P95 816.6 ms，最慢 1399.9 ms。前版 125–130 人，1.22 FPS，最慢 950 ms。兩次採樣短、遊客數有差異，尖峰仍待查。沒有 iPhone 30 FPS 證據。
查閱 --wind 的五張低機位取樣，草尖隨時間移動，根部穩定。0.42 m 高度下部分葉根過寬且輪廓偏方，需再調整。審圖頁 390 × 844 模擬完成 71 張解碼與 15 組切換及滑桿檢查。

# 0.4.9 晴灣山林 · 2026-12-25 台北時間

基準 94fd9d4。0.4.8 的山勢為兩圈相近的正弦波，樹根固定於同一高度。新版在園外建立前山、中段岩壁和遠峰，整圈共 7884 頂點、15184 三角形。加入沿地形法線混合的三向植被紋理、坡度岩層與高處積雪。沿用即時日照、HDR 環境光及場景大氣霧。未更動既有 GI 貼圖。外圍樹木由 570 株增至 1400 株，保留兩次實例繪製。新增樹木以三角形內插定位，針葉樹改為下垂分枝。外圈仍為交叉貼片，不作近景樹木使用。

- Node 24.22.3，npm ci --offline，npm test 38 項通過，零失敗或跳過。新增接縫、重現性、園界與視錐測試。npm run build 成功，主 JS 仍有超過 500 kB 提示。網站 ZIP 比對 dist 全部 9 檔。證據在 docs/evidence/v049。
- tools/range.py 在 Chromium 844 × 500 自遊戲渲染緩衝區取樣。old 是 0.4.8，trial 首輪灰岩太亮、遠峰過高。second 降低峰高，壓低岩壁亮度，修改枝條。blocked 是該版極低管理視角被山坡遮住的案例。沿鏡頭所在方向壓低園區外前景後，以 new 保存剔除優化前畫面，final 保存候選。七組舊版比對及一組低角度修正的相機矩陣一致。這些是定點驗收畫面，非遊玩路徑。
- node tools/sightline.mjs 以 CPU 模擬頂點位移，取 5 個俯仰角、3 種距離、3 個焦點與 12 個方位，共 540 條管理視線。山體擋住中心視線的案例由 65 降至 0，未驗證每個螢幕像素。以 shallow.jpg 另驗 WebGL。極低視角會看見較大片的空草地，仍需觀察移動中的近坡過渡。
- 山體切成 73 個扇區，以靜態重排索引與 drawRange 略過最長連續不可見區間，索引緩衝增加 91104 bytes。python tools/range-proof.py 核對每組剔除前後的 JPEG SHA-256、相機、繪製批次。8 組檔案相同。北側步道全場三角形 131028 → 121876，管理全景 281146 → 277194，極低角度 298256 未減少。0.4.8 管理全景為 272498，新版仍多 4696。compare.json 保留逐項數據。
- 單檔版 tools/measure.py，Chromium SwiftShader 844 × 390，省電 1 倍速，125–130 人，15.5827 秒 19 幀，1.22 FPS，P95 950 ms，首幀提交 5357 ms，117 次繪製、281274 三角形。0.4.8 為 1.15 FPS，測試負載不完全相同，無實機提速結論。iPhone Safari 30 FPS、遠景過渡、全園回歸與主觀美術驗收仍未完成。
- tools/range-play.py 以 844 × 500 Chromium 觸控模擬開啟管理畫面、漫遊、搖桿前進至 z=40.93，驗證放開後停止。返回管理，選擇晨曦之輪，從月台升至 20 m 以上並返回。紀錄見 play.log 和四張遊玩截圖。審圖頁以 390 × 844 觸控模擬檢查解碼、切換及比較滑桿。下方歷史圖另標示原版。

# 0.4.8 站口與乘客淨空 · 2026-12-25 台北時間

基準 0db5784，證據在 docs/evidence/v048。六座設施採用新款日輪欄杆、黃銅環、乳白燈罩及止滑指引。木馬踏階固定在底座，兩段弧形嵌線和踏面箭頭沿半徑排列。保留 sim.ts、station.ts、存檔與鏡頭設定。近景幾何成本增加。

- Node 24.22.3，npm ci --offline、npm test 36/36，零跳過，npm run build 成功。Vite 提示主 JS 大於 500 kB。網站 ZIP 逐檔核對 dist 及 9 筆 SHA-256。初次木馬階梯把 mesh 的顏色與幾何參數寫反，Node 場景建立失敗。已修正後重新建立模型、測試及拍攝。
- node tools/gate-check.mjs --old /tmp/base48 使用解壓後的基準版模型與路徑。node tools/gate-check.mjs 驗新版。WALK_PHASE=.31 node tools/gate-check.mjs --partial 驗半載及不同步態時間。各跑六設施、左分流、右分流與共用出口。用實際座位變換及近景人物頂點，每 0.025 秒取樣一次，取離場前最後 3 秒，篩出腳位在設施前緣內 2.45 m 至外 0.6 m。舊版按扶手和立柱半徑，新版將格柵、柱帽及腳座包在保守邊界內。單位為某一乘客在某一時刻的取樣，同次多個頂點接觸只計一次。兩版進出篩選區的時刻不同。
- 舊版滿載 9063 筆有 799 筆與欄杆取樣範圍相交。新版滿載 8532 筆，半載 4260 筆，兩輪相交均為零。最小淨空約 37 mm。排除分艙下客的摩天輪後，門內及門外所測區段同時離場乘客最小中心距約 0.616 m。0.55 m 以下的人對取樣由 1853 降為零。僅為離場區域抽樣，未涵蓋每種姿勢、網格面與面之間的連續碰撞、乘客肢體互碰、上車排隊及遠端座位至匯流點的全程。
- 第一輪近景看到木馬入口箭頭被新踏面遮住，改為依踏階半徑嵌入。python tools/portal.py <目錄> <Vite 地址> 固定視角逐張渲染。old 與 final 的 trace.json 逐位元一致，七張包含入口、扶手、俯視、兩次人群離場、黃昏與夜間。俯視被旗幟部分遮擋。場景使用 844 × 500 Chromium，1.74 m 近景為定點鏡頭，不等同手動漫遊。另執行 steps.mjs、clearance.mjs、transfer-check.mjs 及 egress.mjs。
- tools/budget.mjs 在共用出口模型計算。木馬近景 67802 → 73150 三角形，遠景 22690 → 23968。其餘五座各增 4388 與 606，模型繪製批次數不變。此統計未計分流口與陰影通道。單檔 tools/measure.py，Chromium SwiftShader 844 × 390 省電 1 倍速，124–129 人，16.516 秒 19 幀，平均 1.15 FPS，P95 1683.2 ms，首幀提交 5436 ms，115 次繪製，273990 三角形。前版 1.17 FPS，P95 966.7 ms。負載略異，尖峰待查，沒有整體提速證據。仍需 iPhone Safari 實測、全園回歸及最終美術確認。
- 額外執行 WALK_PHASE=.16 node tools/gate-check.mjs，8532 筆滿載錯相擺臂取樣無頂點相交。三輪合計 21324 筆，包含相同座位不同時間相位。六座共用出口近景合計 339434 → 366722 三角形，遠景 121184 → 125492，批次共 86。以站口局部畫質換取幾何負擔，後續應檢查近景細節的投影尺寸。
- tools/rides.py 在 Chromium 844 × 500 觸控模擬經示範園正常入口，逐一點選、搭乘、比對運轉前後鏡頭矩陣、返回管理。六座均通過，畫面見 seat1.jpg 至 seat6.jpg。起始閉園以隔離營運狀態。這次沒有重跑排隊到結算的完整瀏覽器路徑。審圖頁於 390 × 844 模擬視窗驗證圖片解碼、分組切換與滑桿。下方歷史畫面來自 0.4。

# 0.4.7 出口動線 · 2026-12-25 台北時間

基準 f4b9977。證據在 docs/evidence/v047。0.4.6 的同班乘客共用一個離場時刻，原先只在世界 X 軸分配 ±0.7 m 隨機偏移。第一輪直接分排使外側遊客太早展開，新版改成依出口方向分兩列，在欄杆內保持距中心線 0.335 m，離開欄杆後展開。spacing.ts 按模擬時間推進行人畫面位置，檢查鄰格，將相近的中心點分開。視覺位置只在記憶體內，載入時重算。未更動 sim.ts、station.ts、票價、容量或 v1 存檔格式。

- Node 24.22.3，npm ci --offline 在沙箱執行 esbuild 時遇到 EPERM，授權環境重跑成功。npm test 34/34，零跳過，涵蓋六設施班次存讀檔、輪艙定位、四種朝向、三類出口、跨格與暫停。npm run build 成功，Vite 仍提示主 JS 超過 500 kB。網站封裝逐檔比對 dist。
- node tools/egress.mjs 以滿載、固定乘客偏移、閉園離場，模擬步長 0.2 秒，畫面每秒取樣 30 次。五種整批離場設施各取走上步道後 120 幀。舊版以原路徑插值，新版加上站位調整。低於 0.55 m 的中心距離按每幀每對人計算，合計 13049 → 0，最小距離 0.6729 m。這不是獨立碰撞次數。摩天輪另跑完整 16 艙，從第 25 到 222 步依序各下客一次。測試不涵蓋所有乘客肢體、滿園交會或所有自訂地圖。
- python tools/egress.py <目錄> <Vite 網址>。Chromium 844 × 500 觸控環境，固定月桂木馬 10 名乘客，從離場前一秒開始逐段呼叫正式 step。old 和 new 的 trace.json 逐位元相同，五個鏡頭和乘客狀態、位置、造訪數一致。五組畫面已檢視，步道上可見前後排。樹葉遮擋左側，門內仍密集。固定班次未檢驗排隊購票。審圖頁於 390 × 844 觸控模擬驗證 57 張圖、12 組切換與滑桿。
- python tools/measure.py ../Dreamscape-0.4.7.html docs/evidence/v047/bench。Chromium SwiftShader 844 × 390 省電 1 倍速，124–131 人，15.3995 秒 18 幀，1.17 FPS，P95 966.7 ms，首幀提交 5158 ms，116 次繪製，266304 三角形。前版 1.23 FPS，未固定負載，無提速結論。iPhone Safari 30 FPS、完整近景動線、全園回歸與最終主觀驗收仍待確認。
- FAST_RETURN=1 python tools/boarding.py 經遊戲選單載入排隊樣本。木馬 6 人搭乘，閉園後剩 24.6 秒存檔，讀檔後以 4 倍速完成離場，總收入維持 42。

# 0.4.6 乘降、座艙與人群 · 2026-12-25 台北時間

基準 17143e6。本輪畫面及紀錄在 docs/evidence/v046。base、trial、final 依序為舊版、首輪及候選。tools/legroom.py 使用 Chromium 844 × 500，固定一名測試乘客與座位相對視角。六個角度前後及首輪矩陣一致。舊版鞋面被車殼遮蔽、椅墊穿過小腿。候選已能看到鞋底、鞋帶、腳踏空間與腳鐙。量測與目視結果只涵蓋指定角度及取樣點。

- tools/steps.mjs 使用實際小腿與鞋底幾何，向渲染的支撐面取樣。飛車、吊艙、極光塔、海盜船共 44 座，三個運轉相位、兩個人群細節層級、每隻鞋三點，共 1584 次。最低誤差 −0.00000012 m，最高間距 0.002001 m。飛椅無腳下地板，木馬為斜向腳鐙，兩者另以近景檢查。未證明連續動態中的所有表面均無相交。
- tools/transfer-check.mjs 對照 132 條入座和離座路徑。跨越進度 0.86999 至 0.87001 時，最大的朝向差由 3.12607 rad 降至 0.000290 rad。最後 15% 區間每千分之一進度取樣，最大角差 0.03132 rad。只驗末段與終點，不代表完整動線無碰撞。重現時以 17143e6 解壓目錄作參數，Node 24 直接載入舊版 transfer.ts 須先在該副本將 Building 標成 type 匯入，舊版演算法不動。
- 五名不同服裝乘客的模型統計如下。每格為 0.4.5 → 0.4.6 的三角形數，未計算環境與陰影。混合距離可能增加批次。中距離有減少，近看鞋面與褲管則增加成本。

|距離|步行|乘坐|
|---|---:|---:|
|3 m|19246 → 21926|26086 → 28766|
|18 m|19246 → 8192|26086 → 11372|
|80 m|540 → 540|660 → 660|

- Node 24.22.3 下 npm test 31 項通過，無失敗或跳過。另執行 tools/clearance.mjs、tools/axles.mjs、tools/hold.mjs、tools/budget.mjs。五條軌道抽樣、輪組及手掌定位通過。原握把檢測不涵蓋腿部。npm run build 成功，Vite 提示主 JS 大於 500 kB。首次直接以 Node 執行轉向比較時遇到 Building 型別匯入錯誤，修正 type 標記後重建，單檔版 cmp 相同。網站包九個檔案與 web.sha256 一致。
- tools/street.py 固定 25 名行人，兩版鏡頭矩陣相同。4 m 全場景 436298 → 456138 三角形，103 次繪製。14 m 為 471688 → 422990，123 次繪製。首輪中距離錯把眼睛高光的 5 mm 球換成 1 m 球，畫面見 trial/street14.jpg。lod.ts 改為只共用單位球，新增半徑回歸，重拍 final/street14.jpg 已無遮臉白球。固定座位近拍沿用同一近景幾何，這次修正只影響距離簡化。
- 木馬離場最後一張仍見出口人群密集，下輪需檢查步行間距與出口動線。
- tools/boarding.py 以 FAST_RETURN=1 檢查木馬排隊、上車、閉園、存檔、讀檔、運轉、4 倍速離座及離場。8 人搭乘，存檔時剩 25.0 秒，收入 56，離場後無重複收入。審圖頁以 390 × 844 Chromium 觸控模擬確認 81 張圖解碼、15 組切換及滑桿。
- tools/measure.py 單檔 844 × 390，省電 1×，Chromium SwiftShader。與木馬測試同時執行時 0.58 FPS，詳 parallel.json。單獨執行 122–129 人，15.399 秒 19 幀，平均 1.23 FPS，P95 900 ms，首幀提交 5784 ms，115 次繪製、266040 三角形。前版 1.22 FPS。遊客人數及負載略有變化，無整體提速結論。尚欠 iPhone Safari 實機、全園完整回歸、遠端 CI 和主觀確認。

# 0.4.5 乘客與握把 · 2026-12-25 台北時間

基準 c7965b0。證據在 docs/evidence/v045。近景檢查以 tools/grip.py 暫停示範園並放置指定乘客，固定六種設施的相位與相機。此路徑驗證渲染，乘降另測。Chromium 844 × 500 觸控模擬。首次探索 before 未鎖相位，不列為正式對照。base 為固定相位舊版，first 是初版握姿，final 是第二輪分指及表情，shared 為共用前臂後，verified 才是指尖收口修正後的本輪候選。

- 一開始 TypeScript 回報未匯入 reach，見 initial-build.log。修正後 npm run build 成功，Vite 仍有主 JS 大於 500 kB 的警告。Node 24.22.3 npm test 共 28 項，失敗 0，跳過 0。檢查手指靠近握把上面、前面和下面，在離座及切遠後移除近景手部，驗證 155 人間換色及指尖封口法線。
- node tools/hold.mjs <c7965b0 目錄> 檢查六設施共 66 個座位，91 個時間點、兩種設施 LOD。12012 組座位世界矩陣與舊版差異小於 1e-12。24024 個前臂實例換算的手心定位點對握把軸最大距離 0.00000127 m。此處乘客固定近景，另有遠景剪影測試。幾何測量不等於手指表面無任何相交。木馬跨坐、其餘五種安全桿的前臂位置已檢視。玩家自己搭乘時隱藏同座乘客的規則保留。
- node tools/crowd-budget.mjs <c7965b0 目錄> 分別放置五名不同服裝的乘客。3 m 近景坐姿原本 20 次繪製，逐套製作手部後為 30 次，左右手跨服裝共享模型後為 22 次。近景坐姿 19836 → 26086 個三角形，步行 19836 → 19246。80 m 遠景坐姿均為 660 個三角形，步行均為 540 個。上述統計不含環境和額外陰影通道。木馬近景由 59882 增至 63242 個三角形。需繼續控制乘客近景成本。
- 實際乘降用 tools/boarding.py 匯入模擬產生的排隊園區。上車中閉園、保存、重讀、運轉、下車、離場。7 位乘客、收入 49，沒有重複計費，班次結束後無乘客停留在搭乘狀態。此路徑測於第二輪分指版本，後續共用模型與調整指尖後未重跑該整段。其餘五種設施本輪以檢查鏡頭和姿勢資料驗證，沒有把固定姿勢算作真實遊玩。
- bench.json 為分指初測，平均 1.13 FPS。sharedbench.json 為共用後與另一個瀏覽器測試同時執行，僅 0.58 FPS，不用來推論優化幅度。production.json 為最終獨立單檔重測。相同程式在隔離目錄及工作樹分別建置，單檔使用 cmp 比對相同。網站包重建後包含九個檔案，逐一比對 web.sha256 成功。
- 最終單檔 Chromium SwiftShader 測試為 844 × 390 省電模式，123–126 名遊客，平均 1.22 FPS，P95 950 ms，首次提交 5926 ms，19 幀，115 次繪製、262828 個三角形。僅軟體渲染，不代表 iPhone 真機。正式比較的六個固定鏡頭矩陣均與基準一致，背景與金額可能隨啟動時間而略有變化。

- 390 × 844 互動圖集通過 77 張圖片解碼、14 區觸控選項及適用的滑桿檢查。

# 0.4.4 海岸花園與車間淨空 · 2026-12-25 台北時間

基準 98c4170。docs/evidence/v044 中 before 為 0.4.3，after 為新模型首次測試，final 加入按物件距離分組，train 為分組前的列車檢查。固定鏡頭使用 844 × 500 Chromium，暫停、清空遊客。三輪的五個觀察位置相機矩陣相同。與 0.4.3 的四個列車相機矩陣亦一致。

|視角|0.4.3 三角形|首次改模|距離分組後|最終呼叫|
|---|---:|---:|---:|---:|
|全園|247420|230898|230898|105|
|花圃|318060|357530|324922|71|
|燈具|315242|358942|350654|62|
|黃昏及夜晚|316946|358966|350678|64|

- 近看花瓣由尖角改為弧形杯狀，葉片分層。燈罩內部發光，燈座不再整片自發光。街燈近景仍比舊版多 35412 個三角形。燈冠在此角度部分受頂部工具列遮擋，遠近切換與鏡頭移動尚需連續驗收。
- node tools/budget.mjs 取得飛車近景 94772、遠景 32290 三角形，原為 94772 與 39938。單獨輪架原有遠景合計 1776，主要節省來自欄杆柱身的遠距剖面。
- tools/clearance.mjs 在原始及四組調高或調整張力的合法軌道，測試 2 種細節、每圈 361 個時間點與全部 3 對相鄰車廂，共 10830 次分隔平面檢查。最差投影間距由 −0.221 m 改為 +0.138 m。負值表示此平面不能證明分離。四車底部相對局部理想軌頂的最小垂直取樣差 0.107 m。報告見 before/all-pairs.json 與 all-pairs.json。較早單對車廂的檢查保留在 before/clearance.json 與 after-clearance.json。僅確認取樣，未檢查所有可編輯曲線、連續碰撞及乘客四肢。
- node tools/axles.mjs 對比 5776 組座椅世界矩陣一致。Node 24.22.3 下 npm test 共 25 項，失敗、跳過 0。新增六座設施遠景欄杆、花圃及路燈分組矩陣與邊界檢查。隔離測試目錄初次未複製 arc.glb，完整工作區重跑通過。npm run build 通過，主 JS 仍超出 Vite 500 kB 警示。九檔 SHA-256 見 web.sha256。
- tools/measure.py 以單檔版匯入相同百人起始存檔。844 × 390，省電 1×，124–130 人，15.699 秒 20 幀，平均 1.27 FPS、P95 866.6 ms，首次提交 4928 ms，117 次繪製與 262432 三角形。0.4.3 為 1.18 FPS、115 次與 278330 三角形。短期 SwiftShader 測試遊客數有差異，無法據此判定實機改善。手機 30 FPS、全園回歸、CI 與最終美術確認待辦。
- RIDES=1 python tools/rides.py 通過示範園點選、搭乘鏡頭移動及返回。tools/lamp.py 觸控移動、拆除、兩次復原通過。四階段光斑數 12、12、11、12，XZ 座標逐一對應現有燈具，見 relocate/lights.json。目視四張夜景未見原地殘留光斑。390 × 844 互動圖集共 75 張圖片解碼、15 組選項及滑桿測試通過。

# 0.4.3 星環飛車 · 2026-12-25 台北時間

基準 05b27e8，證據在 evidence/v043。Node 24.22.3 下 npm test 共 23 項，失敗 0，跳過 0。npm run build 成功，Vite 提示主 JS 超過 500 kB。web.sha256 核對 dist 九檔。未執行遠端 CI 或完整全園回歸。

- node tools/axles.mjs <前版原始碼目錄> 核對近遠兩種 LOD、361 個運轉時間點，八座的 5776 組世界矩陣完全一致。11552 個理論輪面相對理想軌頂的最大誤差 0.00000102 m。另以單元測試檢查實際輪胎幾何最低點與理論軌頂，容差 18 mm，涵蓋低細節多邊形近似。沒有證明離散鋼軌網格的連續接觸。
- tools/coast.py 在 Chromium 844 × 500 暫停無人示範園。四個角度前後相機矩陣相同，各增一次繪製。trial 的椅背太平，after 增加飾板、格柵並調整前燈、枕木。側導輪與主輪分離可辨。椅背格柵仍有稜角，尚未驗證所有自訂彎道和乘客淨空。
- RIDES=1 python tools/rides.py 觸控模擬實際搭乘、鏡頭移動及返回管理通過。單張 seat1.jpg 不能驗證流暢度。審圖頁 390 × 844 觸控模擬檢查 55 張圖片解碼、12 組切換和適用的滑桿。
- node tools/budget.mjs 飛車近景 74628 → 94772 三角形，遠景 34482 → 39938，繪製 11 → 12。python tools/measure.py 單檔玩家版在 844 × 390 省電管理模式，121–126 人，15.266 秒 18 幀，1.18 FPS，P95 916.6 ms，首次提交 5860 ms，115 次繪製，278330 三角形。前版 1.25 FPS、114 次繪製。兩次均為短時 SwiftShader，無法推論實機差異。效能仍待驗收。

# 0.4.2 海岸車站與林帶 · 2026-12-25 台北時間

本機 art/coast04 以 929e13e 為前版。所有證據在 evidence/v042。Q4 尚未通過，未取得候選分支公開授權，未推送或觸發 CI。

### 同視角檢查

tools/midway.py 使用 Chromium 844×500，暫停示範園並清空遊客，固定相機拍攝，量測 Three.js 回報的繪製呼叫及三角形。數據未涵蓋全部 GPU 工作。以下數據與有遊客的玩家測試分開。

|視角|前版呼叫|新版呼叫|前版三角形|新版三角形|
|---|---|---|---|---|
|管理|147|104|239450|241964|
|園界林帶|13|19|88572|91792|
|月台白天|26|26|182900|189328|
|月台黃昏與夜間|29|29|184604|191032|

管理視角少 43 次呼叫。林帶視角增加 6 次，可能與整組實例共用包圍球有關，還需分解可見物件。側面樹形和地面重複已減輕，仍有樹冠重疊、少量尖形輪廓和邊緣鋸齒。圖集及林下紋理在記憶體中未壓縮，須實測手機 GPU。月台階梯、弧形拱撐、分流出口和吊燈三時段均已檢視。夜景仍要校正高亮的黃銅與遠景曝光。

### 整合與回歸

- tools/rotors.mjs 在兩種細節等級、121 個運轉相位核對木馬和飛椅。13,552 次零件矩陣對照，最大元素誤差小於 0.0000004。座位相機世界矩陣逐項相同。核對幾何索引、頂點、法線、顏色與材質屬性。網格數分別從 27、43 降至 13、14。原有測試改讀實例及座位錨點，新增逐一核對動態變換。
- 兩份建置逐位元比對網站目錄與單檔 HTML 相同。Node 24.22.3、Vite 7.3.1，執行 npm test、npm run build、node tools/budget.mjs。22 項通過，無失敗或跳過。主 JS 700.59 kB，gzip 196.19 kB，超過 Vite 500 kB 預設提示值。網站 ZIP 九檔均與 dist 相同。
- tools/rides.py 在 844×500 觸控模擬中從示範園選取星環飛車、月桂木馬及潮汐飛椅，進入搭乘、檢查相機變化及返回管理。該組畫面拍攝後微調林下法線、葉簇高度、樹冠側視衰減及畫布讀取提示，未更動乘坐功能。林帶修改後重拍五組固定畫面。未在此版重跑其餘三座的瀏覽器搭乘、舊檔與全園建造。0.4.1 及 0.4 的歷史結果仍單獨保留。

### 啟動與百人測試

實際 HTML 使用 tools/measure.py 匯入同一份 120 人起始存檔。白天、管理、1×、844×390、Chromium 行動觸控模擬、SwiftShader 軟體渲染。每列為獨立一次短測，首幀為開啟頁面至首次提交繪製的時間，未代表全部資源就緒。

|版本|活動遊客|間隔數|平均 FPS|P95 毫秒|首幀毫秒|繪製呼叫|
|---|---|---|---|---|---|---|
|0.4.1|125–128|18|1.15|1683.2|6137|157|
|0.4.2 初版|121–127|20|1.31|983.2|13359|116|
|初版複測|124–131|20|1.21|1066.6|14215|116|
|0.4.2 最終|121–129|19|1.25|1616.6|4940|114|

前兩輪的首幀延遲可重現。另用 python tools/startup.py . 在暫存副本插入計時點，以 Vite 建置再打包成單檔 HTML。記錄在 profile-041.json、profile-before.json 及 profile-after.json，各為單次取樣。以下各段皆是經過時間，可能包含前一階段延後執行的工作。

|階段，毫秒|0.4.1|0.4.2 初版|0.4.2 調整後|
|---|---|---|---|
|產生山景與林帶|84.5|667.0|910.7|
|林下植被|4.4|13.3|13.6|
|植被後至建園前初始化|83.1|7807.3|88.2|
|初始建園與介面|658.8|548.9|796.6|
|進入第一幀與提交繪製|4834.9|3473.3|2545.5|

只在兩個貼圖產生器設定 Canvas 2D willReadFrequently 提示，讓瀏覽器可採軟體畫布，減少延後繪製與回讀等待。畫布解析度與圖形指令不變。未以 GPU 追蹤證明精確原因，其他瀏覽器可能採用不同路徑。原始資料保留在 bench-before.json、bench-before-repeat.json、bench.json。最終效能以未加診斷碼的封裝為準。少量幀及活動遊客差異會影響結果，不以單次量測推論真機速度。

尚未達成的條件包含全園正式造型、近距離手部及局部遮擋、所有視角連續運轉、iPhone Safari 30 FPS、完整候選回歸、CI 和最終主觀美術確認。入口 GI 沿用 0.4 既有成果，本輪沒有新增烘焙。

# 0.4.1 月桂木馬與服飾 · 2026-12-25 台北時間

以 ef9a677 為對照。原始檔在 evidence/v041。運轉時鐘、票價、容量與存檔維持原版。這一輪更新木馬、遊客姿勢和衣袖，並調整遠景花瓣。飛椅同步修正支臂末端，其餘設施維持 0.4，先前未通過的 Q4 條件仍然有效。

### 測試與限制

- Node 24.22.3 以 npm test 執行 21 項測試，21 通過，失敗及跳過均為 0。新增封閉網格與法線、座位和跨坐模型、全週期支柱位置及馬蹄離地檢查。抽樣 360 個相位，十匹馬分別檢查近、遠景。這未涵蓋所有乘客與鄰座的碰撞。
- npm run build 成功。主 JS 695.59 kB，gzip 194.18 kB，Vite 提醒超過預設 500 kB。九個網頁檔已比對 ZIP 和建置目錄。原始結果見 build.log 與 web.sha256。自動審核先前拒絕公開推送，未取得新授權，未觸發遠端 CI。
- Chromium 960×600 檢查鏡頭以相同局部視點記錄原版和候選。觀察衣袖、馬身輪廓和騎姿，非玩家操作紀錄。初次調試中漫遊會重設速度，人物測試資料不完整曾造成錯誤和評分顯示異常，已修正暫停順序與測試資料後重新拍攝。遠近模型最初依照漫遊相機距離切換，已改為在派送人群前套用觀察視角。截圖之間保留少量動畫相位差。
- 844×500 以 tools/rides.py 從示範園觸控選取月桂木馬，進入搭乘、核對時鐘及相機矩陣變化後返回管理。支臂修正後重跑木馬與飛椅的瀏覽器搭乘，其他四座有邏輯回歸及前版畫面。
- 頂梁原本獨立於座位，支柱與部分頂梁錯開。新增測試在修正前回報 disconnected carousel support，改為沿座位框架連接後，近遠兩層均通過。最終封裝與隔離建置的 HTML 及網站內容逐位元比對相同。
- tools/boarding.py 在支臂更新前實測滿載十人、收費 70、閉園存檔及讀檔、全員下車。沒有重複計費或乘客留在 ride 狀態。候選的後續修改限頂梁與支柱接頭，未重跑完整瀏覽器乘降。
- 近距離手部和手指仍簡化。韁繩、乘客握持、上方支撐接點及鄰座交會須持續檢查。夜間場景、全園運轉流暢性、iPhone Safari 和最終美術確認仍待驗收。

### 固定存檔效能

同一份 120 人起始資料和 WebGL 2 管理視角，Chromium 844×390、軟體 SwiftShader、白天省電模式。逐幀資料見 bench041.json 及 reviewbench41.json，原版見 ../v04/release04.json。不同輪次遊客狀態、幀數和計時雜訊不同，無法由單次短測推論因果或硬體表現。

|版本|活動遊客|幀間隔數|平均 FPS|P95 毫秒|繪製呼叫|三角形|JS heap bytes|
|---|---|---|---|---|---|---|---|
|0.4|120–124|19|1.26|1616.6|142|276328|44834132|
|0.4.1 支臂修正前|123–130|22|1.41|800|147|273000|46338262|
|0.4.1 最終|125–128|18|1.15|1683.2|157|270576|45528792|

支臂修正前取樣 15.633 秒，最慢幀間隔 833.2 毫秒，首幀提交 7148 毫秒。繪製呼叫與記憶體均增加。木馬近景從 40006 增為 59882 個三角形，遠景從 18710 增為 22270。分層前新木馬遠景曾達 41070。七座花圃遠景從 30576 降為 20496，近景維持 52864。受限於無硬體 GPU，本輪未證實手機達到 30 FPS。

# 0.4 美術候選 · 2026-12-25 台北時間

本機 art/coast04 從 57066ef 分出。0.3 正式站仍為 ee83dd9。遊戲版本 0.4、存檔版本 1，無新增玩法。以本機 Chromium 及 SwiftShader 渲染驗證，證據位於 evidence/v04。

### 渲染預算

|同尺寸 844×390、白天管理、1×、125 個建造項目|遊客|平均 FPS|P95 毫秒|繪製呼叫|三角形|JS heap bytes|
|---|---|---|---|---|---|---|
|0.3 歷史紀錄，省電無動態陰影|126–146|3.48|550|127|312348|39168486|
|0.4 第一輪，加入手機即時陰影及抗鋸齒|121–126|0.75|1400|140|479370|65406049|
|0.4 索引合批、距離 LOD、林帶替換|123–129|1.35|833.4|142|268516|44048600|
|0.4 最終封裝，固定測試存檔|120–124|1.26|1616.6|142|276328|44834132|

首次套用 LOD 的量測在 15.499 秒內只有 21 個幀間隔，最慢 1516.5 毫秒，首幀提交 6585 毫秒。測量時沒有並行的瀏覽器測試。JS heap 不含 GPU，首幀不等於完成所有資產載入。雲端環境 4 個 CPU 配額，沒有硬體 GPU。比較前兩輪人數及渲染設定有差異。結果不能用來預測真機幀率，也無法隔離單一改動的因果。最後調整三種乘坐鏡頭初始角度，管理場景不受影響。

測試按照遊戲內「本機效能」匯出 JSON 並重算平均 FPS 與 P95。原始資料為 early.json、metrics04.json 和 release04.json。早期各輪取自然生成的百人存檔。另提供 node tools/fixture.mjs 產生固定種子 47263 的 120 人測試檔，供跨裝置後續比較。遊戲中的亂數來源保持不變。

### 驗收追蹤

|條件|結果與限制|
|---|---|
|1 設施造型|六座均已更新，木馬解剖、車站細節和遠景層次仍有改善空間。|
|2 近距離|實拍檢視入口、廣場及乘坐視野。仍有肩袖接縫、前排座椅、稜角、遠景植被貼片和局部遮擋，尚未證明全程無穿模。|
|3 材質|黃銅、烤漆、木紋、石灰石、水面及玻璃透射外觀分開處理。玻璃為透明材質，未模擬厚度折射。部分金屬需進一步校正高光。|
|4 混合照明|Blender 4.3.2 已生成 GLB、獨立 UV 和間接光 PNG。cycles.log 記錄未提供 Draco 與偏好設定目錄唯讀，匯出未壓縮檔成功。只烘焙固定拱門。|
|5 三時段|日、暮、夜均有實拍。仍須檢查動態強光、夜間林地與設施下方漏光。|
|6 園區層次|程序地面、林緣、磚縫、花台與店面更新，遠處樹形仍會重複。|
|7 運動|以實際乘坐、座位時序與鏡頭矩陣檢查。軟體渲染未能證明流暢性。|
|8 同鏡頭對照|0.3 與 0.4 的 1120×700 管理及步行視角使用相同預設相機。非同步載入令遊客和資金略有差異。|
|9 手機與玩法|硬體 iPhone Safari 尚無實測。雲端未達 30 FPS。|
|10 最終確認|待使用者審看，沒有以測試總數或自行評分作為 Q4 通過證明。|

### 分階段驗證

- 本機 Node 24.22.3 執行 npm ci --offline --ignore-scripts、npm test、npm run build。17 項通過，無失敗、略過或取消。Vite 提示單一 JS 691.55 kB 超過預設 500 kB，gzip 約 192.66 kB。尚未獲得 0.4 遠端 CI 結果。
- tools/browser.py 第一輪 0.4 在 1000×640 從空地鋪路、飛車分流與斷路、插入和刪除節點、編輯高度、確認十節點、試車、開園、搭乘、收入 144、閉園、派修、重疊拒絕、擴建、拆除及讀檔復原成功。此後更動模型 LOD、景觀和初始視線，未修改 sim.ts、station.ts 或 transfer.ts。該流程截圖獨立標示。
- 由於沒有硬體 GPU，部分瀏覽器定位與等待逾時提高至 180 秒，維持原有的邏輯斷言與幀時間標準。

- tools/rides.py 已檢視六座設施。調整極光塔、飛椅、海盜船初始視角後重跑這三座，旗幟及出口欄杆更新後再驗塔與飛椅。其餘畫面含不同階段，未逐一以最終封裝重跑。
- tools/boarding.py 木馬 9 人同班、收入 63，營業中上車，閉園存讀，離場後無重複收費或滯留。tools/recovery.py 以 tools/v01.json.gz 匯入後重存讀，兩次均為 89 人、收入 169、飛車剩餘週期比 0.755332，漫遊及返回管理成功。
- tools/relocate.py 首次測試選中步道 (-28,28)，保留拒絕重疊的斷言後在 (-28,24) 驗證搬移、拆除及兩次復原。tools/verify-art.py 量得復原前後畫面取樣區平均絕對差 0.013，搬移前後為 1.907。入口間接光啟用後左右柱取樣平均提高 5.90 與 6.25 個 8-bit 色階。僅驗證這個取景與光照反應。
- 自動審核拒絕公開推送 0.4 網站內容、素材與 CI 流程，尚待明確公開授權。正式入口仍使用 0.3。未找到可唯一對應的 Notion 專案頁。

最終封裝在 15.133 秒內記錄 19 個幀間隔，首幀提交 6745 毫秒。實機仍須檢查陰影、抗鋸齒與逐幀渲染耗時。

# 0.3 本機候選 · 晴灣島

2026-12-25 台北時間。基準 976565d。Linux、Chromium 156、SwiftShader。實測圖與逐幀 JSON 放在 evidence/v03。

- npm test 通過 14 項，失敗、略過均為 0。新增逐艙對位、乘降階段遇到閉園或斷路並重讀、慢幀統計及多種子營運。原派車斷言依新時序分開檢查上車期間靜止及之後開始運轉。
- 每組營運 600 秒，再閉園 180 秒。種子 913、3742、55816 最高各 155 人，測試程式分別派修 11、12、12 次，收入 8463、8476、8687。檢查帳目、座位唯一、閉園後無新增收費且全員離開。
- npm ci 離線重建後，npm run build 產物與工作區逐檔一致。Vite 提示 JS 647.43 kB 超過 500 kB。單檔 HTML 再生成後與量測版本逐位元相同。
- python tools/boarding.py 使用 844×500，從實際模擬建立木馬排隊場景，以檔案匯入、觸控和滑鼠操作。10 人各付 7，上車期間閉園、儲存與讀檔，再到下車、離場。收入保持 70，無人滯留乘坐狀態，無頁面例外。
- python tools/rides.py 觸控選取六種設施，均確認座位鏡頭移動。python tools/recovery.py 在吊艙合批前驗證 0da9ced 合成舊檔，重存重讀後仍有 89 人、收入 169、飛車剩餘行程 75.53%。
- 0.3 未重跑 0.2 全程空地流程。乘降採插值路徑，尚未驗收每個近景的肢體穿模、複雜軌道的連續碰撞及正式美術品質。

## 百人園區

python tools/measure.py ../Dreamscape-0.3.html 以本機 HTTP 載入內嵌版，844×390 觸控模擬，省電、管理、白天、1×、125 個建造項目。由匯出逐幀間隔重新計算 FPS 與 P95。

|吊艙|遊客|幀數|平均 FPS|P95 毫秒|繪製呼叫|三角形|
|---|---|---|---|---|---|---|
|合批前|122–139|50|3.27|566.7|168|311592|
|合批後|126–146|53|3.48|550|127|312348|

末次量測 15.216 秒，最慢 583.3 毫秒，導覽開始至首次提交畫面 1198 毫秒，JS heap 39168486 bytes，不含 GPU。人數及執行環境負載有差異，無法由單次比較判定幀率提升幅度。雲端未達 30 FPS。WebKit 下載遭 HTTP 403 拒絕，尚無 Safari 或 iPhone 實機數據。

# 0.2 候選 · 晴灣島

2026-12-25 台北時間。截圖見 evidence/v02，保留 0.1 測試作為歷史基準。各輪使用相同 Linux 環境、Chromium 156 與 SwiftShader 軟體渲染，沒有採用真機推估。

|檢查|結果|
|---|---|
|npm test|10 項。新增出口方位／斷路、FIFO 與防重複扣款、車站增刪限制及進站減速、全六種派車計時|
|tools/browser.py · 1000×640|4dd054a 完成從空地開始、鋪步道、確認分流出口斷路、切回共用、插入及移除再插入節點、升高、確認十節點、試車、開園、搭乘、收入 $144、閉園、維修、拒絕重疊、擴建、儲存、拆除、重開與復原。零頁面例外|
|tools/recovery.py · 844×500|近景遊客更新後，匯入 0da9ced 模擬程式產生的 v1 檔及重存重讀。89 名遊客、收入 $169、現金與飛車剩餘行程比例 75.53% 均保留。此為舊版合成案例。手動漫遊入口與轉頭動作有連續兩張截圖|
|tools/mobile.py|844×390 4 倍速，百人後取 35 個幀間隔。末幀 148 人，平均 3.68 FPS，P95 527.3ms，JS heap 約 33,375,402 bytes，136 draw calls，309,312 triangles，開發版導航至前幾幀約 2572ms。另以 390×844 觸控開啟建造。未通過 30 FPS 目標|

- 最終吊艙調整後 tools/rides.py 在 844×500 使用觸控，依序從示範園點選六座設施、搭乘、比較鏡頭矩陣、截圖與返回。全部通過，無頁面例外。摩天輪另在高空截圖確認輪框不再遮住前方。此項檢查不涵蓋每個角度或整段運行。
- 最終程式在空目錄用 npm ci --offline --ignore-scripts --no-audit --no-fund 從快取安裝 24 個套件，npm test 10/10，npm run build 成功。與原工作區 dist 逐檔相同。主 JS 約 641 KB，Vite 保留 500 KB 提醒。非遠端 CI。
- 百人效能與舊檔測試在新增窗材及吊艙調整前執行。時間為開發版測量，沒有將結果套用到最終真機。

0.2 仍需改進上車、下車與到站步行銜接，排隊通道配置、近景遮擋、玻璃材質、植栽與複雜軌道間隙安全。舊檔測試未涵蓋所有組合。未取得 iPhone Safari 實機驗收、遠端 CI 或上線證據。

---

# 0.1 候選 · 驗收紀錄

2026-12-25（台北時間）。遊戲程式基準 8c58aa9。測試根目錄為本專案。截圖位於 evidence。此為開發候選，尚未達成品畫質與 iPhone 驗收。

## 可重現檢查

- Node 24.22.3、npm test。六項檢查涵蓋軌道越界／相交／坡度、道路和資金、百人營運及閉園、搭乘中斷路、調整節點後以 10ms 取樣跨越車站、沙盒的地形及占地限制。
- npm run build 包含 TypeScript 與 Vite，成功。相對路徑輸出約 1.8 MiB。單支 JS 約 633 KB，Vite 提醒超過 500 KB。沒有啟用外部 CDN。
- Blender 4.3.2 CPU 執行 tools/bake.py，產出非單色 GI 及 glTF 第二套 UV。瀏覽器載入時檢查 uv1。gate 與 unlit 為同角度開關間接光的對照，遊客位置會變化。before 與 after 是木馬拆除前後。僅拱門有獨立烘焙，其他建物採動態光及 IBL。
- Chromium 156.0.8078.79，Linux AMD EPYC 9V74，容器 CPU 上限 4 核，ANGLE Vulkan SwiftShader。Playwright tools/browser.py，1000×640。縮放與多指尚未全面回歸。
- 單檔 Dreamscape.html 由 tools/offline.py 產生。640×420 透過本機 HTTP 只請求一個 HTML，程式完成漫遊、返回、沙盒鋪路、存檔兩格。聲音開關完成兩個 HTMLAudioElement.play()，未人工覆聽。版本 2 測試檔被拒絕，原 v1 存檔成功讀回。受管環境禁止 file URL，未核對直接雙擊與該來源的儲存限制。
- 手機為 Chromium 觸控模擬，tools/mobile.py。844×390 橫向，切換到 4 倍速，等百人後取 35 個 RAF。390×844 直向觸控開建造圖鑑。未測 WebKit、Safari 或真機。

|橫向場景|末幀人數|平均 FPS|P95 ms|JS heap bytes|draw calls|三角形|導航至第 3 幀後取樣 ms|
|---|---:|---:|---:|---:|---:|---:|---:|
|原始人群與抗鋸齒|146|1.80|1149|33242451|136|387636|2693|
|遠景人物 LOD，手機關閉 MSAA|132|3.60|557.7|31747099|136|300096|2480|

JS heap 為瀏覽器估值，不含 GPU。載入是開發伺服器觀測值。人數與行為不完全相同，不能據此推算實機改善比例。軟體光柵化時 Chromium GPU 程序可占滿接近四核，仍未達 30 FPS，需真機分析陰影、人物、設施幾何與材質成本。

## 未通過及未涵蓋

近景人物手腳、排隊欄杆、透光玻璃、夜間燈源、地表材質和植物細節仍需精修。上下客與進入商店採狀態切換，沒有完整上下車步動畫。排隊與離場共用接路格，並非可分設的路網。自由放置採 0.5m 間距、旋轉 90°。可改動七個控制點及全線張力，未支援任意增刪段。取樣淨空與曲率不保證所有自訂軌道及車體無穿模。乘坐模式目前驅動個別設施播放一輪，與經營派車時間可能不同。沒有舊版玩家樣本、熱穩定性或真機測試。尚無正式部署紀錄。

## 流程結果與版本範圍

8c58aa9 的桌面測試以玩家操作從空地建立步道、飛車，把第三點從 4m 改為 5m、試車、開園、搭乘、收費 $144、閉園與派工。重疊擴建被拒後移至 (-28,28) 成功建造木馬。存檔、拆除、重新整理與讀檔恢復 4 物件及原收入，測試退出碼 0。木馬尚未接路，此輪只驗證它的建造與恢復。6 項邏輯測試在後續燈光版跑過。後續版本增加夜間燈帶、路燈光暈及離線包腳本，day、dusk、night、walk 為更新後單檔實際畫面，oldnight 是原夜景。其餘流程及效能數據來自上一個程式基準，沒有宣稱整版回歸通過。

最終 HTML 用 1000×640 單檔伺服器複驗，白天、黃昏、夜間及漫遊畫面可見，音效開關轉為 active，沙盒新增步道後存檔物件數為 2。WebKit 26.5 下載回應 403 Domain forbidden。

### 0.4.56 補驗 · 2026-12-26

本機 Chromium 156 透過 CDP 送出真實瀏覽器 touchStart、touchMove、touchEnd 或 touchCancel。兩種視窗都見到前進，放開或取消後連續兩次相機 z 相同，返回管理成功。見 docs/evidence/v0456/pad.log。非 iPhone 實機。固定 120 人的 batch.json 內 submit 是主執行緒呼叫返回耗時，ms 是連同步讀回的牆鐘耗時。軟體光柵化與 GPU 服務程序皆可能占用 CPU，本機無 /dev/dri，不能推論硬體瓶頸。正式站以 GitHub Actions 的獨立網路和 Chrome 驗證。

## 2026-12-26 · 0.4.58 遠景對照與回歸

- 0.4.56 省電模式在 DPR 3、844×390 的視窗只繪製 844×390，細線在高密度螢幕被放大。原版沒有依幀率動態降解析度。設施 LOD 遠近切換為 49/42，採樣記錄見 docs/evidence/v0458/base/resolution.json，可見 mipmap、三線性過濾及部分 4× 非等向過濾（另有 meadow.ts 設定 2×）。保留原設定。
- 固定鏡頭與時間，對比原版 1、1.25、1.65 倍。0.4.58 的 default.png、clear.png 分別與原版 park-0.png、park-1.25.png 位元組相同。distance.png 上標準下清晰，同區放大可見軌道與輻條差異。單獨增加取樣即可改善細線。實機其他因素尚未量測。
- 清晰選項只在省電、高密度且面積低於 60 萬 CSS 畫素時提供。拉遠至 75 開啟，低於 65 退出，近景及漫遊恢復標準。驗證 1055×487、直向 487×1055，陰影仍為 1024。遠距畫素增加約 56%，可能增加 GPU 負荷及耗電。預設關閉且不寫入存檔。無新增模擬工作，未量測硬體 CPU/GPU 時間。
- npm test 105 通過、0 失敗、0 跳過。型別及 Vite 7.3.1 建置成功，JS 874.20 kB，保留超過 500 kB 提示。51 項基準雜湊一致。Chrome 156 軟體渲染跑正式包，開園、音訊、漫遊、穿門返回、選單與直橫向操作通過，無頁面例外。tools/distance-touch.py 驗證縮放、畫質與還原，tools/distance-menu.py 驗證正式包觸控切換。證據見 docs/evidence/v0458。
- 使用者已確認 0.4.56 iPhone 美術暫時符合、操作流暢。0.4.58 清晰選項未在 iPhone 或硬體 GPU 實測。保留原驗收設定，不從軟體幀率推斷手機表現。

## 2026-12-26 · 0.5.0-rc1 星環工坊

0.4.58 工程 47b0745（程式 311d7c3）接續，正式 main 不變。Node 24.22.3，Three.js 0.180.0、TypeScript 5.9.3、Vite 7.3.1。npm ci --offline --ignore-scripts --no-audit、npm test 111/111，無失敗或跳過。基準 105/105。npm run build 通過，JS 894.85 kB（gzip 276.53 kB），保留超過 500 kB 的 Vite 警告。node tools/budget.mjs、sha256sum -c docs/ART_0456.sha256 結果見 docs/evidence/v050。原清單不變，50/51 一致，art.ts 預期有差異。新舊同鏡頭四張逐位元一致，原始模型可從 47b0745 還原。

|設計|初建金額|公尺|刺激|舒適|暈眩|吸引|
|---|---:|---:|---:|---:|---:|---:|
|海風家庭|4488|113.0|29|79|20|49|
|雷霆俯衝|6451|168.4|75|61|27|72|
|雲上巡航|6132|146.2|40|85|10|75|
|雙灣交錯|7332|218.5|56|65|29|71|

測試中同一名喜歡飛車的合成遊客從滿意度 60 起算，前三條路線分別回到 54、79、70。位置、票價、排隊與偏好仍影響實際選擇。洪峰維持 155 人。交錯路線壓平時同時有碰撞和失速，診斷已優先指出碰撞。失速、錯誤資料、超出邊界、支柱與道路、斷路、試車不售票、收費一次、輪組姿態、載客回站、成本和其他五座設施由 tools/flight-test.mjs 與 tools/test.mjs 覆蓋。

### 玩家操作與畫面

npm run dev，python tools/studio-play.py URL OUT mobile 或 desktop。Chrome 156.0.8078.79 SwiftShader，844×390 觸控模擬、390×844 轉向、1240×740 滑鼠。以真實按鈕、觸控、拖動、滑桿和地面點選操作。測試工具固定影格、使用相機投影找點，跳進時間用原 step，非即時幀率。從空地鋪路，取消、重建、手繪閉合、拖曳、復原/重做、插入移除、錯誤阻擋、修正、套用四種路線、命名保存與重用、試乘、營業、載客中阻擋編輯及拆除、本機存檔重載通過。手機該輪售票 $270、7 人完成，桌面 $252、6 人完成。檢視 frames.jpg 兩組乘坐連續取樣與 views.jpg 近景、錯誤提示及直向回饋。沒有實體 iPhone 或硬體 GPU 證據。

### 120 人比較

- tools/park-compare.py URL OUT [custom] 使用固定種子園區、暖機和同步讀回，844×390 省電。base 為 0.4.58，rc 為保留原飛車的候選，custom 換成家庭路線。資料在各自 batch.json。對應程式取樣後只加第四個預設及調整碰撞錯誤優先順序。未改量測路線或渲染。
- 日間主畫面基準與候選各 228954 三角形、105 draw calls，家庭路線 217577、101。日、暮、夜、近景 PNG 均與基準相同。軟體同步讀回中位 676.65 / 1041.70 / 796.35 ms，提交 4.00 / 5.30 / 4.25 ms。候選測量與其他工作共用 CPU，不能推斷手機退化或提升。沒有硬體 GPU timer 資料。
- node tools/flight-cost.mjs OLD_SOURCE 比較同一 120 人初態 100 步。兩次暖機後輪替七輪，每步 CPU 中位 0.138 / 0.143 / 0.135 ms。60 份新路線淨空與運行檢查中位 1.02 ms。編輯以獨立圖層投影，拖動只畫控制線，放開才重新取樣及檢查。系統資料與畫面分開量測，非 iPhone 證明。
- 實機待驗收。相同版本、畫質、視角與百人負載，以選單「本機效能」量測 15 秒，記錄機型、iOS、平均 FPS、P95 幀時間、觸控與試乘舒適度。目標穩定 30 FPS，較佳硬體爭取 60。避免調低省電基準或針對軟體幀率反覆改動。

python tools/flight-package.py ZIP OUT 以未注入測試碼的 Web 發行包及原始動畫時鐘，經 /Dollar-coaster/ 觸控進入沙盒、零元建造雙灣交錯、親乘試車。第 2–4 段速度與 G 值變化、存檔、重新載入、讀檔通過。詳見 package/ui.log 與 shipped.jpg。上述幀間隔受軟體渲染限制。

### 0.5.0-rc1 舊檔實際匯入補驗 · 2026-12-26

程式 fe23555，使用 47b0745 的 tools/fixture.mjs 及 sim.ts 產生 0.4.58 合成 v1 存檔。以 python tools/flight-v1-import.py HTML docs/evidence/v050/legacy/v0458-120.json 在 Chromium 156、844×390 觸控模擬，透過本機 HTTP 服務啟動原封裝。暫停後以選單匯入、存檔、讀檔、再次存檔，比較 125 個園區物件的原有欄位、120 位遊客及財務、地形、時間、下一個 ID。六座遊樂設施共 18 名已付款乘客，飛車有 2 位，剩餘 5.195 秒。金額、座位與班次一致。再匯入改壞月台首點的副本，確認拒絕提示、本機儲存內容未變，重存仍保有原園區。無頁面例外。證據在 docs/evidence/v050/legacy。未使用玩家私人存檔，未測 iPhone。

## 0.5.1 風險營運 · 2026-12-26

npm test 116 通過，失敗與跳過均為零。npm run build 通過，Vite 提醒主程式超過 500 kB。Chromium 156 SwiftShader 桌面 1240×740、觸控 844×390 與轉向 390×844。四模板分別在空地、邊界與示範園預覽。操作、閉合、危險營運、正常回站、事故重載與復業見 [重現方法](evidence/v051/README.md)。0.4.58 舊檔保留 125 個物件、120 人、六項設施時鐘及金額。新增測試區分可保存的失速或交錯風險和不可運算資料。

同園區 139 人第 6 段急停前一刻及急停後 0.2 秒，各固定狀態暖機 3 幀再量 5 幀中位數。正常與事故分別為 97/98 次繪製、219972/220116 三角形，主執行緒更新及提交 6.4/5.1 ms，含 readPixels 等待 785.6/862.5 ms，WebGL 錯誤均為零。瓶頸在雲端軟體繪製及同步。短樣本無法歸因時間差或推估持續 FPS。未測硬體 GPU、iPhone 效能及音效聽感。遊戲以局部受控動畫和每班一個主要事故為限，無全車剛體或跨車物理求解。

## 0.5.2 雙模式與慣性 · 2026-12-26

[操作記錄](evidence/v052/README.md)。Node 24 本機與工程 CI 皆成功。121 通過，失敗及跳過為零。主程式約 912 kB，Vite 仍有大於 500 kB 提醒。Chromium 156 桌面 1240×740、手機觸控 844×390、轉向 390×844。正式 ZIP 子路徑沙盒親乘與重載通過。0.4.58 的 125 物件、120 人、六設施狀態及金額保留，拒絕損壞月台未覆寫。

139 人固定場景，正常與急停後 0.2 秒，844×390 省電，SwiftShader 各暖機 3 幀再取 5 幀中位數。主執行緒更新及提交 5.9 / 4.5 ms，含 readPixels 同步 897.6 / 892.5 ms，97 / 98 次繪製，219972 / 220116 三角形，WebGL 錯誤 0。軟體繪製與等待為主要成本。短樣本不推論效能提升、持續 FPS 或實體 GPU 瓶頸。未測 iPhone、硬體 GPU 和音效聽感。

## 2026-12-26 · 0.5.3 專業編輯

Chromium 156 SwiftShader、844×390。120 名遊客示範存檔等到列車靠站後暫停，共 130 人。海風家庭延伸末端，預熱 3 次後修改直線長度 5 次。[量測](evidence/v053/bench/edit.json) 每次重建 2/9 個區間，其他設施物件保持一致，幾何計數固定 117。更新中位數 8.8 ms，畫面提交 8.3 ms，含同步讀回合計 1007.4 ms。此測量受軟體繪製及並行測試影響，不能推估硬體 GPU 或 iPhone。閉合變更重算整條軌道以符合正式配置，並未量測所有路線或最長 80 點壓力。

## 2026-12-26 · 0.5.4 試車與事故

- Node 24.22.3 執行 node tools/fixture.mjs | node tools/physics-cost.mjs。由 120 位遊客運行至列車靠站，兩次結束皆 150 人。[固定種子 CPU 紀錄](evidence/v054/physics.log) 為每 0.2 遊戲秒一步。正常 87 步中位 0.42 ms、P95 4.75 ms、首步 88.87 ms。事故運動 28 步中位 8.92 ms、P95 27.88 ms、首步 52.45 ms。冷啟、WASM 編譯和並行軟體渲染會增加變異。[早先並行測試](evidence/v054/parallel.log) 未固定續跑亂數，事故首步達 167 ms。保留結果供後續真機定位，不能直接當作每幀成本。
- [Chromium 156、SwiftShader、844×390](evidence/v054/bench/) 固定全景，各預熱三次再取五次中位。正常 141 人與脫軌 142 人，分別 102 與 103 calls，CPU 提交 5.7 與 4.9 ms，含讀回 795.2 與 826.7 ms。此處凍結事件狀態量測渲染。硬體 GPU 及 iPhone 未測。
- Web 建置約 3.17 MB JS、gzip 約 1.12 MB。Rapier compat 內嵌 WASM，增加下載與初始化，保留單檔離線匯出。正常列車使用 8 m 空間索引及掃掠，發生事故才建動態世界。每列 20 剛體、19 個關節、120 Hz、CCD 最多三子步，停穩釋放，載入運動中存檔的第一步需重演先前物理。
- 120 人園區 park、dusk、night、close 四張 new.png 與 0.5.3 逐位元組相同。0.4.56 基準 50/51 項相同，art.ts 已有歷代更動，原清單保留。

## 0.5.5 擴建場景 · 2026-12-26

[同場量測](evidence/v055/expanded/run.log) 使用 180 m 園區、298 物件、130 人、固定視角、單獨重跑。每 0.2 秒模擬步的 Node CPU 中位數正常 0.38 ms、斷軌 10.21 ms。事故尖峰 55.29 ms，含建立 Rapier 世界的成本，短視窗 9 步中有一步包含序列化。Chrome 844×390 SwiftShader 暖機三幀後取五幀中位數，正常與事故各 195、196 次繪製，566122、565891 三角形。提交耗時 10.6、6.9 ms，含 readPixels 同步 1348.8、1489.8 ms。主要等待在軟體繪製與同步，事故另有 CPU 尖峰。既有視錐、LOD、地面分塊與植被範圍限制沿用。不得用此數據推估硬體 GPU 或 iPhone 表現，兩者皆待測。

### 0.5.6

核對 docs/evidence/v056，重跑 npm test、npm run build、tools/day-play.py、tools/incident-play.py、tools/flight-package.py、tools/flight-v1-import.py。先以相同舊存檔跑 tools/people-cost.mjs，再用 tools/people-frames.py 比對同鏡頭。分開記錄模擬 CPU、繪製提交、同步讀回、硬體 GPU 與真機。保留入口峰值、低位移與重疊的反例。

### 0.5.7

以 200ecf6 的 52、100、155 人存檔驗證新舊程式。tools/flow-window.mjs 記錄 60 秒通過量與成對距離，tools/flow-long.mjs 檢查長時間滯留與閉園，tools/people-frames.py 的 --flow 模式量測相同畫面。保留 docs/evidence/v057 的原始樣本、錄影與低位移反例。三組長測、完整 npm test 和正常玩家 ZIP 操作均需另看結果。

### 0.5.8 · 2026-12-27

同檔入口、通過效率、服務完成率、低位移、近距離、記憶體和軟體渲染記錄見 [驗收表](evidence/v058/README.md)。保留 0.5.7 對照。低位移減少，遊客完成的服務總次數也下降，長測仍見個別路口反覆受阻。未獲硬體 GPU 或 iPhone 的新版數據，保留真機自然度驗收。

### 0.5.9 · 設施註冊回歸

[場景與判定方式](CROWD_ARCHITECTURE.md) · [實際數據及限制](evidence/v059/README.md)。每次擴充執行 npm run test:crowd。使用同批存檔、引擎、裝置與鏡位，分別檢查停滯、通行、完成服務、取樣畫面、動作過渡、FPS 及 P95。若改變任何預設判準，須保留舊證據，說明設計原因與新方案實測結果。

## 2026-12-28 · 0.6.0 嘉年華

[192 項測試、同機對照與逐款畫面](evidence/v060/README.md)。原始 52、100、155 人存檔截圖分別相同。新增混合園區單獨測量。觸控涵蓋分類、配色、建造、搭乘及拆除。手部及鏡頭按運轉相位取樣，未代替實機流暢度或全部乘客動態穿模驗收。保留 0.5.9 版的規範及舊園回歸。

## 2026-12-28 · 0.6.1 月台

[滿載對照](evidence/v061/README.md) 以同一批次的中心位置取樣驗證六種遊具。npm test 涵蓋 18 種遊具及出口配置組合、舊檔在途座號和踏板開合。重跑前必須保留基準版，不能消除舊資料或把近距離計數視為唯一碰撞證據。
