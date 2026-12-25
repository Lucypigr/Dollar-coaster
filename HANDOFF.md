# 2026-12-26 · 0.5.0-rc1 已發布供實機試玩

[正式入口](https://lucypigr.github.io/Dollar-coaster/) 使用工程 fe23555（補驗 7bd5a9f）對應的九檔原包。[部署 55b6f3f](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51837754823) 通過。保留 rc1 版本標記供辨識，尚未取得這版 iPhone 實測結果。上一版站點在 1ad6354。

使用者已授權本次及後續進度，完成回歸後直接走既有免費 GitHub Pages 流程。工程在 art/stable，main 僅存成品及發布資料。先核對來源和候選檔，推送 site 與 SHA256SUMS，等部署成功再推送 checks/live.py 的版本更新或觸發驗證流程，核對線上 revision.txt、九檔雜湊與玩家入口。後續如有暫停或限制，依最新指示辦理。

舊 v1 可讀，新格式不能回讀至 0.4.58。舊玩家可在選單先匯出 JSON。試玩可選沙盒新局，從「＋ 建造 → 星環飛車 → 自由軌道工坊」選擇雙灣交錯，確認後點「親乘試車」。實機待確認拖曳、乘坐舒適度及百人效能。

[正式站驗證 e9f7735](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51837828346) 通過。Chrome 159 軟體渲染，HTTP 200，revision.txt 為 55b6f3f，九檔 SHA-256 相符。觸控開園、音訊、選單版本、沙盒建造雙灣交錯、親乘試車起始顯示第 1 段 0 km/h、1.00 G，無頁面錯誤。完整運行與回站另見工程 docs/evidence/v050。

# 晴灣島 0.4.58 · 2026-12-26（台灣）

[正式入口](https://lucypigr.github.io/Dollar-coaster/) 已發布。管理模式右上選單向下捲，在高密度手機省電模式點「遠景 · 標準」切到「遠景 · 清晰」，拉遠觀察。再次點擊或重載還原。原玩法、存檔與手機預設不變。使用者 iPhone 已驗收 0.4.56，新增選項尚無實機效能數據。

工程在 [art/stable](https://github.com/Lucypigr/Dollar-coaster/tree/art/stable)，程式 311d7c3。main 保存成品與發布資料。先讀工程 AGENTS.md、docs/ART_BASELINE.md、docs/SPEC.md。回復點 archive/0.4.54、archive/iphone-0.4.56，archive/canopy-0.4.57 與 archive/review-0.4 僅作備份。嚴禁自動合併試作。

Node 24 執行 npm test（105/105）、npm run build、node tools/budget.mjs 和 sha256sum -c docs/ART_0456.sha256（51/51）通過。[工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51827338706)與 [Pages 發布 af08299](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51827587197) 成功。[正式站驗證 75cc2cf](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51827667381) 通過九檔雜湊、開園、音訊操作與版本檢查。清晰模式可能增加耗電，未做新版本實機測速。本次目標至此結束，未啟動後續里程碑。
