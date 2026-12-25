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
