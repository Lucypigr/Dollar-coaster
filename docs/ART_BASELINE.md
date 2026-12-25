# 晴灣島美術保護基準

2026-12-26 台灣時間。工程版 0.4.54 位於 4929cda，施工預覽 0.4.55 位於 32c3541，0.4.56 試玩版程式位於 3023f74，Pages 成品位於 5bcea0f。這些版本可回復。Q4 待驗收。

## 元件與製作入口

以下路徑以開發工作樹 art/coast04 為準。公開 main 以 site 發布靜態成品，另存規範及精選對照。原始母版、製作工具、歷史證據和可還原分支保存在工程封存檔。

|工作|優先重用|驗收|
|---|---|---|
|風格與授權|art/Sunline.svg、docs/ART.md、ASSET_CREDITS.md、masters、public|深海藍琺瑯、石灰石、朱紅與黃銅，檢查原始來源與散布權|
|設施建模|art.ts 的 group、mesh、drum、solid 與 model，lod.ts、compact.ts|六座設施各自的機構、外殼、座椅、細節層級與近景|
|站台互動|station.ts、boarding.ts、transfer.ts、crowd.ts、grip.ts、stair.ts|乘客上車、握把、腳底及離站軌跡|
|環境|entrance.ts、arrival.ts、ground.ts、paving.ts、verge.ts、canopy.ts、timber.ts、maple.ts|接縫、施工預覽、地形起伏、樹冠層次|
|共用材質與照明|finishes.ts、lantern.ts、main.ts、tools/bake.py、public/arc.glb、gi.png、lagoon.hdr|Three.js 標準材質、ACES、環境反射、太陽 PCF 陰影與局部燈光|
|繪圖與診斷|visibility.ts、shadow-faces.ts、crowd-view.ts、metrics.ts|鏡頭移動、轉向、LOD 切換、重建及拆除不得漏面或留影|

## 重製與驗證

Node 24 執行 npm ci --ignore-scripts、npm test、npm run build、node tools/budget.mjs。用 npm run dev 的 URL 執行 python tools/gi-proof.py URL OUT、python tools/batch-profile.py URL OUT 與 python tools/pad-check.py URL。每版使用獨立的 OUT，保留失敗紀錄。用 tools/rides.py 及 tools/ride-views.py 另測所有搭乘鏡位。更新鏡位前保留相同時間、種子、光照、裝置、負載和相機資料。

在工程根目錄重烘時僅寫入暫存目錄。Blender 4.3.2 的 Cycles 48 samples 只輸出 DIFFUSE INDIRECT，以第二組 UV 貼到固定石拱門。HDR 為環境照明，沒有烘焙在可移動設施上。

```bash
project="$PWD"
out="$(mktemp -d)"
mkdir "$out/public"
(cd "$out" && blender -b -t 2 --python-exit-code 1 -P "$project/tools/bake.py" && sha256sum -c "$project/docs/evidence/v0456/gi/SHA256SUMS")
```

三個檔案在本次重製時全部吻合。日、暮、夜強度為 2、1.4、0.15，對照 0 的像素變化分別為 73045、73654、69338。見 docs/evidence/v0456/gi。這證明拱門接收到間接光，其他物件不因此取得烘焙認證。

## 效能與品質閘門

- iPhone Safari 實機以同園區 100 名以上活動遊客、正常速率穩定 30 FPS 為目標，較佳裝置力求 60 FPS。分別相當於 33.3 與 16.7 ms 每幀。選單「本機效能」可量測 15 秒並匯出 JSON。分開記錄機型、系統、畫質、解析度、日夜、幀時間分布、連續運轉及操作延遲。
- 0.4.56 軟體渲染 844×390、126–131 人、1.35 FPS，僅用於畫面回歸和相對診斷。固定 120 人用批次篩選後主畫面 228954 三角形、105 次繪製。動態畫面另見 bench.json。模型成本見 budget.log。這些是比較基準，禁止將軟體幀率當成手機門檻。
- CPU 分開記錄模擬、動畫、建造、提交與等待。固定畫面同步讀回包含繪圖等待和驅動成本，不能視為獨立 GPU 時間。硬體加速需確認 renderer，支援時用 GPU timer query 並排除 disjoint。GPU 與 iPhone 本次均未實測。
- 驗收逐一保留六座正式模型、第一人稱比例與穿模、材質差異、混合 GI、晝暮夜與拆建、環境層次、動態與搭乘、同鏡對照、手機及玩法回歸、玩家可查看的影像。最終美術由使用者確認。現有畫面可見園內留白較多，俯視草地與遠景物件層次仍可改善，極光塔離站尖峰仍偏快。不得以測試通過取代主觀驗收。

### 0.4.57 旋轉篷布候選

共用可重製布料母版見 awning.ts。材質合批後每個月桂木馬模型 12 次繪製，每個潮汐飛椅 8 次。詳見 docs/ART.md 和 docs/evidence/v0457。工程基準 86ddd69 保留 0.4.56。候選的兩張 RGBA 圖集加完整 mipmap 約需 10.7 MiB 理論貼圖空間，未含 Canvas、驅動和對齊成本。尚待手機實測。
