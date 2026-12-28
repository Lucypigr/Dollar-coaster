# 夢境樂園人群架構與設施擴充契約

適用 art/stable，0.5.9 起。先查 [交接](../HANDOFF.md)、[驗收紀錄](evidence/v059/README.md) 及 [美術基準](ART_BASELINE.md)。這一頁說明目前實作和未來要保護的行為。數值與演算法可以依測量更新。

## 從登記到玩家看到的結果

|責任|現行入口|必須保留的行為|
|---|---|---|
|設施資料|facilities.ts 的 registerFacility、facility、kindOf、queues、isService、isRide、edgeAction、servicePose、visitIntent|每種類型有永久 k。個別實例另有 id。types 為相容舊讀取端的唯讀投影，不能另建一套價格或容量。|
|路網及人流|sim.ts 的 roads、port，fields.ts 的 field，flow.ts 的 plan、steer，life.ts 的 live|建拆、封路、改出入口後重建路網與派生快取。計畫可改，移動需在鋪面內。保護目前遊客到出口的可達性。普通路人不算設施隊伍。|
|Guest Brain 與 Utility AI|life.ts 的 identity、tickNeeds、rank、experience、finishVisit，brain.ts 的 interest|考慮個人預算、票價、排隊成本、距離、刺激、記憶、疲倦與生理需求。急迫狀態可打斷行程。保留冷卻與錯開決策，亂數只作差異來源。|
|Group AI|brain.ts 的 parties、companion 及 life.ts 的步速、等待和會合|單人可獨行。相近新入園者可結成朋友或家庭。允許分開、再會、改去廁所。每人的錢、需求和票獨立。不得指定同伴逐點模仿領隊。|
|環境感知|brain.ts 的 surroundings、chooseSite、reserve、clearSite|挑可達路肩，避開路口與已預約位置。觀景不冒充搭乘。完成投放才更新回收量，路肩失效或閉園可取消。|
|入場及經營|sim.ts 的 step、queueFor、dispatch，station.ts 的 dwell、span、passenger|每次只在實際入座或完成服務時扣一次款，核對人數、容量、排隊順序、維修、故障及關閉。保留自由軌道風險、事故、賠償與疏散。|
|動作與情緒|main.ts 的 frame，spacing.ts、transfer.ts、grip.ts、crowd.ts、expressions.ts|權威位置在模擬層。渲染使用相鄰步插值、步距與姿勢混合。實際等待、害怕、滿意、暈眩、嘔吐與休息觸發對應回饋。以手腳接觸及第一人稱近景檢查。|
|效能與行動裝置|fields.ts、life.ts、crowd-view.ts、crowd.ts、metrics.ts|共享導航與空間桶、錯開重算、批次實例及動畫分級。遠處仍更新交易、位置和需求。保護 Safari 觸控、暫停、回前景及清晰遠景。|

現行邏輯每 0.2 秒推進。每張網最多快取 32 個目的地，以密度和逆向動量計算反向勢場，依目的地錯開約 2.2–3.4 秒更新。近距離採預測速度與局部分離。群體及勢場索引從存檔重建。現有實作在主執行緒執行，尚未驗證 Worker、完整連續介質求解或手機 GPU 加速替代方案。

## 新增設施

在 facilities.ts 最後追加 registerFacility 呼叫。型別 Facility 定義合法欄位。id 必須是下一個連續整數，0 是步道。舊值不得重排、回收或從外部存檔動態註冊。name 唯一，size 為正奇數格寬，每格 4 公尺，cost 為建造費。營業類另填 price、capacity、seconds。票價可為零。單排服務的容量不得超過 size × 4，仍須實測接觸點。遊具另需 thrill、load、dwell 和 lens，依序代表刺激度、不適負荷、上下車停留秒數與座位模型原點上方的鏡頭高度（公尺）。

以下各例獨立，均以目前下一個 ID 38 示範。若同時使用，依序另配新 ID。測試用類型不加入正式清單。

```ts
registerFacility({
  id: 38, name: "紀念品舖", kind: "shop", size: 1,
  cost: 240, price: 6, capacity: 2, seconds: 5,
});
```

```ts
registerFacility({
  id: 38, name: "露天小舞台", kind: "show", size: 3,
  cost: 500, price: 4, capacity: 4, seconds: 18,
});
```

```ts
registerFacility({
  id: 38, name: "迴旋遊具", kind: "ride", size: 3,
  cost: 1600, price: 8, capacity: 6, seconds: 20,
  thrill: 32, load: 10, dwell: 4, lens: 1.08,
});
```

|kind|共用互動與結算|顯示入口|
|---|---|---|
|ride|按偏好及體驗評分，實際登乘收費。動態設施可吸引旁觀者。|座位、上下車、刺激及情緒。須供應機構、座位錨點和模型。|
|shop|考慮預算和購物次數。完成後收費、增加 purchases 並表達滿意。|counter 櫃台動作|
|restaurant|依飢渴、暈眩選擇餐飲，完成後結帳、回補相應需求、產生回收物。|eat，冰品、飲料、漢堡、蛋糕、拿鐵和套餐|
|clinic|暈眩提高求助意願。照護完成後清除暈眩、減少疲勞，事故賠償另循既有流程。|counter 門診動作|
|toilet|依如廁需求選擇，完成後降低尿意。|private，入內時隱藏|
|rest|依疲勞及不適選擇，完成後恢復體力並減少不適。|sit，沿用長椅|
|show|觀眾可排隊付費，完成後增加觀賞記錄並減輕疲勞。旁觀者只能從路肩看運轉中的表演。|watch，面向舞台|
|scenery、bin|無票價與排隊，分別吸引拍照或投放回收物。|photo、toss|
|decoration、road|純擺設及步道，無消費與排隊。|場景模型或鋪面|

### 接線與失敗路徑

1. 用 make(k, x, z, a) 建立實例，沿用放置、地形、碰撞、定價與既有存讀驗證。建造清單讀 types，入口及出口以 port 投影到可通行格。一般服務用同一出入口。遊具可有分離出口，客製軌道沿用 gates。無路、關閉、維修、沒錢時不得接受新訂單。
2. 現有類型由註冊自動進入共用選擇與動作分支。新增全新語意時，擴充 Facility、註冊檢查、互動查詢以及共用評分、取消、完成、存讀與動作處理。禁止另寫設施專屬的人群主迴圈、追蹤節點隊伍、收費器或顯示座標補丁。
3. 沿用 choose → walk → queue → ride → choose 或離園。ride 狀態也代表服務中的顧客。服務預約鎖定 p.order，完成時才扣預約價，舊 v1 無訂單的已付款遊客不可再扣。路肩互動走 walk、pause 和完成清理，不佔售票名額。
4. 每種新外觀仍須在 art.ts 與對應模型模組提供正式資產、陰影、LOD、碰撞及授權。新遊具要提供 seats、運動更新與正確座位順序，驗證 transfer、riderDrop、握把和鏡頭。0.6.0 有雙人舞及不同餐點。多人桌位分派和跨場演出排程尚未提供。共用介面只接入遊客，不能代替專屬內容。
5. 測試專用註冊在 tools/facility-test.mjs 的隔離程序內。加入新正式內容前，另驗證玩家從建造、開園到讀檔後的全流程。更新 ASSET_CREDITS、規格、實測結果與交接。

## 可重現試玩與自動回歸

- 從 [試玩場景](crowd-scenes) 取得 park52、park100、park155 或 square52、square100、square155 的 JSON。先匯出自己的進度，再在遊戲選單點「匯入」選取測試檔，切換 1× 營業。使用獨立瀏覽器設定檔可隔離測試存檔。這些是 0.5.6 示範園生成的歷史 v1 快照，並非玩家手機個資。人數指起始值，維持正常入園。
- park52 從零排隊的單側長列開始。看前 4 秒能否分流，再看入口到十字路口的雙向超車與穿越。park100 觀察營業中消費、如廁、靠邊拍照及聊天。park155 看熱門隊伍旁能否通行，封路後是否改道，存讀後關園能否離場。square 系列用相同負載檢查廣場寬度、轉角及雙向人潮。個別需求用 tools/day-fixture.mjs 的 food、wc、bench、cross、chat、photo、toss、ride、sick 等場景重現。
- Node 24 根目錄執行以下命令。npm test 已含 test:crowd。後者單獨執行時只涵蓋新註冊與場景檢查，舊檔、路網、事故、群組、動作和其他測試仍需跑全套。

```sh
npm ci --ignore-scripts --no-audit
npm test
npm run build
node tools/avenue.mjs . docs/crowd-scenes/park52.json
node tools/flow-window.mjs docs/crowd-scenes
node tools/flow-long.mjs
node --expose-gc tools/brain-cost.mjs . docs/crowd-scenes
```

自動測試採寬容的退化檢查。入口至少八人且 85% 集中同側時，連續時間須少於五秒。六場均須有雙向流動、橫向通行、遊具及生活服務完成，步行不離路、不跳步。五秒移動不足半公尺的滑動樣本低於 0.5%，距離不足 0.48 公尺的樣本低於 1%。三組長測再檢查個別低位移及閉園。這些是現行警戒線，完整條件見 tools/crowd-test.mjs。220 人只用於額外模擬壓力測試，遊戲仍維持 155 人上限。

### 畫面與效能

將前一驗收版與候選版分別啟動 Vite，以下用 5091 和 5092。瀏覽器工具需 Python Playwright、Chromium 和 FFmpeg。輸出用新資料夾，禁止覆蓋基準。

```sh
python tools/people-frames.py docs/crowd-scenes /tmp/crowd-check/frames http://127.0.0.1:5091 http://127.0.0.1:5092 --flow
node tools/crowd-report.mjs /tmp/crowd-check/frames
python tools/living-play.py http://127.0.0.1:5092 /tmp/crowd-check docs/crowd-scenes/park52.json park 3
python tools/day-play.py http://127.0.0.1:5092 /tmp/crowd-check/detail photo toss chat food
```

比較固定鏡頭 JPG、三角形、Draw Calls、含回讀耗時與 P95。截圖差異須人工檢視，允許有證據的畫質升級。連續 65 秒錄影核對俯視與第 44 秒後的第一人稱，觀察逆向避讓、腳步、座位對齊、穿模、表情和轉場。遊戲時鐘為 1×，取樣率與裝置 FPS 分列。

iPhone Safari 用同一裝置、相同版本設定與鏡頭、相同百人以上場景，點「☰ → 本機效能 → 開始量測」，維持前景 15 秒後下載 JSON。比較前後兩份真機報告可執行以下命令。

```sh
node tools/crowd-report.mjs /tmp/crowd-check/frames before-phone.json after-phone.json
```

程式檢查畫質、解析度、視角模式、速度、時段、建物數、樣本完整性及 FPS、P95 一致性。裝置型號、Safari 版本、溫度、鏡位及實際操作需另記。檢查觸控點人、漫遊、返回、縮放和背景恢復。未取得實機報告須保留待驗標示。不能從軟體繪製換算真機。

## 替換技術的條件

代理可以改進或更換演算法。先保存現行版本、場景、命令與失敗案例，在相同硬體及輸入上對照，至少解決一項可觀察問題並記錄其他指標、限制和回復路徑。以實際畫面、經營結算、存檔及手機體驗驗收。不同演算法不必重現逐人路線或舊演算法的內部資料結構。若需調整過時測試，保留舊證據並以同等或更強的行為檢查取代。未證實的研究候選、模擬結果與正式實機驗收分開記錄。

## 0.6.0 實際接線與新增驗證

本版新增 14–30 號遊具及 31–37 號商服。以 facilities.ts 的 ride(14, …) 和 service(37, …) 為實例，兩者都呼叫 registerFacility。festivalInfo 提供類別、招牌和建造說明。這組外觀由 art.model 交給 festival.ts，動態子組件獨立合批，不能進舊靜態商店快取。後續擴充需按內容指定類別、模型、動畫和聲音，避免無意套用本版 ID 區間的預設值。

- preferences 保留原六種偏好，再把園內實際存在的新遊具加入候選。曾直接擴大所有園區的隨機池，導致既有固定種子事故案例少載一人。改為按園區取候選，保留原斷言。
- sim.port 對 20、30 的出口反轉縱向距離。讀取兩端步道連通性，經原有 queueFor、dispatch、step 和 finishVisit。載客由正面到背面，空車回送，未提供任意延伸路線或反向售票。纜車每輪交換纜線，reverseCable 隨 v1 存檔保留。五種配色存於 livery，不改自由軌道 paint。
- ridePhase 與 passenger 分離運行和上下車，transfer 的入口及出口使用同一座位變換。眼高 1.04 m，座椅沿用實體握桿、riderDrop 和手臂 IK。表演使用 watch，售票觀眾計入 views，旁觀者沿用路肩。
- npm test 會執行 tools/festival-test.mjs。每種設施既測備妥的隊伍，也從入口外兩格開始，由 Guest Brain 自行選擇並走入隊伍。混合園區使用固定種子，檢查實際隊伍與多點收入。重新產生場景、觸控測試及影片參考 [驗收紀錄](evidence/v060/README.md)。

## 0.6.1 · 月台交接

由 life.ts 處理路網及等待。dispatch 確認交易時，id 14、16、17、19、21、22 的新批次設定 aisle。p.seat 保留派車序號，chairIndex 按 aisle.ts 的 bayFor 投影到實體座位。舊 v1 在途批次缺少 aisle 時沿用原映射，下輪才啟用。不可把座位投影當作收費或排隊順序。

transfer 在有遊客座標時從實際排隊位置出發，approachBay 計算月台局部路線，雙臂依各端轉軸分流。station 只錯開進出動作，維持總停留秒數。landing 在渲染與 sim.step 共用，出站後回交原人群模擬。這層不負責園區尋路。新機構若適合此模式，先依座位實際方向建立唯一對應，檢查正面及左右出口、舊存檔、手部、機構淨空與滿載錄影，再確認是否採用。[同條件數據](evidence/v061/README.md)

### 0.6.2 旋轉月台的分流與停步

station.passenger 依售票順序相隔 0.24 秒進站，離座則反向相隔 0.16 秒。每人離場行程同長，先到者在 landing 等待共用模擬交接。aisle.approachBay 提前對準落點並向外多留 0.23 公尺。transfer 在等待時停止擺步。未新增尋路、碰撞解算、收費或存檔欄位。擴充座數時須確認最晚出發者仍有足夠的停站時間，重跑[所有載客量與出口配置](evidence/v062/README.md)。

### 自主排隊回歸

tools/voluntary.mjs 從空園跑正常售票，將當班隊伍的座位序號與實際座標交給 platform-audit.mjs。測量使用設施副本並復原亂數狀態。重播分別統計售票當下、進站與離場。見[0.6.2 實測](evidence/v062/flow-summary.md)。中心距離無法取代肢體、機構和其他路人的近景檢查。

復原後的[原始資料、重播存檔及量測方式](evidence/v062/flow/README.md)納入工程版。自主驗收同時核對逐班種子、步號、設施、人數與售票金額及整體指標。tools/seat-contact.mjs 使用實際座椅局部軸和角色網格，補充座位錨點與握把測試。見 [0.6.3 檢查範圍](evidence/v063/README.md)。

### 設施音效與模擬隔離（0.6.4）

音效只能讀取運轉狀態。使用 MotorBus 管理距離與各設施冷卻，禁止消耗遊客決策或經營亂數。需同步動畫時共用路線參數，如 ride-motion.ts 的 driveAngle 與 surge。新增聲源須覆蓋靜音、近距優先與亂數隔離，見 tools/motors-test.mjs 及[觸控與離線驗證](evidence/v064/README.md)。

### 0.6.6 月台方向與位置分開驗證

路線決定行進位置，方向須在轉角連續銜接，接近座位時先固定參考方向再轉身，避免插值中途換側。修改 transfer.ts 或 aisle.ts 時以 npm test 內的 station-turn 及 turn-variants 驗證上下車、轉向、舊座序及兩側出口，並保留自主派車回歸。若要改路線可依實測更新基準，不能把姿勢平順當成淨空已通過。見 [0.6.6](evidence/v066/README.md)。

### 0.6.7 閘口與下車落點

新增同類設施須讓場景幾何、夜燈、乘客與模擬使用相同出入口。gate.ts 的 opening、festivalRails、remoteStation 決定邊界開口、欄杆與對站；art.ts 和 main.ts 跟隨。共用口分時通行，偏移口須保留轉彎淨空。觀光小火車與觀光纜車由另一側下車。aisle.ts 的 roadLanding 提供 transfer.ts 與 sim.ts 共用的道路落點，保留個人橫向位置與排距。新增車型按座位順序驗證實際下車方向，不另做導航、扣款或排隊。

執行 node tools/festival-gate.mjs，檢查滿載進出、偏移出口、遠站間距及模型射線。保留自主客流與近鏡目視檢查。可用同情境比對證明更優的做法替代，須公開未涵蓋的姿勢與設備。[取樣範圍及重播](evidence/v067/README.md)

### 0.6.8 乘客交會與重播

乘客在路上的位置由 life.ts 和 spacing.ts 決定。sim.ts 沿用原有票序、座號與班次。遊具停靠後，main.ts 按座號收集同一班旅客，將實際候車位置及停靠座椅傳入 boardingSpace(b, seats, queue, exit)。每個設施按班次結束時間和上下車階段快取，讀檔時依同一組座位與旅客重建。舊檔人數或錨點不完整時保留原動線。

boarding-space.ts 透過 station.ts 的 passenger 及 transfer.ts 的 transition 預算位置。六款分流走道只處理登車前四秒，其餘十一款依停靠時間預算上下車，連續交會採相同側向避讓。以 12 Hz 取樣、平滑水平位移，每幀插值。端點維持原位，不將位移寫回存檔、導航或票務。這是同班旅客之間的間隔調整，沒有解算乘客與每個機械零件的碰撞。

擴充時同步驗證滿載、偏移出口、自主發車、讀檔重建與單幀移動距離。車輛停靠時座椅錨點須穩定。若要更換方法，使用相同場景與判定比較間距、步幅、畫面及運算成本。[重播說明](evidence/v068/README.md)

### 安全桿與乘客共用時鐘

設施仍由 facilities.ts 註冊。可乘坐的擴充設施在 festival.ts 建立座位後，art.ts 呼叫 restraints，依 station.ts 的 passenger 和 aisle.ts 的 bayFor 更新實例。transfer.ts 在個人上車進度 95% 時完成就座，最後 5% 收桿，下車反向。main.ts 將同一角度傳給 crowd.draw，近中景用兩節手臂追蹤左右握套。沒有新增計費、尋路、存檔欄位或第二個模擬時鐘。新增座型要核對 grip.ts 的眼高與握點、上下車時序和所有既有編號範圍，並擴充[回歸案例](evidence/v0610/README.md)。

### 排隊與登車的銜接

從 0.6.11 起，main.ts 的排隊插值座標與 boarding-space.ts 的進站軌跡起點共用 queueOffsets。相距不足 0.5 m 時，依兩人連線反向分攤偏移，合計每人上限 0.04 m，零距離不指定任意方向。首點偏移帶入既有時間平滑，離站不套用。只調整同一擴充遊具的畫面，保留 life.ts、票價、座位和存檔。以 [94 班資料與擺錘存檔](evidence/v0611/README.md) 重播。擠在一起的多群、部分上車或完全重合的站位仍可能過近。

### 月台附近的行人與遊客對話

遊客一旦派車，life.ts 會把乘客移出路面避讓，但走進月台仍需時間。0.6.12 在 main.ts 先更新乘客，將處於上下車階段且低於 0.55 m 的腳部位置交給 gate-space.ts。以現有道路插值腳點、queueOffsets 和 flow.ts 的 pavement 檢查為準，在附近做小幅移動。前四輪同時處理乘客與行人，最後三輪優先讓行人彼此分開。偏移按遊客身份暫存，離開區域後衰減。沒有改動尋路、計費、存檔座標、派車或模型。這是畫面上的避讓，仍可能穿插。

expressions.ts 在記錄可點選位置、處理語音之後，檢查同幀已顯示的台詞。相同台詞只佔一個泡泡。遊客個別狀態照常更新，可點選讀取。詳見[取樣與限制](evidence/v0612/README.md)。

## 0.6.13 商服交接

商服沿用原隊列、預留訂單與 finishVisit。服務中的 seat 是客人序號，batch 為零，不能當成實際用餐人數。例見 facilities.ts 的 service(35, …)、festival.ts 的 servicePlace(35, i) 和 main.ts 的 serviceFrame(b, i, p, ridePhase(b, acc) / b.cycle)。前者把桌椅放在模型局部座標，後者從等待中的 p.x、p.z 出發，依 b.a 旋轉到對應位置。離場使用與 sim.ts 相同的 port(b,true) 和 roadLanding(i,b.batch,b.k)。取樣不修改訂單、金額或存檔。服務姿態由 crowd.ts 處理，收費與需求效果仍由模擬決定。

擴充時同步定義容量與位置、服務動作、入口及離場樣式，將新 ID 納入對應分支及測試。位置測試無法排除動態交叉，另看[七款滿載重播與限制](evidence/v0613/README.md)。

## 0.6.14 共用乘坐時鐘

鬼屋 27 和室內故事乘騎 29 仍由 facilities.ts 註冊，四席共用既有派車及上下車。sim.ts 的 ridePhase 排除上下車時間，festival.ts 用運轉秒數除以 b.cycle，theatre.ts 和 motors.ts 根據這個進度直接取樣。新增演出不持有另一個計時器，不改動人群 RNG、隊列、收入或存檔。參見[測試與限制](evidence/v0614/README.md)。

## 0.6.15 乘坐互動

碰碰車 18、碰碰船 25 和迷宮 28 繼續由 facilities.ts 註冊。遊客判斷、預約、收費及隊列歸原系統管理。festival.ts 為每個模型的 root 註冊一份 midway.ts 互動狀態，main.ts 的 challenge() 只讀取當前第一人稱的設施。例見 dock() 的 add("內線", "inner") 和 playAction("inner")。返回管理釋放線路選擇與衝刺，停機回捲時清場。狀態由 WeakMap 按模型隔離，不佔用玩家存檔欄位。

Arena 依 ridePhase 以每秒 60 個物理步計算追逐目標、轉向、圓形防撞圈與等質量碰撞。小船響應較慢，回彈較弱。碰撞次數統計首席的有效接觸，同次反彈有 0.45 秒去重。Lanterns 依 driveAngle 計算前方四盞花燈的接近區段。這些是當次乘坐的局部挑戰，重建視圖或重讀中途存檔後回到自動運行，分數不換取遊戲貨幣。詳見[限制及重播](evidence/v0615/README.md)。

### 交通設施兩端驗收
[0.6.15 測試](evidence/v0615/transit/README.md)沿用 port、roads、step、identity 與實際座位變換，先分別斷開兩站，再以四個朝向驗證兩班載客及閉園離場。纜線交替不改售票方向。重播使用預置隊伍，不能代替自然客流測試。

### 0.6.16 持續讓路
gate-space.ts 使用 WeakMap 記錄同一遊客連續讓路的起點。只在畫面上對有移動空間的路人放寬偏移上限。未改共用道路、排隊、收費與座位。更換方法前對照[短窗及完整時鐘重播](evidence/v0616/README.md)，核對路人及乘客兩類距離，不可僅改善單一配對。

### 0.6.17 水上滑道
26 號沿用原有派車與隊伍、穩定座號、出入口、上下車時相及票款。transfer.transition 使用 flume.landingHeight 平滑銜接八階踏步，再轉入座椅姿勢。重播時保留左、中、右出口與滿載兩席。踏面中心與腳底射線檢查不等同每幀階梯足部 IK。[檢查結果](evidence/v0617/README.md)

### 0.6.18 升降塔與懸吊乘客
22 號預留原有八席入口座標，繼續使用 aisle、chairIndex、transfer、restraints 和原有收費流程。由週期進度重算塔高、外傾、吊籃旋轉與風聲，無新增存檔欄位。舊版運轉中讀檔會套用新路徑，座號與派車時間沿用。驗證同版途中載入及八席姿態，見[重播記錄](evidence/v0618/README.md)。

### 0.6.19 午夜與月兔
註冊仍為 facilities.ts 的 27 和 29，沿用同一套人流、分派、候車、上下車、收費和存檔。festival.ts 將 27 的 chair 掛在 midnight.ts 的轉盤上，眼位、乘客和壓桿跟隨它。以絕對運轉進度重算位姿，舊存檔若在中途會直接套用新動作，保留座號、週期及收入。29 沿用原軌道。變更前後的車身和同版滿載讀回見[紀錄](evidence/v0619/README.md)。

### 0.6.20 店面與服務點
31 至 37 的訂單、價格、需求回補與預留沿用 facilities.ts 與共用結算。以 33 為例，storefront.ts 繪製磨豆機和櫃檯樣品，排隊客由 servicePlace 和 serviceFrame 定位。顧客手持品、付款與離場仍由原有系統驅動，櫃檯樣品不另產生交易。保留 35 餐桌、36 座位與 37 觀眾動線。[滿載與觸控重播](evidence/v0620/README.md)

### 0.6.21 滑筏支撐
26 號沿用 passenger 的進度、chairIndex、boardingSpace、共用隊伍和收費。transfer.transition 在停筏階段呼叫 raftWalk，依座椅世界姿態、設施原點和相位決定兩腳接觸點。stairSolver 的 Flight.raft 選用這些落點並補償入座時的骨盆位移。遠景代理沿用原分級，不額外建立人群或計時器。沒有新增存檔欄位，舊版途中存檔讀回後依原座號、進度套用新動作。[驗收與限制](evidence/v0621/README.md)

### 0.6.22 試玩與交錯回歸

[手機試玩](evidence/v0622/README.md)沿用指定 JSON、validate、rebuild、既有模擬及視覺避讓。獨立 95 幀重播將最小距離 0.13 m 列為該樣本的退化下限，不能用作正常社交距離或無碰撞保證。短期路徑外推在三種更新率均減少過近次數，卻使最接近的兩人更靠近。維持 0.6.21 行為。日後可用相同或更完整的資料證明替代方案，無需保留特定解法。

### 全 24 種同園 · 0.6.23

[同園驗收與重播](evidence/v0623/README.md)。tools/all-park.mjs 經 make、conflict、roads 和 step 建立壓力場景，中央步道連接兩個交通目的站。只有測試程式指定佈局、維修請求和亂數種子。遊客由原始入口生成，使用原有選擇、排隊、結算與離園流程。遊具上車扣款，商服結束結算，急救站以服務完成次數核對。試玩開啟後恢復一般亂數及玩家管理，不含測試用維修操作。
