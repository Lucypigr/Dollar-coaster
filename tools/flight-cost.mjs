// node tools/flight-cost.mjs <0.4.58 source dir>
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import * as current from "../sim.ts";
import { design, profile, survey } from "../flight.ts";
const old = await import(resolve(process.argv[2], "sim.ts"));
const raw = execFileSync(
  process.execPath,
  [resolve(process.argv[2], "tools/fixture.mjs")],
  { encoding: "utf8" },
);
const median = (a) => a.sort((a, b) => a - b)[a.length >> 1];
let seed;
Math.random = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};
const cases = [
  ["baseline", old],
  ["candidate", current],
  ["custom", current],
];
const results = {};
for (let round = 0; round < 9; round++) {
  for (const [name, sim] of round % 2 ? [...cases].reverse() : cases) {
    seed = 8803;
    const s = JSON.parse(raw),
      net = sim.roads(s);
    if (name === "custom") {
      const b = s.items.find((b) => b.k === 1);
      b.points = design(0);
      b.piers = survey(s, b, sim.types).piers;
      const f = profile(b.points);
      if (sim.conflict(s, b)) throw Error(sim.conflict(s, b));
      b.clock *= f.time / b.cycle;
      b.cycle = f.time;
    }
    let min = 120;
    const t = performance.now();
    for (let i = 0; i < 100; i++) {
      sim.step(s, net);
      min = Math.min(min, s.people.length);
    }
    const ms = (performance.now() - t) / 100;
    if (min < 100) throw Error("load too low");
    if (round >= 2) (results[name] ??= []).push(ms);
  }
}
for (const [name, rows] of Object.entries(results))
  console.log(name, median(rows), "ms/step", rows);
let durations = [];
for (let i = 0; i < 60; i++) {
  const b = current.make(1, 0, 20);
  b.points = design(1);
  b.points[3][0] += i * 0.005;
  const t = performance.now();
  if (current.conflict(current.fresh(), b)) throw Error("unexpected conflict");
  durations.push(performance.now() - t);
}
console.log("60 fresh track surveys, median ms", median(durations));
