// stdin is the 120-person park from tools/fixture.mjs
import { readFileSync } from "node:fs";
import { design, profile } from "../flight.ts";
import { configure, roads, startTrial, step } from "../sim.ts";
const source = readFileSync(0, "utf8");
let seed = 54321;
for (const name of ["normal", "release"]) {
  seed = 54321;
  Math.random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const s = JSON.parse(source),
    b = s.items.find((o) => o.k === 1),
    net = roads(s);
  for (let i = 0; i < 150 && b.clock; i++) step(s, net);
  b.points = design(0);
  if (name === "release") b.points[4][1] = 15;
  configure(s, b);
  b.cycle = profile(b.points).time;
  if (!startTrial(b)) throw Error("setup");
  const samples = [];
  for (let i = 0; i < 300 && b.test; i++) {
    const start = performance.now();
    step(s, net);
    const cost = performance.now() - start;
    if (s.people.length < 100) throw Error("light fixture");
    if (name === "normal" || (b.incident && b.incident.stopped == null))
      samples.push(cost);
  }
  if (b.test || !samples.length) throw Error("missing event");
  const first = samples[0];
  samples.sort((a, b) => a - b);
  console.log({
    name,
    guests: s.people.length,
    steps: samples.length,
    first,
    median: samples[samples.length >> 1],
    p95: samples[Math.floor(samples.length * 0.95)],
    max: samples.at(-1),
    report: b.trialReport,
  });
}
