// Replay the last queue tick without changing physics, seat IDs or payments.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Vector3 } from "three";
import { queueOffsets, boardingSpace } from "../boarding-space.ts";
import { model } from "../art.ts";
import { queueFor, roads, step } from "../sim.ts";

const park = JSON.parse(
  readFileSync(new URL("../docs/evidence/v0611/queue.json", import.meta.url)),
);
const b = park.items.find((b) => b.k === 14);
const line = queueFor(park, b);
const snapshot = JSON.stringify(park);
const offsets = queueOffsets(line);
const feet = line.map((p) => new Vector3(p.x, 0.11, p.z));
const start = feet[2].distanceTo(feet[3]);
assert(start < 0.46 && offsets);
const visible = feet.map((v, i) => v.clone().add(offsets[i]));
const end = visible[2].distanceTo(visible[3]);
assert(end >= 0.46 && offsets.every((v) => v.length() <= 0.040001));
assert.equal(JSON.stringify(park), snapshot);
const old = Math.random;
let seed = 83;
try {
  Math.random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  step(park, roads(park), 0.2);
} finally {
  Math.random = old;
}
assert.equal(b.batch, 8);
assert(line.every((p, i) => p.state === "ride" && p.seat === i));
const view = model(b);
view.tick(0);
view.root.updateMatrixWorld(true);
const apply = boardingSpace(b, view.seats, line);
let jump = 0;
for (let i = 0; i < line.length; i++) {
  apply(feet[i], i, 0);
  jump = Math.max(jump, feet[i].distanceTo(visible[i]));
}
assert(jump < 1e-6);
assert.equal(
  queueOffsets([
    { x: 0, z: 0 },
    { x: 1, z: 0 },
  ]),
  undefined,
);
assert(
  queueOffsets([
    { x: 0, z: 0 },
    { x: 0.03, z: 0 },
    { x: 0.07, z: 0 },
  ]).every((v) => v.length() <= 0.040001),
);
console.log("Pendulum queue", { start, end, jump });
