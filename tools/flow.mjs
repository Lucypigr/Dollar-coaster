import { isProp } from "../facilities.ts";
import { fresh, roads, step, make, key, conflict } from "../sim.ts";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
export function start(plaza = false) {
  let seed = 1;
  Math.random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  const s = fresh(true);
  if (plaza) {
    // Test park with public square in place of two rows of planters.
    s.items = s.items.filter(
      (b) => !(isProp(b.k) && Math.abs(b.x) <= 8 && b.z >= 36),
    );
    for (let x of [-8, -4, 4, 8])
      for (let z of [36, 40, 44]) {
        const b = make(0, x, z, 0);
        assert.equal(conflict(s, b), "");
        b.id = s.next++;
        s.items.push(b);
      }
  }
  return [s, roads(s)];
}
if (process.argv[1].endsWith("flow.mjs"))
  for (const plaza of [false, true]) {
    const [s, net] = start(plaza),
      times = [],
      history = new Map();
    let overlap = 0,
      still = 0,
      checks = 0,
      samples = 0,
      cross = 0,
      back = 0,
      service = 0,
      walk = 0,
      west = 0,
      side = 0,
      line = 0,
      peak = 0,
      off = 0;
    for (let i = 0; i < 750; i++) {
      const t = performance.now();
      step(s, net);
      times.push(performance.now() - t);
      const moving = s.people.filter((p) => p.state === "walk" && !p.pause);
      const street = s.people.filter((p) => p.state !== "ride");
      let col = 0;
      for (const a of street) {
        samples++;
        if (!net.reach.has(key(a.x, a.z))) off++;
        if (
          street.some(
            (b) => b !== a && (a.x - b.x) ** 2 + (a.z - b.z) ** 2 < 0.48 ** 2,
          )
        )
          overlap++;
      }
      for (const p of s.people) {
        let h = history.get(p);
        if (!h) {
          h = [];
          history.set(p, h);
        }
        const prev = h.at(-1);
        if (prev && p.visits > prev.v) service++;
        if (p.state === "walk" && !p.pause) {
          if (prev?.walk && Math.abs(p.x) < 2) {
            if (prev.z > 30 && p.z <= 30) cross++;
            if (prev.z <= 30 && p.z > 30) back++;
          }
          if (p.z > 34 && p.z < 46) {
            walk++;
            if (p.x < 0) west++;
            if (Math.abs(p.x) > 2) side++;
          }
          if (h.length === 25 && h.every((v) => v.walk)) {
            checks++;
            if (Math.hypot(p.x - h[0].x, p.z - h[0].z) < 0.5) still++;
          }
        }
        h.push({
          x: p.x,
          z: p.z,
          v: p.visits,
          walk: p.state === "walk" && !p.pause,
        });
        if (h.length > 25) h.shift();
      }
      // Largest group on one half of the 12 m entrance corridor.
      for (const sign of [1, -1])
        col = Math.max(
          col,
          moving.filter(
            (p) =>
              p.z > 34 && p.z < 46 && Math.abs(p.x) <= 2 && p.x * sign >= 0,
          ).length,
        );
      peak = Math.max(peak, col);
      line += col;
      if (
        [52, 100, 155].includes(s.people.length) &&
        !times["n" + s.people.length]
      ) {
        const n = s.people.length;
        times["n" + n] = true;
        const sorted = [...times].sort((a, b) => a - b);
        console.log(
          JSON.stringify({
            plaza,
            n,
            time: +s.time.toFixed(1),
            q: s.people.filter((p) => p.state === "queue").length,
            main: moving.filter((p) => Math.abs(p.x) < 2 && p.z > 12).length,
            col,
            peak,
            mean: line / (i + 1),
            west: west / walk,
            side: side / walk,
            cross,
            back,
            service,
            overlap: overlap / samples,
            still,
            checks,
            off,
            p95: sorted[Math.floor(sorted.length * 0.95)],
          }),
        );
        if (process.argv[2])
          writeFileSync(
            process.argv[2] + (plaza ? "square" : "park") + n + ".json",
            JSON.stringify(s),
          );
      }
    }
    assert(times.n155);
  }
