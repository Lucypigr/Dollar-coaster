# 0.6.2 · 旋轉月台分流

台灣 2026-12-28，基準 c42d3bc。比較大型迴旋擺錘、雙臂旋轉機、高速迴旋盤、旋轉茶杯、迷你飛機與旋轉熱氣球。沿用 [0.6.1 的距離定義](../v061/README.md)。固定朝向 90°，隊伍以四人一列排列。測試依真實座位錨點、乘客動畫與上下車時鐘運算，每模擬秒 30 次。出口沿局部 X 分別為 −4、0、4 公尺。

|情境|配置數|乘客位置取樣|距離小於 46 公分的配對取樣|進入 1.58 公尺轉軸區|
|---|---:|---:|---:|---:|
|滿載中央出口|6|32,036|308 → 0|0 → 0|
|滿載三種出口合計|18|96,108|760 → 0|0 → 0|
|新版未滿載，每種人數與三種出口|156|446,910|0|0|

中央出口包含在滿載合計。配對可能重複計數。滿載最大單步距離 0.168 → 0.166 公尺。未滿載最大 0.163 公尺。這些結果無法排除自由排隊隊形、服飾、四肢、護欄或其他機構的穿插，亦無法代替 iPhone Safari、硬體 GPU 和最終美術驗收。

[滿載前測](before.log) · [滿載後測](after.log) · [未滿載](partial.log) · [測試](test.log) · [發布檔案](web.sha256)

## 重播

在 art/stable 使用 Node 24 執行以下指令。兩個 compare-platform 命令遇到轉軸侵入、近距離配對或單步達 0.18 公尺會回傳非零。要重現 0.6.1 前測，將 compare-platform.mjs 複製到 c42d3bc 的 tools 目錄後只執行滿載測量，預期退出碼非零。

```sh
node tools/compare-platform.mjs
node tools/compare-platform.mjs --partial
npm test
npm run build
```

沿用 [上版場景產生方式](../v061/README.md)，以 BOARDING=1 python tools/festival-film.py /tmp/stations /tmp/film 16 錄製雙臂旋轉機。錄影使用 12 人預排隊伍，省略中間 22 秒動力運轉，聚焦前後各 12 秒。無聲，每模擬秒取 4 幀。

## 工程 3783e94 實測

Chromium 156 SwiftShader 844×390 觸控模擬。六款遊具建造、接路、重載、親乘及拆除通過，另讀取 [155 人混合檔](views/mixed.jpg)。[雙臂旋轉機 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.2-16.mp4) 的 12 人全部離座，收入 204 遊戲幣。ZIP 自由軌道、親乘試車、遙測與存讀通過。0.4.58 舊檔保留 120 人，無效月台遭拒且原檔保留。

[觸控](touch.log) · [影片過程](film.log) · [ZIP](package/run.log) · [舊檔](legacy/result.log)

|遊具|俯視|親乘|
|---|---|---|
|大型迴旋擺錘|[俯視](views/park14.jpg)|[親乘](views/fp14.jpg)|
|雙臂旋轉機|[俯視](views/park16.jpg)|[親乘](views/fp16.jpg)|
|高速迴旋盤|[俯視](views/park17.jpg)|[親乘](views/fp17.jpg)|
|旋轉茶杯|[俯視](views/park19.jpg)|[親乘](views/fp19.jpg)|
|迷你飛機|[俯視](views/park21.jpg)|[親乘](views/fp21.jpg)|
|旋轉熱氣球|[俯視](views/park22.jpg)|[親乘](views/fp22.jpg)|
