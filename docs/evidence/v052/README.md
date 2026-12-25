# 0.5.2 · 操作與回歸記錄

工程基準 65d4283，正式站前版 39f7351。Node 24，Chromium 156 SwiftShader。從工程根目錄啟動 npm run dev -- --port 5072，使用 Python Playwright。

```sh
URL=http://127.0.0.1:5072
python tools/studio-play.py "$URL" /tmp/dual mobile dual
python tools/studio-play.py "$URL" /tmp/modules mobile modules
python tools/studio-play.py "$URL" /tmp/fit mobile fit
python tools/studio-play.py "$URL" /tmp/mobile mobile
python tools/studio-play.py "$URL" /tmp/desktop desktop
python tools/incident-play.py "$URL" /tmp/incident mobile
python tools/park-compare.py "$URL" /tmp/park
python tools/park-compare.py "$URL" /tmp/bench incident
```

- dual 從玩家入口建造，調整四個滑桿、預覽、切換未閉合和已閉合草稿、推進與區間平滑、復原、驗價、試車及開園。兩模式同一組 18 點，費用 $5481、安全 100、刺激 38、舒適 73。此局營收 $288、8 人回饋。ride0–7 為每 2.6 模擬秒的第一人稱抽樣。
- modules 從空地逐一放置八種預設模組並自動接軌。螺旋原 62 公尺配置導致支柱跨度警告，改採同高差的 44 公尺配置。曾遇模組與動力兩個「推進」，測試依模組列定位。fit 包含左側邊界及示範園。studio-mobile、studio-desktop 覆蓋手繪、四模板、陡坡、乘坐、營運、編輯及重載，於螺旋預設與舊事故讀檔調整前執行。最終模組、切換與事故路徑另測。
- base.log 與 current.log 先在示範園故意略過適地，確認第 4、5、6 段的越界攔截，再比對第 15 段六個不等距提升鏈節點。沿用 v051 重現條件及 tools/risk-test.mjs，未取得玩家原始軌道。結果與修正後基準一致。tools/pieces-test.mjs 驗證四個旋轉方向、越界月台、下坡不受牽引上限限制、煞車、倒退鎖止、跨版事故保存。
- incident-mobile 由雷霆俯衝第六點取消煞車。物理更新後舊種子 6 與 7 在單元場景都出事。重測種子 1–12，選用 10、11，兩班都是 8 人。瀏覽器固定亂數從開園存檔後開始，一路維持到該案例結束。早期僅固定至發車，受傷數曾隨後續亂數變動。正式遊戲不固定種子。
- [事故短片](incident-mobile/incident.mp4) 由實際渲染的 12 張 impact 畫面及重載後 8 張 fall 畫面串接，取樣分別為每 0.2、0.4 模擬秒，無聲。另見車上視角 cab、疏散 evacuate、維修 damage、重試 reopen 和恢復收入 revenue。
- 操作腳本在測試端控制幀時鐘，並用真實遊戲步進。package 另以正式 ZIP、正常時鐘及子目錄執行。legacy 使用 0.4.58 既有 120 人存檔。benchmark 測急停前後固定場景。以上都不能代表 iPhone 真機表現。
