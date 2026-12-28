## 2026-12-28 · 0.6.23 全 24 種同園試玩

從 art/stable bda9b69 接續。[一鍵試玩](https://lucypigr.github.io/Dollar-coaster/?trial=all24)可在同一座園區查看 17 款遊具與 7 款商服。沿用 0.6.22 的試玩專用存檔、藍圖與本機量測，保留原有四個入口。一般遊戲不下載此場景。不改畫質、需求、票價、容量、路網演算法或存檔格式。新增支出 NT$0。

[同園驗收](evidence/v0623/README.md)含重播、收支與限制。三個種子各 600 秒，均有 24 種完成使用。玩家試玩後回覆「遊玩沒什麼問題」。本次整體遊玩回饋良好，保留現行版本。未取得裝置型號、iPhone Safari 的 FPS、P95 或硬體 GPU 量測。擁擠路口仍可能短暫交錯。

[工程 704c8e4](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52296292154)、[部署 2021058](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52296895296)通過。[首輪驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52297062087)在 Chrome 步驟超過 5 分鐘被取消。時限延長為 10 分鐘並即時輸出，保留全部斷言。[工程 0d927a3](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52298075038)與[正式站複驗 fc0abd2](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52298070823)通過。Chrome 159 顯示 0.6.23，兩個混合試玩入口正常、65 檔雜湊相符、32 支 MP4 起播、頁面錯誤為零。複驗用時 4 分 35 秒。工作流程異動未更動站台檔案。CI 提示部分官方動作改由 Node 24 執行。

## 2026-12-28 · 0.6.22 手機試玩與量測

從 art/stable 76c59c3 接續。開啟[混合園區](https://lucypigr.github.io/Dollar-coaster/?trial=mixed)，保持橫向與前景，等待自動量測。main.ts 載入指定存檔，metrics.ts 分列幀時間與 CPU 計時，試玩存檔、備份及藍圖與個人進度隔離。一般入口、設施、資產、遊客邏輯及個人存檔格式不變。新增支出 NT$0。

[四個入口、逐項驗收與重播](evidence/v0622/README.md)。跨群預測會使最差距離縮短，未採用。tools/gate-traffic.mjs 新增最近距離回歸。保留擁擠路口短暫交錯限制。待 iPhone Safari、硬體 GPU 及玩家最終觀感驗收。避免反覆微調軟體渲染或行人距離。

[工程 bd6a675](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52291445432) 通過。[Pages 00a4888](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52291925939) 首輪上傳成功後一度查無同名產物，同提交重跑成功。[首次正式驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52292203887)已通過試玩量測，但影片網址誤帶試玩查詢參數。改以站台根網址組合後，[工程 bda9b69](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52292831022)及[正式站複驗 8de4a9f](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52292835447)通過。Chrome 159 讀到 0.6.22，63 檔雜湊相符，31 支 MP4 起播成功，頁面錯誤為零。驗證腳本修正未變更部署產物。部分動作由 Node 24 執行，有 Node 20 淘汰提醒。

## 2026-12-28 · 0.6.21 滑筏跨步

從 art/stable 1818026 接續。＋ 建造 → 水上 → 水上滑道，接路後可從月台側面觀察上下筏。flume.ts、raft-walk.ts、transfer.ts 與 stair.ts 接入雙踏板和交替落腳。保留原有兩席、票價、時間、路線、壓桿、需求及存檔。新增支出 NT$0。

[同鏡位實拍、三出口測試和限制](evidence/v0621/README.md)包含共用樓梯回歸。後續檢查跨群交錯，依玩家可見影響判斷能否改善，避免反覆調整同一小細節。硬體 GPU、iPhone 及最終美術驗收待辦。

工程 [76c59c3](https://github.com/Lucypigr/Dollar-coaster/commit/76c59c3513ee51a138c798f2b8bd23705839b0c6)，[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52287525197)、[Pages 部署 9dc99bd](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52288221021)、[正式站驗證 09776ad](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52288363746) 通過。[正式站](https://lucypigr.github.io/Dollar-coaster/) HTTP 200，Chrome 159 顯示 0.6.21，58 檔雜湊相符，觸控流程與 30 支 MP4 起播成功，頁面錯誤為零。CI 提醒部分官方動作已改由 Node 24 執行。

## 2026-12-28 · 0.6.20 商服街景

從 art/stable c8087d5 接續。＋ 建造 → 商服，選色、放置、接路。新 storefront.ts 為五種小店加入不同簷口、屋形及商品設備。festival.ts 加入餐廳救生圈與舞台扇形冠。沿用原有服務座標、金流及存檔。新增支出 NT$0。

[七款實拍、測試與限制](evidence/v0620/README.md)含全店招牌射線、日夜與滿載服務。後續依滑筏跨步、跨群短暫交錯與最終玩家體驗證據判定剩餘工作，不追逐軟體繪製 FPS。硬體 GPU、iPhone 與最終美術待驗。

工程 [7f977d7](https://github.com/Lucypigr/Dollar-coaster/commit/7f977d7a24c640d43736e562c13c6e1d57a1ee2b)，[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52283587434)、[Pages 部署 64c7c9f](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52284243083)、[正式站驗證 0d79fd1](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52284990420) 通過。[正式站](https://lucypigr.github.io/Dollar-coaster/) HTTP 200，Chrome 159 顯示 0.6.20，57 檔雜湊相符，觸控流程與 29 支 MP4 起播成功，頁面錯誤為零。CI 提醒部分官方動作已改由 Node 24 執行。 [首輪驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52284411635)誤用 390 高度，實際有字幕列為 456。逐檔指定尺寸後[工程 1818026](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52284987505)通過，遊戲與影片未更動。

## 2026-12-28 · 0.6.19 午夜無軌車

從 art/stable 1f75eed 接續。＋ 建造 → 沉浸 → 鬼屋，接路後點搭乘。midnight.ts 讓四人無軌座艙滑向演出，再隨三次現身後退傾斜，29 號月兔故事車保留原軌道。票價、座號、上下車、收費及存檔沿用。新增支出 NT$0。

[實拍、測試及限制](evidence/v0619/README.md)含兩版室內對照、滿載途中存讀與日夜視角。下一步檢查商服店屋差異，保留滑筏跨步、跨群交錯、最終美術及 iPhone 硬體驗收待辦。

工程 [c8087d5](https://github.com/Lucypigr/Dollar-coaster/commit/c8087d5bc403893e1e94b0029bd6e017bc08a61f)，[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52280390211)、[Pages 部署 bbbfccb](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52280970327)、[正式站驗證 6b6e831](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52281100167) 通過。[正式站](https://lucypigr.github.io/Dollar-coaster/) HTTP 200，Chrome 159 顯示 0.6.19，56 檔雜湊相符，觸控流程與 28 支 MP4 起播成功，頁面錯誤為零。CI 提醒部分官方動作已改由 Node 24 執行。

## 2026-12-28 · 0.6.18 晨曦熱氣球

由 art/stable ac32f51 接續。玩家從「＋ 建造 → 家庭 → 旋轉熱氣球」選色並接路，搭乘時會升空、外擺、緩轉觀景。dawn.ts 建立中央升降塔、四組懸吊氣球及反轉籃，motors.ts 接入風聲。保留原 ID 22、八席、站位、票價、週期、存檔、壓桿及迷你飛機。新增支出 NT$0。

[驗收、限制及重播](evidence/v0618/README.md)含途中存讀、舊版對照、飛行軌跡及第一人稱。下一步優先區分鬼屋與故事乘騎機構及店屋外觀。滑筏跨步、跨群交錯、最終美術、硬體 GPU 與 iPhone 實機仍待核對。

工程 [1f75eed](https://github.com/Lucypigr/Dollar-coaster/commit/1f75eedaa8461db053183d918a96f58882b9510b)，[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52277894265)、[Pages 部署 a286a89](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52278274406)、[正式站驗證 e1e78e2](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52278405157) 通過。[正式站](https://lucypigr.github.io/Dollar-coaster/) HTTP 200，Chrome 159 顯示 0.6.18，55 檔雜湊相符，觸控流程與 27 支 MP4 起播成功，頁面錯誤為零。CI 提醒部分官方動作已改由 Node 24 執行。

## 2026-12-28 · 0.6.17 雙人滑筏

從 art/stable 45f7b43 接續。玩家由「＋ 建造 → 水上 → 水上滑道」建造，接路後搭乘。26 號使用獨立的雙人充氣筏、三處側傾、兩段天窗隧道、升高的登筏平台和八階踏步。保留 24 號泛木、兩人容量、路線、聲音、票款、配色、ID 與存檔。新增支出 NT$0。

[24 款核對、限制及重播](evidence/v0617/README.md)包含 17 款首席視線、113 席固定模型距離與實拍。node tools/eye-clearance.mjs 另行執行。近期缺口為飛機與熱氣球共用升降臂、兩款暗乘共用底盤和店屋重複。後續優先改善機構及可玩差異，保留正式美術。全身交錯、硬體 GPU、iPhone 實機及最終美術待確認。

工程 [ac32f51](https://github.com/Lucypigr/Dollar-coaster/commit/ac32f517c89de9a904ac91306ec62db6e257f48c)，[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52274971215)、[Pages 部署 2442e14](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52275457372)、[正式站驗證 d1b12c1](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52275581109) 通過。[正式站](https://lucypigr.github.io/Dollar-coaster/) HTTP 200，Chrome 159 顯示 0.6.17，54 檔雜湊相符，觸控流程與 26 支 MP4 起播成功，頁面錯誤為零。CI 提醒部分官方動作已改由 Node 24 執行。

## 2026-12-28 · 0.6.16 月台交會

從 art/stable 01c35d9 接續。大型迴旋擺錘等遊具的路人在連續讓路 0.8 秒後可多挪 35 cm，仍須留在步道上。只有畫面位移，未改 AI、費用、存檔、遊客上限或畫質。新增支出 NT$0。

[實拍與重播](evidence/v0616/README.md)記錄 15、30、60 Hz 交會取樣、路人步幅及失敗方案。30 Hz 過近配對幀 83 → 71，仍有短暫交錯。下一步按全部設施的實際畫面核對最終美術、上下車及第一人稱缺口，不反覆調整單一場景。硬體 GPU 與 iPhone 真機待驗。

工程 [45f7b43](https://github.com/Lucypigr/Dollar-coaster/commit/45f7b4337d2626422e013658180b52e0a4544648)，[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52271540267)、[Pages 部署 4831f8c](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52272060333)、[正式站驗證 ccf9fee](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52272216657) 通過。[正式站](https://lucypigr.github.io/Dollar-coaster/) HTTP 200，Chrome 159 顯示 0.6.16，53 檔雜湊相符，觸控流程與 25 支 MP4 起播成功，頁面錯誤為零。CI 提醒部分官方動作已改由 Node 24 執行。

## 2026-12-28 · 0.6.15 交通驗收

基準 e471fd9。新增 [交通回歸與兩段 MP4](evidence/v0615/transit/README.md)。四向 16 班 112 人次均到站離園，兩款途中觸控存讀成功。npm test 加入 tools/transit.mjs，tools/festival-film.py 新增 TRANSIT_SAVE。遊戲檔案未變，維持部署 9919159。尚待跨群交會、最終美術及 iPhone 實機。新增支出 NT$0。

工程 [01c35d9](https://github.com/Lucypigr/Dollar-coaster/commit/01c35d998a675dc3d11aee0670bf8be9c5f67f1d) 的 [Park checks](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52269386294) 完整測試與建置成功。

## 2026-12-28 · 0.6.15 乘坐互動

從 art/stable c199ab1 接續。選「＋ 建造 → 家庭／水上／沉浸」，在碰碰車和船的第一人稱用內線、外線及衝刺，或在迷宮導覽車沿途點亮四盞花燈。midway.ts 依原有運轉時相模擬局部碰撞和挑戰。沒有操作仍可自動完成。分數不跨局保存，不另行收費，原遊客、票款、存檔和烘焙沿用。新增支出 NT$0。

[實拍與測試](evidence/v0615/README.md)記錄切線、點燈、暫停、壓力測試、船尾水花穿入修正與重播方法。方向為輔助控制，迷宮仍為導覽車。手動自由駕駛及選路未實作。全身交錯、交通設施兩端、最終美術和 iPhone 真機仍需確認。下一步核對交通設施運送遊客與站點，不重作全園。

工程 [e471fd9](https://github.com/Lucypigr/Dollar-coaster/commit/e471fd99fb5cd8c91d650c7fdb7d9a814a5cd43c)，[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52267398281)、[Pages 部署 9919159](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52267896679)、[正式站驗證 15eb33f](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52268016346) 通過。[正式站](https://lucypigr.github.io/Dollar-coaster/) HTTP 200，Chrome 159 顯示 0.6.15，52 檔雜湊相符，觸控流程與 24 支 MP4 起播成功，頁面錯誤為零。CI 提醒部分官方動作已改由 Node 24 執行。

## 2026-12-28 · 0.6.14 午夜鐘樓與月兔追月

從 art/stable 240acd4 接續。「＋ 建造 → 沉浸」選鬼屋或室內故事乘騎，接路後點搭乘。theatre.ts 依既有乘坐時鐘驅動兩組原創場景、門幕和光源，motors.ts 同步風聲與幽靈音效。保留四席、路線、票價、遊客、存檔及全園烘焙。新增支出 NT$0。

[實拍與回歸](evidence/v0614/README.md)含 209 項測試、24 款觸控模擬、兩款滿載首席影片、三時段、舊檔及混合場景對照。室內軟體渲染降至 1.41 FPS，真機與硬體 GPU 未測。兩款演出已區分，仍使用相同車廂和路線。後續優先核對導覽式迷宮、碰碰車與船的實際互動差異。保留遊具接觸、交錯動線與真機驗收待辦。

工程 [c199ab1](https://github.com/Lucypigr/Dollar-coaster/commit/c199ab16b2842e5a1d3d9bf925c79a7111582020)，[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52263167751)、[Pages 部署 035efeb](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52263642620)、[正式站驗證 65a2f89](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52263792589) 通過。[正式站](https://lucypigr.github.io/Dollar-coaster/) HTTP 200，Chrome 159 顯示 0.6.14，51 檔雜湊相符，觸控流程與 23 支 MP4 起播成功，頁面錯誤為零。工程 CI 提醒部分官方動作已改由 Node 24 執行。

## 2026-12-28 · 0.6.13 商服滿載互動

從 art/stable db8d2f3 接續。在「＋ 建造 → 商服」選擇並接路。service-floor.ts 與 festival.ts 共用桌椅座標，main.ts 以實際隊列位置入場。急救站有兩席，餐廳四桌八席，舞台十人分兩排。紀念品有禮盒，餐點動作依共同時段進行。修正 batch=0 導致多人重疊離場的問題。沒有更改存檔格式、消費結算、遊客數或渲染精度，新增支出 NT$0。

[測試、實拍與限制](evidence/v0613/README.md)含 205 項測試、24 款觸控模擬、七款商服實拍、舊檔保護與混合園區對照。七款滿載 32 人結算 268。仍有交叉路徑、道具與身體接觸、導覽式迷宮和室內故事差異待驗收。下一步優先檢查鬼屋與故事乘騎的場景事件。勿以軟體渲染代替硬體 GPU 或 iPhone Safari 驗收。

工程 [240acd4](https://github.com/Lucypigr/Dollar-coaster/commit/240acd4006bce75c88e17c41637189930d0a1b6d)，[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52260235133)、[Pages 部署 36c0ef4](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52260652700)、[正式站驗證 6ee7ca8](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52260769899) 通過。[正式站](https://lucypigr.github.io/Dollar-coaster/) HTTP 200，Chrome 159 顯示 0.6.13，50 檔雜湊相符，觸控流程與 22 支 MP4 起播成功，頁面錯誤為零。Actions 提醒部分官方動作已改由 Node 24 執行。

## 2026-12-28 · 0.6.12 月台行人與對話

從 art/stable 33a799c 接續。「＋ 建造 → 刺激 → 大型迴旋擺錘」接路後觀察遊客上車。對話泡泡排除同幀重複台詞，仍能點選遊客。gate-space.ts 使用上下車者的畫面位置，讓附近路人避讓。沒有變更尋路、派車、票款或存檔。新增支出 NT$0。

[實拍、回歸與限制](evidence/v0612/README.md)含 17 款第一人稱快轉、24 款觸控、擺錘同場景對照。30 Hz 跨群重播過近取樣 286 → 83，局部路人彼此 238 → 14。仍有穿插，未證明其他入口、跨班或全部姿態沒有接觸。最終美術及 iPhone 實機待驗收。不要以軟體渲染數字判斷真機。

art/stable db8d2f3 [測試建置](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52257366395)、main 65b0e4a [部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52257695851)、008b58c [正式驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52257817709) 通過。正式站 0.6.12，49 個檔案一致，Chrome 159 觸控與 21 支 MP4 起播成功，頁面無例外。155 人 SwiftShader 短測 2.14 → 2.27 FPS，P95 558.2 → 499.1 ms，未測硬體 GPU 與 iPhone。

## 2026-12-28 · 0.6.11 排隊交接

從 art/stable e70adca 接續。進入「＋ 建造 → 刺激 → 大型迴旋擺錘」，接路營業後近看登車。main.ts 與 boarding-space.ts 共用畫面站位修正，不修改人群模擬、票款、班次或存檔。重播 94 班、531 人、票款 6873，過近取樣從 1 降至 0。已將擺錘存檔與逐班檢查納入 npm test。見[驗證與限制](evidence/v0611/README.md)。

保留原美術及畫質，新增費用 NT$0。密集區仍可見重複對話。待驗收跨群接觸、全身連續動作、最終美術及 iPhone。模擬器結果不能代表手機。

art/stable 33a799c [測試建置](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52253812013)、main cc8c376 [部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52254269654)、5b80bfa [正式驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52254411973) 通過。正式站 0.6.11，47 個檔案一致，Chrome 159 觸控與 19 支 MP4 起播成功，頁面無例外。155 人 SwiftShader 兩輪新版 2.16 和 2.12 FPS，P95 528.1 和 573.7 ms，兩輪 P95 均高於舊版。未測硬體 GPU 與 iPhone。

## 2026-12-28 · 0.6.10 乘客與安全桿

從 art/stable ba451e8 接續。「＋ 建造 → 刺激 → 360度翻轉機」接路後近看乘客上車。17 款遊具的載客座位改用雙葉安全桿，坐定後收桿，開啟後才離座。沿用原有票價、班次、客群、存檔格式及美術素材。費用 NT$0。Pages 工作流程改用當次嘗試編號區隔產物，避免重跑時撞名。

[實測與限制](evidence/v0610/README.md)涵蓋 113 座握持、47 組滿載、94 班自主派車、52／100／155 人回歸、24 款觸控建造、17 款搭乘、自由軌道及合成舊檔。仍有一筆發車當下的近距離取樣。全身與手指連續接觸、最終美術、硬體 GPU 與 iPhone 尚待驗證。

art/stable e70adca [測試建置](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52251485192)、main 01e9c45 [部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52251778088)、85f1406 [正式驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52251878463) 通過。正式站 0.6.10，46 個檔案一致，Chrome 159 觸控與 18 支 MP4 起播成功，頁面無例外。155 人 SwiftShader 短窗 FPS 2.38 → 2.23，P95 469.6 → 517.8 ms。未測硬體 GPU 與 iPhone。

## 2026-12-28 · 0.6.9 第一人稱視野

從 art/stable a2719b1 接續。從「＋ 建造 → 刺激 → 360度翻轉機」接路後搭乘，最低點保持正立，仍完成五圈。擺錘支架外移。鬼屋與室內故事乘騎回程提早對準出口，立面與夜燈後移。纜車預設朝前。詳見 [視線測試、影片及限制](evidence/v069/README.md)。

沿用座位、票價、搭乘時長、存檔及正式素材。新增費用 NT$0。回歸包含 197 項測試、47 組滿載及閘口、52／100／155 人場景、五款觸控搭乘、自由軌道及 120 人合成舊檔。近距離射線僅涵蓋模型和預設方向。後續仍須核對玩家轉頭、全身接觸、最終美術、硬體 GPU 與 iPhone。

art/stable ba451e8 [測試建置](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52248488630)、main 2e5c8ac [部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52248928965)、2019eb8 [正式驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52249071347) 通過。正式站 0.6.9，45 個檔案一致，Chrome 159 觸控與 17 支 MP4 起播成功，頁面無例外。155 人 SwiftShader 短窗 FPS 2.05 → 2.21，未測硬體 GPU 及 iPhone。

## 2026-12-28 · 0.6.8 乘客交會

從 art/stable 176e2e3 接續。進「＋ 建造 → 家庭 → 迷你飛機」，接路、營業後觀察登車。boarding-space.ts 和 main.ts 依真實座位與排隊位置安排水平側移，不回寫尋路或存檔。17 款、47 組滿載配置皆未取樣到乘客中心間距低於 46 公分。94 班自主客流 531 人、票款 6873 和原版一致，過近取樣從 121 降至 1，剩餘一筆在發車當下。見[重播與實測](evidence/v068/README.md)。

建置及 197 項測試通過，另跑滿載、閘口、讀檔重建、24 款觸控模擬、17 款第一人稱、155 人混合場景、自由軌道及 120 人合成舊檔。費用 NT$0。仍須驗證跨班擁擠、肢體與車體接觸、第一人稱遮擋、最終美術及 iPhone。保留既有畫質與存檔。

art/stable a2719b1 [測試建置](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52245753768)、main 7342456 [部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52246123389)、bd94404 [正式驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52246235473) 通過。正式站 0.6.8，43 個檔案一致，Chrome 159 觸控與 15 支 MP4 起播成功，頁面無例外。155 人 SwiftShader 兩輪 FPS 由 2.06／2.13 降至 1.80／1.94，未測硬體 GPU 及 iPhone。

## 2026-12-28 · 0.6.7 閘口淨空與對站下車

從 art/stable 426c2aa 接續。「＋ 建造 → 家庭 → 觀光小火車」兩端接路，觀察綠色入口與對側藍色出口。17 款遊具開口、欄杆與照明對齊，乘客下車落點共用。見[實測及影片](evidence/v067/README.md)。

建置、197 項測試、47 組閘口、九款觸控模擬、155 人混合園區、自由軌道與 120 人合成舊檔通過。94 班自主發車 531 人收入 6873，9 班仍有近距離樣本。未動存檔格式與畫質，新增費用 NT$0。後續核對全身接觸、美術及真機效能。

art/stable 176e2e3 [測試建置](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52242875378)、main dcd6291 [部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52243184391)、94e5a7e [正式驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52243315794) 通過。正式站 0.6.7，42 個檔案一致，Chrome 159 觸控與 14 支 MP4 起播成功，頁面無例外。

## 2026-12-28 · 0.6.6 月台轉身

從 art/stable b7d2d82 接續。「＋ 建造 → 刺激 → 高速迴旋盤」接路後觀察登車。aisle.ts、transfer.ts 平滑路口轉向並分離坐下旋轉。17 款 113 座上下車各取 300 等分，最大轉角由 176.67° 降到 6.92°。另以模擬時鐘比對 180455 筆上下車位置，路線未改。見[重播與限制](evidence/v066/README.md)。

建置與 197 項測試通過，94 班共 531 人收入 6873，仍有 9 班近距離樣本。觸控模擬六款、155 人混合園區、自由軌道、120 人合成舊檔及誤匯入保護通過。未改座位、存檔或畫質，無新增素材與費用。後續核對肢體和護欄表面、真機效能及最終美術。

[遊戲](https://lucypigr.github.io/Dollar-coaster/) · [工程 426c2aa](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52240242324) · [Pages 3da26de](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52240616340) · [驗證 52a7f07](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52240726621)

正式站 40 個檔案一致，Chrome 159 顯示 0.6.6。觸控及 12 支 MP4 起播通過，無頁面例外。高速迴旋盤登車慢動作 844×390，6.25 秒，無聲。

## 2026-12-28 · 0.6.5 腳踏板與車體淨空

從 art/stable 2885cbd 接續。家庭分類建造碰碰車並接路後可搭乘。festival.ts 修正車頭、機身、甲板、泛舟護舷及共用腳踏板。17 款遊具 113 張座椅共 7458 筆鞋底射線通過。Node 24 建置成功，197 項測試通過，觸控模擬建造至拆除、自由軌道、120 人舊檔通過。未改票價、存檔、相機或降低畫質，新增費用 NT$0。下一步核對上下車途中肢體與支架淨空，硬體 GPU 及 iPhone 實機待驗。見[比較及重播](evidence/v065/README.md)。

[遊戲](https://lucypigr.github.io/Dollar-coaster/) · [工程 b7d2d82](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52238421001) · [Pages 0d8d355](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52238750760) · [驗證 995214e](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52238881267)

正式站 39 個檔案與發布提交相符，Chrome 159 顯示 0.6.5，觸控與 11 支影片起播通過，頁面無例外。155 人同機短測 SwiftShader 2.40 → 2.36 FPS，P95 471.2 → 472.5 ms，繪製次數維持 110。無法推論 iPhone 效能。

## 2026-12-28 · 0.6.4 水聲與遊客亂數隔離

從 art/stable 35b9b4e 接續。開啟喇叭，於「＋ 建造 → 水上 → 急流泛木」接路後搭乘。motors.ts 隔離音效亂數，泛木與滑道共用 ride-motion.ts 的水花時機。無新增費用或存檔欄位。

npm run build 成功，npm test 197 項通過。94 班 531 人收入 6873，9 班有近距離取樣。觸控模擬兩座水上設施、音效開關、自由軌道與舊檔回歸通過。見[實測與限制](evidence/v064/README.md)。下一步核對真機聽感、硬體效能及四肢接觸，保留原美術與存檔。

[遊戲](https://lucypigr.github.io/Dollar-coaster/) · [工程 2885cbd](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52236378755) · [Pages 5e36970](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52236663687) · [正式入口驗證 7f054de](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52236757751)

正式站 38 個檔案一致，Chrome 159 回報 0.6.4，觸控及 10 支 MP4 起播成功，頁面無例外。歷史工作 52153635527 首次僅回報 Deployment failed, try again later，重跑發生兩份同名 github-pages 產物。遇此情況應核對提交並另開獨立部署工作。

## 2026-12-28 · 0.6.3 迷你飛機座面與自主班次錄影

接續 art/stable 8c54a51，已備份復原工作區並整合逐班與總量檢查。原始 94 班資料和 main 6a9e70f 保存的 CI 輸出完全一致。兩支 MP4 已解碼並逐幀檢視縮圖。支架偶爾遮住擺錘視野，仍有 9 班近距離取樣。見[自主排隊重播](evidence/v062/flow/README.md)。

從「＋ 建造 → 家庭 → 迷你飛機」接路後搭乘。機身不再高過座面中央，機腹、座位、相機和運轉邏輯維持原樣。npm test 194 項通過，另通過 94 班自主檢查與 113 張座位 1243 筆[中央接觸測量](evidence/v063/README.md)。npm run build 及 Chromium 觸控模擬迷你飛機建造到拆除通過。未增加費用。仍待 iPhone Safari、硬體 GPU、四肢與機構接觸及整體美術驗收。

[遊戲](https://lucypigr.github.io/Dollar-coaster/) · [工程 bc657a2](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52234721446) · [Pages 047fde6](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52234966590) · [正式入口驗證 28395e2](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52235051062)

工程 CI、部署與正式站 37 檔校驗成功。ZIP 自由軌道試車、存讀、0.4.58 合成舊檔 120 人和錯誤月台拒絕保護均通過。已保存原始資料與兩支等速、無聲、每模擬秒 2 幀的影片。新增測試不改營運與存檔格式。

Chrome 159 正式站觸控驗證成功，HTTP 200、0.6.3、37 個檔案雜湊、自由軌道雙模式、親乘入口及九支 MP4 首幀均通過。擺錘 48.5 秒，迷你飛機 39.5 秒。無頁面錯誤。工程交接 35b9b4e。Actions 部分官方動作仍提示 Node 20 棄用，目前以 Node 24 執行。

## 2026-12-28 · 0.6.2 自主隊伍遠端回歸

[工程 8c54a51](https://github.com/Lucypigr/Dollar-coaster/commit/8c54a5184a347e2b9d8ed4a5e291c28b75010dcf) 透過連接器重建自主售票檢查。[Park checks 52157038803](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52157038803) 通過 194 項既有測試、自主派車檢查與建置。從 CI 保存[逐班輸出](evidence/v062/flow-ci.jsonl)。94 班、531 人次、票收 6873、287022 筆位置，9 班出現 121 筆近距離配對，離場 0 筆。維持 fc1cc07 遊戲內容。

工作區恢復後先備份本機變更再整合兩分支。保留遠端測試並比對本機 tools/voluntary.mjs 逐班比對版本。優先取回 docs/evidence/v062/flow 原始資料、效能與錄影腳本及 /workspace/Dreamscape-0.6.2-flow-14.mp4。離線前影片已生成，尚待完整目檢、上傳和線上解碼。仍缺硬體 GPU、iPhone 及肢體與機構淨空驗收。

## 2026-12-28 · 0.6.2 自主隊伍補測

[實測摘要 7a2fe3d](evidence/v062/flow-summary.md) 已備份。94 班、531 人次，兩版票收 6873，出現近距離取樣的班次 49 → 9。硬體 GPU 與 iPhone Safari 未驗。保留遊戲 fc1cc07。工作區在影片目檢前離線。恢復後先核對 art/stable dfadddb 與本機差異，保留 tools/voluntary.mjs、tools/voluntary-report.py、測試及 docs/evidence/v062/flow。核對 Dreamscape-0.6.2-flow-14.mp4，再同步完整補測資料與錄影。main 僅增加文件，先快轉再合併本機發布資料。

## 2026-12-28 · 0.6.2 旋轉月台出口分流候選

從 art/stable c42d3bc 接續。「＋ 建造 → 刺激 → 雙臂旋轉機」接路開園，可觀察先後離座及在各自出口落點停步。六款旋轉遊具共用此流程。保留停站時間、容量、票價、全域畫質、人數與存檔格式。未新增資產與費用。

Node 24 建置成功，npm test 194 項通過。固定隊形的[三種出口測量](evidence/v062/README.md)共 96,108 筆滿載位置，近距離配對 760 → 0。另驗 446,910 筆未滿載位置。仍待自由隊形、手腳與機構淨空、硬體 GPU 及 iPhone Safari 驗收。

[正式入口](https://lucypigr.github.io/Dollar-coaster/) · [工程 3783e94](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52154970724) · [Pages fc1cc07](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52155221380) · [正式版本驗證 03dc5b6](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52155285255)

工程檢查、Pages 部署與正式站 35 檔校驗成功。六款觸控、155 人混合檔、自由軌道 ZIP 及 120 人舊檔保護通過。[雙臂旋轉機 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.2-16.mp4) 預排 12 人，票收 204，全部離座。SwiftShader 每模擬秒 4 幀，無聲，省略中間 22 秒。

正式入口 HTTP 200，Chrome 159 驗證 0.6.2、自由軌道雙模式、親乘入口和七支影片首幀通過。無頁面錯誤。工程交接 dfadddb。

## 2026-12-28 · 0.6.1 旋轉月台候選

從 art/stable 1774930 接續。玩家可在「＋ 建造 → 刺激 → 高速迴旋盤」接路開園後觀察分列登乘及伸縮踏板。六款旋轉遊具使用新月台，新增遊具從實際隊伍位置進站。既有在途批次保留原座位映射。未改造價、收費、派車容量、停留秒數、全域畫質或人數上限。額外支出 NT$0。

Node 24 的 npm test 共 194 項通過，npm run build 成功。[滿載對照](evidence/v061/README.md) 共 32,036 筆中心位置，轉軸區侵入 898 → 0，近距離配對 25,590 → 308。保留其他機構與個別手腳穿模、硬體 GPU、iPhone Safari 流暢度及美術驗收缺口。上版 [24 款圖鑑與測試園區](evidence/v060/README.md) 仍可重播。

[正式入口](https://lucypigr.github.io/Dollar-coaster/) · [工程 3cfd3d3](https://github.com/Lucypigr/Dollar-coaster/commit/3cfd3d3a73c703ed70203c9541d1cda0b7af8bb0) · [工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52153403390) · [Pages e49fc17](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52153819637)

六款觸控模擬、155 人混合檔、ZIP 自由軌道及 120 人舊檔保護通過。[首次部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52153635527) 在建立部署後失敗，原因未明，同一工作重跑出現兩份 github-pages 產物。改由 workflow_dispatch 使用同一提交獨立部署。

獨立部署與[線上驗證 0ee01e2](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52153886481) 成功。HTTP 200、0.6.1、34 檔雜湊、Chrome 159 觸控、自由軌道雙模式、親乘入口與 6 支 MP4 首幀通過，無頁面錯誤。後續文件不更動遊戲。Actions 仍提示部分官方動作從 Node 20 轉至 24。

## 2026-12-28 · 0.6.0 晴灣嘉年華候選

接續 art/stable 20e3978。從「＋ 建造」進入 4 刺激、5 家庭、4 水上、4 沉浸、7 商服。接路後開園，點遊具搭乘。小火車與纜車需連通兩端。17 項遊具、7 項商服共用 facilities.ts、sim.ts 和 life.ts，新增 festival.ts、motors.ts 與五色存讀，保留 0–13、自由軌道與入口烘焙。費用 NT$0。

Node 24 執行 npm test 共 192 項通過，npm run build、觸控模擬 24 項、混合園區、舊版人群及 ZIP 自由軌道試車通過。參閱 [逐項數值與畫面](evidence/v060/README.md)、[測試園區](evidence/v060/mixed.json)、[共用介面](CROWD_ARCHITECTURE.md)。擺錘和泛木影片每模擬秒 2 幀。保留手腳與機構穿越的近景覆核、編排式碰撞、單向運輸、iPhone Safari 音效及實機效能待驗，不覆蓋已核准美術基準。

[正式入口](https://lucypigr.github.io/Dollar-coaster/) · [工程 4c6d6fe](https://github.com/Lucypigr/Dollar-coaster/commit/4c6d6fe2b7b41faef09cec2078793a468289c5ff) · [工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52151540106) · [Pages 8564b88](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52151770196) · [線上驗證 f60fe80](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52151865567)

三項 Actions 成功。正式版 HTTP 200、0.6.0、33 檔雜湊、擺錘預覽、自由軌道雙模式、親乘入口、五支 MP4 首幀解碼均通過，無頁面錯誤。0.4.58 的 120 人舊檔通過兩次讀寫以及損壞檔拒絕保護。後續日誌不更動發布產物。Actions 提醒部分官方動作將淘汰 Node 20，目前由 runner 使用 Node 24 執行。

# 夢境樂園 · GitHub Pages

2026-12-25 晴灣島 0.3 公開試玩版。程式基準 caa978b，本機 14 項測試通過，TypeScript 與 Vite 建置成功。iPhone Safari 效能仍待驗證。

main 的 site 目錄保存已建置的遊戲。GitHub Actions 核對 SHA256SUMS 後發布，網站 revision.txt 記錄部署版本。發布結果見 [Actions](https://github.com/Lucypigr/Dollar-coaster/actions/workflows/pages.yml)。

## 2026-12-25 · GitHub Pages 首次部署

Lucypigr/Dollar-coaster main 的 [ee83dd9](https://github.com/Lucypigr/Dollar-coaster/commit/ee83dd971fe6d3d42a0f366d58a081c6255079aa) 包含網站成品和發布流程。[Actions 51739995452](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51739995452) 已核對 9 個檔案。首次建立 Pages 時 GitHub 回報 Resource not accessible by integration，未上傳或部署。本機 Chromium 844×390 觸控模擬已驗證 /Dollar-coaster/ 子路徑、開園、音效資源與 0.3 選單。

管理員啟用 GitHub Actions 後，[第 2 次部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51739995452/attempts/2) 成功。[正式站](https://lucypigr.github.io/Dollar-coaster/) 回傳 HTTP 200，revision.txt 對應 ee83dd971fe6d3d42a0f366d58a081c6255079aa。後續提交 27629c8 僅新增驗證流程。[正式站驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51744425708) 已核對 9 個檔案的 SHA-256。Chrome 159 於 844×390 觸控模擬開園，點選音效並開啟 0.3 選單，無頁面或資源錯誤。尚未測試 iPhone Safari 實機。日誌更新不觸發重新部署。

### 2026-12-26 · 夢境樂園 0.4.56 公開試玩候選

[試玩](https://lucypigr.github.io/Dollar-coaster/) · [網站成品 5bcea0f](https://github.com/Lucypigr/Dollar-coaster/commit/5bcea0fc51dacda6f2560adce9bbb75dae091637) · [部署成功](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51824989001) · [正式站驗證成功](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51825096561)。

工程基準 3023f74 保留 0.4.54 的道路編輯改善、0.4.55 的相連花磚預覽，新增固定鏡頭下的重複擺設背面篩選。104 項本機測試通過，建置與模型預算檢查成功。主 JS 超過 500 kB。正式站驗證腳本 280aab8 核對 revision.txt、9 個檔案 SHA-256，再以 Chrome 159 觸控模擬開園、音效和選單版本，HTTP 200，頁面錯誤 0。Actions 提示部分第三方動作使用 Node 20 宣告，平台已改用 Node 24 執行。

Blender 4.3.2 隔離重製的石拱門、間接光貼圖與 HDR 三檔雜湊完全相同。日暮夜三組開關與四組幾何對照見 docs/evidence/v0456。固定 120 人日間主畫面三角形 238504 → 228954，兩組像素一致，尚未證明幀率提升。SwiftShader 軟體渲染 126–131 人平均 1.35 FPS。硬體 GPU、iPhone 實機、全園 Q4 主觀美術待驗收。觸控模擬已核對搖桿放開與取消。下一步檢查設施動態和人群節奏。美術保護見 AGENTS.md 與 docs/ART_BASELINE.md。

## 2026-12-26 · 0.4.58 正式發布與基準封存

承接使用者於 iPhone 認可的 0.4.56。保留 0.4.54 與歷次成果。僅調整 main.ts 和 resolution.ts 的遠景取樣與選單，維持預設畫質、玩法及存檔。AGENTS.md 強制保護模型、共用材質、固定拱門間接光烘焙與視覺規格，新增設施須達到或高於基準。詳見 art/stable 的 docs/ART_BASELINE.md、docs/QUALITY.md 和 docs/evidence/v0458。

Node 24 執行 npm test（105/105）、npm run build、node tools/budget.mjs 和 sha256sum -c docs/ART_0456.sha256（51/51）通過。[工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51827338706)與 [Pages 發布 af08299](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51827587197) 成功。[正式站驗證 75cc2cf](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51827667381) 通過九檔雜湊、開園、音訊操作與版本檢查。清晰模式可能增加耗電，未做新版本實機測速。本次目標至此結束，未啟動後續里程碑。

## 2026-12-26 · 0.5.0-rc1 已發布供實機試玩

[正式入口](https://lucypigr.github.io/Dollar-coaster/) 使用工程 fe23555（補驗 7bd5a9f）對應的九檔原包。[部署 55b6f3f](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51837754823) 通過。保留 rc1 版本標記供辨識，尚未取得這版 iPhone 實測結果。上一版站點在 1ad6354。

使用者已授權本次及後續進度，完成回歸後直接走既有免費 GitHub Pages 流程。工程在 art/stable，main 僅存成品及發布資料。先核對來源和候選檔，推送 site 與 SHA256SUMS，等部署成功再推送 checks/live.py 的版本更新或觸發驗證流程，核對線上 revision.txt、九檔雜湊與玩家入口。後續如有暫停或限制，依最新指示辦理。

舊 v1 可讀，新格式不能回讀至 0.4.58。舊玩家可在選單先匯出 JSON。試玩可選沙盒新局，從「＋ 建造 → 星環飛車 → 自由軌道工坊」選擇雙灣交錯，確認後點「親乘試車」。實機待確認拖曳、乘坐舒適度及百人效能。

[正式站驗證 e9f7735](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51837828346) 通過。Chrome 159 軟體渲染，HTTP 200，revision.txt 為 55b6f3f，九檔 SHA-256 相符。觸控開園、音訊、選單版本、沙盒建造雙灣交錯、親乘試車起始顯示第 1 段 0 km/h、1.00 G，無頁面錯誤。完整運行與回站另見工程 docs/evidence/v050。
## 2026-12-26 · 夢境樂園 0.5.1 已發布

[正式入口](https://lucypigr.github.io/Dollar-coaster/) · [工程 art/stable b5accff](https://github.com/Lucypigr/Dollar-coaster/commit/b5accff) · [證據與操作](https://github.com/Lucypigr/Dollar-coaster/tree/b5accff/docs/evidence/v051) · [脫軌短片](https://github.com/Lucypigr/Dollar-coaster/blob/b5accff/docs/evidence/v051/incident-mobile/incident.mp4)

[工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51842728314) 116/116 與建置通過。[main 部署 39f7351](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51842852720) 及 [正式站核對 1781899](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51842935932) 成功。HTTP 200、revision.txt、九檔雜湊正確。Chrome 159 觸控模擬開園、音訊按鈕、沙盒工坊、雙灣交錯與試車起始儀表均正常，無頁面錯誤。後續文件提交不變更成品。
## 2026-12-26 · 夢境樂園 0.5.2 已發布

[正式入口](https://lucypigr.github.io/Dollar-coaster/) · [工程 art/stable 5bbd151](https://github.com/Lucypigr/Dollar-coaster/commit/5bbd151) · [驗證證據](https://github.com/Lucypigr/Dollar-coaster/tree/art/stable/docs/evidence/v052) · [脫軌與疏散短片](https://github.com/Lucypigr/Dollar-coaster/blob/5bbd151/docs/evidence/v052/incident-mobile/incident.mp4)

[工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51846746762) 121/121 與建置通過。[main 部署 50186e9](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51846910120) 及 [正式站驗證 3d8c38d](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51846977394) 成功。HTTP 200、revision.txt 及九檔 SHA-256 正確。Chrome 159 觸控模擬開園、音訊按鈕、沙盒雙灣交錯、兩模式互切及試車起始儀表成功，安全 100、刺激 56、舒適 65，頁面錯誤為零。後續文件與證據提交不改動成品。

## 2026-12-26 · 0.5.3 專業模式即時 3D 軌道已發布

[正式入口](https://lucypigr.github.io/Dollar-coaster/) · [工程 5b6b5f9](https://github.com/Lucypigr/Dollar-coaster/commit/5b6b5f9) · [施工截圖](https://github.com/Lucypigr/Dollar-coaster/tree/5b6b5f9/docs/evidence/v053/work) · [觸控錄影](https://github.com/Lucypigr/Dollar-coaster/blob/5b6b5f9/docs/evidence/v053/work/touch.mp4)

[工程檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51897172917) 124/124 及建置成功。[main 部署 6976e08](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51897347839) 與 [正式驗證 11acba4](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51897425860) 成功。正式站 revision.txt、九檔 SHA-256、手機尺寸 Chrome 觸控放置、雙模式與親乘試車通過。後續日誌提交不改變網站產物。

封裝版已重載沙盒。0.4.58 舊檔匯入與讀回保留 125 個物件和 120 位遊客，拒絕異常月台後原檔仍完整。

## 2026-12-26 · 夢境樂園 0.5.4 假人試車已發布

[試玩](https://lucypigr.github.io/Dollar-coaster/) · [工程 1f35a05](https://github.com/Lucypigr/Dollar-coaster/commit/1f35a05) · [五段錄影及實測](https://github.com/Lucypigr/Dollar-coaster/tree/1f35a05/docs/evidence/v054) · [第一人稱事故](https://github.com/Lucypigr/Dollar-coaster/blob/1f35a05/docs/evidence/v054/movies/release-cab.mp4)

[工程 CI](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51906481652) 127/127 與建置成功。[main 部署 115a1d3](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51906644348) 及 [正式驗證 252cd67](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51906750178) 成功。正式站版本、10 檔 SHA-256、Chrome 觸控放置、雙模式切換及進入親乘試車通過。完整事故與到站測試見本機 Chromium 證據。舊檔保留 125 個物件、120 人，損壞匯入未覆寫。後續交接提交未變動網站。

## 2026-12-26 · 夢境樂園 0.5.5 已發布

[正式試玩](https://lucypigr.github.io/Dollar-coaster/) · [工程 3c2573b](https://github.com/Lucypigr/Dollar-coaster/commit/3c2573b0b73ba609bc69108bf2fd7f8d0b4ada98) · [Pages 5a5feb8](https://github.com/Lucypigr/Dollar-coaster/commit/5a5feb86f8bc32026ec5046fc2c95de9d241c823)

沙盒新局擴至 180 × 180 m。舊園可免費擴建。月台放在 (0,20)，從自由軌道工坊選「長灣縱走」。可改閘口、四組雙色與出段推進，專業模式可設定缺口。試車先看警告，再自行決定是否營運。已驗證短缺口接續、長缺口碰撞、售票、事故讀檔與維修。保留既有 v1 資料，新版存檔請勿交給舊版程式覆寫。

[工程回歸](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51920508703) 133/133 與建置通過。[部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51920632160) 完成。[正式站檢查](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51920715659) 核對 13 檔 SHA-256、HTTP 200、Chrome 159 觸控雙模式、親乘入口、三支 MP4 解碼播放，無頁面錯誤。檢查提交 eb2929d 不改遊戲。舊版 120 人園區、4 個視角及 298 物件擴建場景證據保存在 art/stable 的 docs/evidence/v055。實機與硬體 GPU 待測，費用 NT$0。本階段結束。

直接播放 [長線縮時](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.5-long.mp4) · [斷軌前排](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.5-gap.mp4) · [載客脫軌](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.5-impact.mp4)

## 2026-12-26 · 0.5.6 遊客的一天

從 01e127f 接續。開園後拉近點選遊客看需求和想法。life.ts、sim.ts 整合個人效用評分、記憶、分時決策、快取路網、局部避讓、朋友、排隊及完成服務扣款。沿用既有角色與 Web Audio，在 crowd.ts、expressions.ts、main.ts 加入餐飲、社交、乘坐及暈眩反應。保留夢境樂園 v1、雙模式、180 m 擴建與事故。參考 Notion 需求記憶、Utility AI 與群體導航，沿用現成格網，沒有新增外部模型、API 或費用。

工程 art/stable 的 docs/evidence/v056 保存回歸、錄影及限制。npm test 141/141、建置、手機觸控模擬、付費事故復原及正式 ZIP 通過。兩園峰值 155，重疊下降，CPU 模擬成本及門口尖峰上升。SwiftShader 不能代表 iPhone，本版真機及硬體 GPU 尚待驗證。舊版 120 人存檔匯入、重載與損壞資料拒絕已驗證。

[試玩](https://lucypigr.github.io/Dollar-coaster/) · [直接看 63 秒 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.6-life.mp4) · [工程 0371648](https://github.com/Lucypigr/Dollar-coaster/commit/0371648f269ba574006264a2f359fb688fa032c2) · [正式 cde1d92](https://github.com/Lucypigr/Dollar-coaster/commit/cde1d9287ed753e9b8a26410c810d1b4d9bd8144)

[工程回歸](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51969174489)、[部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51969334643)、[正式站驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51969420452) 通過。驗證提交 1a520e8，HTTP 200、22 個檔案 SHA-256、Chrome 159 觸控開園、雙模式、親乘試車與九支 MP4 開始播放，無頁面錯誤。本階段結束。

## 2026-12-27 · 0.5.7 步道與廣場人流

由 art/stable 200ecf6 接續。同一份 0.5.6 存檔重現 52 人、零排隊仍排長列。開園看入口至第一個十字路口，拉近點遊客或點「漫遊」觀察。flow.ts、sim.ts、life.ts 依路寬、反向人流、排隊與擁擠決定路線，輪換入園位置、提前避讓、靠邊交談，受阻改道。spacing.ts 與 main.ts 使用模擬位置插值。步道編輯保護既有遊客到出口的通路。

工程 docs/evidence/v057 保留同檔 52、100、155 人比較及錄影。預設園 52 人起跑後 60 秒，入口較擠半側平均 15.19 → 6.11 人，往園內通過路口的不同遊客 89 → 95 人。三組長測達 155 人並正常閉園。仍有短暫近距離及個別遊客等待，廣場種子 7303 最長低位移 12.4 秒後恢復。npm test 147/147，正式建置與 ZIP 操作通過。舊有 v1、素材及省電預設保留。iPhone 與硬體 GPU 仍待驗收，費用 NT$0。

[正式試玩](https://lucypigr.github.io/Dollar-coaster/) · [直式對照](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.7-compare.mp4) · [第一人稱](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.7-street.mp4) · [廣場](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.7-square.mp4)

工程 [8f781a6](https://github.com/Lucypigr/Dollar-coaster/commit/8f781a6a842c0d5a0e2a6fd9303b32fca987ba32) [回歸通過](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51978067275)。[部署](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51978249619) 為 [77c11fd](https://github.com/Lucypigr/Dollar-coaster/commit/77c11fda06afba882d9fc4f63c8370b8d69a8e16)。[線上驗證](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51978343611) 9877c2e 通過 HTTP 200、版本 0.5.7、27 個 SHA-256、Chrome 159 觸控開園、雙模式、親乘與五支 MP4 解碼，無頁面錯誤。另驗證 0.4.58 的 120 名遊客存讀及損壞資料保護。保留真機驗收與零星受阻案例。
## 2026-12-27 · 0.5.8 遊客大腦與人流

延續 art/stable f2ac6a0。開園在入口十字路口觀察分流，點遊客看需求、同行、會合與回收，點「漫遊」近看步態。fields.ts、flow.ts 共用擁擠與速度加權勢場。brain.ts、life.ts 處理家庭朋友、行程、路肩觀景和回收，crowd.ts、main.ts 依位移調整步態及漫遊碰撞。保留 v1、既有設施、正式美術與光照。NT$0。

同檔 52 人零排隊，4 秒後入口左 12 右 11。120 秒低位移樣本 4/31924 → 2/32961，完成服務 168 → 155。100、155 及模擬 220 人測試閉園後皆離園。仍有個別路口等候與服務量下降。153 項測試通過，正式建置成功。請依 art/stable 的 docs/evidence/v058/README.md 重現，先查內角與等候區，不擴大美術修改。新版 iPhone 與硬體 GPU 尚待驗收。

[正式遊戲](https://lucypigr.github.io/Dollar-coaster/) · [連續 65 秒 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.8-park.mp4) · [拍照](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.8-photo.mp4) · [投杯](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.8-toss.mp4)

[工程 97fabd8](https://github.com/Lucypigr/Dollar-coaster/commit/97fabd833e606b4d4e3b8f8baff827fdd0e78065) [回歸通過](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51996180539)。[部署 8ff26b1](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51996682712)，[線上驗證 57f58f0](https://github.com/Lucypigr/Dollar-coaster/actions/runs/51996758929) 核對 30 個 SHA-256、HTTP 200、0.5.8、Chrome 159 觸控開園、自由軌道雙模式、親乘及三段 MP4 解碼，無頁面錯誤。0.4.58 舊檔與損壞資料保護通過。影片第 44 秒進入漫遊，3 fps 取樣，實際錄影時間軸 1 倍速。近距離仍有背影遮擋。

## 2026-12-27 · 0.5.9 人群永久規範與設施介面

基準 art/stable 1548e07。新增 [共用架構與範例](CROWD_ARCHITECTURE.md)，AGENTS.md 規定後續擴充使用同一套訪客、導航、交易與動畫。允許憑對照結果替換技術。facilities.ts 註冊 14 個既有類型，保留 ID、v1、營運與正式素材。新商店和表演僅有隔離測試，尚無新模型或建造入口。

從選單匯入 docs/crowd-scenes 的測試檔，點人或漫遊檢查。Node 24 執行 npm test 共 166 項通過，npm run build 通過。六組同檔 60 秒行為統計一致，重錄 65 秒影片與 0.5.8 相同。正式 ZIP 觸控建造、自由軌道試車和存讀、0.4.58 的 120 人舊檔及錯誤匯入保護均通過。保留最長 10.6 秒個別低位移、第一人稱短暫遮擋和 iPhone 實機待驗。下次擴充先照架構文件接線、替新內容補測再做同機對照。無新增費用。

[0.5.9 正式遊戲](https://lucypigr.github.io/Dollar-coaster/) · [實測 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.5.9-park.mp4) · [工程 a16c572](https://github.com/Lucypigr/Dollar-coaster/commit/a16c572582f622182f8b8e18b627236cc1bdf1e3) · [166 項測試](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52057211895)

[Pages 部署 69f1da8](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52057389827) 及 [線上驗證 0b58538](https://github.com/Lucypigr/Dollar-coaster/actions/runs/52057488918) 通過。核對 31 個檔案雜湊、HTTP 200、版本 0.5.9、開園、自由軌道雙模式、親乘及三個 MP4 解碼，無頁面錯誤。後續日誌提交不改動部署產物。
