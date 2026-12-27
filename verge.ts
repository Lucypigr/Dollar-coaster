import { isProp } from "./facilities.ts";
import * as T from "three";
import type { Building } from "./sim.ts";
import { types } from "./sim.ts";

// Paint soil wear into a rebuildable land-use mask. No lighting or silhouettes
// are baked into the map: moving scenery clears the previous verge immediately.
const c = document.createElement("canvas");
c.width = c.height = 1024;
const context = c.getContext("2d");
export const borders = new T.CanvasTexture(c);
borders.flipY = false;
export function edges(items: Building[]) {
  const unit = 1024 / 144;
  const pen = context;
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, 1024, 1024);
  pen.save();
  pen.translate(512, 512);
  pen.scale(unit, unit);
  // The permanent approach lies outside the editable road tile list.
  for (let i = 4; i > 0; i--) {
    pen.lineWidth = 0.16 * i;
    pen.strokeStyle = "rgba(255,0,0,.22)";
    pen.strokeRect(-2, 50, 4, 10);
  }
  for (const b of items) {
    pen.save();
    pen.translate(b.x, b.z);
    pen.rotate(-b.a);
    const side = isProp(b.k)
      ? b.k === 11
        ? 0.65
        : b.k === 13
          ? 1.54
          : 0.48
      : types[b.k][1] * 2;
    pen.lineJoin = "round";
    for (let i = 6; i > 0; i--) {
      pen.strokeStyle = b.k === 11 ? "rgba(0,255,0,.24)" : "rgba(255,0,0,.27)";
      pen.lineWidth = i * 0.27;
      if (isProp(b.k)) {
        pen.beginPath();
        pen.arc(0, 0, side, 0, Math.PI * 2);
        pen.stroke();
      } else pen.strokeRect(-side, -side, side * 2, side * 2);
    }
    pen.restore();
  }
  pen.restore();
  borders.needsUpdate = true;
}
// Short curved sprays along the outside of the build bounds. A single
// alpha-tested foliage draw replaces the old sharp grass triangles.
export function understory(scene: T.Scene, expanded = false) {
  let seed = 887;
  const rng = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 384;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.lineCap = "round";
  for (let j = 0; j < 74; j++) {
    const x0 = 192 + (rng() - 0.5) * 152,
      s = (rng() - 0.5) * 2;
    const height = (1 - 0.53 * Math.abs(s)) * (136 + 189 * rng());
    const span = s * (54 + rng() * 66);
    const phase = rng() * Math.PI * 2;
    const shoot = (t: number) => [
      x0 + span * t * t + 4 * Math.sin(t * 8 + phase),
      376 - height * t,
    ];
    ctx.beginPath();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#5c6729";
    for (let k = 0; k <= 16; k++) {
      const [x, y] = shoot(k / 16);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let k = 0; k < 20; k++) {
      const t = 0.08 + 0.044 * k,
        [x, y] = shoot(t),
        side = k % 2 === 0 ? 1 : -1;
      const length = (11 + 12 * rng()) * (1.4 - 0.68 * t);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(s * t + side * (0.51 + rng() * 0.88));
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(
        -0.4 * length,
        -0.6 * length,
        -0.12 * length,
        -0.74 * length,
        2,
        -length,
      );
      ctx.quadraticCurveTo(length * 0.47, -length * 0.38, 0, 0);
      ctx.fillStyle =
        "hsl(" +
        (99 - 19 * t + rng() * 16) +
        ",39%," +
        (21 + t * 17 + rng() * 10 + height * 0.018) +
        "%)";
      ctx.fill();
      ctx.restore();
    }
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const mat = new T.MeshLambertMaterial({
    map,
    alphaTest: 0.41,
    side: T.DoubleSide,
  });
  // Leaf faces share an upward-biased normal. Flipping it on the back
  // of every spray leaves black wedges looking out from inside the park.
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <normal_fragment_begin>",
      "#include <normal_fragment_begin>\n normal=normalize(mat3(viewMatrix)*vec3(0.,1.,0.)+normal*.18);",
    );
  };
  const geo = new T.PlaneGeometry(1, 1, 2, 2).translate(0, 0.45, 0);
  const pos = geo.attributes.position,
    norm = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    pos.setZ(i, -0.58 * pos.getY(i) ** 2 - 0.16 * pos.getX(i) ** 2);
    norm.setXYZ(i, 0, 0.957, 0.29);
  }
  const count = 362,
    mesh = new T.InstancedMesh(geo, mat, count * 2);
  const o = new T.Object3D();
  for (let i = 0; i < count; i++) {
    const a = i * 2.4,
      r =
        (expanded ? 94 : 65) /
          Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) +
        rng() * 11;
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      h = 0.92 + rng() ** 2 * 2.14;
    const tint = new T.Color().setRGB(
      0.66 + rng() * 0.66,
      0.81 + rng() * 0.35,
      0.58 + rng() * 0.45,
    );
    for (let j = 0; j < 2; j++) {
      o.position.set(x, -0.15, z);
      o.rotation.set(0.14 + rng() * 0.45, a + 1.57 + j * 1.53, 0, "YXZ");
      o.scale.set(1.76 + h * 0.71, h, 0.83 * h);
      o.updateMatrix();
      mesh.setMatrixAt(i * 2 + j, o.matrix);
      mesh.setColorAt(i * 2 + j, tint);
    }
  }
  scene.add(mesh);
}
