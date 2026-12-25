import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, make, rail, loop, conflict, roads, step } from "../sim.ts";
test("station clearance and unsafe modifications", () => {
  assert.equal(rail(loop).error, "");
  for (const p of [
    [22, 3, 10],
    [0, 2, 16],
    [15, 30, 11],
  ]) {
    let a = structuredClone(loop);
    a[2] = p;
    assert.ok(rail(a).error);
  }
});
test("road removal and funds", () => {
  let s = fresh();
  let b = make(3, 0, 36);
  b.id = 3;
  s.items.push(b);
  assert.ok(!roads(s).linked(b));
  s.items.push(make(0, 0, 44));
  assert.ok(roads(s).linked(b));
  s.items.pop();
  assert.ok(!roads(s).linked(b));
  s.cash = 0;
  assert.match(conflict(s, make(4, 20, 0)), /預算/);
  assert.match(conflict(s, make(2, 0, 36)), /重疊/);
});
test("crowds, purchases, maintenance and closing", () => {
  let s = fresh(true),
    n = roads(s),
    peak = 0;
  for (let b of s.items) {
    assert.equal(conflict(s, b), "");
    if (b.k && b.k < 10) assert.ok(n.linked(b));
  }
  for (let i = 0; i < 1600; i++) {
    step(s, n);
    peak = Math.max(peak, s.people.length);
  }
  assert.ok(peak >= 100);
  assert.ok(s.items.filter((b) => b.k && b.k <= 7).every((b) => b.earned > 0));
  let b = s.items.find((b) => b.age >= 180);
  assert.ok(b);
  b.fix = 8;
  s.open = false;
  for (let i = 0; i < 700; i++) step(s, n);
  assert.equal(b.age, 0);
  assert.equal(s.people.length, 0);
  assert.ok(Math.abs(s.cash - 10000 - s.income + s.cost) < 0.0001);
});
test("disconnect during operation clears riders, blocks subsequent sales", () => {
  const s = fresh();
  const road = make(0, 0, 44),
    ride = make(3, 0, 36);
  road.id = 2;
  ride.id = 3;
  s.items.push(road, ride);
  s.open = true;
  const n = roads(s);
  for (let i = 0; i < 100 && !ride.clock; i++) step(s, n);
  assert.ok(ride.clock > 0);
  s.items.splice(1, 1);
  const revenue = s.income,
    cut = roads(s);
  for (let i = 0; i < 200; i++) step(s, cut);
  assert.equal(ride.clock, 0);
  assert.equal(s.income, revenue);
  assert.equal(s.people.length, 0);
});
test("coaster runs continuously at the station after edit", () => {
  let p = structuredClone(loop);
  p[2][1] += 1;
  let t = rail(p);
  assert.equal(t.error, "");
  assert.notEqual(t.time, rail(loop).time);
  let prev = t.curve.getPointAt(0);
  for (let ms = 1; ms <= Math.ceil(t.time * 100) + 1; ms++) {
    let next = t.curve.getPointAt(t.at(ms / 100));
    assert.ok(next.distanceTo(prev) < 0.18);
    prev = next;
  }
});
test("budget exemption does not bypass terrain or occupied land", () => {
  let s = fresh(false, true);
  s.cash = -5;
  const b = make(6, 0, 8);
  assert.equal(conflict(s, b), "");
  s.land["0,2"] = 2;
  assert.match(conflict(s, b), /整平/);
  assert.match(conflict(s, make(0, 0, 48)), /重疊/);
});
import { board, port, ridePhase } from "../sim.ts";
test("split exit required and departure follows rotated port", () => {
  for (let a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    const s = fresh(),
      ride = make(
        3,
        -Math.round(8 * Math.sin(a)),
        44 - Math.round(8 * Math.cos(a)),
        a,
      );
    ride.id = 2;
    ride.exitOffset = a === Math.PI * 1.5 ? -4 : 4;
    s.items.push(ride, make(0, 0, 44));
    assert.equal(roads(s).missing(ride), "出口未通");
    assert.equal(board(s, roads(s), ride), "出口未通");
    assert.equal(ride.clock, 0);
    const [x, z] = port(ride, true);
    s.items.push(make(0, x, z));
    assert.equal(roads(s).missing(ride), "");
  }
});
test("FIFO purchase, camera joins running cycle without restarting or double charge, exit position", () => {
  let s = fresh(true),
    n = roads(s),
    b = s.items.find((o) => o.k === 3);
  s.people = [1, 9].map((wait) => ({
    target: b.id,
    state: "queue",
    wait,
    money: 100,
    lane: 0,
    hunger: 0,
    tired: 0,
    happy: 75,
    visits: 0,
  }));
  assert.equal(board(s, n, b), "");
  assert.equal(s.people[1].seat, 0);
  assert.equal(s.income, b.price * 2);
  step(s, n);
  assert.equal(ridePhase(b), 0);
  assert.equal(stage(b), "上車中");
  const saved = b.clock;
  assert.equal(board(s, n, b), "");
  assert.equal(b.clock, saved);
  for (let i = 0; i < 26; i++) step(s, n);
  let t = ridePhase(b);
  assert.ok(t > 0);
  assert.equal(board(s, n, b), "");
  assert.equal(ridePhase(b), t);
  assert.equal(s.income, b.price * 2);
  s.open = false;
  while (b.clock) step(s, n);
  assert.deepEqual([s.people[0].x, s.people[0].z], port(b, true));
  assert.equal(ridePhase(b), 0);
});
import { splitSegment, trackShape } from "../sim.ts";
test("segment authoring keeps station fixed and progress continuous through a stop", () => {
  let b = make(1, 0, 0);
  assert.ok(!splitSegment(b, 1));
  assert.ok(splitSegment(b, 2));
  b.points[3][1] += 1;
  assert.equal(b.points.length, 10);
  let railEdited = rail(b.points);
  assert.equal(railEdited.error, "");
  const d = railEdited.curve.getLength();
  assert.ok(railEdited.at(0.1) * d < 0.03);
  assert.ok((1 - railEdited.at(railEdited.time - 0.1)) * d < 0.03);
  assert.ok(railEdited.maxSpeed <= 16);
  b.points[0][0] += 1;
  assert.ok(!trackShape(b.points, 0.5));
  assert.ok(!trackShape(loop, Number.NaN));
});
test("all six demo rides finish with the same operational clock when viewed", () => {
  let s = fresh(true),
    net = roads(s);
  s.open = false;
  for (let b of s.items.filter((b) => b.k > 0 && b.k <= 6)) {
    assert.equal(board(s, net, b), "");
    step(s, net);
    assert.ok(ridePhase(b) > 0);
    for (let i = 0; i < 220; i++) step(s, net);
    assert.equal(b.clock, 0);
    assert.equal(b.age, b.cycle);
  }
  assert.equal(s.income, 0);
});
import { passenger, stage, span, dwell } from "../station.ts";
test("each gondola reaches platform at boarding and exit, including last passenger", () => {
  const b = make(2, 0, 0);
  b.batch = 16;
  for (let seat = 0; seat < 16; seat++) {
    b.clock = span(b) - dwell(b) - (seat * b.cycle) / 16;
    assert.equal(passenger(b, seat).phase, "seated");
    const angle = (ridePhase(b) * 2 * Math.PI) / b.cycle;
    const offset = (((16 - seat) % 16) * Math.PI) / 8;
    assert.ok(Math.abs(Math.cos(angle + offset) - 1) < 1e-7);
    b.clock -= b.cycle;
    assert.equal(passenger(b, seat).phase, "exit");
    assert.equal(passenger(b, seat).progress, 0);
  }
});
test("close, disconnect, serialize and resume paid batches at each transfer phase", () => {
  for (const k of [1, 2, 3, 4, 5, 6]) {
    let s = fresh(true),
      b = s.items.find((o) => o.k === k);
    s.people = Array.from({ length: 3 }, (_, i) => ({
      x: 0,
      z: 0,
      target: b.id,
      state: "queue",
      wait: 5 + i,
      money: 100,
      lane: 0,
      hunger: 0,
      tired: 0,
      happy: 75,
      visits: 0,
    }));
    assert.equal(board(s, roads(s), b), "");
    const charge = s.income;
    s.open = false;
    const [x, z] = port(b);
    s.items = s.items.filter((o) => o.x !== x || o.z !== z);
    const phases = new Set();
    for (let j = 0; j < 520 && b.clock; j++) {
      const label = stage(b);
      if (!phases.has(label)) {
        phases.add(label);
        s = JSON.parse(JSON.stringify(s));
        b = s.items.find((o) => o.k === k);
        assert.equal(board(s, roads(s), b), "");
        assert.equal(s.income, charge);
      }
      step(s, roads(s));
    }
    assert.ok(phases.has("上車中") && phases.has("下車中"));
    assert.equal(b.clock, 0);
    assert.equal(s.income, b.price * 3);
    for (let j = 0; j < 400; j++) step(s, roads(s));
    assert.equal(s.people.length, 0);
  }
});
import { meter, summarize } from "../metrics.ts";
test("P95 uses real frames, slow samples are not clipped or dropped", () => {
  const periods = [...Array(18).fill(10), 40, 500];
  const result = summarize(periods, 98, 120);
  assert.equal(result.p95Ms, 40);
  assert.equal(result.worstMs, 500);
  assert.equal(result.fps, 27.78);
  const m = meter();
  m.begin();
  m.sample(1, 100, { speed: 1 }, () => ({}));
  m.sample(8000, 98, { speed: 1 }, () => ({}));
  m.sample(15001, 121, { speed: 1 }, () => ({}));
  assert.equal(m.result.minGuests, 98);
  assert.equal(m.result.maxGuests, 121);
  assert.equal(m.result.durationMs, 15000);
  m.begin();
  m.sample(123, 100, { speed: 1 }, () => ({}));
  assert.match(
    m.sample(234, 100, { speed: 2 }, () => ({})),
    /取消/,
  );
  assert.equal(m.result, null);
});
test("three reproducible 10-minute parks preserve accounting, seat uniqueness and close after repeated repairs", () => {
  const random = Math.random;
  try {
    for (const seed of [913, 3742, 55816]) {
      let state = seed;
      Math.random = () =>
        (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
      const s = fresh(true),
        net = roads(s);
      let peak = 0,
        repairs = 0,
        previousIncome = 0;
      for (let i = 0; i < 3000; i++) {
        for (const b of s.items) {
          if (b.age >= 180 && !b.fix) {
            s.cash -= 60;
            s.cost += 60;
            b.fix = 8;
            repairs++;
          }
        }
        step(s, net);
        peak = Math.max(peak, s.people.length);
        if (i % 10) continue;
        assert.ok(s.income >= previousIncome);
        previousIncome = s.income;
        const taken = new Set();
        for (const p of s.people) {
          assert.ok(
            Number.isFinite(p.x + p.z + p.money + p.happy) && p.money >= 0,
          );
          if (p.state !== "ride") continue;
          const id = p.target + "/" + p.seat;
          assert.ok(!taken.has(id));
          taken.add(id);
          const b = s.items.find((b) => b.id === p.target);
          assert.ok(b && b.clock > 0);
        }
        assert.ok(Math.abs(s.cash - (10000 + s.income - s.cost)) < 0.00001);
        assert.equal(
          s.income,
          s.items.reduce((v, b) => v + b.earned, 0),
        );
      }
      assert.ok(peak >= 100 && repairs > 0);
      s.open = false;
      const income = s.income;
      for (let j = 0; j < 900; j++) step(s, net);
      assert.equal(s.people.length, 0);
      assert.equal(s.income, income);
      console.log(JSON.stringify({ seed, peak, repairs, income }));
    }
  } finally {
    Math.random = random;
  }
});

test("all six LOD swaps retain every camera anchor, near mesh and physical finish", async () => {
  const { model, solid } = await import("../art.ts");
  for (let k = 1; k <= 6; k++) {
    const b = make(k, 0, 0),
      ride = model(b);
    assert.equal(
      ride.seats.length,
      b.cap ?? (await import("../sim.ts")).types[k][4],
    );
    ride.tick(ride.duration * 0.36);
    const anchors = () => {
      ride.root.updateMatrixWorld(true);
      return ride.seats.map((o) => o.matrixWorld.toArray());
    };
    const near = anchors(),
      models = [];
    ride.root.traverse((o) => {
      if (o.isMesh && o.material === solid) models.push(o);
    });
    const original = models.map((m) => m.geometry);
    const faces = () =>
      models.reduce((sum, m) => sum + m.geometry.index.count, 0);
    const count = faces();
    ride.detail(90);
    assert.ok(faces() < count);
    for (const m of models) {
      const a = m.geometry.attributes;
      assert.ok(a.finish.normalized);
      assert.equal(a.finish.count, a.position.count);
      assert.ok(a.position.array.every(Number.isFinite));
    }
    assert.deepEqual(anchors(), near);
    const distant = faces();
    ride.detail(46);
    assert.equal(faces(), distant);
    ride.detail(12);
    assert.ok(models.every((m, i) => m.geometry === original[i]));
    assert.deepEqual(anchors(), near);
  }
});
test("a service sign cannot displace the instanced kiosk structure", async () => {
  const { model, solid } = await import("../art.ts");
  for (let k of [7, 8]) {
    const g = model(make(k, 0, 0)).root.children[0];
    const meshes = g.children.filter((o) => o.isMesh);
    assert.ok(
      meshes.some((o) => o.material === solid && o.geometry.attributes.finish),
    );
    assert.ok(meshes.some((o) => o.material !== solid && o.position.z > 1.9));
  }
});
test("Cycles entrance contains independent secondary UVs and an actual 1024 square lightmap", async () => {
  const { readFileSync } = await import("node:fs");
  const model = readFileSync(new URL("../public/arc.glb", import.meta.url));
  const gltf = JSON.parse(
    model.subarray(20, 20 + model.readUInt32LE(12)).toString(),
  );
  for (const mesh of gltf.meshes)
    for (const p of mesh.primitives) {
      const { POSITION, TEXCOORD_0, TEXCOORD_1 } = p.attributes;
      assert.ok(Number.isInteger(TEXCOORD_0) && Number.isInteger(TEXCOORD_1));
      assert.notEqual(TEXCOORD_0, TEXCOORD_1);
      assert.equal(
        gltf.accessors[POSITION].count,
        gltf.accessors[TEXCOORD_1].count,
      );
    }
  const map = readFileSync(new URL("../public/gi.png", import.meta.url));
  assert.deepEqual([map.readUInt32BE(16), map.readUInt32BE(20)], [1024, 1024]);
});
