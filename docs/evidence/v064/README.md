# 0.6.4 水上設施與聲音回歸

[急流泛木 MP4](https://lucypigr.github.io/Dollar-coaster/video/Dreamscape-0.6.4-24-water.mp4) · [第一人稱](views/fp24.jpg) · [滑道](views/fp26.jpg) · [混合園區](views/mixed.jpg)

35b9b4e 的水聲每次呼叫消耗一次共用亂數，見 before.log。改用獨立噪音及每座設施的播放冷卻，優先處理乘坐與近處聲源。泛木和滑道共用運轉曲線與水花脈衝，避免線性時鐘錯位。

Chromium 156 SwiftShader 844×390 模擬觸控。touch.log 記錄兩座設施建造、接路、乘坐、重載、拆除及混合園區 155 人。control.log 在既備隊列、手動推進時鐘下實際點喇叭，水聲啟動累計 0、1、1、2。audio.log 為 17 種遊具及舞台縮時離線渲染，另測泛木完整週期。film.log 的 4 位乘客合計付 68 並下車。影片每模擬秒取 2 幀，以鏡頭距離及運轉記錄透過同一遊戲程式離線合成獨立音效，增益兩倍，無背景音樂。最強 100 ms 窗口在 25.05 秒。見 video.log。無法用這支影片推斷即時 FPS、手機混音或喇叭聽感。

重現方式見[基礎環境](../v060/README.md)，先在 5166 啟動 Vite。
```sh
export PARK_URL=http://127.0.0.1:5166
FESTIVAL_SCENES=/tmp/parks node tools/festival-test.mjs
python tools/water-touch.py /tmp/parks/queue24.json
mkdir -p /tmp/film
RIDE_AUDIO=1 python tools/festival-film.py /tmp/parks /tmp/film 24
python tools/motor-render.py /tmp/film/Dreamscape-0.6.4-24.mp4 /tmp/Dreamscape-0.6.4-24-water.mp4
```

test.log 有 197 項通過，另 94 班自主搭乘。package/run.log 記錄自由軌道與存讀，legacy/result.log 記錄 120 人舊檔及無效月台保護。仍待真機、硬體 GPU、四肢穿模及正式美術複核。
