import { resolve } from "node:path";
import { performance } from "node:perf_hooks";
import { make } from "../sim.ts";
const { model } = await import(resolve(process.argv[2], "art.ts"));
const b = make(5, 0, 0),
  v = model(b);
b.batch = 12;
b.clock = 33;
v.tick(0);
const moving = [];
v.root.traverse((o) => {
  if (o.isInstancedMesh) moving.push(o);
});
const costs = [];
for (const distance of [3, 80]) {
  v.detail(distance);
  const groups = {};
  v.root.traverse((m) => {
    if (!m.isMesh) return;
    const name =
      m.name
        .split("-")
        .slice(0, m.name.startsWith("carriage") ? 1 : 3)
        .join("-") || "station";
    const g = m.geometry,
      n = m.count ?? 1;
    const a = (groups[name] ??= {
      triangles: 0,
      points: 0,
      bytes: 0,
      calls: 0,
    });
    a.calls++;
    a.triangles += (g.index.count / 3) * n;
    a.points += g.attributes.position.count * n;
    a.bytes +=
      g.index.array.byteLength +
      Object.values(g.attributes).reduce((s, a) => s + a.array.byteLength, 0);
  });
  costs.push({ distance, groups });
}
const timings = [];
for (const phase of ["idle", "running", "gate"]) {
  const ms = [];
  let uploads = 0;
  for (let j = 0; j < 8; j++) {
    const version = moving.map((m) => m.instanceMatrix.version);
    const start = performance.now();
    for (let i = 0; i < 1200; i++) {
      b.clock =
        phase === "gate"
          ? 30.32 - (i % 20) * 0.016
          : phase === "idle"
            ? 32
            : 30 - (i + 1) / 60;
      v.tick(phase === "running" ? (i + 1) / 60 : 0);
    }
    ms.push(performance.now() - start);
    uploads = moving.reduce(
      (s, m, i) => s + m.instanceMatrix.version - version[i],
      0,
    );
  }
  timings.push({
    phase,
    uploads,
    ms,
    median: ms.slice(1).sort((a, b) => a - b)[3],
  });
}
console.log(JSON.stringify({ costs, timings }, null, 2));
