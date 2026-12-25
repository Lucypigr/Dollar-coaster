import assert from "node:assert/strict";
import { Scene, Object3D, Vector3, Matrix4 } from "three";
import { resolve } from "node:path";
import { riderDrop } from "../grip.ts";
const base = resolve(process.argv[2]);
const { make } = await import(base + "/sim.ts"),
  { model, swingStay } = await import(base + "/art.ts"),
  { transition, chairIndex } = await import(base + "/transfer.ts"),
  { createCrowd } = await import(base + "/crowd.ts");
const b = make(5, 0, 0),
  v = model(b),
  scene = new Scene(),
  crowd = createCrowd(scene),
  a = new Object3D(),
  m = new Matrix4(),
  q = new Vector3();
b.batch = 12;
v.tick(0);
v.root.updateMatrixWorld(true);
// Bounds of the two vertical lower stays in the chair frame.
// Test vertices in the actual animated batches against a circular cross-section.
const {
  half: side,
  back,
  radius,
} = swingStay ?? { half: 0.38, back: 0, radius: 0.034 };
const lod = Number(process.argv[3] || 3);
const camera = new Vector3();
const rods = v.seats.flatMap((eye, id) =>
  [-side, side].map((x) => ({
    p: eye.parent.localToWorld(new Vector3(x, 0, back)),
    id,
  })),
);
let rows = [];
for (const phase of ["enter", "exit"])
  for (const offset of phase === "enter" ? [0] : [-4, 0, 4]) {
    b.exitOffset = offset;
    const bins = ["walk", "turn", "sit"].map((label) => ({
      label,
      frames: 0,
      hit: 0,
      pan: 0,
      min: 99,
      worst: null,
    }));
    for (let i = 0; i < 12; i++)
      for (let j = 120; j <= 300; j++) {
        const eye = v.seats[chairIndex(b, i)],
          t = j / 300;
        eye.getWorldPosition(a.position);
        eye.getWorldQuaternion(a.quaternion);
        a.rotateY(Math.PI);
        a.translateY(-riderDrop(5));
        const move = transition(
          a,
          b,
          i,
          { phase, progress: phase === "enter" ? t : 1 - t },
          0,
        );
        if (Math.hypot(a.position.x, a.position.z) > 4.85) continue;
        const s = bins[t < 0.85 ? 0 : t < 1 ? 1 : 2];
        s.frames++;
        const near = rods.filter(
          ({ p }) => Math.hypot(p.x - a.position.x, p.z - a.position.z) < 0.78,
        );
        if (!near.length && t < 0.8) continue;
        const inv = eye.parent.matrixWorld.clone().invert();
        let pan = false;
        const local = new Vector3();
        crowd.reset();
        camera.copy(a.position);
        camera.x += lod;
        crowd.draw(
          a,
          i % 5,
          move.pose,
          9,
          camera,
          true,
          move.blend,
          false,
          true,
          5,
          undefined,
          0,
          move.stairs,
          move.stepScale,
        );
        crowd.finish();
        let hit = false;
        for (const mesh of scene.children)
          if (mesh.visible) {
            const pos = mesh.geometry.attributes.position;
            for (let k = 0; k < mesh.count; k++) {
              mesh.getMatrixAt(k, m);
              for (let n = 0; n < pos.count; n++) {
                q.fromBufferAttribute(pos, n).applyMatrix4(m);
                if (mesh.name === "lower-leg" && !pan) {
                  local.copy(q).applyMatrix4(inv);
                  if (
                    Math.abs(local.x) < 0.35 &&
                    local.y > -0.1 &&
                    local.y < 0.045 &&
                    local.z > -0.31 &&
                    local.z < 0.17
                  )
                    pan = true;
                }
                for (const { p, id } of near) {
                  if (q.y < p.y || q.y > p.y + 1.95) continue;
                  const d2 = (p.x - q.x) ** 2 + (p.z - q.z) ** 2;
                  if (d2 < radius * radius) hit = true;
                  if (d2 < (s.min + radius) ** 2) {
                    s.min = Math.sqrt(d2) - radius;
                    s.worst = [i, j, id, mesh.name || pos.count, q.y];
                  }
                }
              }
            }
          }
        if (hit) s.hit++;
        if (pan) {
          s.pan++;
          if (process.env.TRACE) console.error(phase, offset, i, j);
        }
      }
    rows.push({ phase, offset, bins });
  }
console.log(JSON.stringify(rows, null, 2));
if (swingStay) {
  for (const { bins } of rows)
    for (const b of bins)
      assert(
        b.frames > 0 && b.hit === 0 && b.pan === 0 && b.min > 0,
        JSON.stringify(b),
      );
}
