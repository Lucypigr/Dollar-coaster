// Stress the production passenger clock at 30 Hz with partial loads,
// two gate offsets and legacy trips without an aisle assignment.
import assert from "node:assert/strict";
import { Object3D } from "three";
import { model } from "../art.ts";
import { make, types } from "../sim.ts";
import { passenger, span, dwell } from "../station.ts";
import { chairIndex, transition } from "../transfer.ts";
import { riderDrop } from "../grip.ts";
import { pathToFileURL } from "node:url";
const actor = new Object3D(),
  original = new Object3D();
const prior = process.argv[2]
  ? await import(pathToFileURL(process.argv[2]).href)
  : undefined;
let matched = 0;
for (let k = 14; k <= 30; k++) {
  const b = make(k, 12, 4, Math.PI / 2);
  const view = model(b);
  const hasAisle = b.aisle;
  let peak = 0,
    worst,
    samples = 0;
  for (const offset of [-4, 0, 4]) {
    b.exitOffset = offset;
    b.aisle = offset === 0 ? undefined : hasAisle;
    b.batch = offset === 4 ? Math.max(1, types[k][4] - 1) : types[k][4];
    const d = dwell(b);
    for (const leaving of [false, true]) {
      view.tick(leaving ? b.cycle : 0);
      view.root.updateMatrixWorld(true);
      for (let j = 0; j < b.batch; j++) {
        const anchor = view.seats[chairIndex(b, j)];
        const guest = {
          x: b.x + types[k][1] * 2 + 0.56 + Math.floor(j / 4) * 0.8,
          z: b.z - ((j % 4) - 1.5) * 0.81,
        };
        let previous;
        for (let frame = 0; frame <= d * 30; frame++) {
          b.clock = (leaving ? d : span(b)) - frame / 30;
          const crossing = passenger(b, j);
          anchor.getWorldPosition(actor.position);
          anchor.getWorldQuaternion(actor.quaternion);
          actor.rotateY(Math.PI);
          actor.translateY(-riderDrop(k));
          if (crossing.phase !== "seated") {
            if (prior) {
              original.position.copy(actor.position);
              original.quaternion.copy(actor.quaternion);
              prior.transition(original, b, j, crossing, 0, guest);
            }
            transition(actor, b, j, crossing, 0, guest);
            if (prior) {
              assert(actor.position.distanceTo(original.position) < 1e-7);
              matched++;
            }
          }
          if (previous) {
            const delta = (previous.angleTo(actor.quaternion) * 180) / Math.PI;
            assert(Number.isFinite(delta));
            if (delta > peak) {
              peak = delta;
              worst = { offset, leaving, j, frame };
            }
            samples++;
          }
          previous = actor.quaternion.clone();
        }
      }
    }
  }
  console.log(JSON.stringify({ k, peak: +peak.toFixed(3), worst, samples }));
  if (peak > 20) process.exitCode = 1;
}
if (prior) console.log("Unchanged transition positions", matched);
