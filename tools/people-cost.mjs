// Compare the *same* saved guests and trajectories before the first decision.
import { readFileSync } from "node:fs";
import { roads, step } from "../sim.ts";
const path = process.argv[2];
for (const big of [false, true]) {
  const s = big
    ? JSON.parse(readFileSync(path + "/big.json"))[0]
    : JSON.parse(readFileSync(path + "/demo.json"));
  let seed = 830,
    peak = 0,
    close = 0,
    stuck = 0,
    n = 0,
    walk = 0,
    door = 0,
    peakDoor = 0,
    calls = 0;
  Math.random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  const network = roads(s),
    find = network.find,
    history = new Map(),
    times = [];
  network.find = (...args) => {
    calls++;
    return find(...args);
  };
  for (let tick = 0; tick < 500; tick++) {
    const t = performance.now();
    step(s, network);
    times.push(performance.now() - t);
    peak = Math.max(peak, s.people.length);
    if (tick % 5 || tick < 50) continue;
    const live = s.people.filter((p) => p.state !== "ride");
    const gate = live.filter((p) => Math.hypot(p.x, p.z - 48) < 2).length;
    door += gate;
    peakDoor = Math.max(gate, peakDoor);
    for (let i = 0; i < live.length; i++) {
      const a = live[i];
      n++;
      if (
        live.some((b, j) => j !== i && Math.hypot(a.x - b.x, a.z - b.z) < 0.48)
      )
        close++;
      if (a.state === "walk") {
        const old = history.get(a);
        walk++;
        if (
          old &&
          old.t === tick - 25 &&
          Math.hypot(old.x - a.x, old.z - a.z) < 0.4
        )
          stuck++;
        if (!old || tick - old.t >= 25)
          history.set(a, { x: a.x, z: a.z, t: tick });
      } else history.delete(a);
    }
  }
  times.sort((a, b) => a - b);
  console.log(
    JSON.stringify({
      big,
      peak,
      final: s.people.length,
      overlap: close / n,
      stuck,
      walk,
      door: door / 90,
      peakDoor,
      calls,
      bfs: network.searches ?? calls + 1,
      median: times[250],
      p95: times[475],
    }),
  );
}
