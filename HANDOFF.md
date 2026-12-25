# 晴灣島 0.4.1 本機美術候選

art/coast04 以 57066ef 為基準，兩項模式皆關。0.3 正式部署 ee83dd9，main 後續紀錄 5dd868b。0.4 尚未授權正式發布。自動審核拒絕公開推送，待確認可公開的網站、素材、測試、紀錄及流程範圍。review04 的 a01868f 是過期草稿，勿直接推送。取得授權後須重新核對遠端與最新版 web.sha256，重建獨立候選分支內容，不含開發母版。

0.4.1 以 ef9a677 為比較基準。先讀 docs/ART.md、docs/QUALITY.md、docs/evidence/v041。進入示範園選月桂木馬或潮汐飛椅搭乘。用 python tools/sunline.py ../Dreamscape-0.4.1-gallery.html --041 重建對照頁。以 node tools/fixture.mjs > ../Sunline-120.json 產生測試檔。保留木馬跨坐、肩袖截面、遠距離坐姿、支柱與每座支臂的對齊，保留 v1 存檔。0.4 歷史證據在 v04。

最終封裝在雲端 125–128 人平均 1.15 FPS，157 次繪製。支臂調整前 147 次。下一輪從旋轉組件的繪製呼叫分布著手，評估同相位頂梁與會場屋架合批，不改各座位置或動畫。另需檢查車站、樹冠、乘客握持及夜間受光。手機硬體驗證、公開候選授權、GitHub CI 和最終主觀美術驗收未完成。未定位 Notion 專案頁。勿將尚未通過的美術候選部署至 main。

用 Node 24 執行 npm ci、npm test、npm run build。npm run dev 後由首頁進示範園。Chromium、Python Playwright 就緒時執行 python tools/browser.py 與 python tools/mobile.py，畫面輸出在 /tmp。硬體不足時軟體渲染耗時較長。

已接入 6 種設施、遊客、建造、試車、財務、維修、鏡頭及版本 1 存檔。詳見 docs/SPEC.md、ASSET_CREDITS.md。不可重編存檔 ID 或用示範園取代空地流程。
下一步依品質紀錄擴測。尚欠實機、複雜軌道的連續碰撞驗證、上下客過渡、近景細節及效能驗收。未找到同名 Notion 專案頁，不將開發紀錄寫入共用技術庫。

桌面完整操作及手機尺寸數據見 docs/QUALITY.md。已補測合法擴建及讀檔。工作區本地 work，預定遠端 dreamscape/park-v01。公開推送待使用者明示同意，禁止繞過自動審核。WebKit 下載被環境拒絕。離線封裝執行 python tools/offline.py ../Dreamscape.html。

## 0.2 本機候選

4dd054a 完成雙出口、可增刪節點、實際派車與乘坐同步。後續加入近景人物關節、服務座位與摩天輪吊艙視野調整。舊檔基準為 0da9ced 合成測試檔。執行 python tools/recovery.py、python tools/rides.py 與 python tools/mobile.py，使用同一個開發伺服器並依序測量。執行 python tools/gallery.py ../Dreamscape-gallery.html 可再生成圖集。保留 0.1 產物可獨立回退。
下一步比對 Safari 真機幀時間、遮擋與各分流方向，補足上車及下車步行。尚未取得公開推送授權，未改 main。

## 0.3 本機候選

已補乘降與逐艙對位，付費批次上下車各增加 4 至 6 秒。保留舊檔無 batch 的計時語意。勿將試車、空車與付費乘客重複計費。詳見 docs/QUALITY.md。保留前版產物。
執行 npm test、npm run build，再開啟 127.0.0.1:5173 開發伺服器，依序執行 python tools/boarding.py 及 python tools/rides.py。使用 python tools/offline.py ../Dreamscape-0.3.html 封裝，再以 python tools/measure.py ../Dreamscape-0.3.html 驗證。
待取得公開候選分支授權及實機。用 Safari 進入百人示範園，選「☰ → 本機效能 → 開始量測」，前景執行 15 秒再開面板匯出。保留裝置型號、系統版本及 JSON。接著定位瓶頸，補驗完整建造流程、近景乘降、軌道與正式美術。尚未同步遠端及 Notion。

## 2026-12-25 · GitHub Pages 首次部署

Lucypigr/Dollar-coaster main 的 [ee83dd9](https://github.com/Lucypigr/Dollar-coaster/commit/ee83dd971fe6d3d42a0f366d58a081c6255079aa) 包含網站成品和發布流程。[Actions 51739995452](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51739995452) 已核對 9 個檔案。首次建立 Pages 時 GitHub 回報 Resource not accessible by integration，未上傳或部署。本機 Chromium 844×390 觸控模擬已驗證 /Dollar-coaster/ 子路徑、開園、音效資源與 0.3 選單。

管理員啟用 GitHub Actions 後，[第 2 次部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51739995452/attempts/2) 成功。[正式站](https://lucypigr.github.io/Dollar-coaster/) 回傳 HTTP 200，revision.txt 對應 ee83dd971fe6d3d42a0f366d58a081c6255079aa。後續提交 27629c8 僅新增驗證流程。[正式站驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51744425708) 已核對 9 個檔案的 SHA-256。Chrome 159 於 844×390 觸控模擬開園，點選音效並開啟 0.3 選單，無頁面或資源錯誤。尚未測試 iPhone Safari 實機。日誌更新不觸發重新部署。
