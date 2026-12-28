## 2026-12-28 · 0.6.9 第一人稱視野

從 art/stable a2719b1 接續。從「＋ 建造 → 刺激 → 360度翻轉機」接路後搭乘，最低點保持正立，仍完成五圈。擺錘支架外移。鬼屋與室內故事乘騎回程提早對準出口，立面與夜燈後移。纜車預設朝前。詳見 [視線測試、影片及限制](evidence/v069/README.md)。

沿用座位、票價、搭乘時長、存檔及正式素材。新增費用 NT$0。回歸包含 197 項測試、47 組滿載及閘口、52／100／155 人場景、五款觸控搭乘、自由軌道及 120 人合成舊檔。近距離射線僅涵蓋模型和預設方向。後續仍須核對玩家轉頭、全身接觸、最終美術、硬體 GPU 與 iPhone。

## 2026-12-28 · 0.6.8 乘客交會

從 art/stable 176e2e3 接續。進「＋ 建造 → 家庭 → 迷你飛機」，接路、營業後觀察登車。boarding-space.ts 和 main.ts 依真實座位與排隊位置安排水平側移，不回寫尋路或存檔。17 款、47 組滿載配置皆未取樣到乘客中心間距低於 46 公分。94 班自主客流 531 人、票款 6873 和原版一致，過近取樣從 121 降至 1，剩餘一筆在發車當下。見[重播與實測](evidence/v068/README.md)。

建置及 197 項測試通過，另跑滿載、閘口、讀檔重建、24 款觸控模擬、17 款第一人稱、155 人混合場景、自由軌道及 120 人合成舊檔。費用 NT$0。仍須驗證跨班擁擠、肢體與車體接觸、第一人稱遮擋、最終美術及 iPhone。保留既有畫質與存檔。

## 2026-12-28 · 0.6.7 閘口淨空與對站下車

從 art/stable 426c2aa 接續。「＋ 建造 → 家庭 → 觀光小火車」兩端接路，觀察綠色入口與對側藍色出口。17 款遊具開口、欄杆與照明對齊，乘客下車落點共用。見[實測及影片](evidence/v067/README.md)。

建置、197 項測試、47 組閘口、九款觸控模擬、155 人混合園區、自由軌道與 120 人合成舊檔通過。94 班自主發車 531 人收入 6873，9 班仍有近距離樣本。未動存檔格式與畫質，新增費用 NT$0。後續核對全身接觸、美術及真機效能。

## 2026-12-28 · 0.6.6 月台轉身

從 art/stable b7d2d82 接續。「＋ 建造 → 刺激 → 高速迴旋盤」接路後觀察登車。aisle.ts、transfer.ts 平滑路口轉向並分離坐下旋轉。17 款 113 座上下車各取 300 等分，最大轉角由 176.67° 降到 6.92°。另以模擬時鐘比對 180455 筆上下車位置，路線未改。見[重播與限制](evidence/v066/README.md)。

建置與 197 項測試通過，94 班共 531 人收入 6873，仍有 9 班近距離樣本。觸控模擬六款、155 人混合園區、自由軌道、120 人合成舊檔及誤匯入保護通過。未改座位、存檔或畫質，無新增素材與費用。後續核對肢體和護欄表面、真機效能及最終美術。

## 2026-12-28 · 0.6.5 腳踏板與車體淨空

從 art/stable 2885cbd 接續。家庭分類建造碰碰車並接路後可搭乘。festival.ts 修正車頭、機身、甲板、泛舟護舷及共用腳踏板。17 款遊具 113 張座椅共 7458 筆鞋底射線通過。Node 24 建置成功，197 項測試通過，觸控模擬建造至拆除、自由軌道、120 人舊檔通過。未改票價、存檔、相機或降低畫質，新增費用 NT$0。下一步核對上下車途中肢體與支架淨空，硬體 GPU 及 iPhone 實機待驗。見[比較及重播](evidence/v065/README.md)。

## 2026-12-28 · 0.6.4 水聲與遊客亂數隔離

從 art/stable 35b9b4e 接續。開啟喇叭，於「＋ 建造 → 水上 → 急流泛木」接路後搭乘。motors.ts 隔離音效亂數，泛木與滑道共用 ride-motion.ts 的水花時機。無新增費用或存檔欄位。

npm run build 成功，npm test 197 項通過。94 班 531 人收入 6873，9 班有近距離取樣。觸控模擬兩座水上設施、音效開關、自由軌道與舊檔回歸通過。見[實測與限制](evidence/v064/README.md)。下一步核對真機聽感、硬體效能及四肢接觸，保留原美術與存檔。

## 2026-12-28 · 0.6.3 迷你飛機座面與自主班次錄影

接續 art/stable 8c54a51，已備份復原工作區並整合逐班與總量檢查。原始 94 班資料和 main 6a9e70f 保存的 CI 輸出完全一致。兩支 MP4 已解碼並逐幀檢視縮圖。支架偶爾遮住擺錘視野，仍有 9 班近距離取樣。見[自主排隊重播](evidence/v062/flow/README.md)。

從「＋ 建造 → 家庭 → 迷你飛機」接路後搭乘。機身不再高過座面中央，機腹、座位、相機和運轉邏輯維持原樣。npm test 194 項通過，另通過 94 班自主檢查與 113 張座位 1243 筆[中央接觸測量](evidence/v063/README.md)。npm run build 及 Chromium 觸控模擬迷你飛機建造到拆除通過。未增加費用。仍待 iPhone Safari、硬體 GPU、四肢與機構接觸及整體美術驗收。

[遊戲](https://lucypigr.github.io/Dollar-coaster/) · [工程 bc657a2](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52234721446) · [Pages 047fde6](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52234966590) · [正式入口驗證 28395e2](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52235051062)

工程 CI、部署與正式站 37 檔校驗成功。ZIP 自由軌道試車、存讀、0.4.58 合成舊檔 120 人和錯誤月台拒絕保護均通過。已保存原始資料與兩支等速、無聲、每模擬秒 2 幀的影片。新增測試不改營運與存檔格式。

## 2026-12-28 · 0.6.2 自主售票補測

基準 dfadddb。新增 tools/voluntary.mjs 與共用平台取樣，納入 npm run test:crowd。見[三種種子與同機效能](evidence/v062/flow-summary.md)。原工作區測量 94 班 531 人次，票收 6873，9 班出現近距離配對。仍待硬體 GPU、iPhone、肢體與車體驗收。遊戲維持 fc1cc07。工作區離線後透過連接器重建測試，遠端結果依本提交 Actions 為準。

恢復 /workspace 後先比對未提交的本機版本與遠端。保留 docs/evidence/v062/flow、tools/voluntary-report.py、效能與錄影腳本，合併兩端測試前備份本機修改。檢視 Dreamscape-0.6.2-flow-14.mp4 後再發布錄影。main 已備份摘要與日誌 7f152b0，先核對遠端。

## 2026-12-28 · 0.6.2 旋轉月台出口分流候選

從 art/stable c42d3bc 接續。「＋ 建造 → 刺激 → 雙臂旋轉機」接路開園，可觀察先後離座及在各自出口落點停步。六款旋轉遊具共用此流程。保留停站時間、容量、票價、全域畫質、人數與存檔格式。未新增資產與費用。

Node 24 建置成功，npm test 194 項通過。固定隊形的[三種出口測量](evidence/v062/README.md)共 96,108 筆滿載位置，近距離配對 760 → 0。另驗 446,910 筆未滿載位置。仍待自由隊形、手腳與機構淨空、硬體 GPU 及 iPhone Safari 驗收。

[正式入口](https://lucypigr.github.io/Dollar-coaster/) · [工程 3783e94](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52154970724) · [Pages fc1cc07](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52155221380) · [正式版本驗證 03dc5b6](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52155285255)

工程檢查、Pages 部署與正式站 35 檔校驗成功。六款觸控、155 人混合檔、自由軌道 ZIP 及 120 人舊檔保護通過。[雙臂旋轉機 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.2-16.mp4) 預排 12 人，票收 204，全部離座。SwiftShader 每模擬秒 4 幀，無聲，省略中間 22 秒。

## 2026-12-28 · 0.6.1 旋轉月台候選

從 art/stable 1774930 接續。玩家可在「＋ 建造 → 刺激 → 高速迴旋盤」接路開園後觀察分列登乘及伸縮踏板。六款旋轉遊具使用新月台，新增遊具從實際隊伍位置進站。既有在途批次保留原座位映射。未改造價、收費、派車容量、停留秒數、全域畫質或人數上限。額外支出 NT$0。

Node 24 的 npm test 共 194 項通過，npm run build 成功。[滿載對照](evidence/v061/README.md) 共 32,036 筆中心位置，轉軸區侵入 898 → 0，近距離配對 25,590 → 308。保留其他機構與個別手腳穿模、硬體 GPU、iPhone Safari 流暢度及美術驗收缺口。上版 [24 款圖鑑與測試園區](evidence/v060/README.md) 仍可重播。

[正式入口](https://lucypigr.github.io/Dollar-coaster/) · [工程 3cfd3d3](https://github.com/Lucypigr/Dollar-coaster/commit/3cfd3d3a73c703ed70203c9541d1cda0b7af8bb0) · [工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52153403390) · [Pages e49fc17](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52153819637)

六款觸控模擬、155 人混合檔、ZIP 自由軌道及 120 人舊檔保護通過。[首次部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52153635527) 在建立部署後失敗，原因未明，同一工作重跑出現兩份 github-pages 產物。改由 workflow_dispatch 使用同一提交獨立部署。

獨立部署與[線上驗證 0ee01e2](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52153886481) 成功。HTTP 200、0.6.1、34 檔雜湊、Chrome 159 觸控、自由軌道雙模式、親乘入口與 6 支 MP4 首幀通過，無頁面錯誤。後續文件不更動遊戲。Actions 仍提示部分官方動作從 Node 20 轉至 24。

## 2026-12-28 · 0.6.0 晴灣嘉年華候選

接續 art/stable 20e3978。從「＋ 建造」進入 4 刺激、5 家庭、4 水上、4 沉浸、7 商服。接路後開園，點遊具搭乘。小火車與纜車需連通兩端。17 項遊具、7 項商服共用 facilities.ts、sim.ts 和 life.ts，新增 festival.ts、motors.ts 與五色存讀，保留 0–13、自由軌道與入口烘焙。費用 NT$0。

Node 24 執行 npm test 共 192 項通過，npm run build、觸控模擬 24 項、混合園區、舊版人群及 ZIP 自由軌道試車通過。參閱 [逐項數值與畫面](evidence/v060/README.md)、[測試園區](evidence/v060/mixed.json)、[共用介面](CROWD_ARCHITECTURE.md)。擺錘和泛木影片每模擬秒 2 幀。保留手腳與機構穿越的近景覆核、編排式碰撞、單向運輸、iPhone Safari 音效及實機效能待驗，不覆蓋已核准美術基準。

[正式入口](https://lucypigr.github.io/Dollar-coaster/) · [工程 4c6d6fe](https://github.com/Lucypigr/Dollar-coaster/commit/4c6d6fe2b7b41faef09cec2078793a468289c5ff) · [工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52151540106) · [Pages 8564b88](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52151770196) · [線上驗證 f60fe80](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52151865567)

三項 Actions 成功。正式版 HTTP 200、0.6.0、33 檔雜湊、擺錘預覽、自由軌道雙模式、親乘入口、五支 MP4 首幀解碼均通過，無頁面錯誤。0.4.58 的 120 人舊檔通過兩次讀寫以及損壞檔拒絕保護。後續日誌不更動發布產物。Actions 提醒部分官方動作將淘汰 Node 20，目前由 runner 使用 Node 24 執行。

## 2026-12-25 · 0.1 候選

由空白專案建立晴灣島、沙盒與經營空地。新增可調軌道、六種搭乘視角、步道連通、遊客需求、收支、維修派工、景觀、存檔及音效。完成 Blender 原創入口模組與 Cycles 間接光、程序 HDR 天空。建置和三項邏輯測試通過。桌面第一輪確認飛車收費，擴建測試選到重疊位置，已改為先檢查拒絕再移至空地。行動模擬使用軟體渲染，尚待真機。

補測已從空地編軌、營運、維修、擴建、拆除、重開復原。新增遠景遊客 LOD，補強夜景，支援產出資源內嵌 HTML。6 項邏輯測試全過。詳見 docs/QUALITY.md。公開推送遭自動審核拒絕，尚無遠端提交、Actions 或 Pages 部署。Notion 同名頁面未定位。

## 2026-12-25 · 0.2 軌道與派車

新增分流出口、排隊先到先上車及玩家與營運共用派車時鐘。軌道編輯器支援增刪節點，預估進站煞車與出站加速。1000×640 Chromium 完成十節點飛車、出口拒絕提示、試車、搭乘、收費 $144、閉園、維修、擴建與重載。資料格式仍使用版本 1。尚未推送或發布。

新增遊客外觀、步行關節、座位與近遠景分級。實際搭乘發現輪框遮擋，調整摩天輪與玻璃吊艙相對位置。6 座觸控搭乘通過。v1 合成存檔重存重讀保留 89 人與收入 $169。軟體渲染 148 人約 3.68 FPS，尚未達成效能目標。最後單檔版經 1000×640 Chromium 本機 HTTP 只取用單一 HTML，通過光照切換、漫遊、啟動音效及沙盒鋪路存檔。檢查資料見 docs/QUALITY.md 及 docs/evidence/v02。圖集含 23 張原始遊戲截圖。公開推送遭自動審核拒絕，待取得完整內容公開授權。未執行 GitHub Actions、部署或 Notion 寫入。

## 2026-12-25 · 夢境樂園 0.3 本機候選

Lucypigr/Dollar-coaster，本機 work，前版 976565d。六種設施加入分批上下車、月台動作及營運階段，摩天輪逐艙載客並共用吊艙和玻璃模型。新增「☰ → 本機效能」與逐幀 JSON 匯出。主要程式為 station.ts、transfer.ts、sim.ts、art.ts、crowd.ts、metrics.ts 與 main.ts。

建置及 14 項測試通過，三組模擬最高各 155 人。六種搭乘鏡頭可運轉，木馬 10 人途中閉園重讀後收入維持 70。Chromium 軟體渲染 126–146 人平均 3.48 FPS、P95 550 毫秒，未達目標。iPhone Safari、近景美術及複雜軌道碰撞仍待驗收。詳見 docs/QUALITY.md。公開推送待明示授權，無遠端 commit、PR、CI 或正式部署。Notion 專案頁未定位。

## 2026-12-25 · GitHub Pages 首次部署

Lucypigr/Dollar-coaster main 的 [ee83dd9](https://github.com/Lucypigr/Dollar-coaster/commit/ee83dd971fe6d3d42a0f366d58a081c6255079aa) 包含網站成品和發布流程。[Actions 51739995452](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51739995452) 已核對 9 個檔案。首次建立 Pages 時 GitHub 回報 Resource not accessible by integration，未上傳或部署。本機 Chromium 844×390 觸控模擬已驗證 /Dollar-coaster/ 子路徑、開園、音效資源與 0.3 選單。

管理員啟用 GitHub Actions 後，[第 2 次部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51739995452/attempts/2) 成功。[正式站](https://lucypigr.github.io/Dollar-coaster/) 回傳 HTTP 200，revision.txt 對應 ee83dd971fe6d3d42a0f366d58a081c6255079aa。後續提交 27629c8 僅新增驗證流程。[正式站驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51744425708) 已核對 9 個檔案的 SHA-256。Chrome 159 於 844×390 觸控模擬開園，點選音效並開啟 0.3 選單，無頁面或資源錯誤。尚未測試 iPhone Safari 實機。日誌更新不觸發重新部署。

## 2026-12-25 · 0.4 晴灣島海岸長廊美術候選

本機 art/coast04，基準 57066ef。進入示範園可切換日暮夜、步行穿過入口及搭乘六種設施。更新設施結構、乘坐視角、植被、遊客、地面與店面。固定入口以 Cycles 烘焙間接光，活動物件使用即時照明。存檔格式仍為版本 1。母版、驗收與規範見 tools/bake.py、art/Sunline.svg、docs/ART.md、docs/QUALITY.md 及 ASSET_CREDITS.md。

本機建置成功，17 項測試通過。分階段實測建造、拆除復原、舊檔 89 人、木馬乘降和六種視角。最終封裝於 Chromium 844×390 軟體渲染、120–124 人平均 1.26 FPS，P95 為 1616.6 毫秒。iPhone Safari 尚待實測。木馬造型、肩袖、站體、樹冠和夜間受光仍待修正，未達 Q4。

自動審核拒絕公開推送，0.4 無遠端提交、CI 或部署。正式站 https://lucypigr.github.io/Dollar-coaster/ 維持 0.3，部署 ee83dd9。待公開候選分支授權及美術確認。未定位 Notion 專案頁。

## 2026-12-25 · 晴灣島 0.4.1 美術候選

art/coast04 以 ef9a677 為基準。在示範園選月桂木馬搭乘，可見鞍後支柱及對齊的支臂。更新馬身輪廓、馬具、乘客跨坐、遠景乘客姿勢、遊客服飾袖口、飛椅懸臂及花圃遠景。既有玩法、收費及版本 1 存檔不變。製作參數見 loft.ts、art.ts、crowd.ts、lod.ts。

本機建置成功，21 項測試全過，含支臂修正前可重現的退化案例。木馬、飛椅已觸控搭乘。支臂微調前木馬滿載十人、收入 70、閉園存讀及下車驗證通過。最終封裝 Chromium 844×390 省電管理，125–128 人，SwiftShader 平均 1.15 FPS，P95 1683.2 毫秒，未達 30 FPS。詳細數據與對照圖在 docs/evidence/v041。

自動審核先前拒絕公開推送。未有新增公開授權，未執行遠端 CI 或部署。https://lucypigr.github.io/Dollar-coaster/ 維持 0.3。未定位 Notion 專案頁。待實機、車站、林帶、手部與夜間光影驗收，Q4 未通過。

## 2026-12-25 · 晴灣島 0.4.2 海岸車站與林帶

art/coast04 以 929e13e 為基準。星環飛車月台增加弧形鐵架、柱頭、屋脊、扶手及吊燈。修正分流口燈點位置。林帶改用八種樹形與彎曲葉簇。木馬與飛椅採用 GPU 實例，保留載具、相機、材質與舊檔。母版為 art.ts、grove.ts、verge.ts、main.ts。

本機建置及 22 項測試通過。已從示範園搭乘飛車、木馬及飛椅。固定全景繪製呼叫從 147 降至 104，林帶側視則從 13 增為 19。前兩輪首幀為 13.36 和 14.22 秒，調整植被畫布讀取提示後最終封裝為 4.94 秒。SwiftShader 844×390 觸控模擬，121–129 人平均 1.25 FPS，P95 為 1616.6 毫秒，尚未達標。測試與圖片在 docs/evidence/v042。

先前自動審核拒絕公開推送，尚無新增公開授權。0.4.2 未執行遠端 CI 或部署，正式站 https://lucypigr.github.io/Dollar-coaster/ 維持 0.3。未定位 Notion 專案頁。iPhone Safari、全園回歸、完整近景及最終美術確認仍待驗收。

## 2026-12-25 · 晴灣島 0.4.3 本機候選

從 05b27e8 改造星環飛車的車頭、側裙、飾條、頭燈、頭枕及椅背。前後輪架分別追蹤軌道切線，另有外側導輪。保留列車間距、速度、八個座位、週期及存檔。示範園點選星環飛車，按搭乘，再返回管理。

Node 24 測試 23 項全通過，TypeScript 和 Vite 建置通過。四組同鏡頭對照、觸控模擬搭乘與百人玩家版量測見 docs/evidence/v043。121–126 人，Chromium SwiftShader 平均 1.18 FPS，無實機數據。仍需改善近看輪組、椅背、手部與遠景效能，未通過 Q4。自動審核先前拒絕公開推送，候選未上傳或部署，未觸發遠端 CI。未定位 Notion 專案頁。

## 2026-12-25 · 晴灣島 0.4.4 本機美術候選

從 98c4170 延續。示範園中央步道旁可看見杯狀花朵和新版星燈，切換黃昏與夜晚檢視燈罩發光。欄杆保留近景母版，遠距縮減凹槽。花圃、路燈按物件距離分組。星環飛車縮短座位外的前後懸伸量，五條軌道共 10830 次相鄰車廂投影抽樣均分離，未更動存檔與遊戲規則。

25 項自動化測試、建置、觸控模擬搭乘與返回通過。百人園區 Chromium SwiftShader 平均 1.27 FPS，無 iPhone 效能結論。詳見 docs/evidence/v044 與 docs/QUALITY.md。仍需改善近景成本、遊客手部與持續運轉驗收。Q4 未完成。未授權公開候選，未推送、未執行遠端 CI、未部署，Notion 專案頁未定位。

夜間星燈的移動、拆除及復原觸控路徑通過，地面光斑座標與數量均對應燈具。圖集已驗證 75 張實景與歷史對照圖解碼。

## 2026-12-25 · 晴灣島 0.4.5 本機美術候選

從 c7965b0 接續。示範園漫遊可查看六種設施乘客的手肘、雙手及握把。依座椅調整坐姿，木馬新增皮革把手，左右前臂各共用一套模型。保留原有鏡頭、票價、班次及 v1 存檔。

Node 24.22.3 測試 28 項全過，建置通過。66 座、12012 組鏡頭及 24024 個手部定位點檢查通過。木馬 7 人班次存讀檔後收入維持 49，這段測於共用模型前。最終遊戲畫面及量測在 docs/evidence/v045，Chromium SwiftShader 844 × 390 省電模式，123–126 名遊客，平均 1.22 FPS，P95 950 ms。未驗收手機實機、全園回歸及 Q4。尚未取得公開候選授權，未推送、未觸發 CI 或部署。Notion 專案頁未定位。

## 2026-12-25 · 晴灣島 0.4.6 本機美術候選

Lucypigr/Dollar-coaster · art/coast04 · 基準 17143e6。art.ts、crowd.ts、transfer.ts、lod.ts 改善座艙腿部空間、鞋面、腳鐙、乘降轉向與中距離人群。修正中距離眼睛高光遮住遊客。v1 存檔不變。

31 項測試通過，建置成功。四種設施 1584 個鞋底支撐取樣，六種座位近照，木馬 8 人搭乘存讀檔至離場，收入 56。25 人街景中距離三角形減少，近景增加。軟體渲染 122–129 人平均 1.23 FPS。證據在 docs/evidence/v046。尚待完整乘降、全園回歸、iPhone 30 FPS 與最終美術確認。未推送，未觸發遠端 CI，公開站仍沿用 0.3。額外費用 NT$0。

## 2026-12-25 · 晴灣島 0.4.7 本機美術候選

Lucypigr/Dollar-coaster · art/coast04 · 基準 f4b9977。transfer.ts、spacing.ts 和 main.ts 改善出口站位、兩列離場與轉彎時相鄰遊客的間距。既有經營流程與 v1 存檔不變。

34 項測試通過，建置成功。五種整批離場設施共取樣 600 幀，走上步道後人員中心最近約 0.67 m。摩天輪 16 艙依序下客。木馬 6 人搭乘，閉園後剩 24.6 秒存檔，讀檔後以 4 倍速完成離場，總收入維持 42。五組固定鏡頭和模擬座標一致。證據在 docs/evidence/v047。124–131 人軟體渲染 1.17 FPS。仍需檢查門內擁擠、肩臂與欄杆、iPhone 30 FPS 及完整美術驗收。未推送或執行遠端 CI，保留既有 0.3 公開版。額外支出 NT$0。

## 2026-12-25 · 晴灣島 0.4.8 本機美術候選

Lucypigr/Dollar-coaster · art/coast04 · 基準 0db5784。六座設施更換扇形欄杆、柱燈和方向標記。木馬增設固定弧形階梯。乘客在出口前分兩列，摩天輪逐艙下客。主要變更在 art.ts、gate.ts、transfer.ts。保留原有玩法、班次及存檔。

36 項自動測試及建置通過，六座設施可觸控搭乘並返回，七組站口畫面完成對照。滿載與半載、不同步態相位三輪共 21324 筆出口頂點取樣，未見與欄杆相交。僅驗證出口段。124–129 人 Chromium 軟體渲染 1.15 FPS，P95 1683.2 ms。資料在 docs/evidence/v048。尚待實機 30 FPS、完整乘降與全園美術確認。未推送、未觸發遠端 CI，0.3 正式站維持原狀。額外費用 NT$0。

## 2026-12-25 · 晴灣島 0.4.9 本機美術候選

Lucypigr/Dollar-coaster · art/coast04 · 基準 94fd9d4。range.ts、grove.ts 更新山林、坡地樹根、岩壁與遠景分區剔除。未變更園內地形、票價或存檔。38 項測試及建置通過。540 條管理視線的山體中心遮擋由 65 降到 0。八組剔除前後的 JPEG 一致。觸控模擬完成漫遊、搖桿放開、摩天輪搭乘及返回。125–130 人軟體渲染 1.22 FPS。證據於 docs/evidence/v049。尚欠 iPhone、移動中過渡、完整回歸和主觀確認。未推送或啟動遠端 CI。沿用 0.3 公開版本，額外費用 NT$0。

## 2026-12-25 · 晴灣島 0.4.10 本機美術候選

Lucypigr/Dollar-coaster · art/coast04 · 基準 da4d6e6。新增草葉、風動及雙尺度地表紋理，平坦區塊合併網格，保留整地取樣。40 項測試、建置及觸控模擬的整地、步道、復原與存讀通過。八組固定機位對照見 docs/evidence/v0410。124–132 人 SwiftShader 平均 1.38 FPS。待查幀時間尖峰、移動時的草叢過渡、真機、全園回歸與美術確認。尚未推送、啟動遠端 CI 或部署。公開版沿用 0.3，額外費用 NT$0。

## 2026-12-25 · 晴灣島 0.4.11 本機美術候選

Lucypigr/Dollar-coaster · art/coast04 · 基準 280f2a6。meadow.ts 調整葉根收束、葉尖風向、斜坡貼合與實例上傳。20 組同鏡頭取樣，近景增加最多 11,880 個三角形。42 項測試、建置、觸控漫遊與摩天輪搭乘通過。SwiftShader 管理畫面 127–133 人，15.58 秒 23 幀，平均 1.48 FPS，P95 783.3 ms，最慢 783.4 ms。待驗 iPhone、近景成本、完整回歸與使用者美術確認。未推送、啟動遠端 CI 或部署，保留 0.3 公開版。額外費用 NT$0。

## 2026-12-25 · 晴灣島 0.4.12 本機美術候選

Lucypigr/Dollar-coaster · art/coast04 · 基準 6f1189d。maple.ts、art.ts、main.ts 重製楓樹根頸、樹皮、分枝及落葉，改為依距離選用兩級模型。高度設定保留樹冠偏移且根部固定。43 項測試與建置通過，完成八組相機對照、觸控建造移動、拆除復原及讀檔。SwiftShader 125–129 位遊客，15.02 秒 19 幀，平均 1.27 FPS，P95 1350 ms，最慢 1350 ms。證據見 docs/evidence/v0412。待驗仰視樹冠、近景負載、iPhone、完整回歸與主觀美術確認。未推送、啟動遠端 CI 或部署，沿用 0.3 公開版。額外費用 NT$0。

## 2026-12-25 · 晴灣島 0.4.13 本機美術候選

Lucypigr/Dollar-coaster · art/coast04 · 基準 de091b7。canopy.ts、grove.ts、maple.ts 和 main.ts 接入楓樹立體葉枝、葉脈透光、風動與同步陰影。每棵樹 18 個近景枝端，11 m 外停止繪製細枝。45 項測試、建置及觸控楓樹建造存讀通過。八組固定相機及五張風動取樣，入口大道比上版多 8,208 個三角形，管理全景不變。SwiftShader 管理場景 125–132 位遊客，15.27 秒 21 幀，平均 1.38 FPS，P95 783.3 ms，最慢 816.6 ms。詳見 docs/evidence/v0413。內層仰視仍可見部分貼圖，iPhone、全園回歸及最終美術仍待確認。公開版 0.3 維持原狀，未推送或啟動遠端 CI，額外費用 NT$0。

## 2026-12-25 · 晴灣島 0.4.14 本機美術候選

Lucypigr/Dollar-coaster · art/coast04 · 基準 0bc0819。visibility.ts、main.ts 分開處理主畫面可見楓樹及完整陰影批次。97 棵楓樹的林間機位由 584,388 降到 312,520 個三角形，七組同機位 JPEG 解碼後逐像素一致。47 項測試、建置及觸控造景存讀通過。SwiftShader 原示範園管理 123–129 位遊客，15.18 秒 22 幀，平均 1.45 FPS，P95 733.3 ms，最慢 733.3 ms。詳見 docs/evidence/v0414。新增 art/Promenade.svg 立面設計稿，未整合為模型。尚待 iPhone、全園回歸與最終美術確認。正式版沿用 0.3，未推送或觸發遠端 CI，額外費用 NT$0。

## 2026-12-25 · 晴灣島 0.4.15 本機美術候選

Lucypigr/Dollar-coaster · art/coast04 · 基準 7bae860。依 art/Promenade.svg 製作 promenade.ts，冰果屋加入玻璃櫃與甜筒屋標，洗手間加入釉磚、拱窗與百葉，清除門口穿越服務區的欄杆。十組定點對照、49 項測試、建置及觸控建造存讀、五名合成顧客服務通過。SwiftShader 示範園 122–129 位遊客，15.05 秒 19 幀，平均 1.26 FPS，P95 933.2 ms，最慢 933.2 ms。詳見 docs/evidence/v0415。尚待 iPhone、全園回歸與最終美術確認。未推送或觸發遠端 CI，額外費用 NT$0。

## 2026-12-25 · 晴灣島 0.4.16 本機美術候選

Lucypigr/Dollar-coaster · art/coast04 · 基準 eb5a9e6。main.ts 依四秒服務時間驅動 crowd.ts 手勢，三位顧客依序抬手、指向口味、收手。promenade.ts 加入冰品刮痕、果粒、堅果和金屬盤緣。未調整收費或存檔格式。50 項測試、建置、觸控建造存讀及 0.4.15 合成存檔接續通過。四秒定點取樣及證據見 docs/evidence/v0416。SwiftShader 122–128 位遊客，15.10 秒 21 幀，平均 1.39 FPS，P95 783.4 ms，最慢 799.9 ms。iPhone、全園回歸與主觀美術待驗。未推送，未觸發 CI 或部署，額外費用 NT$0。

## 2026-12-25 · 晴灣島 0.4.17 本機美術候選

Lucypigr/Dollar-coaster · art/coast04 · 基準 3e29262。lantern.ts 分區直接光，main.ts 移除冰果屋舊環形光點與地面光片，finishes.ts 和 promenade.ts 加入材質受光與雲層遮月。51 項測試、建置、13 組日夜對照與觸控移燈存讀通過。SwiftShader 夜間 1.27 FPS，白天 1.29 FPS。詳見 docs/evidence/v0417。逐燈遮擋、iPhone、全園回歸與最終美術確認待驗。未推送、觸發 CI 或部署。額外費用 NT$0。

## 2026-12-25 · 晴灣島 0.4.18 本機美術候選

Lucypigr/Dollar-coaster · art/coast04 · 基準 29b8534。lantern.ts 新增冰果屋與洗手間對星燈的定向盒遮擋。52 項自動化測試、建置、移燈與存讀通過。雙燈後牆對照有四個像素各差一個通道等級。SwiftShader 夜間 1.22 FPS，白天 1.22 FPS。詳見 docs/evidence/v0418 和 docs/QUALITY.md。其餘遮擋物、iPhone、全園回歸與主觀美術待驗。未推送或部署，額外費用 NT$0。

## 2026-12-25 · 晴灣島 0.4.19 本機美術候選

Lucypigr/Dollar-coaster · art/coast04 · 基準 efdcae6。grove.ts、visibility.ts 與 main.ts 提前排除不可見的遠山樹片，保留原圖集與楓樹陰影。園界機位由 2,800 片降至 283 片，估算投影面積減少約 3.3%。53 項自動化測試、建置、11 組靜態與 5 組風動比較、觸控造景存讀通過。SwiftShader 白天 1.31 FPS。詳見 docs/evidence/v0419。手機、全園及主觀美術驗收待辦。未推送或部署，額外費用 NT$0。

## 2026-12-25 · 晴灣島 0.4.20 · 遠山輪廓

Lucypigr/Dollar-coaster，art/coast04 接續 fc886b5。兩種遠山樹片依八種樹形的透明邊界修整。保留原樹木、風動與陰影。15 組實拍投影面積合計減少 28.8%，闊葉樹每片增加四個三角形。見 docs/evidence/v0420、docs/QUALITY.md。54 項測試、建置、觸控楓樹造景及重讀通過。軟體渲染 123–130 人為 1.35 FPS，未驗證 iPhone。待改善林下樹幹與針葉層、全園回歸及玩家確認。自動審核未放行公開推送，未執行遠端 CI 或部署。

## 2026-12-25 · 晴灣島 0.4.21 · 園界林下

Lucypigr/Dollar-coaster 本機 art/coast04 接續 aa5f221。重繪遠山四種針葉與四種闊葉樹的樹幹、根張及枝條，保留既有樹木實例。15 組固定鏡位繪製呼叫及三角形數不變。55 項測試和建置通過。楓樹觸控造景與存讀、示範園六種設施登乘和返回管理通過。見 docs/evidence/v0421 與 docs/QUALITY.md。軟體渲染 122–128 人為 1.29 FPS。園界交叉樹片接縫、接地、完整搭乘週期、全園回歸與 iPhone 實機仍待處理。Q4 未驗收。自動審核先前未放行新版公開推送，未執行遠端 CI 或部署。

## 2026-12-25 · 晴灣島 0.4.22 · 園界立體林帶

Lucypigr/Dollar-coaster 本機 art/coast04 接續 8596956。園界平地樹近看有立體樹幹、分枝、蕨葉與根系。14 至 22 公尺漸換遠景，管理高空保留原樹片。56 項測試、建置、26 組固定機位及觸控漫遊驗證。Chromium SwiftShader 百人林下 0.94 FPS，寬範圍試作 0.70 FPS，舊版 2.26 FPS。未達手機驗收。詳見 docs/QUALITY.md、docs/evidence/v0422。續查陰影、重疊、過渡顆粒與夜間枝葉，仍需完整全園、實機及玩家驗收。自動審核先前未放行新版美術公開推送，未執行遠端 CI 或發布。

## 2026-12-25 · 晴灣島 0.4.23 · 林冠透光

Lucypigr/Dollar-coaster 本機 art/coast04 接續 fcbfb28。保留樹幹、分枝、根系及投影，調整枝簇形態與 MSAA 取樣。修復試作版半透明樹影。58 項測試與建置通過，26 組固定鏡位、5 組單一取樣、北側全樹比對與觸控漫遊已驗證。林下 120–128 名遊客，SwiftShader 平均 0.99 FPS，未驗證手機。詳見 docs/evidence/v0423、docs/QUALITY.md。局部枝葉仍顯平，待改善夜間及林下效能、搭乘週期與遊客動作。仍需全園回歸、iPhone 與玩家驗收。自動審核先前未放行新版美術公開推送，未執行遠端 CI 或部署。

### 2026-12-25 · 夢境樂園 0.4.24 · 飛椅與海盜船

Lucypigr/Dollar-coaster，art/coast04，基準 b9d9d18。飛椅增加十級環形月台和吊桿接頭，遊客沿踏面升降。船塢改用外展支架、貫穿軸與固定軸承。修正 676 × 400 觸控選取直接誤搭乘。主要檔案為 art.ts、dock.ts、transfer.ts、main.ts。

60 項測試通過，0 失敗、0 跳過。TypeScript 和 Vite 建置成功。平台支架干涉由 42/549 降至 0/549。確認兩項設施發車及回站，保留 34 組對照與 2 段無聲短片。844 × 390 Chromium 軟體渲染 120–127 人，1.12 fps。iPhone 30 fps 未驗證。依 docs/QUALITY.md 接續步態、前排視野、遠景及全園驗收。無新增費用。本機候選，公開推送未放行，未更新 Actions 或 Pages，尚待玩家驗收。

### 2026-12-25 · 0.4.25 · 座椅與踏階遠景

Lucypigr/Dollar-coaster，art/coast04，接續 24b04c5。art.ts 改用單批海盜船座椅，飛椅遠景踏階共用 48 段輪廓。保留近景、座位視點和上車動線。62 項通過，無失敗或跳過，TypeScript 與 Vite 通過。16 對影像，日暮夜乘坐相機畫面相同。百人觸控模擬 118 降至 105 次繪製，軟體渲染 1.10 至 1.16 fps，P95 從 1183.3 到 1200 ms。未取得實機效能。見 docs/QUALITY.md。尚待乘坐視野、遊客步態、全園回歸與玩家驗收。無新增費用，未推送或部署。

### 2026-12-25 · 夢境樂園 · 0.4.26 · 海盜船起始朝向

Lucypigr/Dollar-coaster，art/coast04，基準 8e547e8。main.ts 初始視線調至 −0.18 與 0.085 弧度。玩家仍可拖曳轉頭。未更動船體、座位、擺動和計費。比較六種水平試拍、三種滿載朝向與實際搭乘。62 項測試通過，無失敗或跳過，TypeScript 和 Vite 通過。六種設施的觸控搭乘和返回管理通過。海盜船另錄 80 幀完整週期，相機位置與相對角度驗證通過。詳見 docs/QUALITY.md。近景遊客造型、部分剛進入時的過期提示、全園回歸、iPhone 百人 30 FPS 和玩家美術驗收仍待處理。無新增費用。未推送、未執行遠端 CI 或更新 Pages。

### 2026-12-25 · 夢境樂園 0.4.27 · 遊客造型與提示

Lucypigr/Dollar-coaster，art/coast04，基準 f550c88。從入口步道觀察五種遊客，滿載海盜船可看見髮髻與髮圈。portrait.ts、crowd.ts 和 art.ts 更新五官、髮型、帽簷與色階。main.ts 進出漫遊及乘坐立即更新提示。63 項通過，無失敗、跳過。TypeScript、Vite 及 ZIP 核對通過。24 組視角比較，另看滿載三姿態。676 × 400 模式提示從 0/4 至 4/4。另驗海盜船觸控選取、搭乘、返回。近景五人增加 10476 三角形，遠景網格相同。844 × 390 管理視角 122 至 128 人，Chromium 軟體渲染 1.19 fps，未取得 iPhone 實測。詳見 docs/QUALITY.md。後續需密集步道效能、踏階動作、全園與玩家驗收。無額外費用，未推送、未執行遠端 CI 或部署。

### 2026-12-25 · 夢境樂園 0.4.28 · 人群視野與行走淨空

Lucypigr/Dollar-coaster，art/coast04，基準 d0c6c4d。crowd-view.ts、crowd.ts、main.ts 與 spacing.ts 調整遊客批次與漫遊時的視覺避讓。120 人固定場景八組影像逐像素一致，側看三角形從 979660 降到 259792。120 人離園合成存檔逆向漫遊，取樣最近中心距離從 0.00545 m 至 0.69739 m。65 項測試通過，0 失敗或跳過，型別修正後 Vite 建置成功。844 × 390 省電管理場景 126–134 人，Chromium 軟體渲染 1.28 fps，iPhone 百人待驗證。見 docs/QUALITY.md。待交叉口、步態、衣料、日夜近景、全園回歸和主觀驗收。無新增費用。未推送、未執行遠端 CI 或更新 Pages。

### 2026-12-25 · 夢境樂園 0.4.29 · 潮汐飛椅踏階

Lucypigr/Dollar-coaster，art/coast04，基準 053a790。開園後在潮汐飛椅入口觀察遊客踏階。stair.ts、crowd.ts、transfer.ts、main.ts 接入獨立雙腳、膝蓋與平台轉向。舊版 10068 個取樣中 5187 個穿入超過 5 mm，新版 13098 個中未測到。66 項測試通過，無失敗或跳過。建置、離線及 ZIP 核對成功。新舊版各查 50 幀，另以觸控模擬搭乘、返回。844 × 390 管理 122–130 人，Chromium 軟體渲染 1.45 fps。詳見 docs/QUALITY.md。步頻偏快，滿載交錯、iPhone 百人、全園驗收及玩家確認仍待處理。無新增費用。未推送，遠端 CI、Pages 未更新。

### 2026-12-25 · 夢境樂園 0.4.30 · 飛椅雙列轉乘

Lucypigr/Dollar-coaster，art/coast04，基準 34e7843。示範園開園後觀察潮汐飛椅入口分列與平台轉向。transfer.ts、main.ts 和 sim.ts 保留第一席與舊行程，後續班次調整座位分配和離場排序。每版 619476 筆乘客配對，水平中心距離低於 53 cm 從 99060 筆降到 0。68 項測試通過，0 失敗或跳過，型別、Vite、ZIP、觸控搭乘、舊版合成檔匯入與重載通過。比較 38 組滿載畫面，另查單人與滿載踏階。Chromium 軟體渲染 844 × 390 管理視角 123–128 人為 1.32 fps。步頻、吊桿與背包淨空、實機百人及全園美術仍待驗收。詳見 docs/QUALITY.md。無新增費用。未推送、未啟動遠端 CI 或更新 Pages。

### 2026-12-25 · 夢境樂園 0.4.31 · 飛椅吊架與滑動護桿

Lucypigr/Dollar-coaster，art/coast04，基準 2ca813c。示範園潮汐飛椅第一席側面可見吊架改到椅背後方、護桿收回、乘客從外側離座。art.ts、main.ts、crowd.ts、transfer.ts 更新模型和時序。近景吊桿取樣穿入 2689/6631 → 0/6631，中景 2481/6631 → 0/6631。69 項測試通過，0 失敗或跳過，初版問題見 docs/QUALITY.md。32 組近景比較、觸控搭乘返回、Vite 和 ZIP 核對通過。飛椅批次 14 → 12，近景增加 23184 三角形。844 × 390 軟體渲染 124–130 人為 1.31 fps。後續需優化幾何、核對手指與背包、iPhone 百人及全園驗收。未增加費用、未推送、未啟動遠端 CI 或更新 Pages。

### 2026-12-25 · 夢境樂園 0.4.32 · 潮汐飛椅幾何與材質共用

Lucypigr/Dollar-coaster，art/coast04，基準 897365e。從示範園觀察飛椅和乘坐。art.ts、compact.ts、finishes.ts 合併逐席材質與完全相同頂點，避免反覆提交靜止矩陣。飛椅批次 12 → 8，近景網格 1998569 → 1654486 bytes。保留管件端面，日間十組 800 × 480 RGB 一致。71 項測試通過，0 失敗或跳過。初版型別及圍欄工具問題已修正，見 docs/QUALITY.md。觸控搭乘與返回、離線版、圖冊、建置及 ZIP 通過。省電管理 124–132 人在 Chromium 軟體渲染為 1.45 fps，未達 30 fps。林帶、夜景、近景服裝、實機與全園仍待驗收。無新增費用。未推送、未執行遠端 CI 或更新 Pages。

## 2026-12-25 · 0.4.33 海岸林帶與 Pages 候選包

Lucypigr/Dollar-coaster，art/coast04，基準 96535c2。示範園開園，點漫遊後轉身朝林帶前進，再返回管理。timber.ts 保留投影來源及樹木淡化，依樹木方向剔除畫面外的模型，僅重傳樹序有變的區間。360 個視角林木三角形提交合計 5,482,176 → 4,904,782，矩陣有異動的批次 720 → 61，投影樹次均為 8,365。10 張固定鏡位 RGB 相同。npm test 72 項通過，建置、觸控漫遊、離線版、Pages 子目錄及 SHA256SUMS 本機驗證成功。合成 122–132 名遊客，844 × 390 Chromium 軟體渲染 1.16 FPS，iPhone 30 FPS 未驗證。未新增費用。新版公開推送未放行，Actions、Pages 和 Notion 未更新，仍待全園回歸與主觀美術確認。

## 2026-12-25 · 0.4.34 晴灣帆布包

Lucypigr/Dollar-coaster，art/coast04，基準 ac6cd06。從示範園開園後進漫遊，觀察紅衫、綠衫遊客及潮汐飛椅。satchel.ts、crowd.ts、art.ts、finishes.ts 重製兩款背包、肩帶、胸袋及局部布紋。保留服裝 ID、批次、乘坐錨點與極遠景代理。飛椅近景落座最小取樣深度間距由 −1.65 mm 至 16.71 mm。11 組同鏡頭、12 張步態畫面、觸控搭乘及返回、74 項測試、建置和本機 Pages 子路徑檢查通過。五人近景增加 3528 個三角形。844 × 390 Chromium 軟體渲染，122–128 人，1.15 FPS。尚待其他設施動態接觸、iPhone 百人及玩家確認。無新增費用。公開推送未放行，遠端 CI、Pages 與 Notion 未更新。

## 2026-12-25 · 0.4.35 月桂木馬

Lucypigr/Dollar-coaster，art/coast04，基準 9ddb34e。從示範園開園後選月桂木馬搭乘。art.ts 和 laurel.ts 調整雕刻、馬鬃、臉部、韁繩、馬鐙及星紋鞍毯。座心間距估計由 −24.91 mm 調至 +1.00 mm，前掌取樣距踏板約 0.44 mm。保持五個繪製批次，近景十匹共 79200 個三角形。76 項通過，無失敗或跳過。16 組同鏡位、16 幀滿載升降、觸控搭乘和返回、建置及本機 Pages 子路徑驗證通過。122–124 人，844 × 390 Chromium 軟體渲染平均 1.26 FPS，未驗證 iPhone。待改善遠景成本、完整上下馬和全園美術驗收。零新增費用。公開推送未放行，遠端 CI、Pages 與 Notion 尚未更新。

## 2026-12-25 · 晴灣島 0.4.36 · 月桂木馬停站

art/coast04 接續 17e4873。示範園開園後可觀察十席踏台升降、跨鞍、握桿與離座。art.ts、mount.ts、transfer.ts、crowd.ts 保留原營業週期與座號。護欄合批抵銷踏台新增的繪製呼叫。無新增付費項目。

npm test 78 項通過，建置完成。docs/evidence/v0436 收錄兩版同鏡位 32 組畫面、操作與量測。3 m、17 m 共 2840 組指定姿勢未測到超限穿入。入口前兩秒仍有 263 次乘客中心距小於 53 cm 的取樣，第 1.68 秒第 4、5 位幾乎重合。下一步修正閘口行走次序及分流，補全身視角和遠景驗證。

Chromium SwiftShader 844 × 390 省電管理模式，125–132 名遊客，15.65 秒平均 1.41 FPS，P95 766.7 ms。無 iPhone 實機 30 FPS 證據。僅本機候選，公開推送先前遭自動審核拒絕，遠端 CI、Pages、Notion 未更新。全園美術尚未驗收。

## 2026-12-25 · 晴灣島 0.4.37 · 月桂木馬雙列進場

art/coast04 接續 f429a68。示範園開園後查看木馬入口。transfer.ts、boarding.ts 依原乘客時鐘播放離線求解的雙列路徑。保留座號、票價、營業週期與存檔。無新增費用。

npm test 80 項通過，建置與本機 Pages 子目錄檢查通過。docs/evidence/v0437 收錄十人隊列兩版同鏡位 32 組畫面、乘坐與效能證據。每 5 ms 取樣，原先第 1.68 秒重疊處的中心距從 2.1 mm 改善到 59.4 cm。三種出口設定下的入口雙列每 20 ms 取樣均無低於 53 cm 的紀錄。退場仍有乘客交錯，部分動作偏快，下一步優先複查不同乘客數的離座動線與步速。實機、全園美術及使用者驗收未完成。

公開推送先前遭自動審核拒絕，未更新遠端 CI、Pages 或 Notion。
Chromium SwiftShader 844 × 390，省電管理，合成 125–131 人，15.199 秒 23 幀，1.51 FPS、P95 766.6 ms。無法推論 iPhone 效能。

## 2026-12-25 · 晴灣島 0.4.38 · 月桂木馬分列退場

art/coast04 接續 ebb3e29。示範園開園後可觀察月桂木馬右側出口。transfer.ts、exits.ts 依出口方位安排雙列退場，保持原座位、五秒退場、票價與存檔。無新增費用。

npm test 81 項通過。建置、本機 Pages 子路徑、觸控乘坐與返回管理通過。docs/evidence/v0438 保留對照影片與報告。三種出口、每種載客 1 至 10 人，200 Hz 量測的乘客中心距小於 53 cm 配對次數從 7219 降到 0。離座 4260 組指定網格取樣未測到超限穿入。最高水平速度仍有 7.31 m/s，遠端座位步速與腳底接觸待調整。

公開推送先前遭自動審核拒絕，GitHub Actions、正式 Pages、Notion 未更新。後續優先檢查全園遠景幾何與陰影成本。iPhone 與使用者美術驗收待辦。
Chromium SwiftShader 844 × 390，省電管理，合成 123–126 人，15.366 秒 22 幀，1.43 FPS、P95 783.4 ms。無法推論 iPhone 效能。

## 2026-12-25 · 晴灣島 0.4.39 · 固定日光投影

art/coast04 接續 449fcd6。預設維持完整重畫。省電模式加上 ?sunCache=1 可測試固定建物陰影快取，保留動態投影與烘焙 GI。sun-cache.ts、main.ts、tools/sun-cost.py、tools/verify-sun.py。1024 模式增加一個投影目標與每幀拷貝。無新增費用。

npm test 82 項通過。建置、本機 Pages 測試通過。docs/evidence/v0439 保存日夜六組完全一致的 PNG 及九組投影讀回紀錄。120 人同鏡位暖機後，投影三角形由 224628 降至 121692，主畫面維持 252342。需確認 iPhone 上的記憶體、頻寬及實際幀率。

公開推送先前遭自動審核拒絕，遠端 CI、正式 Pages、Notion 未更新。全園美術與使用者驗收待辦。
快取試作版 Chromium SwiftShader 844 × 390，省電管理，合成 121–125 人。15.499 秒 19 幀，平均 1.23 FPS、P95 1766.5 ms。上版 1.43 FPS，遊客數與執行條件不同，無法歸因或推論 iPhone 表現。

同場景交替測量完整重畫及快取各 16 次，主畫面加同步讀回的中位時間為 767.30 與 785.95 ms。此環境沒有加速，預設不啟用。保留獨立試用檔供不同 GPU 驗證。
預設版在另一個 Chromium 測試同時執行時，以 120–124 人量得 0.90 FPS，P95 1783.2 ms，14 幀。此數據受共用 CPU 影響，未達 30 FPS，不能與獨立運行的結果直接比較。

## 2026-12-25 · 晴灣島 0.4.40 · 六種設施模型資料

art/coast04 接續 e5fc61b。art.ts、lod.ts、main.ts 讓飛車同列四節車身共用幾何，保留獨立座位與轉向。六種設施沿用相同剛性頂點合併規則。六種近景的索引與頂點資料合計少 13.32%，遠景少 8.82%。三角形數量不變，非 FPS 改善比例。無新增費用。

npm test 83 項通過，建置及本機 Pages 驗證通過。docs/evidence/v0440 內 15 組相機與時間配對 PNG 均逐位元一致。連續匯入四次後 WebGL 幾何物件 108、109、109、109，貼圖維持 26。下一步改善近景座椅與扶手細節，保留握桿、車身、座位、鏡頭與存檔。待實機效能與全園美術驗收。

先前公開推送遭自動審核拒絕。遠端 CI、正式站及 Notion 尚未更新。

六座設施均通過觸控搭乘、相機移動和返回管理。舊檔儲存重載及漫遊通過。Chromium SwiftShader 百人園區與另一個瀏覽器測試並行時平均 0.53 FPS，單獨量測 126–131 人，平均 1.33 FPS，P95 899.9 ms。尚無 iPhone 30 FPS 證據。

### 2026-12-25 · 晴灣島 0.4.41 座艙候選

art/coast04 基準 af9f753。星環飛車、晨曦之輪、極光塔與星河海盜船改用收腰側板、護墊與帶軸套的握桿。示範園開園後點選設施搭乘。保留現有鏡頭與存檔。近景每席增加 1000 個三角形，六設施模型總批次不變。15 組固定鏡位與 8 張空座實拍見 docs/evidence/v0441。

npm test 84 項全數通過，npm run build 成功，主 JS 仍超過 500 kB。Pages 封包 9 個網站檔案校驗成功，本機子路徑開園、音訊與版本核對通過。四種設施的 844×500 觸控搭乘、鏡頭移動及返回管理通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 125–131 人，15482.6 ms 取樣 23 幀，平均 1.49 FPS，P95 783.3 ms。未達 30 FPS，iPhone 實機待測。

海盜船與摩天輪椅背仍需細修，全園美術待驗收。公開推送未放行，GitHub Actions 與正式站未更新。Notion 待同步。

### 2026-12-25 · 晴灣島 0.4.42 座艙候選

art/coast04 基準 77dd79f。晨曦之輪、極光塔與星河海盜船加上曲面織物頭墊、星芒飾板及椅背肋條。示範園開園後點選設施搭乘。保留現有鏡頭與存檔。近景每席增加 324 個三角形，六設施模型總批次不變。15 組固定鏡位與 8 組空座比較見 docs/evidence/v0442。

npm test 86 項全數通過，npm run build 成功，主 JS 仍超過 500 kB。Pages 封包 9 個網站檔案校驗成功，本機子路徑開園、音訊與版本核對通過。三種設施的 844×500 觸控搭乘、鏡頭移動及返回管理通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–127 人，16166 ms 取樣 22 幀，平均 1.36 FPS，P95 866.7 ms。未達 30 FPS，iPhone 實機待測。

近景乘客、站台與吊艙頂篷仍需評估，全園美術待驗收。公開推送未放行，GitHub Actions 與正式站未更新。Notion 待同步。

### 2026-12-25 · 晴灣島 0.4.43 頂篷候選

art/coast04 基準 1a1f128。晨曦之輪 16 艙換上八瓣頂篷、乳白玻璃燈罩與軸座，修正四根立柱穿出外皮。示範園開園後點選設施搭乘。保留現有鏡頭與存檔。近景每艙增加 944 個三角形，遠景少 30 個，六設施模型總批次不變。15 組固定鏡位與 7 組吊艙比較見 docs/evidence/v0443。

npm test 87 項全數通過，npm run build 成功，主 JS 仍超過 500 kB。Pages 封包 9 個網站檔案校驗成功，本機子路徑開園、音訊與版本核對通過。晨曦之輪的 844×500 觸控搭乘、鏡頭移動及返回管理通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–126 人，15366 ms 取樣 19 幀，平均 1.24 FPS，P95 966.6 ms。未達 30 FPS，iPhone 實機待測。

近景乘客、站台與單艙細節分級仍需評估，全園美術待驗收。公開推送未放行，GitHub Actions 與正式站未更新。Notion 待同步。

### 2026-12-25 · 晴灣島 0.4.44 平台候選

art/coast04 基準 64be326。晨曦之輪登乘平台加上木面、扇形扶手與照明，修正階梯高度及艙底重疊。示範園開園後點選設施搭乘。保留現有鏡頭與存檔。僅剔除主相機外的不透明艙體，保留陰影。13 組剔除對照圖相同，升空鏡位主畫面減少 82800 個三角形。四階與登乘畫面見 docs/evidence/v0444。

npm test 89 項全數通過，npm run build 成功，主 JS 仍超過 500 kB。Pages 封包 9 個網站檔案校驗成功，本機子路徑開園、音訊與版本核對通過。晨曦之輪的 844×500 觸控搭乘、鏡頭移動及返回管理通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–126 人，15216 ms 取樣 17 幀，平均 1.12 FPS，P95 1383.4 ms。未達 30 FPS，iPhone 實機待測。

跨階腳掌與全園俯視成本仍需改善，全園美術待驗收。公開推送未放行，GitHub Actions 與正式站未更新。Notion 待同步。

### 2026-12-25 · 晴灣島 0.4.45 步態候選

art/coast04 基準 c33186c。晨曦之輪上下階改為逐腳支撐，配合分流出口調整步幅，保留原座位與時序。兩種距離共 2592 個取樣，深入超過 5 mm 由 981 次降為 0 次，雙腳離地超過 20 mm 由 1095 次降為 0 次。上、下階各 17 張同鏡位對照及慢放影片見 docs/evidence/v0445。

npm test 91 項全數通過，npm run build 成功，主 JS 仍超過 500 kB。Pages 封包 9 個網站檔案校驗成功，本機子路徑開園、音訊與版本核對通過。晨曦之輪的 844×500 觸控搭乘、鏡頭移動及返回管理通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 124–135 人，15599.4 ms 取樣 24 幀，平均 1.54 FPS，P95 766.6 ms。未達 30 FPS，iPhone 實機待測。

全園俯視成本仍需改善，全園美術待驗收。公開推送未放行，GitHub Actions 與正式站未更新。Notion 待同步。

### 2026-12-26 · 晴灣島 0.4.46 投影候選

art/coast04 基準 78c83c9。固定模型以太陽角度篩選投影面，延伸剛性頂點共用。固定 120 人管理視角三時段投影三角形減少 17.5% 至 18.0%，主畫面保留 250278 個三角形。六張管理畫面與基準相同。1024 與 2048 各九組陰影貼圖讀回均與完整重繪一致。示範園額外預留索引約 1.36 MB。證據見 docs/evidence/v0446。

npm test 92 項全數通過，npm run build 成功，主 JS 仍超過 500 kB。Pages 封包 9 個網站檔案校驗成功，本機子路徑開園、音訊與版本核對通過。六座設施的固定近景、座位視角與三時段全園共 15 張 PNG 與基準相同。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 121–128 人，15316.1 ms 取樣 20 幀，平均 1.31 FPS，P95 850 ms。未達 30 FPS，iPhone 實機待測。

全園俯視成本仍需改善，全園美術待驗收。公開推送未放行，GitHub Actions 與正式站未更新。Notion 待同步。

### 2026-12-26 · 晴灣島 0.4.47 海風雲層候選

art/coast04 基準 d42b818。入口、山嶺及迎光方向可見厚雲的冷色底部、較亮的迎光面及不同風速的薄雲。三個時段各四張與基準相同鏡位對照，另附黃昏 60 秒縮時與極光塔觸控搭乘。證據見 docs/evidence/v0447。保留原光照烘焙、天空噪聲、影子、存檔與遊戲邏輯。

npm test 92 項全數通過，npm run build 成功，主 JS 仍超過 500 kB。Pages 封包 9 個網站檔案校驗成功，本機子路徑開園、音訊與版本核對通過。六座設施固定鏡位與三時段全園共 15 張，三張全園 PNG 與基準相同。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–126 人，15449.5 ms 取樣 20 幀，平均 1.29 FPS，P95 916.7 ms。未達 30 FPS，iPhone 實機待測。

全園俯視成本仍需改善，全園美術待驗收。公開推送未放行，GitHub Actions 與正式站未更新。Notion 待同步。

### 2026-12-26 · 晴灣島 0.4.48 極光塔候選

art/coast04 基準 bf1dc93。極光塔升降台改為中空承載環，增加導向滑靴、踏條、檢修蓋與外緣翼紋。柱燈與塔冠光點對齊實際燈罩。兩種細節等級的活動座椅與平台均通過 4.9 mm 擴張掃掠，1926 組座位矩陣與舊版相同。對照、運轉與 62 個燈位測試紀錄見 docs/evidence/v0448。待處理站台登乘高差與旅客腳部接觸。

npm test 94 項全數通過，npm run build 成功，主 JS 仍超過 500 kB。Pages 封包 9 個網站檔案校驗成功，本機子路徑開園、音訊與版本核對通過。極光塔觸控選取、升高與返回通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 121–129 人，15032.7 ms 取樣 18 幀，平均 1.2 FPS，P95 950.1 ms。未達 30 FPS，iPhone 實機待測。

全園俯視成本仍需改善，全園美術待驗收。公開推送未放行，GitHub Actions 與正式站未更新。Notion 待同步。

### 2026-12-26 · 晴灣島 0.4.49 極光塔候選

art/coast04 基準 8026b36。極光塔新增五階木梯與齊平月台，修正鞋底接觸，分流上下客。36 組測試中乘客中心最小間距超過 60 公分，離站速度峰值約 6.6 m/s，部分座位仍像快跑。1926 組座位矩陣與舊版相同。對照與運轉紀錄見 docs/evidence/v0449。

npm test 97 項全數通過，npm run build 成功，主 JS 仍超過 500 kB。Pages 封包 9 個網站檔案校驗成功，本機子路徑開園、音訊與版本核對通過。極光塔觸控選取、升高與返回通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–126 人，15232.8 ms 取樣 20 幀，平均 1.31 FPS，P95 983.3 ms。未達 30 FPS，iPhone 實機待測。

全園俯視成本仍需改善，全園美術待驗收。公開推送未放行，GitHub Actions 與正式站未更新。Notion 待同步。

### 2026-12-26 · 晴灣島 0.4.50 靜止鏡頭候選

art/coast04 基準 5210bb6。大型固定網格在透視鏡頭靜止後過濾背面，保留完整索引及獨立陰影。120 人同幀主畫面從 251436 降至 234450 個三角形，五組對照 PNG 完全相同。六對讀回中位數 986.35 和 920.95 ms，樣本短且波動大。詳見 docs/evidence/v0450。

npm test 98 項全數通過，npm run build 成功，主 JS 仍超過 500 kB。Pages 封包 9 個網站檔案校驗成功，本機子路徑開園、音訊與版本核對通過。觸控開園、漫遊與返回通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–127 人，15266.1 ms 取樣 18 幀，平均 1.18 FPS，P95 983.3 ms。未達 30 FPS，iPhone 實機待測。

動態樣本低於上版的 1.31 FPS，原因待查。全園俯視成本仍需改善，全園美術待驗收。公開推送未放行，GitHub Actions 與正式站未更新。Notion 待同步。

### 2026-12-26 · 晴灣島 0.4.51 星紋門廊候選

art/coast04 基準 13e18ce。重製 38 跨入口圍牆與柱燈，補上拱門接縫，使用雙層細節與視錐剔除。主畫面入口增加 700 個三角形，沿牆增加 8142 個，遠景減少 100 個。八組同鏡位與日夜比較見 docs/evidence/v0451。

npm test 99 項全數通過，npm run build 成功，主 JS 仍超過 500 kB。Pages 封包 9 個網站檔案校驗成功，本機子路徑開園、音訊與版本核對通過。觸控開園、漫遊與返回通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–126 人，15932.7 ms 取樣 17 幀，平均 1.07 FPS，P95 1116.6 ms。未達 30 FPS，iPhone 實機待測。

上版同環境為 1.18 FPS，兩版皆未達目標。全園俯視成本仍需改善，全園美術待驗收。公開推送未放行，GitHub Actions 與正式站未更新。Notion 待同步。

### 2026-12-26 · 晴灣島 0.4.52 羅盤步道候選

art/coast04 基準 9a71e49。入口鋪面加入八角羅盤、菱形嵌邊和斜切路緣。鋪面銜接園內步道並隨地形更新，漫遊鏡頭直接取樣地面。新增 140 個三角形，十個同鏡位的主畫面繪製次數均維持原值。整地、復原及新舊對照見 docs/evidence/v0452。

npm test 100 項全數通過，npm run build 成功，主 JS 仍超過 500 kB。Pages 封包 9 個網站檔案校驗成功，本機子路徑開園、音訊與版本核對通過。觸控開園、漫遊、穿過拱門與返回通過。自由漫遊時將返回鍵移至右下角以免遮住羅盤。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–126 人，15532.7 ms 取樣 19 幀，平均 1.22 FPS，P95 1050 ms。未達 30 FPS，iPhone 實機待測。

上版同環境為 1.07 FPS，兩版皆未達目標。全園俯視成本仍需改善，全園美術待驗收。公開推送未放行，GitHub Actions 與正式站未更新。Notion 待同步。

### 2026-12-26 · 晴灣島 0.4.53 花磚大道候選

art/coast04 基準 0d869dc。道路外側新增深藍嵌邊，依相鄰路格延伸，交會處有八角星，連片廣場內部保留石材。主畫面十一組鏡位的三角形數和繪製次數維持原值。包含拆除、復原和讀檔的圖像與測試見 docs/evidence/v0453。

npm test 101 項全數通過，npm run build 成功，主 JS 仍超過 500 kB。Pages 封包 9 個網站檔案校驗成功，本機子路徑開園、音訊與版本核對通過。觸控開園、漫遊、穿過拱門與返回通過。新局鋪路、拆除、復原及讀檔檢查通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 121–128 人，15716.1 ms 取樣 18 幀，平均 1.15 FPS，P95 1116.7 ms。未達 30 FPS，iPhone 實機待測。

本次 JS heap 約 97 MB，上版約 60 MB，差異原因待查。上版同環境為 1.22 FPS，兩版皆未達目標。全園俯視成本仍需改善，全園美術待驗收。公開推送未放行，GitHub Actions 與正式站未更新。Notion 待同步。

### 2026-12-26 · 晴灣島 0.4.54 道路編輯候選

art/coast04 基準 80a0147。鋪拆道路時保留設施及植被，重用道路實例緩衝區。120 名遊客固定時間場景共 30 次操作，同步處理時間中位數 790.1 → 3.0 毫秒，不含繪製。載入與首次鋪路兩組 PNG 和 0.4.53 完全一致。詳見 docs/evidence/v0454。

npm test 102 項全數通過，npm run build 成功，主 JS 仍超過 500 kB。Pages 封包 9 個網站檔案校驗成功，本機子路徑開園、音訊與版本核對通過。觸控開園、漫遊、穿過拱門與返回通過。新局鋪路、拆除、復原及讀檔檢查通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–127 人，15166 ms 取樣 19 幀，平均 1.25 FPS，P95 1500 ms。未達 30 FPS，iPhone 實機待測。

三版對照未重現持續多占 37 MB 的情況，先前單次差異原因仍待確認。上版同環境為 1.15 FPS。全園俯視成本仍需改善，全園美術待驗收。公開推送未放行，GitHub Actions 與正式站未更新。Notion 待同步。

### 2026-12-26 · 晴灣島 0.4.55 施工預覽候選

art/coast04 基準 4929cda。花磚步道施工時直接顯示完工嵌邊和羅盤花磚。重疊或取消時恢復已建路面，遊客路網在確認後更新。同鏡位對照與觸控回歸見 docs/evidence/v0455。

npm test 103 項全數通過，npm run build 成功，主 JS 仍超過 500 kB。Pages 封包 9 個網站檔案校驗成功，本機子路徑開園、音訊與版本核對通過。觸控開園、漫遊、穿過拱門與返回通過。新局鋪路、拆除、復原及讀檔檢查通過。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 122–130 人，15832.7 ms 取樣 19 幀，平均 1.2 FPS，P95 950 ms。未達 30 FPS，iPhone 實機待測。

上版同環境為 1.25 FPS。軟體渲染未達目標，手機實測及全園美術待驗收。公開推送未放行，GitHub Actions 與正式站未更新。Notion 待同步。

### 2026-12-26 · 晴灣島 0.4.56 固定鏡頭效能候選

art/coast04 基準 32c3541。固定鏡位的重複擺設只略過所有實例均背向鏡頭的三角形。轉動鏡頭、調整視窗或切換實例時先使用完整索引。參見 docs/evidence/v0456。

npm test 104 項全數通過，npm run build 成功，主 JS 仍超過 500 kB。Pages 封包 9 個網站檔案校驗成功，本機子路徑開園、音訊與版本核對通過。觸控開園、漫遊、穿過拱門與返回通過。固定百人場景逐像素核對四組畫面。Chromium 156、SwiftShader、844×390 觸控模擬，省電管理模式 126–131 人，15549.4 ms 取樣 21 幀，平均 1.35 FPS，P95 883.3 ms。僅代表軟體渲染，GPU 硬體與 iPhone 實機待測。

上版同環境為 1.20 FPS。軟體渲染未達目標，手機實測及全園美術待驗收。已取得候選版發布授權，正式站待核對。Notion 待同步。

### 2026-12-26 · 夢境樂園 0.4.56 公開試玩候選

[試玩](https://lucypigr.github.io/Dollar-coaster/) · [網站成品 5bcea0f](https://github.com/Lucypigr/Dollar-coaster/commit/5bcea0fc51dacda6f2560adce9bbb75dae091637) · [部署成功](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51824989001) · [正式站驗證成功](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51825096561)。

工程基準 3023f74 保留 0.4.54 的道路編輯改善、0.4.55 的相連花磚預覽，新增固定鏡頭下的重複擺設背面篩選。104 項本機測試通過，建置與模型預算檢查成功。主 JS 超過 500 kB。正式站驗證腳本 280aab8 核對 revision.txt、9 個檔案 SHA-256，再以 Chrome 159 觸控模擬開園、音效和選單版本，HTTP 200，頁面錯誤 0。Actions 提示部分第三方動作使用 Node 20 宣告，平台已改用 Node 24 執行。

Blender 4.3.2 隔離重製的石拱門、間接光貼圖與 HDR 三檔雜湊完全相同。日暮夜三組開關與四組幾何對照見 docs/evidence/v0456。固定 120 人日間主畫面三角形 238504 → 228954，兩組像素一致，尚未證明幀率提升。SwiftShader 軟體渲染 126–131 人平均 1.35 FPS。硬體 GPU、iPhone 實機、全園 Q4 主觀美術待驗收。觸控模擬已核對搖桿放開與取消。下一步檢查設施動態和人群節奏。美術保護見 AGENTS.md 與 docs/ART_BASELINE.md。

## 2026-12-26 · 0.4.58 正式發布與基準封存

承接使用者於 iPhone 認可的 0.4.56。保留 0.4.54 與歷次成果。僅調整 main.ts 和 resolution.ts 的遠景取樣與選單，維持預設畫質、玩法及存檔。AGENTS.md 強制保護模型、共用材質、固定拱門間接光烘焙與視覺規格，新增設施須達到或高於基準。詳見 art/stable 的 docs/ART_BASELINE.md、docs/QUALITY.md 和 docs/evidence/v0458。

Node 24 執行 npm test（105/105）、npm run build、node tools/budget.mjs 和 sha256sum -c docs/ART_0456.sha256（51/51）通過。[工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51827338706)與 [Pages 發布 af08299](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51827587197) 成功。[正式站驗證 75cc2cf](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51827667381) 通過九檔雜湊、開園、音訊操作與版本檢查。清晰模式可能增加耗電，未做新版本實機測速。本次目標至此結束，未啟動後續里程碑。

## 2026-12-26 · 0.5.0-rc1 自由飛車候選

從 0.4.58 接續星環飛車，四組起始設計，支援手繪閉合、局部曲線與側傾、動力與煞車、立體淨空、預算、撤銷重做、藍圖與試車。試乘顯示速度、近似 G 值與路段，營業反映偏好與回饋。沿用舊母版，維持另五種設施及 v1 讀取。查閱 Notion 第 11 章的自製工具和碰撞項目，採用直接預覽、復原、空間分格與簡化包絡，沿用 Three.js，無新增費用。111 項測試與建置通過，詳見 docs/QUALITY.md。候選待真機驗收，未部署。

2026-12-26 · fe23555 補驗舊版 120 人合成存檔的正常匯入、重載及損壞資料保護。證據見 docs/evidence/v050/legacy。遊戲及發布狀態不變。

## 2026-12-26 · 0.5.0-rc1 已發布供實機試玩

[正式入口](https://lucypigr.github.io/Dollar-coaster/) 使用工程 fe23555（補驗 7bd5a9f）對應的九檔原包。[部署 55b6f3f](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51837754823) 通過。保留 rc1 版本標記供辨識，尚未取得這版 iPhone 實測結果。上一版站點在 1ad6354。

使用者已授權本次及後續進度，完成回歸後直接走既有免費 GitHub Pages 流程。工程在 art/stable，main 僅存成品及發布資料。先核對來源和候選檔，推送 site 與 SHA256SUMS，等部署成功再推送 checks/live.py 的版本更新或觸發驗證流程，核對線上 revision.txt、九檔雜湊與玩家入口。後續如有暫停或限制，依最新指示辦理。

舊 v1 可讀，新格式不能回讀至 0.4.58。舊玩家可在選單先匯出 JSON。試玩可選沙盒新局，從「＋ 建造 → 星環飛車 → 自由軌道工坊」選擇雙灣交錯，確認後點「親乘試車」。實機待確認拖曳、乘坐舒適度及百人效能。

[正式站驗證 e9f7735](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51837828346) 通過。Chrome 159 軟體渲染，HTTP 200，revision.txt 為 55b6f3f，九檔 SHA-256 相符。觸控開園、音訊、選單版本、沙盒建造雙灣交錯、親乘試車起始顯示第 1 段 0 km/h、1.00 G，無頁面錯誤。完整運行與回站另見工程 docs/evidence/v050。

## 2026-12-26 · 0.5.1 星環飛車

修正相鄰長短弦造成第 15 段切線反轉。採單位弦方向加權與三維外接圓半徑，另檢查取樣間距。工坊適配四模板，新增一鍵平滑、左右轉與升降。雷霆俯衝預設保留可見煞車。急彎、失速與淨空風險可保存、空車預演及再次確認後載客。實作事件現場車廂、輪組、旅客、火花和可關閉音效、疏散、賠償、聲望、維修與存讀檔。未新增依賴、外部資產或費用。

Chromium 156 觸控模擬種子 7 正常回站 8 人，種子 6 第 8 段脫軌、傷 2 人、賠 $824、聲望 78。中斷重載無二次扣款，派工改軌後恢復營收。詳見 docs/evidence/v051 及 docs/QUALITY.md。
## 2026-12-26 · 夢境樂園 0.5.1 已發布

[正式入口](https://lucypigr.github.io/Dollar-coaster/) · [工程 art/stable b5accff](https://github.com/Lucypigr/Dollar-coaster/commit/b5accff) · [證據與操作](https://github.com/Lucypigr/Dollar-coaster/tree/b5accff/docs/evidence/v051) · [脫軌短片](https://github.com/Lucypigr/Dollar-coaster/blob/b5accff/docs/evidence/v051/incident-mobile/incident.mp4)

[工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51842728314) 116/116 與建置通過。[main 部署 39f7351](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51842852720) 及 [正式站核對 1781899](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51842935932) 成功。HTTP 200、revision.txt、九檔雜湊正確。Chrome 159 觸控模擬開園、音訊按鈕、沙盒工坊、雙灣交錯與試車起始儀表均正常，無頁面錯誤。後續文件提交不變更成品。

## 2026-12-26 · 0.5.2 逐段建造與專業編輯

pieces.ts、sketch.ts、main.ts 共用節點，新增八模組、即時預覽、接軌、區間平滑與動力、負荷熱圖、恐懼及低負荷時間。flight.ts 將滑行重力與馬達上限分離。sim.ts 失速沿軌回退鎖止，舊事故沿用原始取樣。第一人稱加入有限幅度的慣性偏移，傷者依座位落地與疏散。沿用原模型、音效、光照及營運流程，NT$0。

自動測試 121/121。手機模擬完成雙模式建造與營運。雷霆俯衝取消煞車的峰值由 3.415 G 增至 3.603 G。舊 14 m 急停案例現在預測脫軌，改以 13 m 驗急停，另以舊 14 m 事故驗跨版保存。種子 11 正常回站 8 人，種子 10 脫軌、傷 4 人、賠 $1184、聲望 74。重讀無重複扣款，疏散、維修、改軌、重開成功。見 docs/evidence/v052。
## 2026-12-26 · 夢境樂園 0.5.2 已發布

[正式入口](https://lucypigr.github.io/Dollar-coaster/) · [工程 art/stable 5bbd151](https://github.com/Lucypigr/Dollar-coaster/commit/5bbd151) · [驗證證據](https://github.com/Lucypigr/Dollar-coaster/tree/art/stable/docs/evidence/v052) · [脫軌與疏散短片](https://github.com/Lucypigr/Dollar-coaster/blob/5bbd151/docs/evidence/v052/incident-mobile/incident.mp4)

[工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51846746762) 121/121 與建置通過。[main 部署 50186e9](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51846910120) 及 [正式站驗證 3d8c38d](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51846977394) 成功。HTTP 200、revision.txt 及九檔 SHA-256 正確。Chrome 159 觸控模擬開園、音訊按鈕、沙盒雙灣交錯、兩模式互切及試車起始儀表成功，安全 100、刺激 56、舒適 65，頁面錯誤為零。後續文件與證據提交不改動成品。
## 2026-12-26 · 0.5.3 專業編輯即時 3D 施工

基準 art/stable f65cfd9、main d0d17bc，沿用 Three.js 0.180.0 和原存檔。從「星環飛車 → 自由軌道工坊 → 專業編輯 → 從月台開始」進入。點選模組、調整滑桿、放置後繼續延伸，點實體軌道修改。「起伏 → 環形 → 自動接軌」可在經營新局 (0,20) 重現試車。施工、確認和取消共用原節點資料，未增加存檔欄位或付費服務。

art.ts 共用 trackAssembly，flight.ts 支援開放曲線，construction.ts 快取施工段與材質。main.ts 和 sketch.ts 負責觸控選段、風險和舊模型還原。閉合前預警屬幾何估算，閉合後使用正式物理及全線支架。保留 0.5.2 危險營運確認和事故後果。

本機 npm test 124/124、npm run build 通過。手機尺寸觸控、桌面、雙模式、危險營運與維修、固定四鏡位及施工效能見 [證據](https://github.com/Lucypigr/Dollar-coaster/tree/art/stable/docs/evidence/v053)。軟體渲染錄影經時間壓縮。未測本版硬體 GPU 或 iPhone，保留現有畫質及效能預算。無下一階段開發。

## 2026-12-26 · 0.5.3 專業模式即時 3D 軌道已發布

[正式入口](https://lucypigr.github.io/Dollar-coaster/) · [工程 5b6b5f9](https://github.com/Lucypigr/Dollar-coaster/commit/5b6b5f9) · [施工截圖](https://github.com/Lucypigr/Dollar-coaster/tree/5b6b5f9/docs/evidence/v053/work) · [觸控錄影](https://github.com/Lucypigr/Dollar-coaster/blob/5b6b5f9/docs/evidence/v053/work/touch.mp4)

[工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51897172917) 124/124 及建置成功。[main 部署 6976e08](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51897347839) 與 [正式驗證 11acba4](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51897425860) 成功。正式站 revision.txt、九檔 SHA-256、手機尺寸 Chrome 觸控放置、雙模式與親乘試車通過。後續日誌提交不改變網站產物。

封裝版已重載沙盒。0.4.58 舊檔匯入與讀回保留 125 個物件和 120 位遊客，拒絕異常月台後原檔仍完整。

## 2026-12-26 · 0.5.4 假人試車與列車事故

工程基準 art/stable 2b93146、main 336dabb，延續 0.5.3 的即時建造、雙模式與存檔。星環飛車完成自訂軌道後，按「開始試車 → 觀察列車」查看假人，或選「親乘試車」。乘坐中可返回管理。翻覆停止後可重試。從 (0,20) 經營新局用起伏、環形、自動接軌驗證正常完乘。危險路線仍須試車並確認營運。

flight.ts 將卡坡和局部負荷分開。sim.ts 與 dynamics.ts 移除按分數抽籤，依滑行能量、車身掃掠和導輪負荷累積交接 Rapier。art.ts、incident.ts 和 main.ts 以實際剛體驅動四車、八具受約束假人、鏡頭和撞擊提示。試車無遊客賠償。實際營運第 8 段脫軌，2 秒讀回後繼續，8.4 秒停穩，8 人受傷、賠償 $1904 一次，疏散維修改軌後恢復營業。存檔沿用 v1。載入中的新事故依已過秒數重演求解，舊版已結算事件保留原帳務。

本機 Node 24 測試 127/127、建置成功，Chromium 觸控錄影與 [完整證據](https://github.com/Lucypigr/Dollar-coaster/tree/art/stable/docs/evidence/v054) 已保存。依 Notion 第 11 章與碰撞代理條目評估後採用 Apache-2.0 Rapier JS/WASM 0.19.3，鎖檔固定，網站和單檔含授權，無新增費用。Vite 目標 ES2022，打包 JS gzip 約 1.12 MB。保留 0.5.3 美術與 GI。

未收到原始起伏存檔，重現的是同類失速誤判。碰撞代理和傷害分級限於遊戲用途，假人由座椅約束，未實作兩列車互撞。未驗證 iPhone、硬體 GPU 或真機音訊。驗收設備時優先看初次載入與首次脫軌的尖峰，勿以軟體渲染估算真機速度。

## 2026-12-26 · 夢境樂園 0.5.4 假人試車已發布

[試玩](https://lucypigr.github.io/Dollar-coaster/) · [工程 1f35a05](https://github.com/Lucypigr/Dollar-coaster/commit/1f35a05) · [五段錄影及實測](https://github.com/Lucypigr/Dollar-coaster/tree/1f35a05/docs/evidence/v054) · [第一人稱事故](https://github.com/Lucypigr/Dollar-coaster/blob/1f35a05/docs/evidence/v054/movies/release-cab.mp4)

[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51906481652) 127/127 與建置成功。[main 部署 115a1d3](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51906644348) 及 [正式驗證 252cd67](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51906750178) 成功。正式站版本、10 檔 SHA-256、Chrome 觸控放置、雙模式切換及進入親乘試車通過。完整事故與到站測試見本機 Chromium 證據。舊檔保留 125 個物件、120 人，損壞匯入未覆寫。後續交接提交未變動網站。
## 2026-12-26 · 0.5.5 大型自由飛車

接續 art/stable fe5370b。沙盒在 (0,20) 建星環飛車，進自由軌道工坊選「長灣縱走」與「車站與配色」，第 4 段可試短接軌或 8 m 缺口。經營及舊園從建造圖鑑免費擴建。保留 v1 讀取與 0.5.4 雙模式、物理和警告後營運。新檔向舊版回退前請用原檔備份。

npm test 133/133、建置、手機觸控模擬、舊檔、同鏡頭對照和售票事故回歸通過。[步驟、MP4 與量測](evidence/v055/README.md)。發布前已核對 dist 雜湊，硬體 GPU、iPhone 仍待實機。後續影片直接交付 MP4，維持 NT$0。

## 2026-12-26 · 夢境樂園 0.5.5 已發布

[正式試玩](https://lucypigr.github.io/Dollar-coaster/) · [工程 3c2573b](https://github.com/Lucypigr/Dollar-coaster/commit/3c2573b0b73ba609bc69108bf2fd7f8d0b4ada98) · [Pages 5a5feb8](https://github.com/Lucypigr/Dollar-coaster/commit/5a5feb86f8bc32026ec5046fc2c95de9d241c823)

沙盒新局擴至 180 × 180 m。舊園可免費擴建。月台放在 (0,20)，從自由軌道工坊選「長灣縱走」。可改閘口、四組雙色與出段推進，專業模式可設定缺口。試車先看警告，再自行決定是否營運。已驗證短缺口接續、長缺口碰撞、售票、事故讀檔與維修。保留既有 v1 資料，新版存檔請勿交給舊版程式覆寫。

[工程回歸](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51920508703) 133/133 與建置通過。[部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51920632160) 完成。[正式站檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51920715659) 核對 13 檔 SHA-256、HTTP 200、Chrome 159 觸控雙模式、親乘入口、三支 MP4 解碼播放，無頁面錯誤。檢查提交 eb2929d 不改遊戲。舊版 120 人園區、4 個視角及 298 物件擴建場景證據保存在 art/stable 的 docs/evidence/v055。實機與硬體 GPU 待測，費用 NT$0。本階段結束。

直接播放 [長線縮時](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.5-long.mp4) · [斷軌前排](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.5-gap.mp4) · [載客脫軌](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.5-impact.mp4)

## 2026-12-26 · 0.5.6 遊客的一天

從 01e127f 接續。開園後拉近點選遊客看需求和想法。life.ts、sim.ts 整合個人效用評分、記憶、分時決策、快取路網、局部避讓、朋友、排隊及完成服務扣款。沿用既有角色與 Web Audio，在 crowd.ts、expressions.ts、main.ts 加入餐飲、社交、乘坐及暈眩反應。保留夢境樂園 v1、雙模式、180 m 擴建與事故。參考 Notion 需求記憶、Utility AI 與群體導航，沿用現成格網，沒有新增外部模型、API 或費用。

工程 art/stable 的 docs/evidence/v056 保存回歸、錄影及限制。npm test 141/141、建置、手機觸控模擬、付費事故復原及正式 ZIP 通過。兩園峰值 155，重疊下降，CPU 模擬成本及門口尖峰上升。SwiftShader 不能代表 iPhone，本版真機及硬體 GPU 尚待驗證。舊版 120 人存檔匯入、重載與損壞資料拒絕已驗證。

[試玩](https://lucypigr.github.io/Dollar-coaster/) · [直接看 63 秒 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.6-life.mp4) · [工程 0371648](https://github.com/Lucypigr/Dollar-coaster/commit/0371648f269ba574006264a2f359fb688fa032c2) · [正式 cde1d92](https://github.com/Lucypigr/Dollar-coaster/commit/cde1d9287ed753e9b8a26410c810d1b4d9bd8144)

[工程回歸](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51969174489)、[部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51969334643)、[正式站驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51969420452) 通過。驗證提交 1a520e8，HTTP 200、22 個檔案 SHA-256、Chrome 159 觸控開園、雙模式、親乘試車與九支 MP4 開始播放，無頁面錯誤。本階段結束。

## 2026-12-27 · 0.5.7 步道與廣場人流

由 art/stable 200ecf6 接續。同一份 0.5.6 存檔重現 52 人、零排隊仍排長列。開園看入口至第一個十字路口，拉近點遊客或點「漫遊」觀察。flow.ts、sim.ts、life.ts 依路寬、反向人流、排隊與擁擠決定路線，輪換入園位置、提前避讓、靠邊交談，受阻改道。spacing.ts 與 main.ts 使用模擬位置插值。步道編輯保護既有遊客到出口的通路。

工程 docs/evidence/v057 保留同檔 52、100、155 人比較及錄影。預設園 52 人起跑後 60 秒，入口較擠半側平均 15.19 → 6.11 人，往園內通過路口的不同遊客 89 → 95 人。三組長測達 155 人並正常閉園。仍有短暫近距離及個別遊客等待，廣場種子 7303 最長低位移 12.4 秒後恢復。npm test 147/147，正式建置與 ZIP 操作通過。舊有 v1、素材及省電預設保留。iPhone 與硬體 GPU 仍待驗收，費用 NT$0。

[正式試玩](https://lucypigr.github.io/Dollar-coaster/) · [直式對照](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.7-compare.mp4) · [第一人稱](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.7-street.mp4) · [廣場](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.7-square.mp4)

工程 [8f781a6](https://github.com/Lucypigr/Dollar-coaster/commit/8f781a6a842c0d5a0e2a6fd9303b32fca987ba32) [回歸通過](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51978067275)。[部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51978249619) 為 [77c11fd](https://github.com/Lucypigr/Dollar-coaster/commit/77c11fda06afba882d9fc4f63c8370b8d69a8e16)。[線上驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51978343611) 9877c2e 通過 HTTP 200、版本 0.5.7、27 個 SHA-256、Chrome 159 觸控開園、雙模式、親乘與五支 MP4 解碼，無頁面錯誤。另驗證 0.4.58 的 120 名遊客存讀及損壞資料保護。保留真機驗收與零星受阻案例。
## 2026-12-27 · 0.5.8 遊客大腦與人流

延續 art/stable f2ac6a0。開園在入口十字路口觀察分流，點遊客看需求、同行、會合與回收，點「漫遊」近看步態。fields.ts、flow.ts 共用擁擠與速度加權勢場。brain.ts、life.ts 處理家庭朋友、行程、路肩觀景和回收，crowd.ts、main.ts 依位移調整步態及漫遊碰撞。保留 v1、既有設施、正式美術與光照。NT$0。

同檔 52 人零排隊，4 秒後入口左 12 右 11。120 秒低位移樣本 4/31924 → 2/32961，完成服務 168 → 155。100、155 及模擬 220 人測試閉園後皆離園。仍有個別路口等候與服務量下降。153 項測試通過，正式建置成功。請依 art/stable 的 docs/evidence/v058/README.md 重現，先查內角與等候區，不擴大美術修改。新版 iPhone 與硬體 GPU 尚待驗收。

[正式遊戲](https://lucypigr.github.io/Dollar-coaster/) · [連續 65 秒 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.8-park.mp4) · [拍照](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.8-photo.mp4) · [投杯](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.8-toss.mp4)

[工程 97fabd8](https://github.com/Lucypigr/Dollar-coaster/commit/97fabd833e606b4d4e3b8f8baff827fdd0e78065) [回歸通過](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51996180539)。[部署 8ff26b1](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51996682712)，[線上驗證 57f58f0](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51996758929) 核對 30 個 SHA-256、HTTP 200、0.5.8、Chrome 159 觸控開園、自由軌道雙模式、親乘及三段 MP4 解碼，無頁面錯誤。0.4.58 舊檔與損壞資料保護通過。影片第 44 秒進入漫遊，3 fps 取樣，實際錄影時間軸 1 倍速。近距離仍有背影遮擋。

## 2026-12-27 · 0.5.9 人群永久規範與設施介面

基準 art/stable 1548e07。新增 [共用架構與範例](CROWD_ARCHITECTURE.md)，AGENTS.md 規定後續擴充使用同一套訪客、導航、交易與動畫。允許憑對照結果替換技術。facilities.ts 註冊 14 個既有類型，保留 ID、v1、營運與正式素材。新商店和表演僅有隔離測試，尚無新模型或建造入口。

從選單匯入 docs/crowd-scenes 的測試檔，點人或漫遊檢查。Node 24 執行 npm test 共 166 項通過，npm run build 通過。六組同檔 60 秒行為統計一致，重錄 65 秒影片與 0.5.8 相同。正式 ZIP 觸控建造、自由軌道試車和存讀、0.4.58 的 120 人舊檔及錯誤匯入保護均通過。保留最長 10.6 秒個別低位移、第一人稱短暫遮擋和 iPhone 實機待驗。下次擴充先照架構文件接線、替新內容補測再做同機對照。無新增費用。

[0.5.9 正式遊戲](https://lucypigr.github.io/Dollar-coaster/) · [實測 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.9-park.mp4) · [工程 a16c572](https://github.com/Lucypigr/Dollar-coaster/commit/a16c572582f622182f8b8e18b627236cc1bdf1e3) · [166 項測試](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52057211895)

[Pages 部署 69f1da8](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52057389827) 及 [線上驗證 0b58538](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52057488918) 通過。核對 31 個檔案雜湊、HTTP 200、版本 0.5.9、開園、自由軌道雙模式、親乘及三個 MP4 解碼，無頁面錯誤。後續日誌提交不改動部署產物。
