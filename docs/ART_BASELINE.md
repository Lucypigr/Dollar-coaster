# 晴灣島美術保護基準

2026-12-26 台灣時間。工程版 0.4.54 位於 4929cda，施工預覽 0.4.55 位於 32c3541，0.4.56 試玩版程式位於 3023f74，Pages 成品位於 5bcea0f。這些版本可回復。使用者已確認 iPhone 試玩美術暫時符合需求，操作與流暢度良好。未提供數值幀率。

## 元件與製作入口

以下路徑以開發工作樹 art/stable 為準。公開 main 以 site 發布靜態成品，另存規範及精選對照。原始母版、製作工具、歷史證據和可還原分支保存在 GitHub 的 archive/iphone-0.4.56 和 art/stable。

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

## 0.4.58 遠景選項與封存

使用者在 iPhone 上驗收的 0.4.56 是正式美術基準。主渲染入口保留於 archive/iphone-0.4.56 的 main.ts，模型、烘焙、共用資產和工具版本見 docs/ART_0456.sha256、package-lock.json。以 git diff archive/iphone-0.4.56 -- main.ts resolution.ts 可查閱所有渲染入口差異。透過 GitHub 上的 archive/0.4.54、archive/iphone-0.4.56、archive/canopy-0.4.57、archive/review-0.4 保留歷史，0.4.57 未併入正式版。

0.4.58 的畫質設定維持原預設。管理模式選單中，高密度螢幕在省電模式可切換「遠景 · 標準」至「遠景 · 清晰」。只有遠距管理鏡頭會提高取樣，拉近、漫遊、乘坐自動回復。開啟距離 75，退出距離 65，減少縮放時反覆切換。最高 1.25 倍且總畫素以 60 萬為上限，原本超出者保持原值。原高畫質仍為最高 1.65 倍。未更動遊戲存檔。

## 0.5.0-rc1 星環工坊的候選差異

art.ts 為 ART_0456.sha256 唯一預期差異，保留 47b0745 作為原始程式回復點。新格式使用月台基座取代原 44m 廣場，避免廣場穿過道路或其他設施。保留 Sunline 站房、座艙、輪架、琺瑯、柱帽與斜撐。切線及側傾帶動雙軌、列車與輪組，支柱依地形落腳。新動力條使用既有黃銅、薄荷綠與深藍材質。未調整固定拱門 GI、動態陰影、HDR、省電或清晰遠景。docs/evidence/v050 的 base 與 rc 四鏡位舊園區 PNG 一致。custom 展示新軌道的遠近與晝夜，frames.jpg 與 shipped.jpg 為搭乘抽幀。未取代原 iPhone 驗收基準，待實機與主觀驗收。

## 0.5.1 · 2026-12-26

沿用 iPhone 驗收基線，原 51 項清單保持不動。50 項相符。art.ts 延續 0.5.0-rc1 工坊，增加事故期間同步車體與輪組的局部變換。incident.ts 只在事件中驅動滑移、俯仰與最多 72 個共用火花，保留原模型、曝光、動態陰影、固定 GI 與省電設定。沒有重新烘焙。以 120 人固定場景逐檔 cmp，docs/evidence/v051/park 內 park、dusk、night、close 四張 new.png 均與 v050/rc 位元相同。另看 incident-mobile 的連續影像、cab 與疏散，以及 studio-mobile 和 studio-desktop 搭乘序列。這次未在硬體 GPU 或 iPhone 驗證。上一版工程回復點 03895da，Pages 成品 55b6f3f。回復前保留新版存檔，避免舊版忽略事故狀態。

## 0.5.2 · 2026-12-26

沿用 0.5.1 全部正式資產與 art.ts，歷史雜湊仍 50/51，僅 art.ts 為前版已記錄差異。未改曝光、材質、烘焙或解析度。120 人公園固定日景、黃昏、夜景及近景逐檔 cmp 與 v051/park 相同。新第一人稱位置沿座位局部高度限於 −6.5 至 +9.5 cm，慣性俯仰與側傾另限幅，舒適視角使用 30% 慣性。見 v052/dual 與 incident-mobile。iPhone、硬體 GPU 和暈動感待真機。回復點為工程 65d4283、正式 39f7351，回退前保留玩家 JSON。

## 2026-12-26 · 0.5.3 施工軌道

保留 0.4.56 原始清單。51 項中 50 項仍相同，art.ts 持續演進。此版將原模型中的軌道和支架抽成 trackAssembly，施工及完工必須共用。未閉合路線只取相鄰區間，沿用 Route、bankAt 和 survey，待建段套共用半透明材質。閉合時按完整行車曲線重新配置枕木及支柱。後續改動須通過 tools/construction-test.mjs 及手機操作測試，核對 [施工與完工](evidence/v053/work/) 和 [固定鏡位](evidence/v053/park/)。後者四個 new.png 與 0.5.2 逐位元組相同。未更換母版、GI、材質庫、貼圖或全園畫質設定。

## 2026-12-26 · 0.5.4 假人與翻覆

仍以 0.5.3 的月台、車模、座椅錨點、雙軌、枕木、支架和視角為母版。試車才建立假人，檢查肩帶、校準標記、兩人座與轉軸。攝影機隱藏所在座位的假人並保留相鄰座位，翻覆時將鏡頭保持在地表上方。禁止用固定時間位移替代車身的碰撞結果。後續更換車模時同步核對 dynamics.ts 的車距、質心、座位、車體代理與鏡位，重跑 tools/trial-play.py，檢查 [軌道交叉](evidence/v054/trials/fast-4.jpg)、[坡道](evidence/v054/trials/stall-1.jpg) 及 [第一人稱事故](evidence/v054/movies/release-cab.mp4)。不修改既有烘焙和光照。

## 0.5.5 長灣縱走 · 2026-12-26

沿用 Sunline 車殼、月台、輪組、支架、PBR 材質與既有光照母版。options.ts 管理色盤與定向閘口，art.ts 在幾何合批前覆寫顏色，保留原材質表面參數與 LOD。缺口按弧長分段生成，端點不封成環。保留 docs/evidence/v055 的四景對照、配色近景與第一人稱影片作為迴歸依據。既有四景不變，擴建地圖獨立調整遠山、林線、陰影覆蓋與路燈索引。新設施沿用原有品質閘門。

### 0.5.6 · 角色動作增量

回復點 art/stable 01e127f。以 docs/evidence/v056/frames 同存檔同鏡頭及 movies 近景為對照。歷史 ART_0456 驗證列出的八個差異中，本版僅改 crowd.ts，增加共用幾何的道具、上身與手勢。art、grove、lantern、meadow、range、transfer、verge 均沿用 0.5.5。場景、烘焙貼圖、主渲染解析度及省電模式未改。保留原清單，這批錄影僅為 Chromium 行動模擬。

### 0.5.7 · 步行座標

從 200ecf6 接續。原始 ART_0456 清單的歷史八個差異不變，本次另有 spacing.ts 的位置插值變動。開園前尚未建立身份的舊存檔保留顯示相容。運行中的人群依權威座標顯示，沒有畫面避讓偏移。角色模型、材質、GI 貼圖、GLB、HDR、攝影機及顯示品質不變。前後對照見 docs/evidence/v057/compare.mp4。保留 0.4.56 的歷史驗收，不外推到本版 iPhone。

### 0.5.8 · 行走與路肩動作

維持 0.4.54 與後續已驗收母版。依實際步距驅動步態並在相同的 0.2 秒時段插值轉向。保留上下車、階梯、受傷、座椅與遠景代理。docs/evidence/v058/park.mp4 在 44 秒切換漫遊，detail/photo.mp4 核對雙手與手機，detail/toss.mp4 核對杯子落向桶口。正常人流和個別行為測試分開。沒有變更光照、解析度、LOD 閾值或硬體預算。

### 0.5.9 · 共用設施動作

角色動作與鏡位依 [註冊契約](CROWD_ARCHITECTURE.md) 選取。保留 grip.ts 的握把 IK、transfer.ts 進出站、crowd.ts 動作混合和原本的 LOD。模型須提供實體接觸點及相應材質、陰影與鏡頭，不得把註冊成功視為美術驗收。回歸資料位於 evidence/v059。

## 0.6.0 候選

[逐設施日景、代表夜景、第一人稱及混合園區](evidence/v060/README.md) 使用 844×390 SwiftShader。保留 art/stable 20e3978、入口固定 GI、既有畫質及人數上限。單件近景幾何與繪製數見 budget.log，第 2 欄為原始示範園件數，因此新增設施總量欄為零。新模組尚待 iPhone 實機和最終美術驗收。

## 0.6.1 候選

新增高速迴旋盤踏板，保留 0.6.0 母版及其餘機構。見 [六座月台對照](evidence/v061/README.md)。轉場連續性、伸縮時點及實際乘客接觸分開驗收。

0.6.3 迷你飛機僅修正機身在座面中央突出的問題。保留既有材質、光照與母版。[座椅實測](evidence/v063/README.md)仍需搭配真機與動態觀察。

### 0.6.9 第一人稱基準
舊版回復點為 art/stable a2719b1。保留歷史雜湊、材質與 GI。調整擺錘支架、翻轉機運動曲線、兩款室內乘騎立面與回正、纜車起始視線。變更同類機構請重跑 tools/ride-view.mjs、tools/ride-clearance.mjs 及同鏡頭影片，比對[遮擋和淨空證據](evidence/v069/README.md)。實機未驗。

0.6.10 採[翻轉機上車近景](evidence/v0610/README.md)為安全桿動態對照。六名乘客，首座局部鏡位，登車結束前 1.7 秒到發車後 0.3 秒。驗收須區分固定握點射線、開合追蹤、可見穿插及真機流暢度。

- [0.6.13 商服候選對照](evidence/v0613/README.md)保留海港露台、兩排觀眾、急救座位及商品動作。比較相同人數、時相、鏡位的遊客與桌面、座墊、入口及手持品。這次沒有重新烘焙全園或改動畫質設定。新場景仍待 iPhone 視覺驗收。

- [0.6.14 室內演出候選](evidence/v0614/README.md)依同一路線、首席、運轉過半、相同日暮夜光源比對 0.6.13。保留 240acd4 舊版與固定測試輸入。不覆蓋正式烘焙或手機實機驗收紀錄。

- [0.6.15 互動乘騎候選](evidence/v0615/README.md)保留 c199ab1 基準，核對車尾天線、船尾水花、首席按鈕、四盞花燈的可見時段與三時段畫面。軟體繪製無法證明 iPhone 實機操作延遲。

- [0.6.17 雙人水上滑道](evidence/v0617/README.md)以 45f7b43 為前版，保留日夜對照、全席眼高和平台踏面驗證。雙人滑筏、三段側傾、兩段天窗與原木舟必須保持可識別差異。尚未取得 iPhone 驗收。

- [0.6.18 懸吊熱氣球](evidence/v0618/README.md)保留 ac32f51 對照。熱氣球有共同升降塔和獨立吊籃轉軸，與六架雙翼機的分臂俯仰區分。核對塔頂、吊點、拼幅、木籃、羅盤、回站與日夜陰影。iPhone 待測。

- [0.6.19 鬼屋](evidence/v0619/README.md)以 1f75eed 為對照，核對無軌球輪、車燈、轉盤、側移與燈光提示，並檢查月兔車仍沿軌道移動。iPhone 與硬體 GPU 待測。

- [0.6.20 商服](evidence/v0620/README.md)以 c8087d5 為對照。比對店面剪影、立面與屋簷、商品、動作、入座及日夜牌面，保留原燈塔和兩排觀眾。硬體 GPU、iPhone Safari 待驗。

- [0.6.21 登筏](evidence/v0621/README.md)比對 1818026。stair.ts 和 transfer.ts 有本次異動，0.4.56 歷史清單原樣保留。檢查同鏡位兩席的跨步、交替支撐與回座，不能以乘坐中腳踏接觸代替上下車。保留原車道、護欄、握把、配色與運轉。硬體及 iPhone 待驗。
