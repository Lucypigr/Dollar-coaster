import { audit } from "./platform-audit.mjs";
import { types } from "../sim.ts";

const partial = process.argv.includes("--partial");
for (const k of [14, 16, 17, 19, 21, 22]) {
  const capacity = types[k][4];
  for (
    let n = partial ? 1 : capacity;
    n <= (partial ? capacity - 1 : capacity);
    n++
  )
    for (const x of [-4, 0, 4]) {
      const result = audit(k, x, n);
      console.log(JSON.stringify(partial ? { n, ...result } : result));
      if (result.intrusions || result.overlaps || result.peakStep >= 0.18)
        process.exitCode = 1;
    }
}
