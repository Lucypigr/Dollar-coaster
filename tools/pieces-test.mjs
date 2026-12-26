import { test } from "node:test";
import assert from "node:assert/strict";
import { appendPiece, connect, pieceError, presets } from "../pieces.ts";
import {
  design,
  fitting,
  profile,
  station,
  survey,
  validNodes,
} from "../flight.ts";
import {
  configure,
  resumeTrack,
  fresh,
  make,
  ridePhase,
  roads,
  startTrial,
  step,
  types,
} from "../sim.ts";

test("pieces preview no mutations, preserve platform, close safely and carry the selected drive", () => {
  const original = structuredClone(station);
  for (const [name, options] of Object.entries(presets)) {
    const preview = appendPiece(station, name, options);
    assert.deepEqual(station, original);
    assert.equal(preview[2][4], options[4]);
    assert.equal(pieceError(preview), "");
    const nodes = connect(preview);
    assert.deepEqual(nodes.slice(0, preview.length), preview);
    assert.ok(validNodes(nodes));
    const f = profile(nodes),
      b = make(1, 0, 20);
    b.points = nodes;
    const l = survey(fresh(), b, types);
    assert.equal(l.error, "");
    assert.equal(f.error, "");
    assert.equal(l.risk, null, name);
    assert.equal(f.risk, null, name);
  }
  assert.equal(connect(station), null);
  assert.match(
    pieceError(appendPiece(station, "提升", [14, 0, 41, 0, 1])),
    /高度/,
  );
  assert.match(pieceError(Array(161).fill(station[0])), /160/);
});
test("rotated presets keep their station and reject an outward platform beyond land", () => {
  for (const [x, z] of [
    [0, 0],
    [-44, -28],
    [44, -40],
  ])
    for (let j = 0; j < 4; j++) {
      const s = fresh(),
        b = make(1, x, z);
      b.a = (j * Math.PI) / 2;
      for (let i = 0; i < 4; i++) {
        const copy = structuredClone(b),
          o = fitting(s, b, types, i);
        assert.deepEqual(b, copy);
        const layout = survey(s, { ...b, points: o.points }, types);
        if ((x === -44 && j === 3) || (x === 44 && j === 1)) {
          assert.match(layout.error, /車站/);
          assert.match(o.note, /無法/);
        } else assert.equal(layout.error, "");
      }
    }
});
test("coasting obeys gravity and drag even above powered acceleration, brakes reduce speed", () => {
  const f = profile(design(1));
  let descent = 0,
    uphill = 0,
    braking = 0;
  f.samples.forEach((s, i) => {
    const q = f.samples[(i + 1) % f.samples.length],
      ds = s.p.distanceTo(q.p);
    const natural =
      (-9.81 * (q.p.y - s.p.y)) / ds - 0.21 - 0.002 * s.speed ** 2;
    if (s.drive === 0 && s.speed > 2) {
      assert.ok(s.longitudinal <= natural + 1e-6);
      if (s.longitudinal > 4.1) {
        descent++;
        assert.ok(Math.abs(s.longitudinal - natural) < 1e-6);
      }
      if (q.p.y > s.p.y && q.speed < s.speed) uphill++;
    }
    if (s.drive === 3 && s.speed > q.speed) braking++;
    assert.ok(Number.isFinite(s.normal + s.lateral));
  });
  assert.ok(descent && uphill && braking);
  assert.ok(f.airtime > 0 && f.fear > profile(design(0)).fear);
});
test("stall rolls back on the same curve and the catch holds across a save", () => {
  const b = make(1, 0, 20),
    s = fresh();
  b.id = s.next++;
  s.items.push(b);
  b.points = design(0);
  for (const p of b.points.slice(2)) p[4] = 0;
  const f = profile(b.points);
  b.cycle = f.time;
  configure(s, b);
  const net = roads(s);
  assert.ok(startTrial(b));
  for (let i = 0; i < 180 && !b.incident; i++) step(s, net);
  assert.equal(b.incident.kind, "失速");
  const initial = f.at(ridePhase(b));
  for (let i = 0; i < 9; i++) step(s, net);
  const held = f.at(ridePhase(b));
  assert.ok(initial > held && (initial - held) * f.length <= 2.1);
  assert.equal(ridePhase(structuredClone(b), 0.8), ridePhase(b));
});
test("0.5.1 emergency stop stays on its recorded car and sample when a new survey predicts derailment", () => {
  const s = fresh(),
    b = make(1, 0, 20);
  s.items.push(b);
  b.id = s.next++;
  b.points = design(0);
  b.points[4][1] = 14;
  b.cycle = profile(b.points).time;
  b.test = b.cycle - 9.455089700960981;
  // Captured with the 65d4283 profile. The old format stored the sample only on hazard.
  b.hazard = { kind: "急停", severity: 48, index: 108 };
  b.incident = {
    kind: "急停",
    elapsed: 1,
    time: 9.455089700960981,
    trial: true,
    injured: 0,
    loss: 0,
    segment: 5,
    speed: 12.266972436971388,
  };
  resumeTrack(s, b);
  assert.equal(b.hazard.kind, "脫軌");
  assert.equal(b.incident.kind, "急停");
  assert.equal(b.incident.index, 108);
  const copy = structuredClone(b);
  resumeTrack(s, copy);
  assert.deepEqual(copy.incident, b.incident);
  copy.incident.index = 9999;
  assert.throws(() => resumeTrack(s, copy));
  const net = roads(s);
  for (let i = 0; i < 20; i++) step(s, net);
  assert.equal(b.lastIncident.kind, "急停");
  assert.equal(b.lastIncident.loss, 0);
  assert.equal(b.ready, false);
});
