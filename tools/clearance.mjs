// Sampled separating planes for the actual coach shell, including the seam.
// These are conservative lower bounds at each sample, not continuous collision detection.
import { strict as assert } from "node:assert";
import { Vector3 as V, Matrix4 } from "three";
import { model } from "../art.ts";
import { rail, make } from "../sim.ts";
const results = [];
for (const [bend, h] of [
  [0.5, 4],
  [0.4, 2],
  [0.5, 8],
  [0.6, 6],
  [0.7, 4],
]) {
  const b = make(1, 0, 0);
  b.points = structuredClone(b.points);
  b.bend = bend;
  b.points[2][1] = h;
  const path = rail(b.points, bend);
  assert.equal(path.error, "");
  const v = model(b);
  for (const lod of [5, 85]) {
    v.detail(lod);
    const lead = v.seats[0].parent;
    const points = lead.children.find((m) => m.isMesh).geometry.attributes
      .position;
    const body = Array.from({ length: points.count }, (_, i) =>
      new V().fromBufferAttribute(points, i),
    );
    const low = Math.min(...body.map((p) => p.y)),
      len = path.curve.getLength();
    let gap = Infinity,
      track = Infinity;
    const inv = new Matrix4(),
      axis = new V(),
      u = new V(),
      w = new V();
    for (let i = 0; i <= 360; i++) {
      const t = (path.time * i) / 360;
      v.tick(t);
      for (let car = 0; car < 4; car++) {
        const lead = v.seats[car * 2].parent;
        lead.updateMatrix();
        if (car < 3) {
          const rear = v.seats[car * 2 + 2].parent;
          rear.updateMatrix();
          axis.subVectors(lead.position, rear.position).normalize();
          let back = Infinity,
            front = -Infinity;
          for (const p of body) {
            back = Math.min(
              back,
              u.copy(p).applyMatrix4(lead.matrix).dot(axis),
            );
            front = Math.max(
              front,
              w.copy(p).applyMatrix4(rear.matrix).dot(axis),
            );
          }
          gap = Math.min(gap, back - front);
        }
        inv.copy(lead.matrix).invert();
        for (let j = -18; j <= 18; j++) {
          const a =
            (path.at(t) + path.start + 1 + (j * 0.1 - car * 2.48) / len) % 1;
          const p = path.curve.getPointAt(a),
            d = path.curve.getTangentAt(a);
          const side = new V(d.z, 0, -d.x).normalize();
          for (const s of [-1, 1]) {
            const r = u
              .copy(p)
              .addScaledVector(side, s * 0.65)
              .applyMatrix4(inv);
            if (Math.abs(r.z) < 1.31)
              track = Math.min(track, low - r.y - 0.125);
          }
        }
      }
    }
    results.push({ bend, h, lod, gap, track });
  }
}
console.log(JSON.stringify(results, null, 2));
if (!process.argv.includes("--report"))
  assert(results.every((r) => r.track > 0 && r.gap > 0));
