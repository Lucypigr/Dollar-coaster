// Warm both code paths and alternate their order to compare park reconstruction work.
import { resolve } from "node:path";
const variants = [];
for (const dir of [process.argv[2], "."]) {
  const { model } = await import(resolve(dir, "art.ts"));
  const { make } = await import(resolve(dir, "sim.ts"));
  variants.push(() =>
    Array.from({ length: 6 }, (_, i) => model(make(i + 1, 0, 0))),
  );
}
const rows = [];
for (const id of [0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0]) {
  global.gc();
  const start = performance.now();
  const views = variants[id]();
  rows.push({
    candidate: !!id,
    ms: performance.now() - start,
    rides: views.length,
  });
}
console.log(JSON.stringify(rows, null, 2));
