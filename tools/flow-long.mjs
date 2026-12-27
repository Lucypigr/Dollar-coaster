// Continuous throughput at capacity, including wayfinding retries and shutdown.
// Track low progress per visitor, not just a sequence of "walk" labels.
import { start } from "./flow.mjs";
import { step, key } from "../sim.ts";
import assert from "node:assert/strict";
export function longStats() {
  const prior = Math.random,
    rows = [];
  try {
    for (const seed of [1, 1248, 7303]) {
      const [s, net] = start(seed === 7303);
      let state = seed;
      Math.random = () =>
        (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32;
      const anchors = new Map(),
        events = new Map();
      let maxDelay = 0,
        slow = 0,
        checks = 0,
        peak = 0,
        completed = 0,
        peakTile = 0;
      for (let i = 0; i < 1600; i++) {
        step(s, net);
        peak = Math.max(peak, s.people.length);
        const tiles = new Map();
        for (const p of s.people) {
          if (p.exited === s.time) completed++;
          if (p.action && p.action !== events.get(p.uid))
            events.set(p.uid, p.action);
          if (p.state === "ride" || p.state === "queue" || p.pause) {
            anchors.delete(p);
            continue;
          }
          const tile = key(p.x, p.z);
          assert.ok(net.reach.has(tile));
          tiles.set(tile, 1 + (tiles.get(tile) || 0));
          peakTile = Math.max(peakTile, tiles.get(tile));
          const a = anchors.get(p);
          if (!a || Math.hypot(a.x - p.x, a.z - p.z) >= 0.75)
            anchors.set(p, { x: p.x, z: p.z, i });
          else {
            const delay = (i - a.i) / 5;
            maxDelay = Math.max(maxDelay, delay);
            if (delay >= 5) slow++;
            checks++;
          }
        }
      }
      s.open = false;
      for (let i = 0; i < 700; i++) step(s, net);
      rows.push({
        seed,
        peak,
        completed,
        maxDelay,
        slow,
        checks,
        peakTile,
        expressiveGuests: events.size,
        remaining: s.people.length,
      });
      assert.equal(s.people.length, 0);
    }

    return rows;
  } finally {
    Math.random = prior;
  }
}
if (import.meta.main)
  for (const row of longStats()) console.log(JSON.stringify(row));
