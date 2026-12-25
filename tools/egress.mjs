import { fresh, roads, step, types, port } from "../sim.ts";
import { passenger } from "../station.ts";
import { createSpacing } from "../spacing.ts";
import { transition } from "../transfer.ts";
import { Object3D } from "three";
import assert from "node:assert/strict";
function stats(list) {
  let min = 100,
    overlaps = 0;
  for (const [i, a] of list.entries())
    for (const b of list.slice(i + 1)) {
      const d = Math.hypot(a.x - b.x, a.z - b.z);
      min = Math.min(min, d);
      if (d < 0.55) overlaps++;
    }
  return { min, overlaps };
}
const rows = [];
for (let k = 1; k <= 6; k++) {
  const s = fresh(true),
    net = roads(s),
    b = s.items.find((r) => r.k === k);
  const layout = createSpacing();
  s.open = false;
  b.batch = k === 2 ? 1 : types[k][4];
  b.clock = 1;
  const [x, z] = port(b, true);
  s.people = Array.from({ length: b.batch }, (_, seat) => ({
    state: "ride",
    seat,
    target: b.id,
    lane: (((seat * 7) % 10) - 4.5) / 5,
    x,
    z,
    visits: 1,
    happy: 80,
    hunger: 4,
    tired: 3,
    money: 80,
    path: [],
  }));
  let minimum = 100,
    old = 0,
    corrected = 0,
    frames = 0;
  for (let i = 0; i < 26; i++) {
    for (let j = 0; j < 6; j++) {
      const acc = j / 30;
      layout.update(s, net.reach, acc);
      const display = [],
        original = [];
      for (const p of s.people) {
        if (p.state === "ride") {
          const actor = new Object3D();
          transition(actor, b, p.seat, passenger(b, p.seat, acc), p.lane);
          layout.leave(p, actor.position, s.time + acc);
        } else if (p.state === "walk") {
          const [gx, gz] = p.path[0],
            dx = gx - p.x,
            dz = gz - p.z,
            f = Math.min(1, (acc * 1.95) / Math.max(0.01, Math.hypot(dx, dz)));
          original.push({ x: p.x + dx * f, z: p.z + dz * f });
          display.push(layout.at(p));
        }
      }
      if (display.length > 1) {
        const r = stats(display);
        minimum = Math.min(minimum, r.min);
        old += stats(original).overlaps;
        corrected += r.overlaps;
        frames++;
      }
    }
    step(s, net);
  }
  assert.ok(s.people.every((p) => p.visits === 2));
  rows.push({ k, frames, old, corrected, minimum: frames ? minimum : null });
}

// Trace an entire wheel departure. Only a single cabin unloads per interval.
const park = fresh(true),
  wheel = park.items.find((b) => b.k === 2),
  network = roads(park);
park.open = false;
wheel.batch = 16;
wheel.clock = wheel.cycle + 5;
const [wx, wz] = port(wheel, true);
const riders = Array.from({ length: 16 }, (_, seat) => ({
  state: "ride",
  seat,
  target: wheel.id,
  x: wx,
  z: wz,
  lane: ((seat % 5) - 2) * 0.4,
  visits: 0,
  happy: 70,
  money: 50,
  hunger: 0,
  tired: 0,
  path: [],
}));
park.people = riders.slice();
const released = [];
for (let tick = 1; tick <= 240 && wheel.clock; tick++) {
  step(park, network);
  const n = riders.filter((p) => p.state !== "ride").length;
  if (n > released.length) {
    assert.equal(n, released.length + 1);
    assert.equal(riders[n - 1].visits, 1);
    released.push(tick);
  }
}
assert.equal(released.length, 16);
assert.equal(park.income, 0);
console.log(JSON.stringify({ rows, wheelReleaseTicks: released }, null, 2));
