# 0.5.4 · 星環飛車試車驗證

## 觸控錄影

844×390，Linux Chromium 156，SwiftShader。由 tools/trial-fixtures.mjs 建立可重播園區，走現行存檔載入後，透過 Playwright 觸控設施、試車、選擇跟拍或親乘，錄製遊戲實際畫面。以測試時鐘控制遊戲，不改寫列車姿態。每 0.2 秒擷取，部分進入事故前的路程每 0.4 秒擷取。影片 5 fps、無音軌，僅供視覺驗證。報告與軌跡另存為同名 JSON，每列依序為事件秒數、首次車體接觸時刻、回退公尺、首車位置和四元數。試車成本不含原有的園區固定人事支出。

|案例|結果|
|---|---|
|[起伏接環形](trials/wave.mp4)|[全程到站](trials/wave-report.jpg)|
|[無動力爬坡](trials/stall.mp4)|[第 4 段回退，無傷 8](trials/stall-report.jpg)|
|[雙灣交叉淨空不足](trials/fast.mp4)|[第 5 段撞擊，輕傷 5、重傷 3](trials/fast-report.jpg)|
|[雷霆俯衝取消煞車](movies/release.mp4)|[第 8 段持續超載，重傷 1、模擬死亡 7](movies/release-report.jpg)|
|[同一路線前排親乘](movies/release-cab.mp4)|[翻覆停止後顯示報告，可重試](movies/release-cab-report.jpg)|

## 測試條件與限制

使用者原始起伏軌道沒有附存檔。以 24 m 起伏、5 m 升降、滑行接環形重現 0.5.3 的失速嚴重度 80，峰值約 1.83 G。對照組為預設起伏升高 4 m、提升鏈接環形，峰值約 1.95 G，兩者均以 (0,20) 為設施中心。另以海風家庭第 5 點升至 13 m 驗證短暫 3.15 G 仍可到站。保留三維曲率、實際弦長、高差、速度積分和依側傾投影的法向與側向負荷，改用持續負荷與掃掠結果判別失去導引。

事故採 Rapier 0.19.3。設施為簡化包圍體，鋼軌由連續短盒表示，並含支架、月台、站柱與地形。正常運行以車頭掃掠固定環境，未模擬不同列車間的雙向撞擊。車廂脫離後以連接剛體求解，假人由座椅約束，四肢依附軀幹及座位。模擬傷害只供遊戲使用。客運保留疏散、維修、賠償與聲望機制。未量測硬體 GPU、iPhone 或真機音訊。

## 重現方式

在工程根目錄執行 npm ci、npm test、npm run build、npm run dev。以下 URL 指向 Vite，需 Chromium、Playwright、ffmpeg。各個輸出資料夾獨立使用。

```sh
node tools/fixture.mjs | node tools/physics-cost.mjs
python tools/trial-play.py URL movies mobile release-cab release
python tools/trial-play.py URL trials mobile stall fast wave
python tools/incident-play.py URL paid mobile
python tools/studio-play.py URL dual mobile dual
python tools/park-compare.py URL bench incident
python tools/park-compare.py URL park
python tools/flight-package.py ZIP package
```
