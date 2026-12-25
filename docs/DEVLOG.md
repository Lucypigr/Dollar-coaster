# 夢境樂園 · GitHub Pages

2026-12-25 晴灣島 0.3 公開試玩版。程式基準 caa978b，本機 14 項測試通過，TypeScript 與 Vite 建置成功。iPhone Safari 效能仍待驗證。

main 的 site 目錄保存已建置的遊戲。GitHub Actions 核對 SHA256SUMS 後發布，網站 revision.txt 記錄部署版本。發布結果見 [Actions](https://github.com/Lucypigr/Dollar-coaster/actions/workflows/pages.yml)。

## 2026-12-25 · GitHub Pages 首次部署

Lucypigr/Dollar-coaster main 的 [ee83dd9](https://github.com/Lucypigr/Dollar-coaster/commit/ee83dd971fe6d3d42a0f366d58a081c6255079aa) 包含網站成品和發布流程。[Actions 51739995452](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51739995452) 已核對 9 個檔案。首次建立 Pages 時 GitHub 回報 Resource not accessible by integration，未上傳或部署。本機 Chromium 844×390 觸控模擬已驗證 /Dollar-coaster/ 子路徑、開園、音效資源與 0.3 選單。

管理員啟用 GitHub Actions 後，[第 2 次部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51739995452/attempts/2) 成功。[正式站](https://lucypigr.github.io/Dollar-coaster/) 回傳 HTTP 200，revision.txt 對應 ee83dd971fe6d3d42a0f366d58a081c6255079aa。後續提交 27629c8 僅新增驗證流程。[正式站驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51744425708) 已核對 9 個檔案的 SHA-256。Chrome 159 於 844×390 觸控模擬開園，點選音效並開啟 0.3 選單，無頁面或資源錯誤。尚未測試 iPhone Safari 實機。日誌更新不觸發重新部署。
