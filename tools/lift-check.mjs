// A purely vertical ride. Expand each fixed triangle's box by the entire
// carriage stroke and test the moving triangles in carriage coordinates.
// Non-intersection proves clearance even between tick samples.
import * as T from "three";
import { make } from "../sim.ts";
import { model } from "../art.ts";
import { resolve } from "node:path";
import assert from "node:assert/strict";

function faces(mesh, inverse, visit) {
  const transform = inverse.clone().multiply(mesh.matrixWorld);
  const g = mesh.geometry,
    p = g.attributes.position,
    indices = g.index;
  const tri = new T.Triangle();
  for (let i = 0; i < indices.count; i += 3) {
    let k = i;
    for (const v of [tri.a, tri.b, tri.c])
      v.fromBufferAttribute(p, indices.getX(k++)).applyMatrix4(transform);
    visit(tri);
  }
}
export function sweep(v, distance) {
  v.detail(distance);
  v.tick(0);
  v.root.updateMatrixWorld(true);
  const base = v.root.children[0],
    pad = v.seats[0].parent.parent;
  const fixed = [],
    inverse = base.matrixWorld.clone().invert();
  base.traverse((m) => {
    if (!m.isMesh) return;
    for (let ancestor = m; ancestor; ancestor = ancestor.parent)
      if (ancestor === pad) return;
    faces(m, inverse, (t) => {
      const b = new T.Box3()
        .setFromPoints([t.a, t.b, t.c])
        .expandByScalar(0.0049);
      b.min.y -= 27;
      b.max.y -= 1;
      if (
        b.max.y >= -0.6 &&
        b.min.y <= 2 &&
        b.min.x <= 3 &&
        b.max.x >= -3 &&
        b.min.z <= 3 &&
        b.max.z >= -3
      )
        fixed.push(b);
    });
  });
  const stats = {
    distance,
    fixed: fixed.length,
    faces: 0,
    deckRisk: 0,
    seatRisk: 0,
  };
  const local = pad.matrixWorld.clone().invert();
  const bounds = new T.Box3();
  pad.traverse((m) => {
    if (!m.isMesh) return;
    faces(m, local, (t) => {
      stats.faces++;
      bounds.setFromPoints([t.a, t.b, t.c]);
      assert.ok(
        bounds.min.y >= -0.6 &&
          bounds.max.y <= 2 &&
          bounds.max.x <= 3 &&
          bounds.min.x >= -3 &&
          bounds.max.z <= 3 &&
          bounds.min.z >= -3,
      );
      if (fixed.some((b) => b.intersectsBox(bounds) && b.intersectsTriangle(t)))
        stats[m.parent === pad ? "deckRisk" : "seatRisk"]++;
    });
  });
  return stats;
}
if (import.meta.main) {
  const old = await import(resolve(process.argv[2], "art.ts"));
  const [a, b] = [old.model, model].map((fn) => fn(make(4, 0, 0)));
  const before = [],
    after = [];
  for (const d of [3, 80]) {
    before.push(sweep(a, d));
    after.push(sweep(b, d));
  }
  assert.equal(a.duration, b.duration);
  assert.equal(b.seats.length, 6);
  for (let i = 0; i <= 320; i++) {
    for (const v of [a, b]) {
      v.tick((v.duration * i) / 320);
      v.root.updateMatrixWorld(true);
    }
    for (let j = 0; j < 6; j++)
      assert.ok(a.seats[j].matrixWorld.equals(b.seats[j].matrixWorld));
  }
  console.log(
    JSON.stringify({ before, after, seatTransforms: 321 * 6 }, null, 2),
  );
}
