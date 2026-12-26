import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3 as V } from "three";
import {
  radius,
  design,
  profile,
  survey,
  fitting,
  smoothTrack,
  rating,
} from "../flight.ts";
import {
  configure,
  approveRisk,
  startTrial,
  board,
  fresh,
  make,
  roads,
  step,
  types,
  conflict,
} from "../sim.ts";

test("3D circumradius separates a straight, a short chord, a vertical crest and a circular bend", () => {
  const a = new V(),
    b = new V(0.01, 0.01, 0.01),
    c = new V(1, 1, 1);
  assert.equal(radius(a, b, c), Infinity);
  assert.ok(Number.isNaN(radius(a, a, c)));
  for (const r of [1.9, 2, 10, 80])
    for (const angle of [0.003, 0.1, 0.5]) {
      const p = (t) =>
        new V(r * Math.cos(t), 0, r * Math.sin(t)).applyAxisAngle(
          new V(1, 0, 0),
          1.13,
        );
      assert.ok(Math.abs(radius(p(-angle), p(0), p(angle)) - r) < 1e-5);
    }
});
test("segment 15: uneven inline splits avoid Hermite reversal without silencing genuine hazards", () => {
  for (const k of [0.04, 0.08, 0.12, 0.18, 0.24, 0.32]) {
    const a = design(3);
    a.splice(
      15,
      0,
      a[14].map((v, j) => v + k * (a[15][j] - v)),
    );
    a[15][4] = 1; // match the measured chain-assisted repro, never interpolate a drive enum
    const f = profile(a);
    assert.equal(f.error, "");
    assert.equal(f.risk, null);
    assert.ok(f.curve.getPoint(0).distanceTo(f.curve.getPoint(1)) < 1e-8);
    assert.ok(f.diagnostics.every((d) => d.gap / d.ds > 0.95));
  }
  const n = design(3);
  n[15] = [...n[14]];
  assert.match(profile(n).error, /重疊/);
});
test("four presets fit empty land, boundary and demo without moving the station", () => {
  for (const [x, z] of [
    [0, 20],
    [44, -40],
    [-24, -36],
  ]) {
    const s = fresh(x < 0),
      b = s.items.find((o) => o.k === 1) ?? make(1, x, z),
      before = JSON.stringify(s);
    for (let i = 0; i < 4; i++) {
      const { points } = fitting(s, b, types, i),
        f = profile(points);
      assert.equal(f.error, "");
      assert.equal(survey(s, { ...b, points }, types).error, "");
      assert.ok((f.risk?.severity ?? 0) < 30);
      assert.deepEqual(points.slice(0, 2), design(i).slice(0, 2));
      assert.deepEqual(smoothTrack(points).slice(0, 2), points.slice(0, 2));
    }
    assert.equal(JSON.stringify(s), before);
  }
  const b = make(1, 55, 52);
  b.points = design(0);
  assert.ok(conflict(fresh(), b));
});
function setup(nodes) {
  const s = fresh(),
    b = make(1, 0, 20),
    d = make(0, 0, 44);
  s.items.push(d, b);
  d.id = s.next++;
  b.id = s.next++;
  b.points = nodes;
  configure(s, b);
  b.cycle = profile(nodes).time;
  assert.equal(conflict(s, b), "");
  return { s, b, net: roads(s) };
}
test("dummy trials distinguish a transient high-g completion, stall, impact and release without charging or opening", () => {
  const a = design(0);
  for (const p of a.slice(2)) p[4] = 0;
  const c = design(3);
  for (const p of c.slice(2)) p[1] = 3;
  const d = design(1);
  d[5][4] = 0;
  const stop = design(0);
  stop[4][1] = 13;
  for (const [n, kind] of [
    [a, "失速"],
    [c, "撞擊"],
    [d, "脫軌"],
    [stop, undefined],
  ]) {
    const { s, b, net } = setup(n);
    assert.equal(approveRisk(b), false);
    assert.ok(startTrial(b));
    for (let i = 0; i < 1200 && b.test; i++) step(s, net);
    assert.equal(b.lastIncident?.kind, kind);
    if (kind) assert.equal(b.lastIncident.loss, 0);
    else {
      assert.match(b.trialReport, /全程到站/);
      assert.ok(b.hazard.severity >= 30);
    }
    assert.equal(b.ready, false);
    assert.ok(board(s, net, b));
    assert.equal(s.income, 0);
    assert.equal(approveRisk(b), true);
  }
  assert.ok(profile(d).maxSpeed > profile(design(1)).maxSpeed);
});
test("two dispatch seeds cannot override sustained overload, paid evacuation or resume accounting", () => {
  const prev = Math.random;
  try {
    for (const key of [10, 11]) {
      let seed = key;
      Math.random = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      const n = design(1);
      n[5][4] = 0;
      const { s, b, net } = setup(n);
      b.tested = true;
      assert.ok(approveRisk(b));
      s.open = true;
      for (let i = 0; i < 240 && !b.incident && !b.reactions; i++) step(s, net);
      assert.equal(b.incident.kind, "脫軌");
      assert.equal(b.incident.loss, 0);
      for (let i = 0; i < 120 && !b.incident.settled; i++) step(s, net);
      assert.ok(b.incident.hit > 0 && b.incident.stopped > b.incident.hit);
      assert.equal(b.incident.injured, 8);
      assert.equal(
        s.people.filter((p) => p.injured).length,
        b.incident.injured,
      );
      assert.ok(s.reputation < 100);
      const copy = JSON.parse(JSON.stringify(s)),
        r = copy.items.at(-1),
        network = roads(copy),
        rep = copy.reputation;
      for (let i = 0; i < 52; i++) step(copy, network);
      assert.equal(copy.reputation, rep);
      assert.ok(Math.abs(copy.cash - (s.cash - 52 * 0.36 * 0.2)) < 0.001);
      assert.equal(r.clock, 0);
      assert.equal(r.ready, false);
      assert.ok(!copy.people.some((p) => p.state === "ride"));
      assert.equal(r.lastIncident.loss, b.incident.loss);
    }
  } finally {
    Math.random = prev;
  }
});
