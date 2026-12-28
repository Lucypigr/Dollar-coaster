import assert from "node:assert/strict";
import { seatView } from "../ride-motion.ts";
import { Object3D, Raycaster, Vector3 } from "three";
import { make } from "../sim.ts";
import { model } from "../art.ts";
const ray = new Raycaster(),
  eye = new Object3D();
ray.near = 0.06;
ray.far = 2;
for (let k = 14; k <= 30; k++) {
  if (process.argv.length > 2 && !process.argv.slice(2).includes(String(k)))
    continue;
  const b = make(k, 0, 0),
    v = model(b),
    s = v.seats[0],
    objects = [];
  v.root.traverseVisible((o) => {
    if (o.isMesh) objects.push(o);
  });
  let hits = 0,
    center = 0,
    peak = 0,
    min = 2,
    worst;
  const story = k === 27 || k === 29;
  let bendCenter = 0;
  for (let f = 0; f <= 100; f++) {
    v.tick((f * b.cycle) / 100);
    v.root.updateMatrixWorld(true);
    s.getWorldPosition(eye.position);
    s.getWorldQuaternion(eye.quaternion);
    eye.rotateY(seatView(k).yaw);
    eye.rotateX(seatView(k).pitch);
    let h = 0;
    for (const x of [-0.18, 0, 0.18])
      for (const y of [-0.12, 0, 0.12]) {
        ray.set(
          eye.position,
          new Vector3(x, y, -1).normalize().applyQuaternion(eye.quaternion),
        );
        // Ride cars should face the exit before the facade enters the
        // return bend. Probe further ahead while passing the last tower.
        const bend = story && f >= 61 && f <= 76 && !x && !y;
        ray.far = bend ? 5 : 2;
        const hit = ray.intersectObjects(objects, false)[0];
        if (bend && hit) bendCenter++;
        if (hit && hit.distance > 2) continue;
        if (!hit) continue;
        if (!x && !y) center++;
        if (hit.distance < min) {
          min = hit.distance;
          worst = [f, ...hit.point.toArray().map((v) => +v.toFixed(2))];
        }
        h++;
      }
    peak = Math.max(peak, h);
    hits += h;
  }
  console.log(
    JSON.stringify({
      k,
      hits,
      center,
      peak,
      bendCenter,
      min: +min.toFixed(3),
      worst,
    }),
  );
  assert.equal(bendCenter, 0, "return bend " + k);
  assert.equal(center, 0, "near geometry on center line " + k);
  if ([14, 15, 27, 29, 30].includes(k))
    assert.equal(hits, 0, "near structure in central view " + k);
}
