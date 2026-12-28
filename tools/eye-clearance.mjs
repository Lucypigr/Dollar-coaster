// Geometry audit for every seat. Test both faces of the fixed mesh triangles,
// irrespective of camera heading. This does not include moving neighbours.
import { Box3, Triangle, Vector3 } from "three";
import { make } from "../sim.ts";
import { model } from "../art.ts";
import assert from "node:assert/strict";
const tmp = new Vector3(),
  eye = new Vector3();
for (let k = 14; k <= 30; k++) {
  const b = make(k, 0, 0),
    v = model(b);
  function tick(t) {
    v.tick(t * b.cycle);
    v.root.updateMatrixWorld(true);
  }
  tick(0);
  const fixed = new Map();
  v.root.traverseVisible((o) => {
    if (o.isMesh && !o.isInstancedMesh) fixed.set(o, o.matrixWorld.clone());
  });
  for (const t of [0.17, 0.53, 0.85]) {
    tick(t);
    for (const [o, m] of fixed) if (!o.matrixWorld.equals(m)) fixed.delete(o);
  }
  const blocks = [];
  for (const [o, m] of fixed) {
    const geo = o.geometry,
      position = geo.attributes.position;
    const pt = (i) =>
      new Vector3()
        .fromBufferAttribute(position, geo.index ? geo.index.getX(i) : i)
        .applyMatrix4(m);
    let chunk;
    for (let i = 0; i < (geo.index?.count ?? position.count); i += 3) {
      if (i % 96 === 0) {
        chunk = { bounds: new Box3(), triangles: [] };
        blocks.push(chunk);
      }
      const tri = new Triangle(pt(i), pt(i + 1), pt(i + 2));
      if (tri.getArea() < 1e-10) continue;
      chunk.triangles.push(tri);
      for (const vertex of [tri.a, tri.b, tri.c])
        chunk.bounds.expandByPoint(vertex);
    }
  }
  let min = Infinity,
    worst;
  for (let frame = 0; frame <= 240; frame++) {
    tick(frame / 240);
    for (const [j, s] of v.seats.entries()) {
      s.getWorldPosition(eye);
      for (const chunk of blocks) {
        if (chunk.bounds.distanceToPoint(eye) >= min) continue;
        for (const tri of chunk.triangles) {
          const d = tri.closestPointToPoint(eye, tmp).distanceTo(eye);
          if (d < min) {
            min = d;
            worst = [j, frame, ...tmp.toArray().map((n) => +n.toFixed(2))];
          }
        }
      }
    }
  }
  console.log(
    JSON.stringify({
      k,
      seats: v.seats.length,
      meshes: fixed.size,
      samples: v.seats.length * 241,
      min: +min.toFixed(4),
      worst,
    }),
  );
  assert(Number.isFinite(min));
  if (min < 0.18) process.exitCode = 1;
}
