// Geometric coverage, counted with overlap before depth, texture and MSAA.
// Replay the actual baseline transforms rather than regenerating the forest.
import fs from "node:fs";
import assert from "node:assert/strict";
import * as T from "three";
import { woodlandCard } from "../outline.ts";
const trim = process.argv.includes("--outline");
import { ridgeBatch } from "../visibility.ts";
const source = JSON.parse(fs.readFileSync(process.argv[2])),
  dir = process.argv[3];
const cameras = JSON.parse(fs.readFileSync(dir + "/final/trace.json"));
function area(poly) {
  for (const k of ["x", "y", "z"])
    for (const s of [-1, 1]) {
      if (poly.length < 3) return 0;
      const points = [];
      let a = poly.at(-1),
        da = a.w + a[k] * s;
      for (const b of poly) {
        const db = b.w + b[k] * s;
        if (da >= 0 !== db >= 0) points.push(a.clone().lerp(b, da / (da - db)));
        if (db >= 0) points.push(b);
        a = b;
        da = db;
      }
      poly = points;
    }
  let prev = poly.at(-1),
    sum = 0;
  for (const v of poly) {
    sum += (prev.x * v.y - prev.y * v.x) / (prev.w * v.w);
    prev = v;
  }
  return (Math.abs(sum) * 844 * 500) / 8;
}
const groups = source.groups
  .filter((g) => g.poses)
  .map((g, groupIndex) => {
    const count = g.poses.length / 16;
    const geo = new T.PlaneGeometry(1, 1);
    geo.setAttribute(
      "patchOrigin",
      new T.InstancedBufferAttribute(new Float32Array(count * 2), 2),
    );
    const mesh = new T.InstancedMesh(geo, new T.MeshLambertMaterial(), count);
    mesh.instanceMatrix.array.set(g.poses);
    for (let i = 0; i < count; i++) mesh.setColorAt(i, new T.Color(i, 1, 1));
    const card = woodlandCard(groupIndex === 1);
    return { poses: g.poses, mesh, update: ridgeBatch(mesh), card };
  });
const projection = new T.Matrix4().fromArray(source.projection);
const rows = cameras.map((c) => {
  const camera = new T.Matrix4().fromArray(c.camera),
    eye = new T.Vector3().setFromMatrixPosition(camera);
  const clip = projection.clone().multiply(camera.invert()),
    frustum = new T.Frustum().setFromProjectionMatrix(clip);
  let before = 0,
    after = 0,
    drawn = 0,
    trimTris = 0;
  for (const { poses, mesh, update, card } of groups) {
    update(clip, frustum, eye);
    const visible = new Set();
    for (let i = 0; i < mesh.count; i++)
      visible.add(mesh.instanceColor.getX(i));
    drawn += mesh.count;
    trimTris += (mesh.count * card.index.count) / 3;
    for (let j = 0; j < poses.length; j += 16) {
      const model = new T.Matrix4().fromArray(poses, j);
      const { x, y, z } = new T.Vector3().setFromMatrixPosition(model);
      const drop =
        T.MathUtils.smoothstep(
          ((eye.x - x) * x + (eye.z - z) * z) / Math.hypot(x, z),
          -10,
          -1,
        ) *
        T.MathUtils.smoothstep(eye.y, 3, 8) *
        (1.1 + Math.max(0, y) / poses[j + 5]);
      const p = clip.clone().multiply(model);
      const pixels = area(
        [
          [-0.5, 0],
          [0.5, 0],
          [0.5, 1],
          [-0.5, 1],
        ].map(([u, v]) => new T.Vector4(u, v - drop, 0, 1).applyMatrix4(p)),
      );
      if (trim) {
        if (visible.has(j / 16)) {
          before += pixels;
          const corners = Array.from(
            { length: card.attributes.position.count },
            (_, i) =>
              new T.Vector4(
                card.attributes.position.getX(i),
                card.attributes.position.getY(i) - drop,
                0,
                1,
              ).applyMatrix4(p),
          );
          for (let t = 0; t < card.index.count; t += 3)
            after += area(
              [0, 1, 2].map((i) => corners[card.index.getX(t + i)]),
            );
        }
        continue;
      }
      before += pixels;
      if (visible.has(j / 16)) after += pixels;
    }
  }
  assert.equal(trim ? trimTris : 2 * drawn, c.eyeridge ?? 0);
  if (trim) assert.equal(drawn, c.cards ?? 0);
  return {
    name: c.name,
    drawn,
    before: Math.round(before),
    after: Math.round(after),
  };
});
const result = {
  atlases: source.groups.map(({ size, occupied, bands }) => ({
    size,
    occupied,
    bands,
  })),
  rows,
};
console.log(result);
fs.writeFileSync(
  dir + "/coverage.json",
  JSON.stringify(result, null, 2) + "\n",
);
