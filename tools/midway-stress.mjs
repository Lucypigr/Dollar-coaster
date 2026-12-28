// Fixed action sequences cover frequent lane changes, repeated boosts and coasting.
import { Arena } from "../midway.ts";
import { make, types } from "../sim.ts";
import assert from "node:assert/strict";
for (const k of [18, 25]) {
  const count = types[k][4],
    duration = make(k, 0, 0).cycle;
  let radius = 0,
    gap = Infinity,
    peakYaw = 0,
    peakMove = 0,
    hits = 0;
  for (let seed = 1; seed <= 64; seed++) {
    const game = new Arena(k, duration, count);
    let state = seed;
    for (let f = 1; f <= 60 * duration; f++) {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      if (state % 17 === 0) game.act(["inner", "outer", "boost"][state % 3]);
      const previous = game.cars.map((p) => [p.x, p.z, p.yaw]);
      game.tick(f / 60);
      for (let j = 0; j < count; j++) {
        const p = game.cars[j],
          [x, z, yaw] = previous[j];
        radius = Math.max(radius, Math.hypot(p.x, p.z));
        peakMove = Math.max(peakMove, Math.hypot(p.x - x, p.z - z));
        peakYaw = Math.max(peakYaw, Math.abs(p.yaw - yaw));
        for (let i = 0; i < j; i++) {
          const q = game.cars[i];
          gap = Math.min(gap, Math.hypot(p.x - q.x, p.z - q.z));
        }
      }
    }
    hits += game.score;
  }
  console.log(
    JSON.stringify({
      k,
      count,
      duration,
      runs: 64,
      radius,
      gap,
      peakMove,
      peakYaw,
      hits,
    }),
  );
  assert.ok(
    radius < 6.802 && gap > (k === 18 ? 2.678 : 2.618) && peakYaw < 0.034,
  );
}
