import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { surfaces, randomStream } from "./finishes.ts";

// Keep the scalloped hem above the entire swept volume of the swing pins.
export const tideLift = 1.1;
const cloth = new Map<boolean, T.MeshStandardMaterial>();
const tau = 2 * Math.PI;

// One atlas per ride style, two alternating gores. The last 192 pixels
// wrap over the eave so embroidery follows the hanging edge at every angle.
function jacquard(tide: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const p = canvas.getContext("2d")!;
  const gold = "#ffc461",
    ink = "#113f52",
    ivory = "#ffedc9",
    dye = tide ? "#108e89" : "#cc422e";
  const line = (d: string, c: string, w: number) => {
    p.strokeStyle = c;
    p.lineWidth = w;
    p.stroke(new Path2D(d));
  };
  const fill = (d: string, c: string) => {
    p.fillStyle = c;
    p.fill(new Path2D(d));
  };
  function star(x: number, y: number, size: number, color: string) {
    p.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i * tau) / 16,
        r = size * (i % 2 ? 0.31 : i % 4 ? 0.65 : 1);
      p.lineTo(x + r * Math.sin(a), y + r * Math.cos(a));
    }
    p.closePath();
    p.fillStyle = color;
    p.fill();
  }
  for (let j = 0; j < 2; j++) {
    p.save();
    p.translate(256 + j * 512, 0);
    const base = j ? ivory : dye,
      trim = j ? dye : ivory;
    p.fillStyle = base;
    p.fillRect(-256, 0, 512, 1024);
    for (const side of [-1, 1]) {
      p.save();
      p.scale(side, 1);
      fill("M256 0H163Q219 380 225 825H256Z", ink);
      line("M154 0Q211 380 216 820", gold, 7);
      line("M222 0Q234 385 243 820", gold, 3);
      // Laurel sprays and a curling breaker share the same border spacing.
      if (tide) {
        const wave =
          "M0 787C132 784 68 676 147 673C207 671 197 749 157 733C133 724 155 695 166 714";
        line(wave, trim, 10);
        line("M0 794Q120 799 120 739Q145 774 192 751", gold, 5);
        star(86, 680, 13, trim);
      } else {
        line("M0 788Q158 782 172 648", trim, 5);
        for (let i = 0; i < 6; i++) {
          const t = i / 6;
          p.save();
          p.translate(
            316 * t * (1 - t) + 172 * t * t,
            788 - 12 * t - 128 * t * t,
          );
          p.rotate(-1.28 * t);
          fill("M0 0Q-8 -26 16 -38Q24 -16 0 0", i % 2 ? gold : trim);
          fill("M8 0Q30 -4 42 10Q21 18 8 0", trim);
          p.restore();
        }
      }
      p.restore();
    }
    star(0, 709, 54, trim);
    star(0, 709, 32, gold);
    line("M0 635V492", trim, 4);
    star(0, 481, 19, gold);
    p.fillStyle = ink;
    p.fillRect(-256, 815, 512, 209);
    for (const y of [814, 836, 992, 1010]) {
      p.fillStyle = gold;
      p.fillRect(-256, y, 512, y === 814 ? 10 : 5);
    }
    fill("M-256 849H256V930Q0 1024 -256 930Z", base);
    line("M-256 929Q0 1024 256 929", gold, 7);
    for (const s of [-1, 1]) {
      p.save();
      p.scale(s, 1);
      line("M37 925Q142 944 222 881Q180 932 123 931", trim, 6);
      star(118, 894, 16, gold);
      p.restore();
    }
    star(0, 914, 52, trim);
    star(0, 914, 30, gold);
    p.restore();
  }
  // A deterministic interlaced warp and weft is mip-filtered at distance.
  const pixels = p.getImageData(0, 0, 1024, 1024),
    data = pixels.data,
    rand = randomStream(153);
  for (let i = 0; i < data.length; i += 4) {
    const x = (i / 4) % 1024,
      y = i >> 12;
    const f =
      0.975 +
      0.045 * Math.cos((x * Math.PI) / 2) +
      0.03 * Math.cos((y * Math.PI) / 2) +
      (rand() - 0.5) * 0.07;
    for (let c = 0; c < 3; c++) data[i + c] *= f;
  }
  p.putImageData(pixels, 0, 0);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
function sailcloth(tide: boolean) {
  if (!cloth.has(tide)) {
    const m = surfaces();
    m.side = T.DoubleSide;
    if (typeof document !== "undefined") m.map = jacquard(tide);
    const prepare = m.onBeforeCompile;
    m.onBeforeCompile = function (shader, renderer) {
      prepare.call(this, shader, renderer);
      // Metal fittings have zero UVs. Keep their original vertex paint and
      // roughness while the fabric follows its own UVs through the same draw.
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
       #ifdef USE_MAP
         vec3 brocade=texture2D(map,vMapUv).rgb;
         if(vMapUv.x>0.) diffuseColor.rgb*=brocade;
       #endif
      `,
      );
    };
    m.customProgramCacheKey = () => "sunline-embroidered-v1";
    cloth.set(tide, m);
  }
  return cloth.get(tide)!;
}

export function awning(y: number, r: number, tide: boolean) {
  const profile = [
    [0.05, 0.23, 0],
    [0.17, 0.186, 116],
    [0.32, 0.087, 260],
    [0.61, -0.095, 514],
    [0.84, -0.169, 694],
    [0.965, -0.18, 786],
    [1, -0.18, 816],
    [1, -0.19, 842],
    [0.997, -0.22, 927],
    [0.99, -0.245, 1023],
  ];
  const pos: number[] = [],
    uv: number[] = [],
    tri: number[] = [];
  for (let i = 0; i < 16; i++) {
    for (let row = 0; row < profile.length; row++) {
      const [radius, height, v] = profile[row];
      for (let j = 0; j <= 8; j++) {
        const t = j / 8,
          a = (tau * (i + t)) / 16;
        const fold = Math.sin(t * Math.PI);
        const drop =
          fold * radius * (row === 9 ? 0.068 : row === 8 ? 0.043 : 0.018);
        const width =
          r * radius + 0.011 * fold * Math.sin(6 * Math.PI * t) * radius;
        const n = pos.length / 3;
        pos.push(
          width * Math.sin(a),
          y + r * (height - drop),
          width * Math.cos(a),
        );
        uv.push(((i % 2) * 512 + 2 + 508 * t) / 1024, 1 - v / 1024);
        if (row && j) tri.push(n - 10, n, n - 9, n - 10, n - 1, n);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(tri);
  g.computeVertexNormals();
  const count = g.attributes.position.count;
  g.setAttribute(
    "color",
    new T.BufferAttribute(new Float32Array(count * 3).fill(1), 3),
  );
  const finish = new T.BufferAttribute(new Uint8Array(count * 3), 3, true);
  for (let i = 0; i < count; i++) finish.setY(i, 0.89);
  g.setAttribute("finish", finish);
  const m = new T.Mesh(g, sailcloth(tide));
  m.name = "Sunline awning";
  m.castShadow = m.receiveShadow = m.userData.keep = true;
  return m;
}

// Combine only members of the same rotor, keeping the original near and far
// fittings. Use the same UV layout and cloth silhouette at either distance.
export function joinAwning(rot: T.Group) {
  const fabric = rot.getObjectByName("Sunline awning") as T.Mesh;
  const fittings = rot.children.find(
    (o) =>
      o instanceof T.Mesh && !(o instanceof T.InstancedMesh) && o !== fabric,
  ) as T.Mesh;
  const combine = (g: T.BufferGeometry) => {
    g.setAttribute(
      "uv",
      new T.BufferAttribute(
        new Float32Array(g.attributes.position.count * 2),
        2,
      ),
    );
    return mergeGeometries([fabric.geometry, g]);
  };
  const source = fittings.geometry;
  const near = combine(source);
  if (source.userData.detail)
    near.userData.detail = combine(source.userData.detail);
  fabric.geometry = near;
  rot.remove(fittings);
}
