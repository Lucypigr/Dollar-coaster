# 0.5.1 驗證記錄 · 2026-12-26

在工程根目錄執行 npm test、npm run build 與 node tools/budget.mjs。以 npm run dev -- --port 5072 啟動本機測試。以下指令使用 Chromium、Python Playwright、SwiftShader 及固定視窗。

```sh
URL=http://127.0.0.1:5072
python tools/studio-play.py "$URL" /tmp/mobile mobile
python tools/studio-play.py "$URL" /tmp/desktop desktop
python tools/studio-play.py "$URL" /tmp/fit mobile fit
python tools/incident-play.py "$URL" /tmp/event mobile
python tools/park-compare.py "$URL" /tmp/park
python tools/park-compare.py "$URL" /tmp/incident incident
```

- before.log 使用 03895da 的四條原尺寸路線放在示範園，三條越界。after.log 前四列同樣故意略過適配，實際入口適配結果見 fit/result.log。後六列為雙灣第 15 段增加提升鏈節點，位置為原弦長的 4、8、12、18、24、32%。修正前均報轉向過急，修正後 error 空白、bad 無對應點、risk 為 null。未取得原玩家軌道。tools/risk-test.mjs 保留此重現。
- studio-mobile 與 studio-desktop 由正常 UI 建造、閉合、修改、另存、試乘、營運與讀檔。fit 在邊界與示範園逐一點四模板，驗證現有物件不變，測試左右轉、升降、平滑、復原。首次右側點位落在面板下，未放置成功，改以左側可點空地重測。
- incident-mobile 從雷霆俯衝將第六節點煞車改滑行。空車後先取消再接受風險，開園存檔。由發車前套用種子 7 與 6。種子僅控制測試，實際遊戲無固定序列。單元案例與 UI 案例的初始資金、造園及旅客狀態不同，傷者數分別為 3 和 2。
- incident.mp4 為 impact00 至 impact11，每 0.2 模擬秒取一張實際 WebGL 畫面，5 fps 無音訊。另見 cab、evacuate、damage、reopen 及 revenue。工坊測試透過測試端暫停 RAF 並推進真實模擬。package 另用未注入腳本的正式 ZIP、正常時鐘和子路徑測試。legacy 以單檔包測 0.4.58 存檔及錯誤匯入。
