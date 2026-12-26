# 0.5.5 飛車實測 · 2026-12-26

## 手機尺寸操作錄影

Linux Chromium 156，844 × 390，觸控模擬、SwiftShader。以 Playwright 操作玩家介面，控制模擬時鐘並擷取遊戲畫面。影片均為無聲 H.264 MP4，5 fps，已檢視逐格縮圖。以下時間與傷害為遊戲模擬。

- [長灣縱走](long/long.mp4) 前排。前 16 張每 0.4 秒取樣，後 30 張每 4 秒取樣，為縮時精華。[試車結果](long/arrive.jpg) 在錄影後另截。113 點、835.8 m、入口前中、出口朝右、海藍配色與粉紅車廂。先切換緩推和強推再復原，將第 3 段設為 10 m/s，實測峰值 1.19 G，8 具假人無傷。開園後售票 90，4 人完成評價，重新載入核對軌道、顏色、閘口和營運狀態。
- [8 m 缺口](gap/gap.mp4) 前排，每 0.2 秒取樣，38 張。第 4 段缺口、落地和假人結果。畫面中 8 具假人重傷。[近看斷口](gap/near.jpg)。測試另以同一專案的 1 m 缺口走完四車接軌。缺口長度不保證結果，環境碰撞體也會影響運動。
- [載客超載脫軌](paid/impact.mp4) 舊路線「雷霆俯衝」移除煞車，每 0.2 秒取樣，12 張撞擊片段。[後續紀錄](paid/run.log) 包含途中存讀、停止結算、疏散、修復、換線、試車及恢復售票。

## 測試與效能

[Node 24 回歸](test.log) 133 項全過。第 3 段目標 10、28 m/s 對應全線峰速 9.16、10.46 m/s。短段有限制，實速受牽引、坡度與後續煞車約束。8 m 缺口試車和載客離軌同速 6.18 m/s，種子 54 的付費班次傷者 2、損失 536、聲望 78，從事故中途重讀結算一致。

同票價 18、種子 54321，各開園 120 秒。海風家庭與雷霆俯衝峰速 8.77、12.50 m/s，家庭偏好評價 +8、−7，刺激偏好 −16、+8。完乘 32、24 人，票收 720、576，含在途票款。只代表此次情境。

[封裝站](package/run.log) 以相對子路徑實測雙模式與第一人稱。[舊檔](legacy/result.log) 以 v050 保存的 0.4.58 原始樣本驗證。基準 120 人園區日、暮、夜、近景四張 park/*-new.png 與 v054 完全相同。無新素材、重烘焙或額外支出。

重現時在工程根目錄執行以下命令。URL 是本地 Vite 開發伺服器，ZIP 是 dist 內檔案的封裝。

```sh
npm test
npm run build
python tools/park55-play.py URL long mobile
python tools/park55-play.py URL gap mobile gap
python tools/incident-play.py URL paid mobile
python tools/park-compare.py URL park
python tools/park-compare.py URL expanded incident expanded
python tools/flight-package.py ZIP package
```

## 0.5.5 擴建場景 · 2026-12-26

[同場量測](expanded/run.log) 使用 180 m 園區、298 物件、130 人、固定視角、單獨重跑。每 0.2 秒模擬步的 Node CPU 中位數正常 0.38 ms、斷軌 10.21 ms。事故尖峰 55.29 ms，含建立 Rapier 世界的成本，短視窗 9 步中有一步包含序列化。Chrome 844×390 SwiftShader 暖機三幀後取五幀中位數，正常與事故各 195、196 次繪製，566122、565891 三角形。提交耗時 10.6、6.9 ms，含 readPixels 同步 1348.8、1489.8 ms。主要等待在軟體繪製與同步，事故另有 CPU 尖峰。既有視錐、LOD、地面分塊與植被範圍限制沿用。不得用此數據推估硬體 GPU 或 iPhone 表現，兩者皆待測。
