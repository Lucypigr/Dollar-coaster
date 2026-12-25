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
  for (const b of items) {
    pen.save();
    pen.translate(b.x, b.z);
    pen.rotate(-b.a);
    const side =
      b.k >= 10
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
      if (b.k >= 10) {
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
export function understory(scene: T.Scene) {
  let seed = 887;
  const rng = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const vertices = [],
    colors = [];
  for (let i = 0; i < 460; i++) {
    const a = i * 2.4,
      r =
        65 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) +
        rng() * 15;
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      scale = 0.35 + rng() * 0.92;
    for (let k = 0; k < 13; k++) {
      const u = k * 2.4,
        dx = Math.sin(u),
        dz = Math.cos(u);
      const s = scale * (0.6 + rng() * 0.7),
        w = 0.23 * s,
        h = (1.23 + rng()) * s;
      vertices.push(
        x - w * dz,
        -0.1,
        z + w * dx,
        x + w * dz,
        -0.1,
        z - w * dx,
        x + s * dx,
        h,
        z + s * dz,
      );
      const tint = new T.Color(k % 3 ? 0x487a42 : 0x618c42);
      colors.push(
        0.013,
        0.053,
        0.021,
        0.023,
        0.082,
        0.041,
        tint.r,
        tint.g,
        tint.b,
      );
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const m = new T.Mesh(
    geo,
    new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true }),
  );
  scene.add(m);
}
