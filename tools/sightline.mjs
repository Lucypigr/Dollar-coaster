// CPU mirror of coastCut, cross-checked with the shallow WebGL capture.
import { Mesh, Raycaster, Vector3, MathUtils } from "three";
import { relief } from "../range.ts";
import assert from "node:assert/strict";
const g = relief(),
  mesh = new Mesh(g),
  ray = new Raycaster(),
  camera = new Vector3(),
  direction = new Vector3();
const p = g.attributes.position,
  original = p.array.slice();
const samples = [];
g.computeBoundingSphere();
for (const pitch of [0.15, 0.25, 0.42, 0.61, 0.85]) {
  for (const dist of [104, 145, 180]) {
    let before = 0,
      after = 0,
      total = 0;
    for (const [x, z] of [
      [0, 2],
      [50, 50],
      [0, -50],
    ])
      for (let i = 0; i < 12; i++) {
        const focus = new Vector3(x, 0, z);
        camera
          .setFromSphericalCoords(dist, Math.PI / 2 - pitch, (i * Math.PI) / 6)
          .add(focus);
        ray.set(camera, direction.subVectors(focus, camera).normalize());
        ray.far = dist;
        p.array.set(original);
        if (ray.intersectObject(mesh).length) before++;
        for (let j = 0; j < p.count; j++) {
          const x = p.getX(j),
            z = p.getZ(j),
            y = p.getY(j);
          const outside =
            ((camera.x - x) * x + (camera.z - z) * z) / Math.hypot(x, z);
          const cut =
            MathUtils.smoothstep(outside, -10, -1) *
            MathUtils.smoothstep(camera.y, 3, 8);
          p.setY(j, y - cut * (Math.max(0, y) + 2));
        }
        if (ray.intersectObject(mesh).length) after++;
        total++;
      }
    samples.push({ pitch, dist, total, before, after });
  }
}
console.log(JSON.stringify(samples, null, 2));
assert.equal(
  samples.reduce((sum, s) => sum + s.after, 0),
  0,
);
