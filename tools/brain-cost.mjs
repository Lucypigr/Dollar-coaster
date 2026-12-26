// node --expose-gc tools/brain-cost.mjs <checkout> <matching save directory>
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const { roads, step, key } = await import(resolve(process.argv[2], "sim.ts"));
for (const n of [52, 100, 155, 220]) {
  const s = JSON.parse(
    readFileSync(process.argv[3] + "/park" + Math.min(155, n) + ".json"),
  );
  const net = roads(s);
  if (n > 155) {
    const model = s.people.find((p) => p.state === "walk");
    for (const offset of [0, 1.3])
      for (const cell of net.links.keys()) {
        const tile = { x: cell.x + offset, z: cell.z };
        if (s.people.length === n) break;
        if (s.people.every((p) => Math.hypot(p.x - tile.x, p.z - tile.z) > 1))
          s.people.push({
            ...structuredClone(model),
            uid: s.nextGuest++,
            x: tile.x,
            z: tile.z,
            state: "choose",
            target: 0,
            path: [],
            flow: 0,
            stroll: false,
            pause: 0,
          });
      }
  }
  assert.equal(s.people.length, n);
  let seed = 71;
  Math.random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  const heap = () => {
    global.gc();
    return +(process.memoryUsage().heapUsed / 1048576).toFixed(2);
  };
  const initial = heap(),
    times = [],
    actions = {},
    dest = {},
    history = new WeakMap(),
    parties = new Set(),
    groups = new Set();
  const underway = new Set();
  let completed = 0,
    finished = 0,
    entered = 0,
    joins = 0,
    stuck = 0,
    checks = 0,
    close = 0,
    feet = 0,
    peak = n;
  for (let i = 0; i < 600; i++) {
    const t = performance.now();
    step(s, net);
    times.push(performance.now() - t);
    peak = Math.max(peak, s.people.length);
    const people = s.people.filter((p) => p.state !== "ride");
    for (const p of s.people) {
      const h = history.get(p) || { points: [] };
      if (p.partyKind && p.friend) parties.add(p.uid);
      if (p.partyKind && p.friend) groups.add(p.party);
      if (p.reunions > (h.joins || 0)) joins++;
      if (p.action && h.action !== p.action)
        actions[p.action] = (actions[p.action] || 0) + 1;
      if (p.target && p.target !== h.target)
        dest[p.target] = (dest[p.target] || 0) + 1;
      if (h.state && p.state === "ride" && h.state !== "ride") {
        entered++;
        underway.add(p);
      }
      if (p.exited === s.time && h.state === "ride") {
        completed++;
        if (underway.delete(p)) finished++;
      }
      if (p.state !== "ride") {
        assert.ok(net.reach.has(key(p.x, p.z)));
        feet++;
        if (
          people.some(
            (q) => q !== p && (p.x - q.x) ** 2 + (p.z - q.z) ** 2 < 0.55 ** 2,
          )
        )
          close++;
      }
      if (p.state === "walk" && !p.pause) {
        if (h.points.length === 25) {
          const [x, z] = h.points.shift();
          checks++;
          if (Math.hypot(x - p.x, z - p.z) < 0.5) stuck++;
        }
        h.points.push([p.x, p.z]);
      } else h.points = [];
      history.set(p, {
        points: h.points,
        action: p.action,
        state: p.state,
        target: p.target,
        joins: p.reunions,
      });
    }
  }
  const end = heap(),
    sorted = times.slice(30).sort((a, b) => a - b);
  const remaining = s.people.length;
  s.open = false;
  for (let i = 0; i < 800; i++) step(s, net);
  console.log(
    JSON.stringify({
      n,
      peak,
      remaining,
      afterClose: s.people.length,
      initial,
      end,
      p50: sorted[285],
      p95: sorted[541],
      entered,
      completed,
      finished,
      stuck,
      checks,
      close,
      feet,
      joins,
      members: parties.size,
      groups: groups.size,
      actions,
      dest,
      recycled: s.items.reduce((a, b) => a + (b.recycled || 0), 0),
    }),
  );
  assert.equal(s.people.length, 0);
}
