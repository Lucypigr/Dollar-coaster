// Short-window replay from dispatch-neighbours.py, using road coordinates
// before applying any gate avoidance. Compare every pedestrian pair, not
// only the riders against the closest walker.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { gateSpace } from "../gate-space.ts";
import { pavement } from "../flow.ts";
import { roads } from "../sim.ts";
const data = (name) =>
  JSON.parse(
    readFileSync(new URL("../docs/evidence/" + name, import.meta.url)),
  );
const net = roads(data("v0611/queue.json")),
  frames = data("v0612/road.json");
const identities = new Map();
const sim = gateSpace();
let prior = new Map(),
  closest = Infinity,
  peak = 0,
  before = 0,
  after = 0,
  street = 0,
  updated = 0,
  added = 0;
const near = (x, z) => Math.hypot(x, z) < 0.46;
const snapshot = JSON.stringify(frames);
for (const [f, [group, walk]] of frames.entries()) {
  const time = f / 30;
  sim.begin();
  for (const [x, y, z] of group) if (y < 0.55) sim.block({ x, z });
  for (const [id, , x, z] of walk) {
    if (!identities.has(id)) identities.set(id, {});
    sim.include(Object.freeze({ x, z }), identities.get(id), time);
  }
  const offsets = sim.solve(net, time);
  const current = new Map();
  for (const [id, , x, z] of walk) {
    const d = offsets.get(identities.get(id));
    const u = x + (d?.x || 0),
      v = z + (d?.z || 0);
    if (d) assert(pavement(net, u, v));
    const last = prior.get(id);
    if (last) peak = Math.max(peak, Math.hypot(last.u - u, last.v - v));
    for (const [a, b, c] of group) {
      before += Number(Math.hypot(x - a, 0.11 - b, z - c) < 0.46);
      const distance = Math.hypot(u - a, 0.11 - b, v - c);
      closest = Math.min(closest, distance);
      after += Number(distance < 0.46);
    }
    for (const q of current.values()) {
      const old = near(x - q.x, z - q.z),
        now = near(u - q.u, v - q.v);
      street += Number(old);
      updated += Number(now);
      added += Number(!old && now);
    }
    current.set(id, { x, z, u, v });
  }
  prior = current;
}
assert.equal(JSON.stringify(frames), snapshot);
console.log("Road and riders", { before, after, street, updated, added, closest, peak });
assert(
  before > 0 &&
    after < before &&
    after <= 70 &&
    updated <= street &&
    updated <= 14 &&
    added === 0 &&
    closest >= 0.13 &&
    peak < 0.18,
);
