// Standalone comparison for phones without repository access.
import { readFileSync, writeFileSync } from "node:fs";
import { types } from "../sim.ts";
const [dir, file] = process.argv.slice(2);
const shot = (path, label) =>
  `<figure><figcaption>${label}</figcaption><img loading="lazy" width="844" height="390" alt="${label}" src="data:image/jpeg;base64,${readFileSync(dir + "/" + path + ".jpg", "base64")}"></figure>`;
const rides = Array.from({ length: 17 }, (_, i) => i + 14);
writeFileSync(
  file,
  `<!doctype html><html lang="zh-Hant"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>夢境樂園 · 乘坐驗證</title>
<style>
body{color:#fff2d8;background:#112938;max-width:1350px;margin:auto;padding:20px;font:16px/1.55 system-ui}
a{display:inline-block;padding:7px 12px;color:#ffd093}
h2{border-top:1px solid #487380;padding-top:16px}
section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(410px,100%),1fr));gap:12px}
img{width:100%;height:auto;display:block}figure{margin:0}figcaption{padding:7px;background:#204157}
</style>
<h1>夢境樂園 · 乘坐驗證</h1>
<p>0.6.5　｜　Chromium 觸控模擬　｜　844 × 390</p>
<nav><a href="#detail">踏板對照</a>${rides.map((k) => `<a href="#r${k}">${types[k][0]}</a>`).join("")}</nav>
<h2 id="detail">同一座位的近距離對照</h2>
<p>以測試鏡頭跟隨第一張座椅，拍攝發車後一秒。下方園區與搭乘畫面使用遊戲鏡頭。</p>
${[18, 21, 25, 14, 23].map((k) => `<h3>${types[k][0]}</h3><section>${shot("before/" + k, "0.6.4 · 修正前")}${shot("after/" + k, "0.6.5 · 修正後")}</section>`).join("")}
${rides.map((k) => `<h2 id="r${k}">${types[k][0]}</h2><section>${shot("views/park" + k, "管理視角")}${shot("views/fp" + k, "第一人稱")}</section><a href="#">回到索引 ↑</a>`).join("")}
</html>`,
);
