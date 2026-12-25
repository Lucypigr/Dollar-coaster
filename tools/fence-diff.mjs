import { model } from "../art.ts";
import { make } from "../sim.ts";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import { Vector3 } from "three";
const { model: old } = await import(resolve(process.argv[2], "art.ts"));
for (const offset of [-4, 0, 4]) {
  const b = make(5, 0, 0);
  b.exitOffset = offset;
  const a = old(b),
    v = model(b);
  const mesh = v.root.getObjectByName("tide-fences");
  const original = a.root.children[0].children
    .filter(
      (o) =>
        o.isGroup &&
        o.children.length === 1 &&
        o.children[0].geometry?.userData.detail,
    )
    .slice(0, 4);
  const merged = a.root.getObjectByName("tide-fences");
  if (!merged) assert.equal(original.length, 4);
  for (const dist of [3, 80]) {
    for (const r of [a, v]) {
      r.detail(dist);
      r.root.updateMatrixWorld(true);
    }
    let max = 0,
      n = 0;
    const src = new Vector3(),
      dst = new Vector3();
    if (merged) assert.equal(merged.geometry.groups.length, 4);
    for (let k = 0; k < 4; k++) {
      const m = merged ?? original[k].children[0],
        geo = m.geometry,
        range = mesh.geometry.groups[k];
      const from = merged
        ? geo.groups[k]
        : { start: 0, count: geo.index.count };
      assert.equal(range.count, from.count);
      for (let j = 0; j < range.count; j++) {
        const i = geo.index.getX(j + from.start),
          h = mesh.geometry.index.getX(j + range.start);
        for (const key of ["position", "normal", "color", "finish"]) {
          src.fromBufferAttribute(geo.attributes[key], i);
          dst.fromBufferAttribute(mesh.geometry.attributes[key], h);
          if (key === "position") {
            src.applyMatrix4(m.matrixWorld);
            dst.applyMatrix4(mesh.matrixWorld);
          } else if (key === "normal") {
            src.transformDirection(m.matrixWorld);
            dst.transformDirection(mesh.matrixWorld);
          } else assert(src.equals(dst));
          max = Math.max(max, src.distanceTo(dst));
        }
        n++;
      }
    }
    assert(max < 0.00001);
    function cost(r) {
      let batches = 0,
        tris = 0;
      r.root.traverse((m) => {
        if (m.isMesh) {
          batches++;
          tris +=
            ((m.geometry.index?.count ?? m.geometry.attributes.position.count) /
              3) *
            (m.count ?? 1);
        }
      });
      return { batches, tris };
    }
    console.log(
      JSON.stringify({ offset, dist, n, max, before: cost(a), after: cost(v) }),
    );
  }
}
