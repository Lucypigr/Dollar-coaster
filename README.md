# Dollar-coaster

## 夢境樂園 · 晴灣島 0.2 開發候選

以 WebGL 2 開啟示範樂園。點設施可查看票價、搭乘與派工。用 ☰ 選擇經營或沙盒空地，從入口往北接步道。建造面板中綠色代表已連通的入口，藍色代表已連通的分流出口，橘色表示尚未連通，紅框表示放置無效。出口可切換共用、右側與左側，兩端都要接到大門。編輯飛車時選擇節點後，按「插入節點」可在下一段增加控制點。建好飛車後點「開始試車」，再按「已閉園」開園。收支與維修員在上方資金按鈕。

管理時拖曳平移，滾輪縮放，右鍵或 Shift 拖曳旋轉。手機雙指縮放、轉動及調整俯仰。漫遊時以 WASD 或搖桿移動，拖曳轉頭。手動存檔前請注意不同瀏覽器與網域各自保存資料，跨裝置請匯出 JSON。

```sh
npm ci
npm test
npm run build
python tools/offline.py ../Dreamscape.html
npm run dev
```

[工程規格](docs/SPEC.md) · [驗收紀錄](docs/QUALITY.md) · [素材及烘焙](ASSET_CREDITS.md) · [交接](HANDOFF.md)
