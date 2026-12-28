## 2026-12-28 · 0.6.23 全 24 種同園試玩

從 art/stable bda9b69 接續。[一鍵試玩](https://lucypigr.github.io/Dollar-coaster/?trial=all24)可在同一座園區查看 17 款遊具與 7 款商服。沿用 0.6.22 的試玩專用存檔、藍圖與本機量測，保留原有四個入口。一般遊戲不下載此場景。不改畫質、需求、票價、容量、路網演算法或存檔格式。新增支出 NT$0。

[同園驗收](docs/evidence/v0623/README.md)含重播、收支與限制。三個種子各 600 秒，均有 24 種完成使用。玩家試玩後回覆「遊玩沒什麼問題」。本次整體遊玩回饋良好，保留現行版本。未取得裝置型號、iPhone Safari 的 FPS、P95 或硬體 GPU 量測。擁擠路口仍可能短暫交錯。

[工程 704c8e4](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52296292154)、[部署 2021058](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52296895296)通過。[首輪驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52297062087)在 Chrome 步驟超過 5 分鐘被取消。時限延長為 10 分鐘並即時輸出，保留全部斷言。[工程 0d927a3](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52298075038)與[正式站複驗 fc0abd2](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52298070823)通過。Chrome 159 顯示 0.6.23，兩個混合試玩入口正常、65 檔雜湊相符、32 支 MP4 起播、頁面錯誤為零。複驗用時 4 分 35 秒。工作流程異動未更動站台檔案。CI 提示部分官方動作改由 Node 24 執行。

## 2026-12-28 · 0.6.22 手機試玩與量測

從 art/stable 76c59c3 接續。開啟[混合園區](https://lucypigr.github.io/Dollar-coaster/?trial=mixed)，保持橫向與前景，等待自動量測。main.ts 載入指定存檔，metrics.ts 分列幀時間與 CPU 計時，試玩存檔、備份及藍圖與個人進度隔離。一般入口、設施、資產、遊客邏輯及個人存檔格式不變。新增支出 NT$0。

[四個入口、逐項驗收與重播](docs/evidence/v0622/README.md)。跨群預測會使最差距離縮短，未採用。tools/gate-traffic.mjs 新增最近距離回歸。保留擁擠路口短暫交錯限制。待 iPhone Safari、硬體 GPU 及玩家最終觀感驗收。避免反覆微調軟體渲染或行人距離。

[工程 bd6a675](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52291445432) 通過。[Pages 00a4888](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52291925939) 首輪上傳成功後一度查無同名產物，同提交重跑成功。[首次正式驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52292203887)已通過試玩量測，但影片網址誤帶試玩查詢參數。改以站台根網址組合後，[工程 bda9b69](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52292831022)及[正式站複驗 8de4a9f](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52292835447)通過。Chrome 159 讀到 0.6.22，63 檔雜湊相符，31 支 MP4 起播成功，頁面錯誤為零。驗證腳本修正未變更部署產物。部分動作由 Node 24 執行，有 Node 20 淘汰提醒。

## 2026-12-28 · 0.6.21 滑筏跨步

從 art/stable 1818026 接續。＋ 建造 → 水上 → 水上滑道，接路後可從月台側面觀察上下筏。flume.ts、raft-walk.ts、transfer.ts 與 stair.ts 接入雙踏板和交替落腳。保留原有兩席、票價、時間、路線、壓桿、需求及存檔。新增支出 NT$0。

[同鏡位實拍、三出口測試和限制](docs/evidence/v0621/README.md)包含共用樓梯回歸。後續檢查跨群交錯，依玩家可見影響判斷能否改善，避免反覆調整同一小細節。硬體 GPU、iPhone 及最終美術驗收待辦。

工程 [76c59c3](https://github.com/Lucypigr/Dollar-coaster/commit/76c59c3513ee51a138c798f2b8bd23705839b0c6)，[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52287525197)、[Pages 部署 9dc99bd](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52288221021)、[正式站驗證 09776ad](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52288363746) 通過。[正式站](https://lucypigr.github.io/Dollar-coaster/) HTTP 200，Chrome 159 顯示 0.6.21，58 檔雜湊相符，觸控流程與 30 支 MP4 起播成功，頁面錯誤為零。CI 提醒部分官方動作已改由 Node 24 執行。

## 2026-12-28 · 0.6.20 商服街景

從 art/stable c8087d5 接續。＋ 建造 → 商服，選色、放置、接路。新 storefront.ts 為五種小店加入不同簷口、屋形及商品設備。festival.ts 加入餐廳救生圈與舞台扇形冠。沿用原有服務座標、金流及存檔。新增支出 NT$0。

[七款實拍、測試與限制](docs/evidence/v0620/README.md)含全店招牌射線、日夜與滿載服務。後續依滑筏跨步、跨群短暫交錯與最終玩家體驗證據判定剩餘工作，不追逐軟體繪製 FPS。硬體 GPU、iPhone 與最終美術待驗。

工程 [7f977d7](https://github.com/Lucypigr/Dollar-coaster/commit/7f977d7a24c640d43736e562c13c6e1d57a1ee2b)，[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52283587434)、[Pages 部署 64c7c9f](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52284243083)、[正式站驗證 0d79fd1](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52284990420) 通過。[正式站](https://lucypigr.github.io/Dollar-coaster/) HTTP 200，Chrome 159 顯示 0.6.20，57 檔雜湊相符，觸控流程與 29 支 MP4 起播成功，頁面錯誤為零。CI 提醒部分官方動作已改由 Node 24 執行。 [首輪驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52284411635)誤用 390 高度，實際有字幕列為 456。逐檔指定尺寸後[工程 1818026](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52284987505)通過，遊戲與影片未更動。

## 2026-12-28 · 0.6.19 午夜無軌車

從 art/stable 1f75eed 接續。＋ 建造 → 沉浸 → 鬼屋，接路後點搭乘。midnight.ts 讓四人無軌座艙滑向演出，再隨三次現身後退傾斜，29 號月兔故事車保留原軌道。票價、座號、上下車、收費及存檔沿用。新增支出 NT$0。

[實拍、測試及限制](docs/evidence/v0619/README.md)含兩版室內對照、滿載途中存讀與日夜視角。下一步檢查商服店屋差異，保留滑筏跨步、跨群交錯、最終美術及 iPhone 硬體驗收待辦。

工程 [c8087d5](https://github.com/Lucypigr/Dollar-coaster/commit/c8087d5bc403893e1e94b0029bd6e017bc08a61f)，[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52280390211)、[Pages 部署 bbbfccb](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52280970327)、[正式站驗證 6b6e831](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52281100167) 通過。[正式站](https://lucypigr.github.io/Dollar-coaster/) HTTP 200，Chrome 159 顯示 0.6.19，56 檔雜湊相符，觸控流程與 28 支 MP4 起播成功，頁面錯誤為零。CI 提醒部分官方動作已改由 Node 24 執行。

## 2026-12-28 · 0.6.18 晨曦熱氣球

由 art/stable ac32f51 接續。玩家從「＋ 建造 → 家庭 → 旋轉熱氣球」選色並接路，搭乘時會升空、外擺、緩轉觀景。dawn.ts 建立中央升降塔、四組懸吊氣球及反轉籃，motors.ts 接入風聲。保留原 ID 22、八席、站位、票價、週期、存檔、壓桿及迷你飛機。新增支出 NT$0。

[驗收、限制及重播](docs/evidence/v0618/README.md)含途中存讀、舊版對照、飛行軌跡及第一人稱。下一步優先區分鬼屋與故事乘騎機構及店屋外觀。滑筏跨步、跨群交錯、最終美術、硬體 GPU 與 iPhone 實機仍待核對。

工程 [1f75eed](https://github.com/Lucypigr/Dollar-coaster/commit/1f75eedaa8461db053183d918a96f58882b9510b)，[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52277894265)、[Pages 部署 a286a89](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52278274406)、[正式站驗證 e1e78e2](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52278405157) 通過。[正式站](https://lucypigr.github.io/Dollar-coaster/) HTTP 200，Chrome 159 顯示 0.6.18，55 檔雜湊相符，觸控流程與 27 支 MP4 起播成功，頁面錯誤為零。CI 提醒部分官方動作已改由 Node 24 執行。

## 2026-12-28 · 0.6.17 雙人滑筏

從 art/stable 45f7b43 接續。玩家由「＋ 建造 → 水上 → 水上滑道」建造，接路後搭乘。26 號使用獨立的雙人充氣筏、三處側傾、兩段天窗隧道、升高的登筏平台和八階踏步。保留 24 號泛木、兩人容量、路線、聲音、票款、配色、ID 與存檔。新增支出 NT$0。

[24 款核對、限制及重播](docs/evidence/v0617/README.md)包含 17 款首席視線、113 席固定模型距離與實拍。node tools/eye-clearance.mjs 另行執行。近期缺口為飛機與熱氣球共用升降臂、兩款暗乘共用底盤和店屋重複。後續優先改善機構及可玩差異，保留正式美術。全身交錯、硬體 GPU、iPhone 實機及最終美術待確認。

工程 [ac32f51](https://github.com/Lucypigr/Dollar-coaster/commit/ac32f517c89de9a904ac91306ec62db6e257f48c)，[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52274971215)、[Pages 部署 2442e14](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52275457372)、[正式站驗證 d1b12c1](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52275581109) 通過。[正式站](https://lucypigr.github.io/Dollar-coaster/) HTTP 200，Chrome 159 顯示 0.6.17，54 檔雜湊相符，觸控流程與 26 支 MP4 起播成功，頁面錯誤為零。CI 提醒部分官方動作已改由 Node 24 執行。

## 2026-12-28 · 0.6.16 月台交會

從 art/stable 01c35d9 接續。大型迴旋擺錘等遊具的路人在連續讓路 0.8 秒後可多挪 35 cm，仍須留在步道上。只有畫面位移，未改 AI、費用、存檔、遊客上限或畫質。新增支出 NT$0。

[實拍與重播](docs/evidence/v0616/README.md)記錄 15、30、60 Hz 交會取樣、路人步幅及失敗方案。30 Hz 過近配對幀 83 → 71，仍有短暫交錯。下一步按全部設施的實際畫面核對最終美術、上下車及第一人稱缺口，不反覆調整單一場景。硬體 GPU 與 iPhone 真機待驗。

工程 [45f7b43](https://github.com/Lucypigr/Dollar-coaster/commit/45f7b4337d2626422e013658180b52e0a4544648)，[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52271540267)、[Pages 部署 4831f8c](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52272060333)、[正式站驗證 ccf9fee](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52272216657) 通過。[正式站](https://lucypigr.github.io/Dollar-coaster/) HTTP 200，Chrome 159 顯示 0.6.16，53 檔雜湊相符，觸控流程與 25 支 MP4 起播成功，頁面錯誤為零。CI 提醒部分官方動作已改由 Node 24 執行。

## 2026-12-28 · 0.6.15 交通驗收

基準 e471fd9。新增 [交通回歸與兩段 MP4](docs/evidence/v0615/transit/README.md)。四向 16 班 112 人次均到站離園，兩款途中觸控存讀成功。npm test 加入 tools/transit.mjs，tools/festival-film.py 新增 TRANSIT_SAVE。遊戲檔案未變，維持部署 9919159。尚待跨群交會、最終美術及 iPhone 實機。新增支出 NT$0。

工程 [01c35d9](https://github.com/Lucypigr/Dollar-coaster/commit/01c35d998a675dc3d11aee0670bf8be9c5f67f1d) 的 [Park checks](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52269386294) 完整測試與建置成功。

## 2026-12-28 · 0.6.15 乘坐互動

從 art/stable c199ab1 接續。選「＋ 建造 → 家庭／水上／沉浸」，在碰碰車和船的第一人稱用內線、外線及衝刺，或在迷宮導覽車沿途點亮四盞花燈。midway.ts 依原有運轉時相模擬局部碰撞和挑戰。沒有操作仍可自動完成。分數不跨局保存，不另行收費，原遊客、票款、存檔和烘焙沿用。新增支出 NT$0。

[實拍與測試](docs/evidence/v0615/README.md)記錄切線、點燈、暫停、壓力測試、船尾水花穿入修正與重播方法。方向為輔助控制，迷宮仍為導覽車。手動自由駕駛及選路未實作。全身交錯、交通設施兩端、最終美術和 iPhone 真機仍需確認。下一步核對交通設施運送遊客與站點，不重作全園。

工程 [e471fd9](https://github.com/Lucypigr/Dollar-coaster/commit/e471fd99fb5cd8c91d650c7fdb7d9a814a5cd43c)，[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52267398281)、[Pages 部署 9919159](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52267896679)、[正式站驗證 15eb33f](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52268016346) 通過。[正式站](https://lucypigr.github.io/Dollar-coaster/) HTTP 200，Chrome 159 顯示 0.6.15，52 檔雜湊相符，觸控流程與 24 支 MP4 起播成功，頁面錯誤為零。CI 提醒部分官方動作已改由 Node 24 執行。

## 2026-12-28 · 0.6.14 午夜鐘樓與月兔追月

從 art/stable 240acd4 接續。「＋ 建造 → 沉浸」選鬼屋或室內故事乘騎，接路後點搭乘。theatre.ts 依既有乘坐時鐘驅動兩組原創場景、門幕和光源，motors.ts 同步風聲與幽靈音效。保留四席、路線、票價、遊客、存檔及全園烘焙。新增支出 NT$0。

[實拍與回歸](docs/evidence/v0614/README.md)含 209 項測試、24 款觸控模擬、兩款滿載首席影片、三時段、舊檔及混合場景對照。室內軟體渲染降至 1.41 FPS，真機與硬體 GPU 未測。兩款演出已區分，仍使用相同車廂和路線。後續優先核對導覽式迷宮、碰碰車與船的實際互動差異。保留遊具接觸、交錯動線與真機驗收待辦。

工程 [c199ab1](https://github.com/Lucypigr/Dollar-coaster/commit/c199ab16b2842e5a1d3d9bf925c79a7111582020)，[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52263167751)、[Pages 部署 035efeb](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52263642620)、[正式站驗證 65a2f89](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52263792589) 通過。[正式站](https://lucypigr.github.io/Dollar-coaster/) HTTP 200，Chrome 159 顯示 0.6.14，51 檔雜湊相符，觸控流程與 23 支 MP4 起播成功，頁面錯誤為零。工程 CI 提醒部分官方動作已改由 Node 24 執行。

## 2026-12-28 · 0.6.13 商服滿載互動

從 art/stable db8d2f3 接續。在「＋ 建造 → 商服」選擇並接路。service-floor.ts 與 festival.ts 共用桌椅座標，main.ts 以實際隊列位置入場。急救站有兩席，餐廳四桌八席，舞台十人分兩排。紀念品有禮盒，餐點動作依共同時段進行。修正 batch=0 導致多人重疊離場的問題。沒有更改存檔格式、消費結算、遊客數或渲染精度，新增支出 NT$0。

[測試、實拍與限制](docs/evidence/v0613/README.md)含 205 項測試、24 款觸控模擬、七款商服實拍、舊檔保護與混合園區對照。七款滿載 32 人結算 268。仍有交叉路徑、道具與身體接觸、導覽式迷宮和室內故事差異待驗收。下一步優先檢查鬼屋與故事乘騎的場景事件。勿以軟體渲染代替硬體 GPU 或 iPhone Safari 驗收。

工程 [240acd4](https://github.com/Lucypigr/Dollar-coaster/commit/240acd4006bce75c88e17c41637189930d0a1b6d)，[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52260235133)、[Pages 部署 36c0ef4](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52260652700)、[正式站驗證 6ee7ca8](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52260769899) 通過。[正式站](https://lucypigr.github.io/Dollar-coaster/) HTTP 200，Chrome 159 顯示 0.6.13，50 檔雜湊相符，觸控流程與 22 支 MP4 起播成功，頁面錯誤為零。Actions 提醒部分官方動作已改由 Node 24 執行。

## 2026-12-28 · 0.6.12 月台行人與對話

從 art/stable 33a799c 接續。「＋ 建造 → 刺激 → 大型迴旋擺錘」接路後觀察遊客上車。對話泡泡排除同幀重複台詞，仍能點選遊客。gate-space.ts 使用上下車者的畫面位置，讓附近路人避讓。沒有變更尋路、派車、票款或存檔。新增支出 NT$0。

[實拍、回歸與限制](docs/evidence/v0612/README.md)含 17 款第一人稱快轉、24 款觸控、擺錘同場景對照。30 Hz 跨群重播過近取樣 286 → 83，局部路人彼此 238 → 14。仍有穿插，未證明其他入口、跨班或全部姿態沒有接觸。最終美術及 iPhone 實機待驗收。不要以軟體渲染數字判斷真機。

art/stable db8d2f3 [測試建置](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52257366395)、main 65b0e4a [部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52257695851)、008b58c [正式驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52257817709) 通過。正式站 0.6.12，49 個檔案一致，Chrome 159 觸控與 21 支 MP4 起播成功，頁面無例外。155 人 SwiftShader 短測 2.14 → 2.27 FPS，P95 558.2 → 499.1 ms，未測硬體 GPU 與 iPhone。

## 2026-12-28 · 0.6.11 排隊交接

從 art/stable e70adca 接續。進入「＋ 建造 → 刺激 → 大型迴旋擺錘」，接路營業後近看登車。main.ts 與 boarding-space.ts 共用畫面站位修正，不修改人群模擬、票款、班次或存檔。重播 94 班、531 人、票款 6873，過近取樣從 1 降至 0。已將擺錘存檔與逐班檢查納入 npm test。見[驗證與限制](docs/evidence/v0611/README.md)。

保留原美術及畫質，新增費用 NT$0。密集區仍可見重複對話。待驗收跨群接觸、全身連續動作、最終美術及 iPhone。模擬器結果不能代表手機。

art/stable 33a799c [測試建置](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52253812013)、main cc8c376 [部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52254269654)、5b80bfa [正式驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52254411973) 通過。正式站 0.6.11，47 個檔案一致，Chrome 159 觸控與 19 支 MP4 起播成功，頁面無例外。155 人 SwiftShader 兩輪新版 2.16 和 2.12 FPS，P95 528.1 和 573.7 ms，兩輪 P95 均高於舊版。未測硬體 GPU 與 iPhone。

## 2026-12-28 · 0.6.10 乘客與安全桿

從 art/stable ba451e8 接續。「＋ 建造 → 刺激 → 360度翻轉機」接路後近看乘客上車。17 款遊具的載客座位改用雙葉安全桿，坐定後收桿，開啟後才離座。沿用原有票價、班次、客群、存檔格式及美術素材。費用 NT$0。Pages 工作流程改用當次嘗試編號區隔產物，避免重跑時撞名。

[實測與限制](docs/evidence/v0610/README.md)涵蓋 113 座握持、47 組滿載、94 班自主派車、52／100／155 人回歸、24 款觸控建造、17 款搭乘、自由軌道及合成舊檔。仍有一筆發車當下的近距離取樣。全身與手指連續接觸、最終美術、硬體 GPU 與 iPhone 尚待驗證。

art/stable e70adca [測試建置](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52251485192)、main 01e9c45 [部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52251778088)、85f1406 [正式驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52251878463) 通過。正式站 0.6.10，46 個檔案一致，Chrome 159 觸控與 18 支 MP4 起播成功，頁面無例外。155 人 SwiftShader 短窗 FPS 2.38 → 2.23，P95 469.6 → 517.8 ms。未測硬體 GPU 與 iPhone。

## 2026-12-28 · 0.6.9 第一人稱視野

從 art/stable a2719b1 接續。從「＋ 建造 → 刺激 → 360度翻轉機」接路後搭乘，最低點保持正立，仍完成五圈。擺錘支架外移。鬼屋與室內故事乘騎回程提早對準出口，立面與夜燈後移。纜車預設朝前。詳見 [視線測試、影片及限制](docs/evidence/v069/README.md)。

沿用座位、票價、搭乘時長、存檔及正式素材。新增費用 NT$0。回歸包含 197 項測試、47 組滿載及閘口、52／100／155 人場景、五款觸控搭乘、自由軌道及 120 人合成舊檔。近距離射線僅涵蓋模型和預設方向。後續仍須核對玩家轉頭、全身接觸、最終美術、硬體 GPU 與 iPhone。

art/stable ba451e8 [測試建置](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52248488630)、main 2e5c8ac [部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52248928965)、2019eb8 [正式驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52249071347) 通過。正式站 0.6.9，45 個檔案一致，Chrome 159 觸控與 17 支 MP4 起播成功，頁面無例外。155 人 SwiftShader 短窗 FPS 2.05 → 2.21，未測硬體 GPU 及 iPhone。

## 2026-12-28 · 0.6.8 乘客交會

從 art/stable 176e2e3 接續。進「＋ 建造 → 家庭 → 迷你飛機」，接路、營業後觀察登車。boarding-space.ts 和 main.ts 依真實座位與排隊位置安排水平側移，不回寫尋路或存檔。17 款、47 組滿載配置皆未取樣到乘客中心間距低於 46 公分。94 班自主客流 531 人、票款 6873 和原版一致，過近取樣從 121 降至 1，剩餘一筆在發車當下。見[重播與實測](docs/evidence/v068/README.md)。

建置及 197 項測試通過，另跑滿載、閘口、讀檔重建、24 款觸控模擬、17 款第一人稱、155 人混合場景、自由軌道及 120 人合成舊檔。費用 NT$0。仍須驗證跨班擁擠、肢體與車體接觸、第一人稱遮擋、最終美術及 iPhone。保留既有畫質與存檔。

art/stable a2719b1 [測試建置](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52245753768)、main 7342456 [部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52246123389)、bd94404 [正式驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52246235473) 通過。正式站 0.6.8，43 個檔案一致，Chrome 159 觸控與 15 支 MP4 起播成功，頁面無例外。155 人 SwiftShader 兩輪 FPS 由 2.06／2.13 降至 1.80／1.94，未測硬體 GPU 及 iPhone。

## 2026-12-28 · 0.6.7 閘口淨空與對站下車

從 art/stable 426c2aa 接續。「＋ 建造 → 家庭 → 觀光小火車」兩端接路，觀察綠色入口與對側藍色出口。17 款遊具開口、欄杆與照明對齊，乘客下車落點共用。見[實測及影片](docs/evidence/v067/README.md)。

建置、197 項測試、47 組閘口、九款觸控模擬、155 人混合園區、自由軌道與 120 人合成舊檔通過。94 班自主發車 531 人收入 6873，9 班仍有近距離樣本。未動存檔格式與畫質，新增費用 NT$0。後續核對全身接觸、美術及真機效能。

art/stable 176e2e3 [測試建置](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52242875378)、main dcd6291 [部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52243184391)、94e5a7e [正式驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52243315794) 通過。正式站 0.6.7，42 個檔案一致，Chrome 159 觸控與 14 支 MP4 起播成功，頁面無例外。

## 2026-12-28 · 0.6.6 月台轉身

從 art/stable b7d2d82 接續。「＋ 建造 → 刺激 → 高速迴旋盤」接路後觀察登車。aisle.ts、transfer.ts 平滑路口轉向並分離坐下旋轉。17 款 113 座上下車各取 300 等分，最大轉角由 176.67° 降到 6.92°。另以模擬時鐘比對 180455 筆上下車位置，路線未改。見[重播與限制](docs/evidence/v066/README.md)。

建置與 197 項測試通過，94 班共 531 人收入 6873，仍有 9 班近距離樣本。觸控模擬六款、155 人混合園區、自由軌道、120 人合成舊檔及誤匯入保護通過。未改座位、存檔或畫質，無新增素材與費用。後續核對肢體和護欄表面、真機效能及最終美術。

[遊戲](https://lucypigr.github.io/Dollar-coaster/) · [工程 426c2aa](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52240242324) · [Pages 3da26de](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52240616340) · [驗證 52a7f07](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52240726621)

正式站 40 個檔案一致，Chrome 159 顯示 0.6.6。觸控及 12 支 MP4 起播通過，無頁面例外。高速迴旋盤登車慢動作 844×390，6.25 秒，無聲。

## 2026-12-28 · 0.6.5 腳踏板與車體淨空

從 art/stable 2885cbd 接續。家庭分類建造碰碰車並接路後可搭乘。festival.ts 修正車頭、機身、甲板、泛舟護舷及共用腳踏板。17 款遊具 113 張座椅共 7458 筆鞋底射線通過。Node 24 建置成功，197 項測試通過，觸控模擬建造至拆除、自由軌道、120 人舊檔通過。未改票價、存檔、相機或降低畫質，新增費用 NT$0。下一步核對上下車途中肢體與支架淨空，硬體 GPU 及 iPhone 實機待驗。見[比較及重播](docs/evidence/v065/README.md)。

[遊戲](https://lucypigr.github.io/Dollar-coaster/) · [工程 b7d2d82](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52238421001) · [Pages 0d8d355](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52238750760) · [驗證 995214e](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52238881267)

正式站 39 個檔案與發布提交相符，Chrome 159 顯示 0.6.5，觸控與 11 支影片起播通過，頁面無例外。155 人同機短測 SwiftShader 2.40 → 2.36 FPS，P95 471.2 → 472.5 ms，繪製次數維持 110。無法推論 iPhone 效能。

## 2026-12-28 · 0.6.4 水聲與遊客亂數隔離

從 art/stable 35b9b4e 接續。開啟喇叭，於「＋ 建造 → 水上 → 急流泛木」接路後搭乘。motors.ts 隔離音效亂數，泛木與滑道共用 ride-motion.ts 的水花時機。無新增費用或存檔欄位。

npm run build 成功，npm test 197 項通過。94 班 531 人收入 6873，9 班有近距離取樣。觸控模擬兩座水上設施、音效開關、自由軌道與舊檔回歸通過。見[實測與限制](docs/evidence/v064/README.md)。下一步核對真機聽感、硬體效能及四肢接觸，保留原美術與存檔。

[遊戲](https://lucypigr.github.io/Dollar-coaster/) · [工程 2885cbd](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52236378755) · [Pages 5e36970](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52236663687) · [正式入口驗證 7f054de](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52236757751)

正式站 38 個檔案一致，Chrome 159 回報 0.6.4，觸控及 10 支 MP4 起播成功，頁面無例外。歷史工作 52153635527 首次僅回報 Deployment failed, try again later，重跑發生兩份同名 github-pages 產物。遇此情況應核對提交並另開獨立部署工作。

## 2026-12-28 · 0.6.3 迷你飛機座面與自主班次錄影

接續 art/stable 8c54a51，已備份復原工作區並整合逐班與總量檢查。原始 94 班資料和 main 6a9e70f 保存的 CI 輸出完全一致。兩支 MP4 已解碼並逐幀檢視縮圖。支架偶爾遮住擺錘視野，仍有 9 班近距離取樣。見[自主排隊重播](docs/evidence/v062/flow/README.md)。

從「＋ 建造 → 家庭 → 迷你飛機」接路後搭乘。機身不再高過座面中央，機腹、座位、相機和運轉邏輯維持原樣。npm test 194 項通過，另通過 94 班自主檢查與 113 張座位 1243 筆[中央接觸測量](docs/evidence/v063/README.md)。npm run build 及 Chromium 觸控模擬迷你飛機建造到拆除通過。未增加費用。仍待 iPhone Safari、硬體 GPU、四肢與機構接觸及整體美術驗收。

[遊戲](https://lucypigr.github.io/Dollar-coaster/) · [工程 bc657a2](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52234721446) · [Pages 047fde6](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52234966590) · [正式入口驗證 28395e2](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52235051062)

工程 CI、部署與正式站 37 檔校驗成功。ZIP 自由軌道試車、存讀、0.4.58 合成舊檔 120 人和錯誤月台拒絕保護均通過。已保存原始資料與兩支等速、無聲、每模擬秒 2 幀的影片。新增測試不改營運與存檔格式。

Chrome 159 正式站觸控驗證成功，HTTP 200、0.6.3、37 個檔案雜湊、自由軌道雙模式、親乘入口及九支 MP4 首幀均通過。擺錘 48.5 秒，迷你飛機 39.5 秒。無頁面錯誤。工程交接 35b9b4e。Actions 部分官方動作仍提示 Node 20 棄用，目前以 Node 24 執行。

## 2026-12-28 · 0.6.2 自主隊伍遠端回歸

[工程 8c54a51](https://github.com/Lucypigr/Dollar-coaster/commit/8c54a5184a347e2b9d8ed4a5e291c28b75010dcf) 透過連接器重建自主售票檢查。[Park checks 52157038803](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52157038803) 通過 194 項既有測試、自主派車檢查與建置。從 CI 保存[逐班輸出](docs/evidence/v062/flow-ci.jsonl)。94 班、531 人次、票收 6873、287022 筆位置，9 班出現 121 筆近距離配對，離場 0 筆。維持 fc1cc07 遊戲內容。

工作區恢復後先備份本機變更再整合兩分支。保留遠端測試並比對本機 tools/voluntary.mjs 逐班比對版本。優先取回 docs/evidence/v062/flow 原始資料、效能與錄影腳本及 /workspace/Dreamscape-0.6.2-flow-14.mp4。離線前影片已生成，尚待完整目檢、上傳和線上解碼。仍缺硬體 GPU、iPhone 及肢體與機構淨空驗收。

## 2026-12-28 · 0.6.2 旋轉月台出口分流候選

從 art/stable c42d3bc 接續。「＋ 建造 → 刺激 → 雙臂旋轉機」接路開園，可觀察先後離座及在各自出口落點停步。六款旋轉遊具共用此流程。保留停站時間、容量、票價、全域畫質、人數與存檔格式。未新增資產與費用。

Node 24 建置成功，npm test 194 項通過。固定隊形的[三種出口測量](docs/evidence/v062/README.md)共 96,108 筆滿載位置，近距離配對 760 → 0。另驗 446,910 筆未滿載位置。仍待自由隊形、手腳與機構淨空、硬體 GPU 及 iPhone Safari 驗收。

[正式入口](https://lucypigr.github.io/Dollar-coaster/) · [工程 3783e94](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52154970724) · [Pages fc1cc07](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52155221380) · [正式版本驗證 03dc5b6](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52155285255)

工程檢查、Pages 部署與正式站 35 檔校驗成功。六款觸控、155 人混合檔、自由軌道 ZIP 及 120 人舊檔保護通過。[雙臂旋轉機 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.2-16.mp4) 預排 12 人，票收 204，全部離座。SwiftShader 每模擬秒 4 幀，無聲，省略中間 22 秒。

## 2026-12-28 · 0.6.1 旋轉月台候選

從 art/stable 1774930 接續。玩家可在「＋ 建造 → 刺激 → 高速迴旋盤」接路開園後觀察分列登乘及伸縮踏板。六款旋轉遊具使用新月台，新增遊具從實際隊伍位置進站。既有在途批次保留原座位映射。未改造價、收費、派車容量、停留秒數、全域畫質或人數上限。額外支出 NT$0。

Node 24 的 npm test 共 194 項通過，npm run build 成功。[滿載對照](docs/evidence/v061/README.md) 共 32,036 筆中心位置，轉軸區侵入 898 → 0，近距離配對 25,590 → 308。保留其他機構與個別手腳穿模、硬體 GPU、iPhone Safari 流暢度及美術驗收缺口。上版 [24 款圖鑑與測試園區](docs/evidence/v060/README.md) 仍可重播。

[正式入口](https://lucypigr.github.io/Dollar-coaster/) · [工程 3cfd3d3](https://github.com/Lucypigr/Dollar-coaster/commit/3cfd3d3a73c703ed70203c9541d1cda0b7af8bb0) · [工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52153403390) · [Pages e49fc17](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52153819637)

六款觸控模擬、155 人混合檔、ZIP 自由軌道及 120 人舊檔保護通過。[首次部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52153635527) 在建立部署後失敗，原因未明，同一工作重跑出現兩份 github-pages 產物。改由 workflow_dispatch 使用同一提交獨立部署。

獨立部署與[線上驗證 0ee01e2](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52153886481) 成功。HTTP 200、0.6.1、34 檔雜湊、Chrome 159 觸控、自由軌道雙模式、親乘入口與 6 支 MP4 首幀通過，無頁面錯誤。後續文件不更動遊戲。Actions 仍提示部分官方動作從 Node 20 轉至 24。

## 2026-12-28 · 0.6.0 晴灣嘉年華候選

接續 art/stable 20e3978。從「＋ 建造」進入 4 刺激、5 家庭、4 水上、4 沉浸、7 商服。接路後開園，點遊具搭乘。小火車與纜車需連通兩端。17 項遊具、7 項商服共用 facilities.ts、sim.ts 和 life.ts，新增 festival.ts、motors.ts 與五色存讀，保留 0–13、自由軌道與入口烘焙。費用 NT$0。

Node 24 執行 npm test 共 192 項通過，npm run build、觸控模擬 24 項、混合園區、舊版人群及 ZIP 自由軌道試車通過。參閱 [逐項數值與畫面](docs/evidence/v060/README.md)、[測試園區](docs/evidence/v060/mixed.json)、[共用介面](docs/CROWD_ARCHITECTURE.md)。擺錘和泛木影片每模擬秒 2 幀。保留手腳與機構穿越的近景覆核、編排式碰撞、單向運輸、iPhone Safari 音效及實機效能待驗，不覆蓋已核准美術基準。

[正式入口](https://lucypigr.github.io/Dollar-coaster/) · [工程 4c6d6fe](https://github.com/Lucypigr/Dollar-coaster/commit/4c6d6fe2b7b41faef09cec2078793a468289c5ff) · [工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52151540106) · [Pages 8564b88](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52151770196) · [線上驗證 f60fe80](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52151865567)

三項 Actions 成功。正式版 HTTP 200、0.6.0、33 檔雜湊、擺錘預覽、自由軌道雙模式、親乘入口、五支 MP4 首幀解碼均通過，無頁面錯誤。0.4.58 的 120 人舊檔通過兩次讀寫以及損壞檔拒絕保護。後續日誌不更動發布產物。Actions 提醒部分官方動作將淘汰 Node 20，目前由 runner 使用 Node 24 執行。

## 2026-12-27 · 0.5.9 人群永久規範與設施介面

基準 art/stable 1548e07。新增 [共用架構與範例](docs/CROWD_ARCHITECTURE.md)，AGENTS.md 規定後續擴充使用同一套訪客、導航、交易與動畫。允許憑對照結果替換技術。facilities.ts 註冊 14 個既有類型，保留 ID、v1、營運與正式素材。新商店和表演僅有隔離測試，尚無新模型或建造入口。

從選單匯入 docs/crowd-scenes 的測試檔，點人或漫遊檢查。Node 24 執行 npm test 共 166 項通過，npm run build 通過。六組同檔 60 秒行為統計一致，重錄 65 秒影片與 0.5.8 相同。正式 ZIP 觸控建造、自由軌道試車和存讀、0.4.58 的 120 人舊檔及錯誤匯入保護均通過。保留最長 10.6 秒個別低位移、第一人稱短暫遮擋和 iPhone 實機待驗。下次擴充先照架構文件接線、替新內容補測再做同機對照。無新增費用。

[0.5.9 正式遊戲](https://lucypigr.github.io/Dollar-coaster/) · [實測 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.9-park.mp4) · [工程 a16c572](https://github.com/Lucypigr/Dollar-coaster/commit/a16c572582f622182f8b8e18b627236cc1bdf1e3) · [166 項測試](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52057211895)

[Pages 部署 69f1da8](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52057389827) 及 [線上驗證 0b58538](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52057488918) 通過。核對 31 個檔案雜湊、HTTP 200、版本 0.5.9、開園、自由軌道雙模式、親乘及三個 MP4 解碼，無頁面錯誤。後續日誌提交不改動部署產物。

## 2026-12-27 · 0.5.8 遊客大腦與人流

延續 art/stable f2ac6a0。開園在入口十字路口觀察分流，點遊客看需求、同行、會合與回收，點「漫遊」近看步態。fields.ts、flow.ts 共用擁擠與速度加權勢場。brain.ts、life.ts 處理家庭朋友、行程、路肩觀景和回收，crowd.ts、main.ts 依位移調整步態及漫遊碰撞。保留 v1、既有設施、正式美術與光照。NT$0。

同檔 52 人零排隊，4 秒後入口左 12 右 11。120 秒低位移樣本 4/31924 → 2/32961，完成服務 168 → 155。100、155 及模擬 220 人測試閉園後皆離園。仍有個別路口等候與服務量下降。153 項測試通過，正式建置成功。請依 art/stable 的 docs/evidence/v058/README.md 重現，先查內角與等候區，不擴大美術修改。新版 iPhone 與硬體 GPU 尚待驗收。

[正式遊戲](https://lucypigr.github.io/Dollar-coaster/) · [連續 65 秒 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.8-park.mp4) · [拍照](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.8-photo.mp4) · [投杯](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.8-toss.mp4)

[工程 97fabd8](https://github.com/Lucypigr/Dollar-coaster/commit/97fabd833e606b4d4e3b8f8baff827fdd0e78065) [回歸通過](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51996180539)。[部署 8ff26b1](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51996682712)，[線上驗證 57f58f0](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51996758929) 核對 30 個 SHA-256、HTTP 200、0.5.8、Chrome 159 觸控開園、自由軌道雙模式、親乘及三段 MP4 解碼，無頁面錯誤。0.4.58 舊檔與損壞資料保護通過。影片第 44 秒進入漫遊，3 fps 取樣，實際錄影時間軸 1 倍速。近距離仍有背影遮擋。

## 2026-12-27 · 0.5.7 步道與廣場人流

由 art/stable 200ecf6 接續。同一份 0.5.6 存檔重現 52 人、零排隊仍排長列。開園看入口至第一個十字路口，拉近點遊客或點「漫遊」觀察。flow.ts、sim.ts、life.ts 依路寬、反向人流、排隊與擁擠決定路線，輪換入園位置、提前避讓、靠邊交談，受阻改道。spacing.ts 與 main.ts 使用模擬位置插值。步道編輯保護既有遊客到出口的通路。

工程 docs/evidence/v057 保留同檔 52、100、155 人比較及錄影。預設園 52 人起跑後 60 秒，入口較擠半側平均 15.19 → 6.11 人，往園內通過路口的不同遊客 89 → 95 人。三組長測達 155 人並正常閉園。仍有短暫近距離及個別遊客等待，廣場種子 7303 最長低位移 12.4 秒後恢復。npm test 147/147，正式建置與 ZIP 操作通過。舊有 v1、素材及省電預設保留。iPhone 與硬體 GPU 仍待驗收，費用 NT$0。

[正式試玩](https://lucypigr.github.io/Dollar-coaster/) · [直式對照](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.7-compare.mp4) · [第一人稱](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.7-street.mp4) · [廣場](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.7-square.mp4)

工程 [8f781a6](https://github.com/Lucypigr/Dollar-coaster/commit/8f781a6a842c0d5a0e2a6fd9303b32fca987ba32) [回歸通過](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51978067275)。[部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51978249619) 為 [77c11fd](https://github.com/Lucypigr/Dollar-coaster/commit/77c11fda06afba882d9fc4f63c8370b8d69a8e16)。[線上驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51978343611) 9877c2e 通過 HTTP 200、版本 0.5.7、27 個 SHA-256、Chrome 159 觸控開園、雙模式、親乘與五支 MP4 解碼，無頁面錯誤。另驗證 0.4.58 的 120 名遊客存讀及損壞資料保護。保留真機驗收與零星受阻案例。

## 2026-12-26 · 0.5.6 遊客的一天

從 01e127f 接續。開園後拉近點選遊客看需求和想法。life.ts、sim.ts 整合個人效用評分、記憶、分時決策、快取路網、局部避讓、朋友、排隊及完成服務扣款。沿用既有角色與 Web Audio，在 crowd.ts、expressions.ts、main.ts 加入餐飲、社交、乘坐及暈眩反應。保留夢境樂園 v1、雙模式、180 m 擴建與事故。參考 Notion 需求記憶、Utility AI 與群體導航，沿用現成格網，沒有新增外部模型、API 或費用。

工程 art/stable 的 docs/evidence/v056 保存回歸、錄影及限制。npm test 141/141、建置、手機觸控模擬、付費事故復原及正式 ZIP 通過。兩園峰值 155，重疊下降，CPU 模擬成本及門口尖峰上升。SwiftShader 不能代表 iPhone，本版真機及硬體 GPU 尚待驗證。舊版 120 人存檔匯入、重載與損壞資料拒絕已驗證。

[試玩](https://lucypigr.github.io/Dollar-coaster/) · [直接看 63 秒 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.6-life.mp4) · [工程 0371648](https://github.com/Lucypigr/Dollar-coaster/commit/0371648f269ba574006264a2f359fb688fa032c2) · [正式 cde1d92](https://github.com/Lucypigr/Dollar-coaster/commit/cde1d9287ed753e9b8a26410c810d1b4d9bd8144)

[工程回歸](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51969174489)、[部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51969334643)、[正式站驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51969420452) 通過。驗證提交 1a520e8，HTTP 200、22 個檔案 SHA-256、Chrome 159 觸控開園、雙模式、親乘試車與九支 MP4 開始播放，無頁面錯誤。本階段結束。

## 2026-12-26 · 夢境樂園 0.5.5 已發布

[正式試玩](https://lucypigr.github.io/Dollar-coaster/) · [工程 3c2573b](https://github.com/Lucypigr/Dollar-coaster/commit/3c2573b0b73ba609bc69108bf2fd7f8d0b4ada98) · [Pages 5a5feb8](https://github.com/Lucypigr/Dollar-coaster/commit/5a5feb86f8bc32026ec5046fc2c95de9d241c823)

沙盒新局擴至 180 × 180 m。舊園可免費擴建。月台放在 (0,20)，從自由軌道工坊選「長灣縱走」。可改閘口、四組雙色與出段推進，專業模式可設定缺口。試車先看警告，再自行決定是否營運。已驗證短缺口接續、長缺口碰撞、售票、事故讀檔與維修。保留既有 v1 資料，新版存檔請勿交給舊版程式覆寫。

[工程回歸](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51920508703) 133/133 與建置通過。[部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51920632160) 完成。[正式站檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51920715659) 核對 13 檔 SHA-256、HTTP 200、Chrome 159 觸控雙模式、親乘入口、三支 MP4 解碼播放，無頁面錯誤。檢查提交 eb2929d 不改遊戲。舊版 120 人園區、4 個視角及 298 物件擴建場景證據保存在 art/stable 的 docs/evidence/v055。實機與硬體 GPU 待測，費用 NT$0。本階段結束。

直接播放 [長線縮時](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.5-long.mp4) · [斷軌前排](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.5-gap.mp4) · [載客脫軌](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.5-impact.mp4)

## 2026-12-26 · 0.5.5 大型自由飛車

接續 art/stable fe5370b。沙盒在 (0,20) 建星環飛車，進自由軌道工坊選「長灣縱走」與「車站與配色」，第 4 段可試短接軌或 8 m 缺口。經營及舊園從建造圖鑑免費擴建。保留 v1 讀取與 0.5.4 雙模式、物理和警告後營運。新檔向舊版回退前請用原檔備份。

npm test 133/133、建置、手機觸控模擬、舊檔、同鏡頭對照和售票事故回歸通過。[步驟、MP4 與量測](docs/evidence/v055/README.md)。發布前已核對 dist 雜湊，硬體 GPU、iPhone 仍待實機。後續影片直接交付 MP4，維持 NT$0。

## 2026-12-26 · 夢境樂園 0.5.4 假人試車已發布

[試玩](https://lucypigr.github.io/Dollar-coaster/) · [工程 1f35a05](https://github.com/Lucypigr/Dollar-coaster/commit/1f35a05) · [五段錄影及實測](https://github.com/Lucypigr/Dollar-coaster/tree/1f35a05/docs/evidence/v054) · [第一人稱事故](https://github.com/Lucypigr/Dollar-coaster/blob/1f35a05/docs/evidence/v054/movies/release-cab.mp4)

[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51906481652) 127/127 與建置成功。[main 部署 115a1d3](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51906644348) 及 [正式驗證 252cd67](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51906750178) 成功。正式站版本、10 檔 SHA-256、Chrome 觸控放置、雙模式切換及進入親乘試車通過。完整事故與到站測試見本機 Chromium 證據。舊檔保留 125 個物件、120 人，損壞匯入未覆寫。後續交接提交未變動網站。

## 2026-12-26 · 0.5.4 假人試車與列車事故

工程基準 art/stable 2b93146、main 336dabb，延續 0.5.3 的即時建造、雙模式與存檔。星環飛車完成自訂軌道後，按「開始試車 → 觀察列車」查看假人，或選「親乘試車」。乘坐中可返回管理。翻覆停止後可重試。從 (0,20) 經營新局用起伏、環形、自動接軌驗證正常完乘。危險路線仍須試車並確認營運。

flight.ts 將卡坡和局部負荷分開。sim.ts 與 dynamics.ts 移除按分數抽籤，依滑行能量、車身掃掠和導輪負荷累積交接 Rapier。art.ts、incident.ts 和 main.ts 以實際剛體驅動四車、八具受約束假人、鏡頭和撞擊提示。試車無遊客賠償。實際營運第 8 段脫軌，2 秒讀回後繼續，8.4 秒停穩，8 人受傷、賠償 $1904 一次，疏散維修改軌後恢復營業。存檔沿用 v1。載入中的新事故依已過秒數重演求解，舊版已結算事件保留原帳務。

本機 Node 24 測試 127/127、建置成功，Chromium 觸控錄影與 [完整證據](https://github.com/Lucypigr/Dollar-coaster/tree/art/stable/docs/evidence/v054) 已保存。依 Notion 第 11 章與碰撞代理條目評估後採用 Apache-2.0 Rapier JS/WASM 0.19.3，鎖檔固定，網站和單檔含授權，無新增費用。Vite 目標 ES2022，打包 JS gzip 約 1.12 MB。保留 0.5.3 美術與 GI。

未收到原始起伏存檔，重現的是同類失速誤判。碰撞代理和傷害分級限於遊戲用途，假人由座椅約束，未實作兩列車互撞。未驗證 iPhone、硬體 GPU 或真機音訊。驗收設備時優先看初次載入與首次脫軌的尖峰，勿以軟體渲染估算真機速度。

## 2026-12-26 · 0.5.3 專業模式即時 3D 軌道已發布

[正式入口](https://lucypigr.github.io/Dollar-coaster/) · [工程 5b6b5f9](https://github.com/Lucypigr/Dollar-coaster/commit/5b6b5f9) · [施工截圖](https://github.com/Lucypigr/Dollar-coaster/tree/5b6b5f9/docs/evidence/v053/work) · [觸控錄影](https://github.com/Lucypigr/Dollar-coaster/blob/5b6b5f9/docs/evidence/v053/work/touch.mp4)

[工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51897172917) 124/124 及建置成功。[main 部署 6976e08](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51897347839) 與 [正式驗證 11acba4](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51897425860) 成功。正式站 revision.txt、九檔 SHA-256、手機尺寸 Chrome 觸控放置、雙模式與親乘試車通過。後續日誌提交不改變網站產物。

封裝版已重載沙盒。0.4.58 舊檔匯入與讀回保留 125 個物件和 120 位遊客，拒絕異常月台後原檔仍完整。

## 2026-12-26 · 0.5.3 專業編輯即時 3D 施工

基準 art/stable f65cfd9、main d0d17bc，沿用 Three.js 0.180.0 和原存檔。從「星環飛車 → 自由軌道工坊 → 專業編輯 → 從月台開始」進入。點選模組、調整滑桿、放置後繼續延伸，點實體軌道修改。「起伏 → 環形 → 自動接軌」可在經營新局 (0,20) 重現試車。施工、確認和取消共用原節點資料，未增加存檔欄位或付費服務。

art.ts 共用 trackAssembly，flight.ts 支援開放曲線，construction.ts 快取施工段與材質。main.ts 和 sketch.ts 負責觸控選段、風險和舊模型還原。閉合前預警屬幾何估算，閉合後使用正式物理及全線支架。保留 0.5.2 危險營運確認和事故後果。

本機 npm test 124/124、npm run build 通過。手機尺寸觸控、桌面、雙模式、危險營運與維修、固定四鏡位及施工效能見 [證據](https://github.com/Lucypigr/Dollar-coaster/tree/art/stable/docs/evidence/v053)。軟體渲染錄影經時間壓縮。未測本版硬體 GPU 或 iPhone，保留現有畫質及效能預算。無下一階段開發。

## 2026-12-26 · 夢境樂園 0.5.2 已發布

[正式入口](https://lucypigr.github.io/Dollar-coaster/) · [工程 art/stable 5bbd151](https://github.com/Lucypigr/Dollar-coaster/commit/5bbd151) · [驗證證據](https://github.com/Lucypigr/Dollar-coaster/tree/art/stable/docs/evidence/v052) · [脫軌與疏散短片](https://github.com/Lucypigr/Dollar-coaster/blob/5bbd151/docs/evidence/v052/incident-mobile/incident.mp4)

[工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51846746762) 121/121 與建置通過。[main 部署 50186e9](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51846910120) 及 [正式站驗證 3d8c38d](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51846977394) 成功。HTTP 200、revision.txt 及九檔 SHA-256 正確。Chrome 159 觸控模擬開園、音訊按鈕、沙盒雙灣交錯、兩模式互切及試車起始儀表成功，安全 100、刺激 56、舒適 65，頁面錯誤為零。後續文件與證據提交不改動成品。

# 2026-12-26 · 0.5.2 雙模式星環工坊

從 65d4283 接續。經營新局鋪一格步道，(0,20) 星環飛車 → 自由軌道工坊 → 從月台開始 → 起伏 → 放置這段 → 環形 → 放置這段 → 自動接軌。可在專業編輯調整範圍、看熱圖，確認後親乘試車與營業。風險演示使用雷霆俯衝在專業模式把第 6 點煞車改滑行，先試車再明確同意營運。建議更新或回復前保留原存檔 JSON。

npm test 121/121、npm run build、桌面與觸控路徑、八模組及事故重載通過。參閱 docs/SPEC.md、docs/evidence/v052。鏡頭及受力仍需 iPhone 實測，尤其長時間搭乘與百人園區。維持免費、正式美術基線與既有授權，不重啟全園重製。

## 2026-12-26 · 夢境樂園 0.5.1 已發布

[正式入口](https://lucypigr.github.io/Dollar-coaster/) · [工程 art/stable b5accff](https://github.com/Lucypigr/Dollar-coaster/commit/b5accff) · [證據與操作](https://github.com/Lucypigr/Dollar-coaster/tree/b5accff/docs/evidence/v051) · [脫軌短片](https://github.com/Lucypigr/Dollar-coaster/blob/b5accff/docs/evidence/v051/incident-mobile/incident.mp4)

[工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51842728314) 116/116 與建置通過。[main 部署 39f7351](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51842852720) 及 [正式站核對 1781899](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51842935932) 成功。HTTP 200、revision.txt、九檔雜湊正確。Chrome 159 觸控模擬開園、音訊按鈕、沙盒工坊、雙灣交錯與試車起始儀表均正常，無頁面錯誤。後續文件提交不變更成品。

# 2026-12-26 · 0.5.1 風險營運

從 03895da 接續，維持免費 Three.js 與既有美術基線。沙盒或經營新局進入「＋ 建造 → 星環飛車 → 自由軌道工坊」。雷霆俯衝第六節點由煞車改為滑行可重現危險提示。確認、空車試驗、風險營運、承擔風險並開放。經營模式須接步道並營業。事故後等疏散完成、派工、改軌再試車。詳見 docs/SPEC.md 及 docs/evidence/v051。

本機 npm test 116/116，npm run build、桌面與手機觸控、正式 ZIP、0.4.58 舊檔及拒絕損壞月台通過。舊檔載入會重算工坊風險，需重新確認未獲同意的危險設計。保留原始 JSON。裝置端待查 iPhone 的實際觸控、搭乘舒適度與百人事件效能。不要重啟全園精修或追求軟體渲染 30 FPS。後續進度已授權完整回歸後由既有 Actions 發布。

# 2026-12-26 · 0.5.0-rc1 已發布供實機試玩

[正式入口](https://lucypigr.github.io/Dollar-coaster/) 使用工程 fe23555（補驗 7bd5a9f）對應的九檔原包。[部署 55b6f3f](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51837754823) 通過。保留 rc1 版本標記供辨識，尚未取得這版 iPhone 實測結果。上一版站點在 1ad6354。

使用者已授權本次及後續進度，完成回歸後直接走既有免費 GitHub Pages 流程。工程在 art/stable，main 僅存成品及發布資料。先核對來源和候選檔，推送 site 與 SHA256SUMS，等部署成功再推送 checks/live.py 的版本更新或觸發驗證流程，核對線上 revision.txt、九檔雜湊與玩家入口。後續如有暫停或限制，依最新指示辦理。

舊 v1 可讀，新格式不能回讀至 0.4.58。舊玩家可在選單先匯出 JSON。試玩可選沙盒新局，從「＋ 建造 → 星環飛車 → 自由軌道工坊」選擇雙灣交錯，確認後點「親乘試車」。實機待確認拖曳、乘坐舒適度及百人效能。

[正式站驗證 e9f7735](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51837828346) 通過。Chrome 159 軟體渲染，HTTP 200，revision.txt 為 55b6f3f，九檔 SHA-256 相符。觸控開園、音訊、選單版本、沙盒建造雙灣交錯、親乘試車起始顯示第 1 段 0 km/h、1.00 G，無頁面錯誤。完整運行與回站另見工程 docs/evidence/v050。

# 星環工坊 0.5.0-rc1 · 2026-12-26（台灣）

2026-12-26 補驗程式 fe23555。舊版 120 人合成存檔通過選單匯入及壞檔保護，重現方法見 docs/QUALITY.md 最後一節。

工程 art/stable 從 47b0745 接續。正式版已更新至 0.5.0-rc1。保留原有備份，勿合併封存試作。新格式單向相容，實機試玩建議使用獨立來源或先匯出舊檔。

操作見 docs/SPEC.md。核心資料與試車在 flight.ts，草圖編輯 sketch.ts，入口、試車、視角與存檔 main.ts，模型 art.ts，營運 sim.ts。經營新局從大門鋪一格北向步道，在 (0,20) 放置星環飛車，開啟自由軌道工坊。選擇路線或自繪，確認、試車、回站與營業。既有飛車可繼續用原編輯器。

npm test 111/111、npm run build、桌面與手機觸控模擬、未修改發行包及固定 120 人場景已驗證。詳見 docs/QUALITY.md 與 docs/evidence/v050。歷史美術校驗只允許本版 art.ts 審查過的差異。未實測硬體 GPU 或 iPhone，勿將 SwiftShader 時間當成真機數據。後續待真機確認拖曳、親乘舒適度與百人效能。本次與後續發布已授權，不提前進入下一階段。

# 晴灣島 0.4.58 · 2026-12-26（台灣）

[正式入口](https://lucypigr.github.io/Dollar-coaster/) 已發布。管理模式右上選單向下捲，在高密度手機省電模式點「遠景 · 標準」切到「遠景 · 清晰」，拉遠觀察。再次點擊或重載還原。原玩法、存檔與手機預設不變。使用者 iPhone 已驗收 0.4.56，新增選項尚無實機效能數據。

工程在 [art/stable](https://github.com/Lucypigr/Dollar-coaster/tree/art/stable)，程式 311d7c3。main 保存成品與發布資料。先讀工程 AGENTS.md、docs/ART_BASELINE.md、docs/SPEC.md。回復點 archive/0.4.54、archive/iphone-0.4.56，archive/canopy-0.4.57 與 archive/review-0.4 僅作備份。嚴禁自動合併試作。

Node 24 執行 npm test（105/105）、npm run build、node tools/budget.mjs 和 sha256sum -c docs/ART_0456.sha256（51/51）通過。[工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51827338706)與 [Pages 發布 af08299](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51827587197) 成功。[正式站驗證 75cc2cf](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51827667381) 通過九檔雜湊、開園、音訊操作與版本檢查。清晰模式可能增加耗電，未做新版本實機測速。本次目標至此結束，未啟動後續里程碑。
# 晴灣島 0.4.56 本機候選

art/coast04 接續 32c3541。shadow-faces.ts 的固定主鏡頭索引支援共用模型的擺設，保留所有實例可能看見的面。幾何與遊客、存檔、動畫不變。以 tools/batch-profile.py 和 docs/evidence/v0456 核對固定百人園區的像素與提交量。遮蔽判斷與陰影請勿混用。Pages 5bcea0f 已部署，驗證提交 280aab8 已核對線上 0.4.56、九檔校驗與觸控開園。工程分支本機保存。Notion 未找到專案頁。詳見 docs/ART_BASELINE.md。

百人行動裝置實測與最終美術尚未驗收。下一步檢查極光塔遠端旅客速度和設施近景。保留固定鏡位、施工回歸與測量原始資料。軟體渲染的索引減量不能推論硬體速度。

# 晴灣島 0.4.55 本機候選

art/coast04 接續 4929cda。花磚步道確認前會按周邊格顯示接縫和羅盤。無效位置僅顯示紅框及原因，取消恢復原路網外觀。main.ts 控制預覽生命週期，paving.ts 重用道路批次，模擬與存檔結構未改。對照與操作檢查見 docs/evidence/v0455、docs/QUALITY.md。尚未推送、執行遠端 CI 或更新正式站，Notion 待同步。

接續檢查廣場著色成本、極光塔遠端旅客速度及設施近景。保留固定鏡位與施工回歸。iPhone 百人量測和全園主觀美術驗收仍缺。

# 晴灣島 0.4.54 本機候選

art/coast04 接續 80a0147。直接鋪拆道路只刷新路網、地表遮罩及鋪面，保留其他模型。復原、讀檔和新局保留完整重建。固定 120 人的 30 次施工對照見 docs/evidence/v0454/comparison.json。102 項測試通過。尚未公開推送、觸發遠端 CI 或更新正式站。Notion 待同步。

後續檢查施工預覽與完工鋪面落差、廣場著色成本、極光塔遠端旅客速度和設施近景。需要 iPhone 百人量測與玩家最終美術確認。舊版記憶體單次差異尚無確定成因。

# 晴灣島 0.4.53 本機候選

art/coast04 接續 0d869dc。點「漫遊」從羅盤穿過拱門，沿青藍菱形嵌邊走到首個十字路口。paving.ts 為既有花磚步道計算八格相鄰狀態，main.ts 在重建園區時更新實例資料。路網、成本、建造格線與存檔格式沿用前版。101 項測試通過。證據見 docs/evidence/v0453 與 docs/QUALITY.md。未推送、執行遠端 CI 或更新正式站。Notion 待同步。

驗收仍缺 iPhone 百人實測和全園最終確認。後續先追查 JS heap 單次取樣升高，再檢查施工預覽與完工鋪面的落差、廣場等大面積鋪磚的行動裝置著色成本、極光塔遠端旅客速度與設施近景。保留道路連接和斜角規則，避免從渲染資料推論遊客通行。
# 晴灣島 0.4.52 本機候選

art/coast04 接續 9a71e49。從「漫遊」向前經過八角羅盤與石拱門。arrival.ts 保存步道母版、路緣剖面、鋪面紋樣與材質，verge.ts 重建地表磨耗遮罩，main.ts 在整地、讀檔和重建時更新步道與攝影機地面取樣。既有園區格線、地形筆刷、財務與存檔格式不變。100 項測試通過。驗證紀錄見 docs/evidence/v0452。尚未推送、執行遠端 CI 或更新正式站。Notion 待同步。

下一輪需確認園內道路與入口石材的質感銜接、滿載極光塔遠端旅客速度和百人場景的真機渲染成本。保留入口 4 m 淨寬、與道路端點的高度及可編輯地形的三角網格對齊。全園美術待驗收。

# 晴灣島 0.4.51 本機候選

art/coast04 接續 13e18ce。示範園點「漫遊」正對石拱門，沿圍牆觀察星紋釉面磚、扇面和燈座。entrance.ts 建立 38 個模組，main.ts 更新遠近分組與視錐。無遊戲數值、通道或存檔變更。99 項測試通過，證據見 docs/evidence/v0451。尚未推送、執行遠端 CI 或更新正式站。Notion 待同步。

沿牆視角主畫面增加 8142 個三角形。後續檢查入口步道與草地交界、極光塔滿載遠端乘客速度、百人實機效能與全園品質。保留原石拱門烘焙流程，勿把柱燈局部直射光計入烘焙。

# 晴灣島 0.4.50 本機候選

art/coast04 接續 5210bb6。管理鏡頭停止移動後，shadow-faces.ts 的 stationaryView 會過濾大型固定網格背面。原始色彩、投影和透視索引分開。測量工具為 tools/draw-cost.py、tools/stationary-view.py，五對同幀 PNG 與取樣見 docs/evidence/v0450。98 項測試通過，細節見 docs/QUALITY.md。尚未推送、執行遠端 CI 或更新正式站。Notion 待同步。

百人園區仍需實機分析像素著色與幾何成本。保留烘焙材質與抗鋸齒設定。極光塔滿載遠端乘客速度和扶手間隙、全園近景、iPhone 及最終美術驗收待續。

# 晴灣島 0.4.49 本機候選

art/coast04 接續 8026b36。示範園選極光塔搭乘，或從入口側觀察五級木階、月台和進出站動作。站台模型在 art.ts，路線、踏面與腳步見 aurora.ts、aurora-lanes.ts、transfer.ts、stair.ts、crowd.ts。97 項測試通過，重製流程見 docs/QUALITY.md 與 docs/evidence/v0449。尚未推送、執行遠端 CI 或更新正式站。Notion 待同步。

接續檢查滿載六席遠端乘客的移動速度、四肢與欄杆間隙。維持四秒停靠段及座位配置。管理視角成本、iPhone 百人實測、全園美術與使用者驗收仍待完成。

# 晴灣島 0.4.48 本機候選

art/coast04 接續 bf1dc93。從示範園選極光塔搭乘，或由周圍觀察中空升降台、導軌、座位踏條及夜間塔燈。art.ts auroraCarriage 與 auroraLights 分別負責機件和燈座，main.ts 共用燈位。保留雙軌位置、座位和運轉時間。tools/lift-check.mjs 以近遠景保守掃掠 26 m 行程，1926 組六席世界矩陣符合舊版。94 項測試通過。證據見 docs/evidence/v0448 與 docs/QUALITY.md。

下個重點為極光塔站台登乘高差。固定地坪上表面約 0.30 m，升降台停靠時表面 1.26 m。transfer.ts 在 k4 路徑的目標高度目前為 0.7 m，檢查環行分流、登乘時腳底與座位前緣，避免以改變升降高度掩蓋落差。機件掃掠尚未涵蓋旅客肢體。大型園區手機效能、整體美術與使用者最終確認仍待驗收。新版未獲公開推送放行，GitHub Actions、正式站及 Notion 未更新。

# 晴灣島 0.4.47 本機候選

art/coast04 接續 d42b818。入口抬頭或搭乘飛車、摩天輪與極光塔觀察天空。finishes.ts horizon 使用既有日照方向與噪聲貼圖，區分薄雲與厚雲。三時段固定對照、黃昏縮時及乘坐鏡頭在 docs/evidence/v0447，重現見 docs/QUALITY.md。92 項測試與建置通過。保留原投影順序，勿將 frame-cost.py 的診斷設定帶入遊戲。

下個美術重點為極光塔升降台。art.ts k4 的 pad 仍是實心圓柱，會與中央井架重疊。先量測軌道與側柱外緣，再設計留有井口的承載環、導向構件和座椅接合。保留六席座標、既有高度曲線與 transfer.ts 路徑。效能仍需分析遠景幾何與像素成本。百人 iPhone 30 FPS、全園動態與最終主觀美術待驗收。公開推送未放行，GitHub Actions、正式站和 Notion 未更新。

# 晴灣島 0.4.46 本機候選

art/coast04 接續 78c83c9。示範園三時段管理視角與六座設施近景、乘坐鏡位可從離線比較頁查看。shadow-faces.ts 只作用於固定投影，main.ts 在 GPU 上傳前註冊。維持 Three r180 的 PCF 及原有陰影解析度。切換材質、變形頂點或升級 Three 時先核對深度材質面向、更新順序與索引範圍。測試方法見 docs/QUALITY.md。npm test 92 項通過，兩種解析度各九組貼圖讀回與完整重繪一致。

下一步分析管理視角的主畫面填色與遠景材質成本，區分 CPU、像素及頂點瓶頸。新索引預留約 1.36 MB，需留意大園區記憶體與動態光源重算成本。保留遊客步態、近景材質、遠景輪廓與入口烘焙。iPhone 百人 30 FPS、完整動態與使用者最終美術確認待辦。公開推送未放行，GitHub Actions、正式站、Notion 未更新。

# 晴灣島 0.4.45 本機候選

art/coast04 接續 c33186c。示範園開園後觀察晨曦之輪階梯上的乘客。transfer.ts 依局部位置傳入直梯斜率，stair.ts 以支撐腳和兩節腿長解算。直梯踏面實測 2592 個取樣通過，保留飛椅原有目標與座位時序。91 項自動化測試通過。重現見 docs/QUALITY.md，影像、實測 JSON 與上、下階慢放見 docs/evidence/v0445。

下一步優先以固定百人園區量測全園管理鏡位的遊客、植被及陰影開銷。應保留近景、遠景輪廓、足部動作與原有投影。注意飛椅與摩天輪共享腿部解算。iPhone 百人效能、全園動態與最終主觀確認待辦。新美術未放行公開推送，Actions、正式 Pages、Notion 未更新。

# 晴灣島 0.4.44 本機候選

art/coast04 接續 64be326。示範園開園後選晨曦之輪並搭乘。在主畫面轉向時，art.ts 的 cabinVisibility 僅提交可能可見的不透明吊艙。main.ts 先更新相機矩陣。保留全輪陰影、座位、玻璃順序及登乘時序。wheelLanding 木面平台和扇形扶手需與 transfer.ts 四階高度同步。重現方式與效能見 docs/QUALITY.md 及 docs/evidence/v0444。89 項測試通過。剔除對照 13 組同鏡位 PNG 相同。

後續優先檢查摩天輪上、下階的腳掌貼地與踏步節奏，維持左右分流，並實測管理視角的遊客及樹冠負載。全園俯視時所有吊艙均可見，單艙剔除無法改善這個視角。iPhone 實測、百人 30 FPS、完整動態與使用者主觀確認待辦。新版美術未放行公開推送，Actions、正式 Pages、Notion 未更新。

# 晴灣島 0.4.43 本機候選

art/coast04 接續 1a1f128。art.ts 的 gondolaRoof 接入晨曦之輪五色 16 艙，保留原有座位鏡頭。示範園開園後選晨曦之輪並搭乘，向上看內襯和篷緣。乳白玻璃使用原有日夜自發光。測試與效能見 docs/QUALITY.md 及 docs/evidence/v0443。87 項測試通過。日夜與近遠景核對使用 tools/ride-views.py --canopy，保留原有立柱位置及內環接合。

後續優先檢查摩天輪登乘平台。畫面中階梯及平台仍缺細節，勿遮擋既有通行動線。近景所有吊艙合計增加 15104 個三角形，後續評估單艙可見性或距離分級，避免搭乘時一次繪製全輪高精度模型。iPhone 實測、百人 30 FPS、全園動態與使用者主觀確認仍待辦。新美術未放行公開推送，Actions、正式 Pages、Notion 未更新。

# 晴灣島 0.4.42 本機候選

art/coast04 接續 77dd79f。art.ts 的 seatBack 僅套用星河海盜船、晨曦之輪和極光塔。從示範園開園後選海盜船再點搭乘，可看到前排椅背。保留飛車後飾板、馬鞍、飛椅滑桿、握桿、背包和座位鏡頭。重現方法見 docs/QUALITY.md 及 docs/evidence/v0442。86 項測試通過。樣本背包最近間隙 16.7 mm，勿刪除正面倒角控制點。每席近景增加 324 個三角形，遠景不變。

下一步優先檢查乘坐視野中的站台、大片單色吊艙頂篷、近景遊客手指與袖口及百人效能。iPhone 實機、完整動態驗收和使用者主觀確認仍待辦。新美術未放行公開推送，Actions、正式 Pages、Notion 未更新。

# 晴灣島 0.4.41 本機候選

art/coast04 接續 af9f753。art.ts 的 seat 改善四種座椅側板、握套與轉軸，grip.ts 與乘坐錨點不動。示範園開園後選飛車、摩天輪、極光塔或海盜船再點搭乘。測試指令與效能見 docs/QUALITY.md，影像在 docs/evidence/v0441。84 項測試及四條觸控搭乘流程通過。遠景使用獨立斜側板，近景增加 1000 個三角形／席。

優先檢查星河海盜船前排大面積紅色椅背與晨曦之輪椅殼背部。保留星環飛車現有後飾板及頭墊、背包與雙手間隙，避免改動飛椅滑桿。近距離渲染成本、遊客步幅、iPhone 百人效能、動態畫面及使用者最終確認待辦。尚未獲准公開推送本版，Actions、正式 Pages、Notion 未更新。

# 晴灣島 0.4.40 本機候選

art/coast04 接續 e5fc61b。art.ts 車身共用與六設施剛性頂點去重、lod.ts 的 releaseModel 已接入重建與預覽。示範園開園後選設施搭乘，返回管理可再選其他設施。docs/QUALITY.md 記錄原始資料與重現方式。飛車車身必須在各車姿態、鏡頭和輪架分離下共享。保留原始近、遠景與座位錨點。光影開關仍為 ?sunCache=1 測試用，預設完整重畫。

後續優先改善近景可見的椅殼邊緣、扶手與握桿接點，保留雙手及背包間隙。以 docs/evidence/v0440/final 六種乘坐近景為比較基準。遠景 143560 個設施三角形仍需管理，不要以減少模型資料量推論達到 30 FPS。iPhone、全園動態及最終美術驗收待辦。新版公開推送未放行，GitHub Actions、Pages、Notion 未更新。

# 晴灣島 0.4.39 本機候選

art/coast04 接續 449fcd6。預設完整重畫。省電模式加上 ?sunCache=1 才會使用 sun-cache.ts，固定模型登記見 main.ts。保留動態投影、近景幾何、烘焙 GI、存檔與遊戲流程。重現見 docs/QUALITY.md。候選幾何去重預估見 tools/compact-budget.mjs。遠景仍有約 25 萬主畫面三角形，後續應檢查飛車軌道、護欄、木馬細節與主畫面片段著色成本，保持近景與搭乘品質。實機頻寬、百人 30 FPS、遊客快跑步幅與全園主觀驗收待辦。公開推送未放行，GitHub Actions、正式 Pages、Notion 未更新。

# 晴灣島 0.4.38 本機候選

art/coast04 接續 ebb3e29。開園後看月桂木馬右側出口。transfer.ts、exits.ts 依出口分列，保留乘客序號、五秒營業退場與既有存檔。依 docs/QUALITY.md 重現。tools/exit-guide.txt 為原始引導座標，勿以套用曲線後的輸出覆蓋。下一步優先檢查全園遠景幾何與陰影成本，對照 tools/laurel-budget.mjs、lod.ts、art.ts 與實際百人渲染，保留正式近景。木馬遠端座位仍有快跑，需改善步幅與腳底接觸。iPhone 30 FPS、全園動態與使用者美術驗收未完成。公開推送未放行，遠端 CI、Pages、Notion 未更新。

# 晴灣島 0.4.37 本機候選

art/coast04 接續 f429a68。在示範園開園後觀察月桂木馬進場，點木馬可搭乘。boarding.ts、transfer.ts 改為雙列並保留原座號與時鐘，母版與重現指令見 docs/QUALITY.md。下一步從 docs/evidence/v0437/final/spacing.json 的退場 worst 時間與座號追蹤共用及分流出口，測試不同乘客數、護欄與移動速度。仍須改善腳步與快跑節奏，完成全園美術、手機 30 FPS 和使用者驗收。公開推送未放行，遠端 CI、Pages、Notion 未更新。

# 晴灣島 0.4.36 本機候選

art/coast04 接續 17e4873。在示範園開園後觀察月桂木馬十席登乘，點選木馬搭乘。mount.ts、art.ts、transfer.ts、crowd.ts 負責抬升、側移、跨鞍與伸手。保留席位、營業時間、票價與存檔。重現見 docs/QUALITY.md 和 docs/evidence/v0436。下一步從 final/spacing.json 的 worst 時間與座號檢查閘口前後聚集，重測共用出口與左右分流。另需完整人像構圖、遠景成本、全園動態與真機百人驗收。公開推送未放行，遠端 CI、Pages、Notion 未更新。

# 晴灣島 0.4.35 本機候選

art/coast04 接續 9ddb34e。從示範園選月桂木馬搭乘。art.ts、laurel.ts 保存雕刻、馬鐙及星紋鞍毯。tools/saddle-fit.mjs 檢查落座取樣，tools/laurel.py 檢查六設施鏡位與木馬升降，見 docs/QUALITY.md。尚待驗證上馬、下馬、其他服裝完整運動與遮擋。後續優先改善木馬遠景幾何成本、車廂與進站動作。請保留玩家視角、座位和動作時間。新版公開推送未放行，遠端 CI、Pages 與 Notion 未更新，iPhone 百人和全園美術驗收未完成。

# 晴灣島 0.4.34 本機候選

art/coast04 接續 ac6cd06。示範園開園後，從漫遊視角觀察紅衫與綠衫遊客，選潮汐飛椅搭乘。母版 satchel.ts。保留落日章、肩帶繞肩路徑、口袋、五款編號和原座位錨點。使用 docs/QUALITY.md 的拍攝與椅殼量測方法。下一階段檢查木馬、車廂及上下車動作中的服裝與扶手、完整站台區和其他近景角色的表面細節。保留極遠景資料，注意新增網格成本。仍待 iPhone 百人、全園回歸與玩家美術確認。新版公開推送未放行，Pages 及 Notion 未更新，Q4 未完成。

# 晴灣島 0.4.33 本機候選

art/coast04 接續 96535c2。示範園開園後進入漫遊，轉身朝林木走，再回管理。保留 22 m 投影半徑和 7 m 眼高上限。林帶實測、Pages 本機候選包與重現方式見 docs/QUALITY.md。下一步檢查遊客近景的衣料和背包接觸、不同設施座椅及大規模園區的光影。原始碼分支和 Pages 的 main 靜態成品分開，請勿以整個原始碼樹覆寫 main。iPhone 百人、遠端 CI 與玩家美術驗收未完成，公開推送尚未放行。Q4 進行中。

# 晴灣島 0.4.32 本機候選

art/coast04 接續 897365e。示範園開園後搭乘潮汐飛椅或從側面觀察停站、護桿移動與運轉。保留旋轉和護桿各自的更新條件、逐席椅殼材質、端面及近遠景切換。比較工具、失敗案例和影像見 docs/QUALITY.md。後續優先量測百人管理及第一人稱的林帶和陰影成本、近景衣料與背包接觸，再擴大全園回歸。iPhone 百人、正式 CI 和玩家確認仍待處理。未獲新版公開推送放行，Pages、Notion 未更新，Q4 未完成。

# 晴灣島 0.4.31 本機候選

art/coast04 接續 2ca813c。示範園開園後在潮汐飛椅第一席側面，觀察外圈入座、滑桿閉合與離座。保留舊存檔順序、前席視角、雙列轉乘、後置吊架與護桿行程。驗證命令、初版失敗及現有限制見 docs/QUALITY.md。下一步處理吊架幾何成本、背包與手指接觸、近景服裝和林帶效能。交叉路口、日夜近景、舊檔和全園回歸、iPhone 百人、CI 和玩家確認仍待處理。未獲新版公開推送放行，Pages、Notion 未更新，Q4 未完成。

# 晴灣島 0.4.30 本機候選

art/coast04 接續 34e7843。在示範園開園，到潮汐飛椅入口觀察分列。保留第一席、舊行程的 paired 相容處理、兩側反向填位與下車排序。不得把乘客的邏輯序號直接當作新行程的吊椅索引。測試與重現見 docs/QUALITY.md。下一輪需檢查平台轉向、步頻、手臂與背包對吊桿的淨空，另待衣料、交叉口、林帶成本、日夜近景、iPhone 百人、全園回歸與最終玩家確認。未獲公開推送放行，CI、Pages、Notion 未更新。Q4 未完成。

# 晴灣島 0.4.29 本機候選

art/coast04 接續 053a790。示範園開園後在潮汐飛椅入口看乘客踏階。保留 dock.ts 的共用尺寸、stair.ts 的獨立承重與 crowd.ts 的平地、坐姿合批。以 tools/stair-scan.mjs 和兩版固定鏡位重現，詳見 docs/QUALITY.md。下一輪先核對滿載時的步頻、出入口交錯和平台轉向，保留票務與停站時間。另待衣料、交叉路口、林帶效能、夜景、iPhone 百人、全園回歸及玩家確認。未獲新版公開推送放行。CI、Pages、Notion 未更新，Q4 尚未完成。

# 晴灣島 0.4.28 本機候選

art/coast04 接續 d0c6c4d。從示範園按漫遊，沿入口朝迎面走來的人群移動。重現指令見 docs/QUALITY.md。保留主相機裁切後的完整陰影、膚色與近景頭部。行人只在漫遊時調整顯示位置，保持路網與模擬不變。後續待檢查交叉路口側移、近景衣料與步態、獨立踏階、林帶成本、低光辨識、實機百人與全園驗收。Q4 進行中。尚未獲准推送新版，CI、Pages 和 Notion 未更新。

# 晴灣島 0.4.27 本機候選

art/coast04 基準 f550c88。示範園入口步道、海盜船第一席、進出漫遊和乘坐。保留 portrait.ts 母版、art.ts 合併色階、五組服裝與舊錨點。重現指令及首輪測試失敗見 docs/QUALITY.md。近景五人比原版增加 10476 個三角形。下一步以滿載及排隊客群測試縮減不可見曲面，避免破壞頭部輪廓與色階。後續需修整衣料與手臂、獨立踏階、夜景與林帶成本、實機百人、全園回歸及主觀驗收。未獲公開推送放行，CI、Pages、Notion 尚未更新。Q4 未完成。

# 晴灣島 0.4.26 本機候選

art/coast04 基準 8e547e8。從示範園海盜船搭乘，檢查起始方向、滿載前景與回站。比較方式見 docs/QUALITY.md、docs/evidence/v0426。保留 0.4.25 座椅實例與階面切換及本版座位錨點。下一輪以 full/0--0.18.jpg、full/0.45--0.18.jpg 為基準改善近距離遊客髮髻與頭部輪廓，避免人物遮擋加劇。續查剛乘坐時短暫的管理提示、步態、夜景、林帶成本、全園回歸、iPhone 百人與玩家驗收。Q4 進行中。遠端推送未放行，Actions、Pages、Notion 尚未同步。

# 晴灣島 0.4.25 本機候選

art/coast04 接續 24b04c5。飛椅、海盜船近景及第一排對照見 docs/QUALITY.md。保留十四席批次及 96/48 段同心階面。下一步檢查船身吊桿擋住第一排、補上踏階步態、夜景、林帶成本與實機百人。未公開推送，CI、Pages 與 Notion 未更新。Q4 待全園和玩家驗收。

# 晴灣島 0.4.24 本機候選

art/coast04 接續 b9d9d18。示範園點「潮汐飛椅」或「星河海盜船」再搭乘。docs/QUALITY.md 收錄淨空、對照與觸控重現方法。保留月台及畫布防誤觸。接續要補獨立踏階、改善第一排吊桿視野、分析遠景繪製及林下負擔。覆測窄螢幕多指、全園玩家回歸、iPhone 百人及最終美術驗收。公開推送未放行，CI、Pages、Notion 尚未同步，Q4 持續進行。

# 晴灣島 0.4.23 本機候選

art/coast04 接續 fcbfb28。示範園開園後點選漫遊，水平滑動半圈看入口外林帶。圖集與效能重現方式在 docs/QUALITY.md。保留 Alpha、覆蓋率相容路徑和即時投影。林帶仍有局部片狀感，待改善夜間辨識與林下效能。後續回到遊客動作與搭乘完整週期，注意飛椅、海盜船與低幀率相機。待全園回歸、iPhone 實機及玩家確認。Q4 未完成，遠端推送未放行。

# 晴灣島 0.4.22 本機候選

art/coast04 接續 8596956。從示範園開園，點漫遊並轉身走向南側樹林。重現指令與比較見 docs/QUALITY.md。近景新增立體林帶，14–22 m 過渡有顆粒，部分枝簇顯平且偏暗。百人林下軟體渲染較 0.4.21 慢，續查陰影與葉片重疊成本，保留近距離樹根分枝。還需乘坐完整週期、遊客動作、全園回歸、iPhone 及玩家驗收。Q4 未完成，遠端推送未放行。

# 晴灣島 0.4.21 本機候選

art/coast04 接續 aa5f221。重現指令見 docs/QUALITY.md。下輪以 docs/evidence/v0421/final/edge.png 和 turn0–3 為基準處理園界近距離樹冠接縫與根部接地，保留遠山輪廓、實例位置與裁切。另需驗證遊客動作、海盜船斜撐視野、飛椅完整週期、全園回歸及 iPhone 百人。Q4 待驗收，公開推送、Actions 與 Notion 未同步。

# 晴灣島 0.4.20 本機候選

art/coast04 接續 fc886b5。docs/QUALITY.md 記錄重播與畫面證據。下一步改善園界近距離看見的針葉層重複、樹幹缺乏表面紋理與樹根過渡，保護原有遠景、風動和建造流程。仍待遊客動作、全園回歸、iPhone 百人及玩家美術驗收。自動審核未放行公開推送，CI、部署和 Notion 待同步。

# 晴灣島 0.4.19 本機候選

art/coast04 接續 efdcae6。參閱 docs/QUALITY.md、docs/ART.md、docs/evidence/v0419。python tools/sunline.py ../Dreamscape-0.4.19-gallery.html --0419 重建對照頁。下輪依 coverage.json 的 16 段實測透明邊界評估林帶輪廓裁切，保護樹冠與樹幹、風動、山坡退讓與陰影。繼續處理近景植被、遊客過渡、手機效能及全園回歸。Q4 未通過，公開推送尚未獲放行。

# 晴灣島 0.4.18 本機候選

art/coast04 接續 29b8534。參閱 docs/QUALITY.md、docs/ART.md、docs/evidence/v0418。python tools/sunline.py ../Dreamscape-0.4.18-gallery.html --0418 可重建審圖頁。保護白天與無路燈基準、牆角對照及移燈還原。下一輪檢查植被透明像素負載、遊客動態、全園回歸。星燈遮擋僅涵蓋兩種建築牆與簷。iPhone 及最終美術驗收未完成。公開推送未獲放行。

# 晴灣島 0.4.17 本機候選

art/coast04 接續 3e29262。詳見 docs/QUALITY.md、docs/ART.md 和 docs/evidence/v0417。python tools/sunline.py ../Dreamscape-0.4.17-gallery.html --0417 可重建審圖頁。保護白天基準、既有 GI、三段日照、觸控移燈及存讀清除流程。下一輪檢查密集園區局部光遮擋與手機繪製成本，續查樹冠透明像素、遊客移動及全園回歸。未取得 iPhone 效能與最終美術驗收。公開推送未獲放行。

# 晴灣島 0.4.16 本機候選

art/coast04 接續 eb5a9e6。參閱 docs/QUALITY.md、docs/ART.md、docs/evidence/v0416。執行 python tools/sunline.py ../Dreamscape-0.4.16-gallery.html --0416 可重建含影片的對照頁。保留點餐時間、手勢淨空、既有握把及 v1 兼容規則。下一輪檢查夜間逆光招牌、植被透明像素負載、遊客過渡和真機效能。全園回歸、Q4 主觀確認未完成。公開推送未獲放行。

# 晴灣島 0.4.15 本機候選

art/coast04 接續 7bae860。參閱 docs/QUALITY.md、docs/ART.md 及 docs/evidence/v0415。python tools/sunline.py ../Dreamscape-0.4.15-gallery.html --0415 可重建對照。保留 v1 存檔、格位、模型母版與前方淨空測試。下輪檢查服務動作、展示櫃內容質感與夜間逆光招牌，繼續檢查樹冠及遊客效能。iPhone、乘降及全園回歸仍待驗。Q4 尚未通過，公開推送未獲放行。

# 晴灣島 0.4.14 本機候選

art/coast04 接續 0bc0819。閱讀 docs/QUALITY.md、docs/ART.md 及 docs/evidence/v0414。python tools/sunline.py ../Dreamscape-0.4.14-gallery.html --0414 可重建對照，node tools/orchard.mjs 產生 97 棵樹測試檔。保留視野和陰影分離、v1 存檔、風動及葉柄錨點。下一步依 art/Promenade.svg 處理 art.ts k=7、8 的商店及洗手間立面，保留格位與顧客操作。內層樹冠紙片感、透明像素負載、iPhone、乘降及全園回歸仍待驗。Q4 尚未通過，公開推送未獲放行。

# 晴灣島 0.4.13 本機候選

art/coast04 接續 de091b7。閱讀 docs/QUALITY.md、docs/ART.md 和 docs/evidence/v0413。執行 python tools/sunline.py ../Dreamscape-0.4.13-gallery.html --0413 產出對照。保留以 mapleFork 共用枝端、葉柄風動接點、同步深度材質、v1 存檔與升高操作。下一步追蹤入口大道與樹下視線的透明像素成本、內層紙片感及密集種植負載，保留全園回歸、乘降與 iPhone 待驗項目。Q4 尚未完成，未獲新版公開推送放行。

# 晴灣島 0.4.12 本機候選

art/coast04 接續 6f1189d。閱讀 docs/QUALITY.md、docs/ART.md、docs/evidence/v0412。以 python tools/sunline.py ../Dreamscape-0.4.12-gallery.html --0412 重建對照。下一步檢查 grove.ts 的近景葉叢仰視平面感、與枝端的連接及風動，保留 0.4.12 木質部的根部接地、穩定 ID、預覽與旋轉操作。待量測近景多樹負載、iPhone 及全園回歸。Q4 尚未通過，公開推送未獲放行。

# 晴灣島 0.4.11 本機候選

art/coast04 接續 280f2a6。閱讀 docs/QUALITY.md、docs/ART.md、docs/evidence/v0411。以 python tools/sunline.py ../Dreamscape-0.4.11-gallery.html --0411 重建對照。下一步處理 art.ts k=11 楓樹的等寬放射狀根與樹幹樹皮，核對與草叢交界及批次 LOD。維持葉尖形狀、入口光照母版、接縫及 v1 存檔。繼續驗證近景成本、乘降路徑、iPhone 及全園回歸。Q4 尚未通過，未獲新版公開推送放行。

# 晴灣島 0.4.10 本機候選

art/coast04 接續 da4d6e6。詳見 docs/QUALITY.md、docs/ART.md 及 docs/evidence/v0410。執行 python tools/sunline.py ../Dreamscape-0.4.10-gallery.html --0410 可重建審圖頁。維持 v1 存檔、坡面對角線與光照母版。後續檢查移動鏡頭的草地過渡、台階、樹根與坡面交界，追蹤百人場景的幀時間尖峰。保留乘降路徑、手機及全園待驗項目。Q4 未完成，公開推送審查未放行，正式站沿用 0.3。

# 晴灣島 0.4.9 本機候選

art/coast04 接續 94fd9d4。閱讀 docs/QUALITY.md、docs/ART.md 及 docs/evidence/v049。以 python tools/sunline.py ../Dreamscape-0.4.9-gallery.html --049 重建審圖頁。維持 v1 存檔、繪製範圍接縫測試、園內既有地形和操作。下一步處理管理視角低角度空草地與移動過渡，量測草地網格成本並檢查建造點選、iPhone 真機與全園回歸。保留乘降路徑待驗項目。Q4 尚未完成。公開推送審查未放行，0.3 正式站維持原狀。

# 晴灣島 0.4.8 本機候選

art/coast04 接續 0db5784。先讀 docs/QUALITY.md、docs/ART.md、docs/evidence/v048。以 python tools/sunline.py ../Dreamscape-0.4.8-gallery.html --048 重建互動審圖頁。保留站口扇形欄杆、木馬固定階梯、既有票價、班次與 v1 存檔。新版出站區域頂點測試通過，非整段無穿模保證。下一步檢查投影尺寸和遠景山林、管理視角幀尖峰、上車與座位至匯流點動作，再擴測 iPhone 實機及全園回歸。Q4 尚未達成。公開推送尚未獲放行，正式站維持既有 0.3。

# 晴灣島 0.4.7 本機候選

art/coast04 接續 f4b9977。先讀 docs/QUALITY.md、docs/ART.md 與 docs/evidence/v047。用 python tools/sunline.py ../Dreamscape-0.4.7-gallery.html --047 重建滑桿對照。原模擬路徑與渲染站位分開，保留 v1 存檔、票價和班次。下一輪沿各座位至出口量測肩臂與欄杆、處理門內匯流，檢查第一人稱、長時間遊玩及 iPhone 實機。Q4 未完成。公開推送審查尚未放行，維持現有正式站。

# 晴灣島 0.4.6 本機候選

art/coast04 接續 17143e6。先看 docs/QUALITY.md、docs/ART.md 和 docs/evidence/v046。以 python tools/sunline.py ../Dreamscape-0.4.6-gallery.html --046 重建互動對照。保留 v1 存檔、六座設施與乘降時序。驗收時要切換視距，檢查眼睛、手腳、鞋底和支撐面的相對位置。下一輪沿六種完整乘降路徑檢查穿模、遊客步態和第一人稱搭乘，擴測 iPhone Safari 百人場景、舊檔與全園回歸。Q4 尚未驗收。公開推送自動審查未放行，維持 0.3 正式站。

# 晴灣島 0.4.5 本機候選

art/coast04 接續 c7965b0。先看 docs/QUALITY.md 及 docs/evidence/v045/verified。用 python tools/sunline.py ../Dreamscape-0.4.5-gallery.html --045 重建審圖頁。grip.ts 保存椅面、手臂與握把關係。不得改變既有鏡頭、票價、班次及 v1 存檔。下一步檢查近景手部成本、上下客過渡及腿腳淨空，擴測六座完整營運與真機。保留 0.3 公開版本，候選仍未獲公開授權。

# 晴灣島 0.4.4 本機候選

art/coast04 接續 98c4170。海岸花園改造、距離分組、列車端部淨空及欄杆遠景已整合。先看 docs/QUALITY.md、docs/ART.md、docs/evidence/v044。以 python tools/sunline.py ../Dreamscape-0.4.4-gallery.html --044 重建互動對照。存檔仍 v1。俯視近遠細節、真機 30 FPS、所有自訂曲線連續淨空、遊客手部、六設施完整回歸與最終審美尚待驗收。優先處理街燈近景負擔與持握接觸，保留目前對照證據。先前公開限制仍適用，0.3 正式站未變。

# 晴灣島 0.4.3 本機候選

art/coast04 從 05b27e8 接續。星環飛車車殼與輪組已接入，見 docs/QUALITY.md、docs/evidence/v043。python tools/sunline.py ../Dreamscape-0.4.3-gallery.html --043 重建比較頁。下一步優先評估遠距輪架負擔及自訂軌道淨空，改善頭枕、椅背和手部，保留座位及運轉週期。尚欠全園回歸、iPhone 實機 30 FPS 與使用者美術確認。原公開限制不變。

# 晴灣島 0.4.2 本機美術候選

art/coast04 以 57066ef 為基準，兩項模式皆關。0.3 正式部署 ee83dd9，main 後續紀錄 5dd868b。0.4 尚未授權正式發布。自動審核拒絕公開推送，待確認可公開的網站、素材、測試、紀錄及流程範圍。review04 的 a01868f 是過期草稿，勿直接推送。取得授權後須重新核對遠端與最新版 web.sha256，重建獨立候選分支內容，不含開發母版。

0.4.2 從 929e13e 改造海岸車站、林帶與旋轉設施實例化。先讀 docs/ART.md、docs/QUALITY.md 與 docs/evidence/v042。執行 python tools/sunline.py ../Dreamscape-0.4.2-gallery.html --042 重建審圖頁。保留 0.4.1 木馬雕刻、跨坐、袖口、頂梁及相機錨點。0.4.2 測試已核對兩個細節層級與每個旋轉座位。舊檔 v1、票價及運轉週期不變。

最終 SwiftShader 121–129 人平均 1.25 FPS，首幀 4940 ms。保留畫布讀取提示，工具為 python tools/startup.py . 。下一步檢查側視林帶的實例可見性、車身與軌道連接、夜間高光及遊客近景手部。未確認 iPhone Safari、全園完整回歸與最終美術品質。未取得公開候選授權、未觸發 GitHub CI。Notion 專案頁尚未定位。

用 Node 24 執行 npm ci、npm test、npm run build。npm run dev 後由首頁進示範園。Chromium、Python Playwright 就緒時執行 python tools/browser.py 與 python tools/mobile.py，畫面輸出在 /tmp。硬體不足時軟體渲染耗時較長。

已接入 6 種設施、遊客、建造、試車、財務、維修、鏡頭及版本 1 存檔。詳見 docs/SPEC.md、ASSET_CREDITS.md。不可重編存檔 ID 或用示範園取代空地流程。
下一步依品質紀錄擴測。尚欠實機、複雜軌道的連續碰撞驗證、上下客過渡、近景細節及效能驗收。未找到同名 Notion 專案頁，不將開發紀錄寫入共用技術庫。

桌面完整操作及手機尺寸數據見 docs/QUALITY.md。已補測合法擴建及讀檔。工作區本地 work，預定遠端 dreamscape/park-v01。公開推送待使用者明示同意，禁止繞過自動審核。WebKit 下載被環境拒絕。離線封裝執行 python tools/offline.py ../Dreamscape.html。

## 0.2 本機候選

4dd054a 完成雙出口、可增刪節點、實際派車與乘坐同步。後續加入近景人物關節、服務座位與摩天輪吊艙視野調整。舊檔基準為 0da9ced 合成測試檔。執行 python tools/recovery.py、python tools/rides.py 與 python tools/mobile.py，使用同一個開發伺服器並依序測量。執行 python tools/gallery.py ../Dreamscape-gallery.html 可再生成圖集。保留 0.1 產物可獨立回退。
下一步比對 Safari 真機幀時間、遮擋與各分流方向，補足上車及下車步行。尚未取得公開推送授權，未改 main。

## 0.3 本機候選

已補乘降與逐艙對位，付費批次上下車各增加 4 至 6 秒。保留舊檔無 batch 的計時語意。勿將試車、空車與付費乘客重複計費。詳見 docs/QUALITY.md。保留前版產物。
執行 npm test、npm run build，再開啟 127.0.0.1:5173 開發伺服器，依序執行 python tools/boarding.py 及 python tools/rides.py。使用 python tools/offline.py ../Dreamscape-0.3.html 封裝，再以 python tools/measure.py ../Dreamscape-0.3.html 驗證。
待取得公開候選分支授權及實機。用 Safari 進入百人示範園，選「☰ → 本機效能 → 開始量測」，前景執行 15 秒再開面板匯出。保留裝置型號、系統版本及 JSON。接著定位瓶頸，補驗完整建造流程、近景乘降、軌道與正式美術。尚未同步遠端及 Notion。

## 2026-12-25 · GitHub Pages 首次部署

Lucypigr/Dollar-coaster main 的 [ee83dd9](https://github.com/Lucypigr/Dollar-coaster/commit/ee83dd971fe6d3d42a0f366d58a081c6255079aa) 包含網站成品和發布流程。[Actions 51739995452](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51739995452) 已核對 9 個檔案。首次建立 Pages 時 GitHub 回報 Resource not accessible by integration，未上傳或部署。本機 Chromium 844×390 觸控模擬已驗證 /Dollar-coaster/ 子路徑、開園、音效資源與 0.3 選單。

管理員啟用 GitHub Actions 後，[第 2 次部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51739995452/attempts/2) 成功。[正式站](https://lucypigr.github.io/Dollar-coaster/) 回傳 HTTP 200，revision.txt 對應 ee83dd971fe6d3d42a0f366d58a081c6255079aa。後續提交 27629c8 僅新增驗證流程。[正式站驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51744425708) 已核對 9 個檔案的 SHA-256。Chrome 159 於 844×390 觸控模擬開園，點選音效並開啟 0.3 選單，無頁面或資源錯誤。尚未測試 iPhone Safari 實機。日誌更新不觸發重新部署。
