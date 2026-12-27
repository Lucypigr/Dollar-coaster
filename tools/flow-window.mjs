// Run this identical script against the two checkouts and the same 0.5.6 v1 snapshots.
import { readFileSync } from "node:fs";
import { step, roads, key, types } from "../sim.ts";
export function windowStats(dir) {
  const prior = Math.random,
    rows = [];
  try {
    for (const kind of ["park", "square"])
      for (const n of [52, 100, 155]) {
        const s = JSON.parse(readFileSync(dir + "/" + kind + n + ".json")),
          net = roads(s);
        let seed = 71;
        Math.random = () =>
          (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
        const history = new Map(),
          times = [],
          seen = new Set(),
          services = Array(types.length).fill(0),
          gates = new Map();
        let tests = 0,
          stuck = 0,
          close = 0,
          total = 0,
          north = 0,
          south = 0,
          max = 0,
          maxLine = 0,
          same = 0,
          crossings = 0,
          off = 0,
          teleports = 0,
          queueMax = 0,
          maxSeconds = 0;
        for (let tick = 0; tick < 300; tick++) {
          const t = performance.now();
          step(s, net);
          times.push(performance.now() - t);
          let east = 0,
            west = 0;
          const street = s.people.filter((p) => p.state !== "ride"),
            queues = new Map();
          for (const p of s.people) {
            const a = history.get(p) || [],
              last = a.at(-1),
              walk = p.state === "walk" && !p.pause;
            if (p.state === "queue") {
              queues.set(p.target, 1 + (queues.get(p.target) || 0));
              queueMax = Math.max(queueMax, queues.get(p.target));
            }
            if (last && p.visits > last.visits)
              services[s.items.find((b) => b.id === p.last)?.k || 0]++;
            if (p.state !== "ride") {
              total++;
              if (!net.reach.has(key(p.x, p.z))) off++;
              const near = street.some(
                (q) =>
                  p !== q && (q.x - p.x) ** 2 + (q.z - p.z) ** 2 < 0.48 ** 2,
              );
              if (near) close++;
              const count = near ? (gates.get(p) || 0) + 1 : 0;
              gates.set(p, count);
              maxSeconds = Math.max(maxSeconds, count * 0.2);
            } else gates.delete(p);
            if (walk) {
              if (last?.walk) {
                if (Math.hypot(last.x - p.x, last.z - p.z) > 1) teleports++;
                if (Math.abs(p.x) < 2) {
                  if (p.z <= 30 && last.z > 30) {
                    north++;
                    seen.add(p);
                  }
                  if (p.z > 30 && last.z <= 30) south++;
                }
                if (Math.abs(p.z - 32) < 2 && p.x * last.x < 0) crossings++;
              }
              if (a.length === 25 && a.every((v) => v.walk)) {
                tests++;
                if (Math.hypot(a[0].x - p.x, a[0].z - p.z) < 0.5) stuck++;
              }
              if (p.z > 34 && p.z < 46 && Math.abs(p.x) < 2) {
                if (p.x < 0) west++;
                else east++;
              }
            }
            a.push({ x: p.x, z: p.z, walk, visits: p.visits });
            if (a.length > 25) a.shift();
            history.set(p, a);
          }
          max = Math.max(max, street.length);
          maxLine = Math.max(maxLine, west, east);
          same += Math.max(west, east);
        }
        times.sort((a, b) => a - b);
        rows.push({
          kind,
          n,
          end: s.people.length,
          max,
          maxLine,
          meanLine: same / 300,
          north,
          south,
          unique: seen.size,
          crossings,
          close,
          total,
          maxSeconds,
          stuck,
          tests,
          teleports,
          off,
          queueMax,
          services,
          p50: times[150],
          p95: times[285],
        });
      }

    return rows;
  } finally {
    Math.random = prior;
  }
}
if (import.meta.main)
  for (const row of windowStats(process.argv[2]))
    console.log(JSON.stringify(row));
