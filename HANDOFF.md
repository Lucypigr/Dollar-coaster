# 晴灣島 0.1 開發候選

基準 140b55d，候選分支 dreamscape/park-v01。兩項模式皆關。尚未獲准合併及正式發布。

用 Node 24 執行 npm ci、npm test、npm run build。npm run dev 後由首頁進示範園。Chromium、Python Playwright 就緒時執行 python tools/browser.py 與 python tools/mobile.py，畫面輸出在 /tmp。硬體不足時軟體渲染耗時較長。

已接入 6 種設施、遊客、建造、試車、財務、維修、鏡頭及版本 1 存檔。詳見 docs/SPEC.md、ASSET_CREDITS.md。不可重編存檔 ID 或用示範園取代空地流程。
下一步依品質紀錄擴測。尚欠實機、複雜軌道的連續碰撞驗證、上下客過渡、近景細節及效能驗收。未找到同名 Notion 專案頁，不將開發紀錄寫入共用技術庫。

桌面完整操作及手機尺寸數據見 docs/QUALITY.md。已補測合法擴建及讀檔。工作區本地 work，預定遠端 dreamscape/park-v01。公開推送待使用者明示同意，禁止繞過自動審核。WebKit 下載被環境拒絕。離線封裝執行 python tools/offline.py ../Dreamscape.html。
