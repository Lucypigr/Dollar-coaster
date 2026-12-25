# 晴灣島素材清冊

|素材|來源及母版|用途與處理|
|---|---|---|
|六座設施、軌道、服務建築、人物與植栽|本專案原創 art.ts、main.ts、crowd.ts、transfer.ts|執行時建立幾何，合併固定零件與共用實例|
|海灣入口石拱門、GI、天空|原創 tools/bake.py，Blender 4.3.2|arc.glb 保留兩套 UV。gi.png 是 512² Cycles diffuse indirect，lagoon.hdr 為程序建立的線性高動態天空。沒有使用外部 HDRI|
|park.mp3、rail.mp3|本次 OpenAI Sound 生成，10 秒環境音及軌道聲各一段|masters 內的 WAV 母版用 FFmpeg 轉 128 kbps MP3。依使用者帳戶適用的 OpenAI 條款處理，未另行授予 CC0。上線前覆聽及確認散布條件|
|Three.js 0.180.0|[Three.js 作者群](https://github.com/mrdoob/three.js/tree/r180)，MIT|WebGLRenderer、載入器、幾何工具，授權全文隨 public/THREE-LICENSE.txt 發行|

從專案根目錄使用以下步驟產生隔離候選，檢視 UV、亮度及日夜差異後選擇是否採用。

```sh
mkdir -p candidate/public
(cd candidate && blender -b -t 4 -P ../tools/bake.py)
```

拱門烘焙只包含拱門本身的反射光，不烘焙可移動物件到地面。日夜切換會調整間接光強度。動態影子由方向光即時投射。未採用 Draco。烘焙工具不需要 GPU。
