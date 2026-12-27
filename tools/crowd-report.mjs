// Compare machine observations. A changed frame is a review trigger, never
// evidence on its own that the revised art or movement is worse.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { summarize } from "../metrics.ts";
const read = (file) => JSON.parse(readFileSync(file));
export function devicePair(a, b) {
  for (const key of [
    "quality",
    "width",
    "height",
    "mode",
    "speed",
    "phase",
    "buildings",
  ]) {
    assert.notEqual(a[key], undefined, key);
    assert.equal(a[key], b[key], key);
  }
  for (const v of [a, b]) {
    assert.ok(
      v.minGuests >= 100 &&
        v.maxGuests >= v.minGuests &&
        v.speed === 1 &&
        v.durationMs >= 15000,
    );
    assert.equal(v.intervalsMs.length, v.frames);
    const actual = summarize(v.intervalsMs, v.minGuests, v.maxGuests);
    assert.ok(Math.abs(v.p95Ms - actual.p95Ms) < 0.02);
    assert.ok(
      Math.abs(v.durationMs - actual.durationMs) <= v.frames * 0.005 + 0.02,
    );
    assert.ok(Math.abs(v.fps - (1000 * v.frames) / v.durationMs) < 0.02);
  }
  return [a, b].map(({ version, fps, p95Ms, minGuests, maxGuests }) => ({
    version,
    fps,
    p95Ms,
    minGuests,
    maxGuests,
  }));
}
if (import.meta.main) {
  const [folder, before, after] = process.argv.slice(2);
  for (const n of [52, 100, 155]) {
    const path = (v) => join(folder, v + "-park" + n);
    const frames = ["before", "after"].map((v) => {
      const rows = read(path(v) + ".json");
      assert.ok(
        rows.length >= 5 &&
          rows.every(
            (r) =>
              r.people === n && r.error === 0 && r.calls > 0 && r.triangles > 0,
          ),
      );
      const { fps, p95Ms } = summarize(
        rows.map((r) => r.ms),
        n,
        n,
      );
      return {
        v,
        fps,
        p95Ms,
        calls: rows[0].calls,
        triangles: rows[0].triangles,
      };
    });
    const unchanged = readFileSync(path("before") + ".jpg").equals(
      readFileSync(path("after") + ".jpg"),
    );
    console.log(JSON.stringify({ n, frames, unchanged }));
  }
  if (before || after)
    console.log(JSON.stringify(devicePair(read(before), read(after))));
}
