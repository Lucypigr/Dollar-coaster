# Dreamscape Parks

- 使用繁體中文。先讀 HANDOFF.md、docs/SPEC.md，再核對 Git 基準與現有修改。
- 維持相對資源路徑、存檔穩定 ID 與免費靜態部署。只在取得發布授權後部署。
- sim.ts 不可相依 DOM 或 WebGL。每項遊樂設施要同時驗證建造、連通、運營、鏡頭及舊檔。
- Node 24 執行 npm ci、npm test 與 npm run build。改動畫面後另跑瀏覽器測試。禁止將軟體渲染結果當作真機數據。
- 資產記錄在 ASSET_CREDITS.md。新烘焙先在隔離目錄驗收再取代 public 版本。

- 修改模型、材質、光照、鏡頭、特效及動畫前讀取 docs/ART.md。遵守版本隔離與同鏡頭比較，保留原始母版和既有玩法，未驗收素材不可覆蓋已核准基準。
