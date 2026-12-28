// Replay a real departure. Rebuild the plan from a mid-boarding save and
// inspect intermediate frames between the planning samples.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { Object3D } from "three";
import { boardingSpace } from "../boarding-space.ts";
import { model } from "../art.ts";
import { passenger } from "../station.ts";
import { transition, chairIndex } from "../transfer.ts";
import { riderDrop } from "../grip.ts";

const scene = JSON.parse(
  readFileSync(
    new URL("../docs/evidence/v068/departure.json", import.meta.url),
  ),
);
const b = scene.items.find((o) => o.k === 21);
const queue = scene.people
  .filter((p) => p.target === b.id && p.state === "ride")
  .sort((a, b) => a.seat - b.seat);
assert.equal(queue.length, 6);
const original = JSON.stringify({ b, queue });
function plan(b, queue) {
  const v = model(b);
  v.tick(0);
  v.root.updateMatrixWorld(true);
  return { apply: boardingSpace(b, v.seats, queue), seats: v.seats };
}
const { apply, seats } = plan(b, queue);
const mid = JSON.parse(original);
mid.b.clock -= 0.8;
const restored = plan(mid.b, mid.queue).apply;
assert(apply && restored);
let prior = Infinity,
  after = Infinity,
  peak = 0,
  previous = [];
const actor = new Object3D();
for (let f = 0; f <= 240; f++) {
  const t = f / 60;
  const raw = [],
    corrected = [];
  for (let i = 0; i < b.batch; i++) {
    const seat = seats[chairIndex(b, i)];
    seat.getWorldPosition(actor.position);
    seat.getWorldQuaternion(actor.quaternion);
    actor.rotateY(Math.PI);
    actor.translateY(-riderDrop(b.k));
    transition(actor, b, i, passenger(b, i, t), 0, queue[i]);
    const start = actor.position.clone(),
      p = actor.position;
    apply(p, i, t);
    if (f === 0 || f === 240) assert(p.equals(start));
    if (t >= 0.8) {
      const reloaded = start.clone();
      restored(reloaded, i, t);
      assert(p.distanceTo(reloaded) < 1e-8);
    }
    for (let j = 0; j < i; j++) {
      prior = Math.min(prior, raw[j].distanceTo(start));
      after = Math.min(after, corrected[j].distanceTo(p));
    }
    if (previous[i]) peak = Math.max(peak, previous[i].distanceTo(p));
    raw.push(start);
    corrected.push(p.clone());
  }
  previous = corrected;
}
assert.equal(JSON.stringify({ b, queue }), original);
console.log("Mini plane boarding", { prior, after, peak });
assert(prior < 0.1 && after >= 0.46 && peak < 0.09);
