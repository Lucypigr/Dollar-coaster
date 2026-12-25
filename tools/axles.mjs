// Usage: node tools/axles.mjs path/to/05b27e8
import { model } from "../art.ts";
import { rail, make } from "../sim.ts";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { strict as assert } from "node:assert";
import { Matrix4, Vector3 as V } from "three";
const { model: old } = await import(
  pathToFileURL(resolve(process.argv[2], "art.ts")).href
);
const b = make(1, 12, 8, Math.PI / 2),
  track = rail(b.points, b.bend),
  a = old(b),
  z = model(b);
const ax = z.root.getObjectByName("rail-carriers"),
  m = new Matrix4();
assert.equal(ax.count, 8);
let worst = 0,
  wheels = 0,
  seats = 0;
for (const dist of [2, 70]) {
  a.detail(dist);
  z.detail(dist);
  for (let i = 0; i <= 360; i++) {
    const t = (i * track.time) / 360;
    for (const v of [a, z]) {
      v.tick(t);
      v.root.updateMatrixWorld(true);
    }
    for (let n = 0; n < 8; n++) {
      assert.deepEqual(
        a.seats[n].matrixWorld.elements,
        z.seats[n].matrixWorld.elements,
      );
      seats++;
      ax.getMatrixAt(n, m);
      const u =
        (track.start +
          track.at(t) +
          2 +
          ((n % 2 ? 0.68 : -0.68) - Math.floor(n / 2) * 2.48) /
            track.curve.getLength()) %
        1;
      const p = track.curve.getPointAt(u),
        d = track.curve.getTangentAt(u),
        x = new V(d.z, 0, -d.x).normalize(),
        up = new V().crossVectors(d, x);
      for (const side of [-1, 1]) {
        const top = p
          .clone()
          .addScaledVector(x, 0.65 * side)
          .addScaledVector(up, 0.125);
        const tread = new V(0.65 * side, 0.285 - 0.16, 0).applyMatrix4(m);
        worst = Math.max(worst, top.distanceTo(tread));
        wheels++;
      }
    }
  }
}
assert(worst < 0.00001);
console.log(
  JSON.stringify({ seats, wheels, idealRailErrorMetres: worst }, null, 2),
);
