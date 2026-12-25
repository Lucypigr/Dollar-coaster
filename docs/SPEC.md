# 夢境樂園 0.1 · 晴灣島

空地經營局起始 $10,000，大門位於 (0,48)。自大門往北鋪一格 4m 步道，在 (0,20) 興建飛車。設施正面的入口區必須對準已連通的步道。開啟軌道編輯可選第 3 至 9 節，調整東西、南北、高度及張力，前兩點保留給月台。確認後先試車才可售票。沙盒不限制支付，帳務仍記錄。示範園由同一資料表建立。

## 技術決策

評估 Babylon.js 的整合編輯與 WebGPU 路線。此版主要需要可控制的曲線取樣、實例網格、雙 UV 及輕量靜態交付，先用 Three.js 0.180.0 的 WebGL 2 實作，TypeScript 5.9.3、Vite 7.3.1。已實測此組合可在 Chromium 載入 glTF、HDR、播放遊戲。沒有比較兩引擎幀率，也沒有假設 Safari 支援 WebGPU。Notion 技術索引與 Baked GI Lightmaps 條目指向離線烘焙，採用本機 Blender Cycles。未採用付費模型、後端或租用 GPU。

- sim.ts 使用 0.2 秒固定步進，路網以格座標索引，四向 BFS，遊客比較預算、喜好、疲勞、飢餓、路程、票價及排隊負擔。每位維修員每秒 $0.36，一次處理一件，維修 $60，8 秒完成。累積運轉 180 秒後故障。設施費率按建造成本每秒 0.014%。遊客最多 155 名。
- 遊樂設施索引 1–6，商店與服務 7–9。新增設施需在 types 尾端追加、擴充類型判別和 art.ts 模型及測試，不能重排現行索引。序列化版本 1，鍵 dreamscape.v1，上一份本機存檔有 .bak 後綴。
- art.ts 以公尺為單位，自訂曲線、旋轉結構和車座。軌道每圈分 200 個弧長區間，檢查斜率、取樣淨空、局部半徑與限速，以重力、鏈條及煞車近似。固定閉環，不支援任意增刪節點。每車廂獨立取樣。
- main.ts 管理輸入、編輯預覽、渲染和匯入匯出。共用靜態網格、實例化遊客與景觀，低畫質限制像素比並關閉動態陰影。手動切換白天、夕陽與夜間。環境音用工具列音符開關。
- GitHub 公開儲存庫只使用標準 ubuntu-latest，不上傳 CI artifacts 或配置付費服務。Pages 來源建議 1 GB，網站上限 1 GB，每月流量軟上限 100 GB。[Pages 限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [Actions 費用](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
