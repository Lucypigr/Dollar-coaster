// Compare the complete ordered corner stream, not the number of distinct vertices.
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { model } from "../art.ts";
import { make } from "../sim.ts";
const before = await import(resolve(process.argv[2], "art.ts"));
const sim = await import(resolve(process.argv[2], "sim.ts"));
function parts(view) {
  const list = [];
  view.root.updateMatrixWorld(true);
  view.root.traverse((o) => {
    if (o.isMesh) list.push(o);
  });
  return list;
}
function inventory(meshes) {
  const seen = new Set();
  let bytes = 0,
    vertices = 0,
    triangles = 0;
  for (const m of meshes) {
    const g = m.geometry;
    triangles +=
      ((g.index?.count ?? g.attributes.position.count) / 3) *
      (m.isInstancedMesh ? m.count : 1);
    if (seen.has(g)) continue;
    seen.add(g);
    vertices += g.attributes.position.count;
    bytes += g.index?.array.byteLength || 0;
    for (const attr of Object.values(g.attributes))
      bytes += attr.array.byteLength;
  }
  return { bytes, vertices, triangles, geometries: seen.size };
}
function same(a, b) {
  assert.deepEqual(a.matrixWorld.elements, b.matrixWorld.elements);
  assert.equal(a.castShadow, b.castShadow);
  assert.equal(a.count, b.count);
  if (a.isInstancedMesh)
    assert.deepEqual(a.instanceMatrix.array, b.instanceMatrix.array);
  const old = a.geometry,
    next = b.geometry;
  assert.deepEqual(old.groups, next.groups);
  assert.deepEqual(old.drawRange, next.drawRange);
  assert.equal(old.index?.count, next.index?.count);
  assert.deepEqual(
    Object.keys(old.attributes).sort(),
    Object.keys(next.attributes).sort(),
  );
  for (const [key, attr] of Object.entries(old.attributes)) {
    const other = next.attributes[key];
    assert.equal(attr.itemSize, other.itemSize);
    assert.equal(attr.normalized, other.normalized);
    assert.equal(attr.array.constructor, other.array.constructor);
    if (attr.isInstancedBufferAttribute || !old.index) {
      assert.deepEqual(attr.array, other.array);
      continue;
    }
    const size = attr.itemSize;
    for (let j = 0; j < old.index.count; j++) {
      const i = old.index.array[j] * size,
        k = next.index.array[j] * size;
      for (let c = 0; c < size; c++) {
        if (attr.array[i + c] !== other.array[k + c])
          assert.fail(a.name + " " + key + " corner " + j);
      }
    }
  }
}
const report = [];
for (let k = 1; k <= (process.argv.includes("--fixtures") ? 13 : 6); k++) {
  const old = before.model(sim.make(k, 0, 0)),
    candidate = model(make(k, 0, 0));
  for (const d of [3, 80, 3]) {
    for (const v of [old, candidate]) {
      v.tick(v.duration * 0.38);
      v.detail(d);
    }
    const a = parts(old),
      b = parts(candidate);
    assert.equal(a.length, b.length);
    a.forEach((m, i) => same(m, b[i]));
    report.push({
      k,
      d,
      meshes: a.length,
      old: inventory(a),
      final: inventory(b),
    });
  }
}
console.log(JSON.stringify(report, null, 2));
