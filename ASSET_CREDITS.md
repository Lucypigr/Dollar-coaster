# 晴灣島素材清冊

|素材|來源及母版|用途與處理|
|---|---|---|
|六座設施、軌道、服務建築、人物與植栽|本專案原創 art.ts、main.ts、crowd.ts、transfer.ts|執行時建立幾何，合併固定零件與共用實例|
|海灣入口石拱門、GI、天空|原創 tools/bake.py，Blender 4.3.2|arc.glb 保留兩套 UV。gi.png 是 1024² Cycles diffuse indirect，lagoon.hdr 為程序建立的線性高動態天空。沒有使用外部 HDRI|
|park.mp3、rail.mp3|本次 OpenAI Sound 生成，10 秒環境音及軌道聲各一段|masters 內的 WAV 母版用 FFmpeg 轉 128 kbps MP3。依使用者帳戶適用的 OpenAI 條款處理，未另行授予 CC0。上線前覆聽及確認散布條件|
|Three.js 0.180.0|[Three.js 作者群](https://github.com/mrdoob/three.js/tree/r180)，MIT|WebGLRenderer、載入器、幾何工具，授權全文隨 public/THREE-LICENSE.txt 發行|

從專案根目錄使用以下步驟產生隔離候選，檢視 UV、亮度及日夜差異後選擇是否採用。

```sh
mkdir -p candidate/public
(cd candidate && blender -b -t 4 -P ../tools/bake.py)
```

拱門烘焙只包含拱門本身的反射光，不烘焙可移動物件到地面。日夜切換會調整間接光強度。動態影子由方向光即時投射。未採用 Draco。烘焙工具不需要 GPU。

## 0.4 美術母版

- art/Sunline.svg 為本專案原創向量構圖與色板，字體引用本機通用字型。招牌 sign.ts 使用 Canvas 繪製，無隨附字型檔。
- art.ts、lod.ts 與 crowd.ts 保留曲面、機械結構、乘客姿勢及遠近版本的製作參數。grove.ts、verge.ts 產生樹枝葉簇、林帶、地表與植栽。finishes.ts 生成週期性程序紋理、地表、水面與天空著色。皆為專案原創，無外部素材下載或額外付費。
- tools/bake.py 是入口、GI 與 HDR 的 Blender 母版。0.4 使用 Blender 4.3.2，Cycles CPU 48 samples，1024² Diffuse Indirect，四像素邊界，第二套 UV。產物單獨保留在分支，0.3 舊檔及腳本可由 caa978b 取回。GLB 未採 Draco 壓縮。舊音效未修改。

## 0.4.1 月桂木馬與遊客服飾

loft.ts、art.ts 的 galloper 和 floret、crowd.ts 的服裝截面與乘坐姿態均為專案原創。製作母版是截面、色票和錨點參數，npm run build 會將程式打包，在 Three.js 載入時建模。0.4 原版保留於 ef9a677。未使用外部模型、付費工具或新音訊。

## 0.4.2 海岸車站與林帶

車站柱頭、弧形鐵件、平台、階梯、屋脊和扶手母版在 art.ts 的 pavilion。標牌沿用 sign.ts 的原創繪製方式。grove.ts 及 verge.ts 依固定種子繪製兩張 1024 × 1280 林帶圖集和一張 384 × 384 林下葉簇，以 GPU 實例呈現。皆為專案原創，在瀏覽器本機生成，不需新增下載、外部模型服務或費用。前版可由 929e13e 還原。

### 0.4.3 · 海岸列車

本專案原創程式模型，母版 art.ts 的 coach、carrier，配合既有 loft.ts、finishes.ts 與 Three.js。包含車身曲線、徽飾、頭燈、椅背及輪架。無新增第三方素材、音樂、生成服務或額外授權義務。製作與驗證見 docs/ART.md。

### 0.4.4 · 海岸花園

本專案原創花瓣、葉片、燈帽、燈罩及欄杆遠景剖面。art.ts 保存建模參數，finishes.ts 保存燈罩發光材質，lod.ts 負責實例分組。以既有 Three.js 和 Vite 建置，未取得新第三方資產或使用付費工具。保留 98c4170 母版及文件所列原授權。

### 0.4.5 · 乘客與握把

本專案原創座椅握把定位、木馬皮革握把、上臂與前臂曲面、分指握姿、眉眼及嘴部曲線。母版位於 art.ts、grip.ts 和 crowd.ts。沿用 Three.js 及原專案材質，未新增外部資產、付費服務或授權義務。

### 0.4.6 · 腳踏空間與鞋履

本專案原創座椅剖面、底盤凹槽、腳踏與止滑紋、鐙帶、腳鐙、褲管及鞋履曲面。母版在 art.ts 和 crowd.ts，使用既有 Three.js 及 loft.ts。無新外部素材或額外費用。

## 0.4.7

本版保留原資產和授權。出口動線與步行站位為專案原創程式。比較圖來自本專案 WebGL 實際畫面，無新外部素材。

## 0.4.8

扇形欄杆、踏面導向、柱燈和弧形踏階為本專案原創模型。可編輯母版在 art.ts、gate.ts，沿用 finishes.ts 的金屬、琺瑯與乳白燈罩材質。對照圖擷取自專案 WebGL 場景。本版未引入第三方資產或生成服務。

## 0.4.9

山脈地形、坡地分布、岩壁著色與針葉樹枝葉圖集均由本專案原創程式產生。母版為 range.ts、grove.ts、finishes.ts。無新外部素材與付費服務。保留 Three.js 及既有素材授權。圖集與地形可由相同種子重建，Canvas 像素結果可能隨瀏覽器而異。

## 0.4.10 · 晴灣草地
本專案原創。meadow.ts 生成 512 × 512 可重複葉紋與九葉草叢，finishes.ts 將葉紋與土壤覆蓋度混合，main.ts 在園內地表使用。製作母版即上述原始碼，執行時由 Canvas 2D 與 Three.js r180 生成。無外部貼圖或新增授權，額外費用 NT$0。

## 0.4.11 · 風動葉片
本專案原創。meadow.ts 的 blades、scatter 及 pasture 為葉片母版、地形依附及頂點動畫原始碼。沿用原有草坪葉紋及 Three.js，無外部素材、付費服務或新增授權。

## 0.4.12 · 晴灣楓徑
本專案原創。maple.ts 是園內楓樹木質部及落葉的程序建模母版，重用 finishes.ts 的可重複噪聲，在執行時生成 512 × 512 樹皮色圖並取其亮度作為凹凸來源。樹冠母版沿用 grove.ts。Three.js r180，未引入外部圖像、第三方模型、付費工具或新授權義務。額外費用 NT$0。

## 0.4.13 · 樹影之下
本專案原創。canopy.ts 保存分枝、折葉、程序葉脈及風動母版。grove.ts 的內層楓葉剪影由 Canvas 2D 即時繪製，依 maple.ts 的枝端及轉角配置。利用 Three.js r180 原有實例與陰影流程。未新增外部圖像、商用素材或付費服務，額外費用 NT$0。

## 0.4.14 · 林蔭步道與立面研究
植被沿用 0.4.12–0.4.13 的原創母版，未變更幾何、貼圖或授權。art/Promenade.svg 為本專案原創向量設計研究，使用 SVG 圖形及本機字型參照，不嵌入字型。未套用至遊戲。無外部素材或新增費用。

### 晴灣長廊 0.4.15
promenade.ts 為本專案依 art/Promenade.svg 原創的建築、展示櫃、杯具、甜筒、招牌支架與釉面磁磚生成器。沿用 sign.ts 字牌與 finishes.ts 亂數工具，使用既有 Three.js。無新增外部資產、署名義務或費用。

### 晴灣長廊 0.4.16
crowd.ts 點餐手勢、promenade.ts 冰品刮紋、配料及金屬盤緣均為專案原創，沿用專案手臂輪廓及 Three.js。tools/order.py 使用遊戲內模型擷取畫面，tools/sunline.py 用 FFmpeg 輸出無聲影片，未加入第三方影音或新遊戲依賴。額外費用 NT$0。

### 晴灣夜燈 0.4.17
lantern.ts 的燈位資料、分區運算與直接光著色器，finishes.ts 的月面及雲層遮月為專案原創，沿用既有 Three.js 和程序噪聲。無新增第三方資產、署名條件或費用。既有入口離線烘焙與環境材質授權維持原樣。

### 屋簷與側巷 0.4.18
lantern.ts 使用專案自製的牆體和屋簷遮擋體，幾何尺寸參考 promenade.ts 原創建築母版。tools/arcade.mjs 使用園區內既有模型建立對照場景，無新增外部素材與費用。

### 晴灣林帶 0.4.19
沿用 grove.ts 的 1024 × 1280 原創闊葉與針葉圖集、楓樹及草叢。visibility.ts 分批排除不可見樹片，未替換或縮小圖集。tools/leaf-area.mjs 的投影面積分析使用專案資料與既有 Three.js，無新增外部資產或費用。

### 0.4.20 · 遠山輪廓

outline.ts 由本專案樹木圖集的透明度範圍設計。tools/sunline.py 示意圖及 docs/evidence/v0420 的遊戲擷取均取自本專案。沿用既有素材及授權，無新增第三方素材或付費工具。

### 0.4.21 · 針葉與樹皮

本專案原創 Canvas 2D 程序圖集。母版 grove.ts 的 ridge，闊葉和針葉各四種，每格 512 × 640，實際輸出留於 docs/evidence/v0421/21。比較用舊版 20 取自 aa5f221。沿用現有 Three.js 材質與渲染管線。無新增第三方素材、外部服務或費用。

### 0.4.22 · 園界立體林帶

原創立體樹幹、分枝、根系與蕨葉，母版 timber.ts 的 timberModel、paint。1024 × 1024 四象限圖集在執行時以固定種子產出，沿用專案既有 Three.js、Canvas 2D 和材質系統。無新增外部素材、付費服務或散布義務。

### 0.4.23 · 針葉分枝與蕨葉

timber.ts 的 paint、timberModel 為本專案原創修訂，沿用四象限圖集大小及固定種子。由 Canvas 2D 產出枝葉表面，Three.js 0.180.0 以原生 WebGL 多重取樣呈現。未新增外部素材、插件或費用。

### 0.4.24 · 環形月台與船軸

本專案原創模型由 art.ts 和 dock.ts 產生。踏面、定位嵌條、吊桿扣件、支架接頭、貫穿軸與軸承沿用遊戲材質。比較圖與無聲短片取自本機遊戲畫布。Three.js 0.180.0，未新增外部資產或付費服務。

### 0.4.25 · 座椅與階梯遠景

原創母版 art.ts 沿用既有座椅、定位及材質，新增同心遠景網格及 Three.js InstancedMesh 座位批次。無外部素材與新增費用。遊戲截圖為本機 Chromium 產出。

### 0.4.26 · 船首視野

視點比較圖、滿載場景與無聲影片均由本機專案渲染。未新增外部資產、生成服務或費用。

### 0.4.27 · 晴灣島訪客

本專案原創。portrait.ts 產生臉部、髮型、盤髮、帽冠及弧形帽簷。crowd.ts 繪製五角星與圓形底章，沿用原本服裝色與膚色。art.ts 合併頂點色。Three.js 0.180.0，資產在啟動時生成，不需外部網址、貼圖、生成服務或新授權。所有比較圖來自本機專案。

### 0.4.28 · 入口步道人群

沿用專案原創遊客與場景。比較影片由遊戲畫布逐幀擷取，FFmpeg 編碼無聲 H.264。未新增外部美術、插件或授權成本。

### 0.4.29 潮汐飛椅踏階動畫

本專案原創程式動作。stair.ts 依 dock.ts 站體規格產生左右腳目標與骨架矩陣，沿用 crowd.ts 原有鞋服剖面。無新外部動捕、材質、音樂或授權費。tools/stair-film.py 以 Chromium 擷取遊戲畫布，FFmpeg 編碼無聲影片。

### 0.4.30 飛椅雙列上車與離場

專案原創轉乘路徑與排序，使用既有乘客、服裝、吊椅與站台。母版保存在 transfer.ts，tools/flight-film.py 擷取固定時鐘的 Chromium 畫面，FFmpeg 輸出無聲 MP4。無新增外部音樂、動捕、模型或費用。

### 0.4.31 潮汐飛椅後置吊架、滑動護桿及座椅包邊

本專案原創 Three.js 模型與轉乘路徑，沿用遊戲內金屬、琺瑯和配色。art.ts 保留模型與動畫母版，transfer.ts 及 crowd.ts 控制步幅和轉身。Chromium 遊戲畫布擷取，FFmpeg 無聲編碼。無外部新增素材、費用或署名要求。

### 0.4.32 潮汐飛椅幾何與逐席材質

重用專案原創的 0.4.31 吊架、椅殼與護桿母版。art.ts、finishes.ts 與 compact.ts 定義剛體頂點共用與五種琺瑯材質。tools/tide-review.py 擷取 Chromium 遊戲畫布，無新增外部資產、授權或費用。

### 0.4.33 海岸林帶

沿用原創 timber.ts 林木網格、樹皮與枝葉圖集、grove.ts 種植位置與既有光照。tools/wood-review.py 擷取實際 Three.js 場景。本版調整渲染提交方式，無新增外部素材、授權或費用。

### 0.4.34 晴灣島海上日落

專案原創。satchel.ts 保存帆布包橫截面、弧形胸袋、雙帶、扣件及落日繡章的程序母版。crowd.ts、art.ts、finishes.ts 沿用 Three.js 0.180.0 及既有自製週期雜訊，提供局部織紋、皮革與黃銅表面。遊戲畫面由 tools/satchel.py 擷取。無新增外部資產、授權或費用。

### 0.4.35 月桂木馬

原創程序雕刻及裝飾。art.ts 保存 galloper 的各部尺寸、五款配色及座位。laurel.ts 產出馬鬃、尾束、雕刻漆面、鞍毯及星章，使用原 Three.js 與 loft.ts。tools/laurel.py 擷取引擎遊戲畫面。升降短片由 FFmpeg 組合固定時間取樣，無音軌，無新增外部素材、付費服務或素材授權。

### 2026-12-25 · 0.4.36

月桂木馬十席升降踏台、裙板、踏面與跨鞍姿態由本專案原創，母版見 art.ts、mount.ts、transfer.ts、crowd.ts。沿用既有材質與木馬，無新增第三方素材、外部模型服務或付費授權。對照短片由 tools/mount.py 的遊戲取樣左右並排編碼，無音軌。

### 2026-12-25 · 0.4.37

木馬十席進場動畫資料為專案自製。tools/gate-motion.mjs 從 f429a68 產出 tools/boarding-trace.txt。tools/gate-bake.py 在本機以 NumPy 2.3.5、SciPy 1.17.0 求解，匯出 boarding.ts。兩者僅為離線工具，網站未包含 Python 相依套件。遊戲比較影片沿用專案內模型與材質，無音軌，無新增外部素材或費用。

### 2026-12-25 · 0.4.38

原創木馬退場動作。tools/exit-guide.txt 是本次按座位方位排序後、尚未套用曲線的站內參考點，三種出口各 51 幀，每幀 10 人，平面座標以公尺為單位。tools/exit-bake.py 以 NumPy 2.3.5、SciPy 1.17.0 離線生成 exits.ts，網站僅載入軌跡資料。比較影片使用本遊戲渲染，無音軌、外部資產或新增費用。

### 2026-12-25 · 0.4.39

固定陰影快取及檢查程式為專案原創，使用既有 Three.js 0.180.0（MIT，public/THREE-LICENSE.txt）與 WebGL2。日夜對照為專案內 120 人園區的 Chromium 實際渲染，未新增外部資產、音訊、生成服務或費用。既有 GI 光照貼圖未變更。

### 2026-12-25 · 0.4.40

沿用既有六座設施的自製模型和材質。飛車外殼的建立方式改為同列共享，原始造型仍在 art.ts。幾何資料由既有 compact.ts 處理。比較資料與遊戲截圖由專案工具產生。無外部素材、授權變更或新增費用。

### 0.4.41 · 晴灣島座艙
本專案原創。母版在 art.ts 的 seat，依 grip.ts 和既有椅殼尺寸繪製側板、嵌線、護墊、支臂及軸套截面，套用 finishes.ts。供星環飛車、晨曦之輪、極光塔與星河海盜船共用。沿用 Three.js r180 和既有授權聲明，無新增外部模型、貼圖、音樂或費用。npm run build 可重建。

### 0.4.42 · 星芒椅背
本專案原創。art.ts 的 seatBack 保留橫截面、側翼尺寸、八芒星與雙翼飾線母版。沿用 Three.js r180 與 finishes.ts 的織物、琺瑯及金屬材質。無新增第三方依賴、外部素材或費用。npm run build 重建。

### 0.4.43 · 晨曦之輪頂篷
原創母版在 art.ts 的 gondolaRoof。截面、拼接角度、頂篷內外配色與軸座尺寸均隨原始碼保存。沿用 Three.js r180 與 finishes.ts 的琺瑯、黃銅、乳白玻璃及既有授權聲明。無新增第三方素材、依賴或費用。npm run build 可重建。

### 0.4.44 · 晨曦之輪登乘平台
平台母版為 art.ts 的 wheelLanding。木面板、銅邊、止滑條、放射狀扇形欄杆與柱燈由本專案原創，沿用 finishes.ts 的木紋、金屬及乳白玻璃和 Three.js r180，無新增第三方資產或費用。可用 npm run build 重建。

### 0.4.45 · 直梯步態
stair.ts 的輪艙腳步曲線與 transfer.ts 的直梯定位為本專案原創。沿用現有鞋子、角色網格、骨架及 Three.js r180。對照影片用 tools/stair-film.py 及 tools/wheel-replay.py 重現，標籤由本機 FFmpeg drawtext 繪製。未加入外部動畫、音訊、付費服務或執行期依賴。

### 0.4.46 · 2026-12-26

沿用原有園區模型、入口光照貼圖與環境資源。索引重排與共用頂點由本專案 compact.ts、shadow-faces.ts 在載入時產生，未變更母版、UV 或素材授權。無新增外部素材或費用。

### 0.4.47 · 2026-12-26

海風雲層由專案 finishes.ts 的 horizon 與 randomStream(1729) 即時生成，沿用 512 × 512 週期噪聲。無外部影像、新授權或新增費用。tools/sky-review.py 縮時取自本專案實際遊戲渲染，無音軌。

### 0.4.48 · 2026-12-26

極光塔中空承載環、弧形翼紋、檢修蓋、滑靴及燈罩為本專案原創。母版在 art.ts 的 auroraCarriage、auroraLights 與 model 的 k4 分支，材質沿用 finishes.ts。無新增外部素材、授權或費用。運轉影片由 tools/lift-review.py 的 WebGL 輸出編碼，未加音樂。

### 0.4.49 · 極光塔固定站台與行走動作

專案原創。art.ts 的木階、踏條、欄杆和月台沿用園區材質。aurora.ts、stair.ts、transfer.ts 與 crowd.ts 控制動作。使用 NumPy、SciPy 於離線產生路線資料，製作腳本為 tools/aurora-paths.py。未新增第三方素材或付費服務。

### 0.4.51 · 星紋門廊

專案原創模型與著色器，來源為 entrance.ts 的 bay、fan、ceramic。使用 Three.js 幾何和園區既有 noise、surfaces、litByStreet、fixtureLOD。沿用原有石拱門、烘焙貼圖和人行道。沒有新增外部素材、授權義務或付費服務。

### 0.4.52 · 羅盤步道

專案原創。arrival.ts 保存石材剖面、羅盤與幾何嵌邊的繪製程式，沿用專案 finishes.ts 的 noise 與種子產生器、lantern.ts 的照明。使用瀏覽器 Canvas 及 Three.js。沒有新增外部素材或費用。

### 0.4.53 · 花磚大道

原創鋪面圖案和材質程式，來源為 paving.ts。沿用專案的 Three.js、finishes.ts 雜訊與 lantern.ts 路燈照明。未新增外部素材、付費服務或授權義務。

## 0.5.4 · 假人試車

- 物理求解使用 [Dimforge / Rapier.js](https://github.com/dimforge/rapier.js) 的 [@dimforge/rapier3d-compat 0.19.3](https://www.npmjs.com/package/@dimforge/rapier3d-compat/v/0.19.3)。作者 Sébastien Crozet 與貢獻者。Apache-2.0，未修改上游套件。授權全文隨網站以 [RAPIER-LICENSE.txt](public/RAPIER-LICENSE.txt) 散布並內嵌離線 HTML。npm 鎖檔固定稽核版本。WASM 於瀏覽器本機運算，無付費 API。
- 施工黃假人、關節和黑白校準標記由本專案 art.ts 建立。沿用座椅、批次材質與既有程序撞擊音效，未引入人物模型或外部錄音。

### 0.5.6 遊客生活

crowd.ts 的嘴部、手持飲料與冰品、非血腥微粒、表情動作，expressions.ts 的短促合成反應聲及 life.ts 對話為專案原創，沿用既有網格及 Web Audio。無額外模型、音檔或付費服務。合輯字幕以系統 Noto Sans CJK Bold（Google / Adobe，SIL OFL 1.1，https://github.com/notofonts/noto-cjk ）繪製，未分發字型檔。

### 0.5.8 · 2026-12-27

crowd.ts 新增原創手機機身、鏡頭、螢幕與手臂姿態，重用既有角色、飲料杯和實例材質。expressions.ts 延用 Web Audio 即時合成短音。未引入外部素材、音樂、模型、程式碼或額外授權，費用 NT$0。

## 0.6.0 · 晴灣嘉年華

24 種設施由本專案以 festival.ts、art.ts 程序建模，使用既有 Sunline 座椅、護欄、招牌、材質及合批流程。演員、月兔、幽靈、水花、攤位圖案、車體與商品由本專案設計。crowd.ts 加入手持餐點。motors.ts 用 Web Audio 產生短機械與水聲效果。無新增外部模型、音樂、貼圖、生成服務或付費依賴。既有 Three.js、Rapier 與環境資產授權照舊。遊戲畫面及影片來自本專案 Chromium 觸控模擬。

0.6.1 的高速迴旋盤雙側伸縮踏板為專案原創程序模型，來源 festival.ts 與 aisle.ts，沿用既有合批、材質和陰影。影片由本專案在 Chromium 錄製。未增加外部素材、授權或費用。

0.6.3 · 迷你飛機機身輪廓沿用本專案 festival.ts 原創幾何和既有材質。兩支補充 MP4 來自本專案遊戲實測，無聲。無新增外部素材或費用。

### 0.6.4 設施音效

專案原創 Web Audio 程序音效，見 art/stable 的 motors.ts、ride-motion.ts。使用振盪器、濾波與獨立噪音，未引入外部取樣或新音樂。

### 0.6.5 乘坐踏板

專案原創程序模型，art/stable 的 festival.ts 沿用海軍藍與黃銅材質，調整車殼及護舷，未使用新外部素材。

### 0.6.7 月台
art.ts 沿用園區既有琺瑯色、金屬與標牌材質，調整閘口、雙箭頭與站台踏面。自行建模，無新增外部素材、音源或付費服務。

### 0.6.8 登車交會
沿用正式旅客、座椅與站台，新增自主客流的遊戲內重播及截圖。無新增第三方模型、音源、授權或費用。

### 0.6.9 搭乘視野
原創調整 festival.ts 的軸架、塔樓、窗燈和標牌安裝座。沿用既有建模元件、琺瑯材質、燈光與配色，無外部素材、額外授權或新增費用。

0.6.10 雙葉式安全桿、握套及手臂動作均為專案內以 Three.js 製作的原創幾何與程序動畫，沿用原材質及授權，無新增外部素材或費用。

0.6.11 沿用既有模型、貼圖、燈光與音效。新增的排隊錄影為專案遊戲實拍，沒有引入外部素材。

0.6.12 使用原遊戲畫面和既有角色製作實拍。第一人稱合輯的片名條使用 [Noto Sans CJK Bold](https://github.com/notofonts/noto-cjk)，SIL Open Font License 1.1。僅輸出影片像素，未散布字型檔。無新增素材費用。

### 0.6.13 商服互動

本專案新增的海港露台、桌具、圓凳、舞台前區及禮盒均由 festival.ts、crowd.ts 以既有幾何和材質生成，沿用專案授權。沒有引入第三方模型、貼圖或付費服務。實拍字幕沿用 Noto Sans CJK（SIL OFL 1.1），影片未附字型檔。

### 0.6.14 午夜鐘樓與月兔追月

theatre.ts 的鐘面、幽靈、窗格、門幕、屋頂、氣球、月兔和月亮均為本專案原創程序幾何，沿用專案材質與授權。motors.ts 使用既有 Web Audio 雜訊源及濾波器產生風聲與幽靈音效。未下載第三方音樂、模型或貼圖。影片字幕沿用 Noto Sans CJK（SIL OFL 1.1），不散布字型檔。

### 0.6.15 迷宮尋燈、碰碰車與水上碰碰船

本專案在 festival.ts 中以原有幾何、材質與配色製作四盞花燈與星芒，改裝車輛橡膠防撞圈、天線及船尾水花。沿用遊戲既有 MotorBus 程序音效，影片字幕使用 Noto Sans CJK（SIL OFL 1.1）。無外購資產、第三方音樂或新增授權義務。

## 2026-12-28 · 水上滑道 0.6.17
《夢境樂園》專案原創。flume.ts 程序建立充氣筏、抓握把手、導水槽、天窗隧道、支架和階梯。festival.ts 與 transfer.ts 使用既有專案材質及 Three.js 0.180.0（MIT，public/THREE-LICENSE.txt）。效果聲沿用 motors.ts。未匯入外部模型、音樂或付費資產。錄影來自本專案測試場景。

## 2026-12-28 · 晨曦熱氣球 0.6.18
《夢境樂園》原創。dawn.ts 建立拼幅氣球、中央升降塔、桁架、懸吊轉軸、木條吊籃及羅盤地坪。沿用 Three.js 0.180.0（MIT，public/THREE-LICENSE.txt）與現有遊具材質。風聲由 motors.ts 以合成噪音產生，錄影來自本專案場景。無新增第三方資產、授權費或生成服務。

## 0.6.19 · MIDNIGHT
midnight.ts、festival.ts 的無軌底盤、轉盤、提燈、翼飾及舞廳地面均為本專案原創程序模型，沿用既有材質、劇場演出與 MotorBus 效果音。無外來素材或額外授權費。實拍來源為專案內遊戲畫面。

## 0.6.20 · 商服街景
storefront.ts、festival.ts 的五款小店屋頂與陳列、露台救生圈及舞台扇形冠為本專案原創程序模型。沿用既有材質、琺瑯字牌和遊戲人物。實拍來自遊戲，無外部新增素材、字型或付費服務。

## 0.6.21 · 雙人滑筏
伸縮踏板、踏面與跨步動畫均為本專案原創程序內容，使用 flume.ts、raft-walk.ts、stair.ts 與既有 Three.js 元件。側面錄影來自遊戲，不含配樂或外部素材。新增費用 NT$0。

### 0.6.22 手機試玩

試玩場景取自專案原有 docs/crowd-scenes/park52.json、park100.json、park155.json 及 docs/evidence/v060/mixed.json，依原專案條款隨 Web 版發行。無新增外部模型、貼圖、音樂、授權或費用。

### 0.6.23 同園試玩

docs/crowd-scenes/all24.json 是本專案 tools/all-park.mjs 以種子 83 產生的沙盒存檔，僅含遊戲資料。沿用既有模型、共用材質、烘焙、動畫與音效，依原條款散布。無新增第三方素材或費用。
