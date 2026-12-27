// Measure one-sided streams and actual dwell along the gate, without counting facility queues.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
export async function avenue(checkout, file) {
  const prior = Math.random,
    rows = [];
  try {
    const { roads, step } = await import(resolve(checkout, "sim.ts"));
    const s = JSON.parse(readFileSync(file)),
      net = roads(s);
    let seed = 71;
    Math.random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
    const start = new Map(),
      durations = [],
      samples = [];
    let run = 0,
      streak = 0;
    for (let i = 0; i <= 300; i++) {
      const rows = s.people.filter(
        (p) =>
          p.state === "walk" &&
          !p.pause &&
          Math.abs(p.x) < 2 &&
          p.z > 34 &&
          p.z < 46,
      );
      const left = rows.filter((p) => p.x < 0).length,
        right = rows.length - left;
      for (const [p, at] of start)
        if (!rows.includes(p)) {
          if (i < 300 && p.z <= 34) durations.push((i - at) * 0.2);
          start.delete(p);
        }
      for (const p of rows) if (!start.has(p) && p.z > 45 && i) start.set(p, i);
      const line =
        left + right >= 8 && Math.max(left, right) >= 0.85 * (left + right);
      streak = line ? streak + 1 : 0;
      run = Math.max(run, streak);
      samples.push({ sec: i / 5, left, right, line });
      if (i < 300) step(s, net);
    }
    durations.sort((a, b) => a - b);
    rows.push({
      start: samples[0],
      four: samples[20],
      last: samples.at(-1),
      seconds: samples.filter((p) => p.line).length / 5,
      longest: run / 5,
      through: durations.length,
      median: durations[Math.floor(durations.length * 0.5)],
      p95: durations[Math.floor(durations.length * 0.95)],
    });

    return rows;
  } finally {
    Math.random = prior;
  }
}
if (import.meta.main)
  for (const row of await avenue(process.argv[2], process.argv[3]))
    console.log(JSON.stringify(row));
