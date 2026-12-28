// Run with node tools/all-park.mjs [output-directory]. No WebGL or UI overrides.
import { fresh, make, roads, conflict, types, step, port } from "../sim.ts";
import { isRide } from "../facilities.ts";
import { writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";

function build() {
  const s = fresh(false, true);
  function put(k, x, z, a = 0) {
    const b = make(k, x, z, a);
    assert.equal(conflict(s, b), "", JSON.stringify({ k, x, z }));
    b.id = s.next++;
    s.items.push(b);
  }
  put(0, 0, 44);
  for (const z of [-40, 0, 40]) for (let x = -64; x <= 64; x += 4) put(0, x, z);
  for (const x of [-64, 0, 64])
    for (let z = -36; z < 40; z += 4) if (z) put(0, x, z);

  // Two parallel routes let the transport stations unload on the central promenade.
  put(20, -20, 20);
  put(30, 20, 20);
  for (const [z, dir, row] of [
    [40, -1, [14, 21, 19, 17]],
    [40, 1, [22, 0, 0, 15]],
    [0, 1, [26, 23, 24, 25]],
    [-40, 1, [27, 28, 29, 16]],
  ]) {
    row.forEach((k, i) => {
      if (!k) return;
      const x = [-48, -16, 16, 48][i];
      put(k, x, z - dir * (2 * types[k][1] + 2), dir === 1 ? 0 : Math.PI);
    });
  }
  put(18, 76, 24, -Math.PI / 2);
  for (const [k, x] of [
    [31, -28],
    [33, 28],
    [36, 4],
    [32, -4],
    [34, 32],
    [8, -32],
  ])
    put(k, x, 44, Math.PI);
  put(37, -48, 8, Math.PI);
  put(35, 48, 8, Math.PI);
  for (const x of [-28, 28]) {
    put(9, x, -36, Math.PI);
    put(10, Math.sign(x) * 40, 4, Math.PI);
  }
  s.staff = 3;
  s.open = true;
  return s;
}

function run(seed, out) {
  const initial = seed;
  let s = build(),
    net = roads(s);
  const shops = s.items.filter((b) => b.k >= 14).sort((a, b) => a.k - b.k);
  const counts = Array.from({ length: 24 }, (_, i) => ({
    k: 14 + i,
    starts: 0,
    finished: 0,
    peakQueue: 0,
    repairs: 0,
  }));
  assert.deepEqual(
    shops.map((b) => b.k),
    counts.map((b) => b.k),
  );
  for (const b of shops) assert(net.linked(b), String(b.k));
  let peak = 0,
    maximumActive = 0,
    save;
  const original = Math.random;
  Math.random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  try {
    for (let i = 0; i < 3000; i++) {
      // Test operator requests the same $60, eight-second repair as the menu.
      // Three staff perform work through the normal simulation.
      for (const b of s.items)
        if (b.k && b.age >= 180 && !b.clock && !b.fix) {
          s.cash -= 60;
          s.cost += 60;
          b.fix = 8;
          if (b.k >= 14) counts[b.k - 14].repairs++;
        }
      const people = s.people.map((p) => [p, p.state, p.target, p.visits]);
      step(s, net);
      peak = Math.max(peak, s.people.length);
      const byId = new Map(shops.map((b) => [b.id, b]));
      const queue = new Map(),
        active = new Set(),
        seats = new Set();
      for (const [p, state, target, visits] of people) {
        const b = byId.get(p.target);
        if (b && p.state === "queue")
          queue.set(b.id, (queue.get(b.id) || 0) + 1);
        if (b && p.state === "ride") {
          const c = counts[b.k - 14];
          if (state !== "ride") c.starts++;
          const seat = b.id + "-" + p.seat;
          assert(
            !seats.has(seat) && p.seat >= 0 && p.seat < types[b.k][4],
            seat,
          );
          seats.add(seat);
          active.add(b.id);
        }
        const old = byId.get(target);
        if (
          old &&
          state === "ride" &&
          p.state !== "ride" &&
          p.visits > visits
        ) {
          counts[old.k - 14].finished++;
          if ([20, 30].includes(old.k)) {
            const [x, z] = port(old, true);
            assert(Math.hypot(x - p.x, z - p.z) < 4);
          }
        }
        assert(Number.isFinite(p.x + p.z + p.money) && p.money >= 0);
      }
      for (const [id, n] of queue) {
        const c = counts[byId.get(id).k - 14];
        c.peakQueue = Math.max(n, c.peakQueue);
      }
      if (active.size > maximumActive && s.people.length === 155 && i < 900) {
        maximumActive = active.size;
        if (out) save = JSON.stringify(s);
      }
      if (i === 1499) {
        s = JSON.parse(JSON.stringify(s));
        net = roads(s);
        for (const [j, b] of shops.entries())
          shops[j] = s.items.find((o) => o.id === b.id);
      }
    }
    assert.equal(peak, 155);
    if (out) writeFileSync(out + "/all24.json", save);
    for (const b of shops) {
      const c = counts[b.k - 14];
      assert(
        c.finished > 0 && c.starts >= c.finished && c.peakQueue > 0,
        JSON.stringify(c),
      );
      c.earned = b.earned;
      assert.equal(
        c.earned,
        (isRide(b.k) ? c.starts : c.finished) * b.price,
        JSON.stringify(c),
      );
    }
    assert(Math.abs(s.cash - (10000 + s.income - s.cost)) < 0.001);
    console.log(
      JSON.stringify({
        initial,
        peak,
        maximumActive,
        income: s.income,
        cost: s.cost,
        counts,
      }),
    );
  } finally {
    Math.random = original;
  }
}
const out = process.argv[2];
if (out) mkdirSync(out, { recursive: true });
for (const seed of [83, 913, 3742]) run(seed, seed === 83 ? out : undefined);
