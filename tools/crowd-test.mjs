// Broad failure detectors. A faster algorithm may produce different valid paths.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { avenue } from "./avenue.mjs";
import { windowStats } from "./flow-window.mjs";
import { longStats } from "./flow-long.mjs";
const saves = "docs/crowd-scenes";
test("original zero-queue line disperses on both sides of the main road", async () => {
  const file = saves + "/park52.json",
    s = JSON.parse(readFileSync(file));
  assert.equal(s.people.length, 52);
  assert.equal(s.people.filter((p) => p.state === "queue").length, 0);
  const [r] = await avenue(".", file);
  assert.equal(r.start.line, true);
  assert.ok(
    r.four.left > 0 && r.four.right > 0 && r.longest < 5 && r.through >= 50,
    JSON.stringify(r),
  );
});
test("park and plaza at 52, 100 and 155 admit visitors, cross, serve and stay on pavement", async () => {
  const rows = windowStats(saves);
  assert.equal(rows.length, 6);
  for (const kind of ["park", "square"])
    for (const n of [52, 100, 155]) {
      const r = rows.find((o) => o.kind === kind && o.n === n);
      const msg = JSON.stringify(r);
      assert.equal(
        JSON.parse(readFileSync(saves + "/" + kind + n + ".json")).people
          .length,
        n,
      );
      assert.equal(r.off, 0, msg);
      assert.equal(r.teleports, 0, msg);
      assert.ok(
        r.end >= n && r.north && r.south && r.crossings && r.unique >= 30,
        msg,
      );
      assert.ok(
        r.tests > 0 &&
          r.stuck / r.tests < 0.005 &&
          r.close / r.total < 0.01 &&
          r.maxSeconds < 5,
        msg,
      );
      assert.ok(
        r.queueMax > 0 &&
          r.services.slice(1, 7).some(Boolean) &&
          r.services.slice(7, 10).some(Boolean),
        msg,
      );
    }
});
test("sustained crowd pressure recovers and every guest can leave", async () => {
  const rows = longStats();
  assert.equal(rows.length, 3);
  for (const r of rows) {
    assert.ok(
      r.peak === 155 &&
        r.remaining === 0 &&
        r.completed > 300 &&
        r.maxDelay < 15 &&
        r.slow / r.checks < 0.005,
      JSON.stringify(r),
    );
  }
});
test("device comparison rejects incomplete, inconsistent or mixed-quality captures", async () => {
  const { devicePair } = await import("./crowd-report.mjs");
  const a = {
    quality: "省電",
    width: 844,
    height: 390,
    phase: 0,
    buildings: 125,
    mode: "管理",
    speed: 1,
    minGuests: 100,
    maxGuests: 155,
    frames: 300,
    durationMs: 15000,
    intervalsMs: Array(300).fill(50),
    p95Ms: 50,
    fps: 20,
  };
  assert.equal(devicePair(a, { ...a })[0].fps, 20);
  for (const patch of [
    { quality: "高" },
    { speed: 2 },
    { minGuests: 90 },
    { p95Ms: 10 },
    { frames: 270 },
    { durationMs: 14999 },
  ])
    assert.throws(() => devicePair(a, { ...a, ...patch }));
});
