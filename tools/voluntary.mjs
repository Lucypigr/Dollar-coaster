import { fresh, make, roads, step, types, conflict } from "../sim.ts";
import { audit } from "./platform-audit.mjs";
import assert from "node:assert/strict";
import { writeFileSync, readFileSync } from "node:fs";

const rows = [];
const check = process.argv[2] === "--check";
function run(initial) {
  let seed = initial;
  const s = fresh(false, true);
  function put(k, x, z, a = 0) {
    const b = make(k, x, z, a);
    assert.equal(conflict(s, b), "");
    b.id = s.next++;
    s.items.push(b);
    return b;
  }
  for (let z = 44; z >= -64; z -= 4) put(0, 0, z);
  const rides = [14, 19, 16, 21, 17, 22].map((k, i) => {
    const d = i % 2 ? -1 : 1;
    return put(
      k,
      d * (types[k][1] * 2 + 2),
      24 - Math.floor(i / 2) * 32,
      (-d * Math.PI) / 2,
    );
  });
  const net = roads(s);
  s.open = true;
  const old = Math.random;
  try {
    Math.random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
    const served = new Set();
    for (let tick = 0; tick < 1200; tick++) {
      const sales = rides.map((b) => b.earned);
      step(s, net);
      for (const [i, b] of rides.entries()) {
        const paid = b.earned - sales[i];
        if (!paid) continue;
        const queue = s.people
          .filter((p) => p.target === b.id && p.state === "ride")
          .sort((a, b) => a.seat - b.seat);
        assert.equal(queue.length, b.batch);
        assert.equal(paid, b.batch * b.price);
        assert(
          queue.every(
            (p, j) => p.seat === j && p.uid && Number.isFinite(p.x + p.z),
          ),
        );
        served.add(b.k);
        // Render object construction must not alter later simulation choices.
        const saved = seed;
        const result = audit(b.k, b.exitOffset, b.batch, { ride: b, queue });
        seed = saved;
        const row = { seed: initial, tick, n: b.batch, paid, ...result };
        rows.push(row);
        console.log(JSON.stringify(row));
        assert.equal(result.intrusions, 0);
        assert(result.peakStep < 0.18);
        if (
          initial === 83 &&
          tick === 577 &&
          b.k === 14 &&
          !check &&
          process.argv[2]
        )
          writeFileSync(process.argv[2], JSON.stringify(s));
      }
    }
    assert.equal(served.size, rides.length);
  } finally {
    Math.random = old;
  }
}
for (const seed of [83, 913, 3742]) run(seed);

if (check) {
  const baseline = readFileSync(
    new URL("../docs/evidence/v062/flow/current.log", import.meta.url),
    "utf8",
  )
    .trim()
    .split("\n")
    .map(JSON.parse);
  const sales = ({ seed, tick, k, n, paid }) => [seed, tick, k, n, paid];
  assert.deepEqual(rows.map(sales), baseline.map(sales));
  // Review the paired baselines when intentionally changing AI or ticket rules.
  const totals = rows.reduce(
    (a, r) => {
      a.riders += r.n;
      a.paid += r.paid;
      a.samples += r.samples;
      a.close += r.overlaps;
      a.affected += Number(r.overlaps > 0);
      a.exit += r.close.leaving;
      return a;
    },
    { riders: 0, paid: 0, samples: 0, close: 0, affected: 0, exit: 0 },
  );
  console.log("Voluntary departures", rows.length, JSON.stringify(totals));
  assert.equal(rows.length, 94);
  assert.equal(totals.riders, 531);
  assert.equal(totals.paid, 6873);
  assert.equal(totals.samples, 287022);
  assert.equal(totals.exit, 0);
  assert.equal(totals.close, 0);
  assert.equal(totals.affected, 0);
  assert(rows.every((r) => !r.close.boarding));
}
