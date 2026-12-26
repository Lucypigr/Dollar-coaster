# 0.5.3 · 專業編輯驗證

Node 24.22.3 執行 npm test、npm run build、node tools/budget.mjs。test.log 包含三項新增的幾何、區段重用與釋放測試。web.sha256 對應 dist 內九個檔案。

## 觸控與畫面

[操作影片](work/touch.mp4) 以 Chromium 156 SwiftShader、844×390、Playwright 觸控及 CDP screencast 擷取 134 幀。為軟體渲染控制遊戲時鐘，按 6 fps 壓縮時間，不能用影片速度估算真機幀率。已檢視錄影抽幀和施工畫面。

[車站](work/station.jpg) · [預覽彎道](work/bend.jpg) · [提升](work/rise.jpg) · [高度限制](work/down.jpg) · [螺旋](work/helix.jpg) · [拖曳中](work/dragLive.jpg) · [選段](work/selection.jpg) · [接軌前](work/beforeJoin.jpg) · [閉合](work/joined.jpg) · [完工](work/finished.jpg) · [親乘](work/ride3.jpg)

第一條測試草稿由直行、側傾彎道、提升、下降及螺旋構成，驗證過低拒絕、拖動、插刪、撤銷重做、切換模式及取消。第二條從月台新建起伏及環形，接軌成 18 點、141.5 m，確認後改編再取消，原車站及路線還原，試車到站。兩條路線分開驗證。

## 重現

啟動 npm run dev 後將 URL 指到 Vite，OUT 指到各自獨立的輸出目錄。

- python tools/studio-play.py URL OUT mobile construction 重現錄影，需 ffmpeg。末參數換成 bench 測量停靠後 130 人場景局部更新，dual 驗證雙模式與開園收入。省略末參數跑手繪、藍圖及營運，裝置用 mobile 或 desktop（1240×740）。
- python tools/incident-play.py URL OUT mobile 使用兩個種子，詳見 incident-mobile/run.log。
- python tools/park-compare.py URL OUT 比對固定 120 人園區。park 內 old/new 是批次剔除開關，跨版比較採 v052 與 v053 各自四張 new.png。
- python tools/flight-package.py ZIP OUT 測試實際封裝網站。另在獨立目錄執行 python tools/flight-v1-import.py HTML JSON，輸入見 v050/legacy/v0458-120.json。
