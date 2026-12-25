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

test("lofted sections have outward normals, closed ends and a lighter distant silhouette", async () => {
  const { loft, distantLoft } = await import("../loft.ts");
  const g = loft(
    Array.from({ length: 9 }, (_, x) => [x, 0, 1, 0.5]),
    16,
  );
  const far = distantLoft(g);
  assert.ok(far.index.count < g.index.count);
  for (const geo of [g, far]) {
    geo.computeBoundingBox();
    assert.equal(geo.boundingBox.min.x, 0);
    assert.equal(geo.boundingBox.max.x, 8);
    const { position, normal } = geo.attributes;
    const edges = new Map();
    for (let i = 0; i < geo.index.count; i += 3)
      for (let j = 0; j < 3; j++) {
        const u = geo.index.getX(i + j),
          v = geo.index.getX(i + ((j + 1) % 3));
        const key = Math.min(u, v) + ":" + Math.max(u, v);
        edges.set(key, (edges.get(key) ?? 0) + (u < v ? 1 : -1));
        if (position.getX(u) === 4)
          assert.ok(
            normal.getY(u) * position.getY(u) +
              normal.getZ(u) * position.getZ(u) >
              0.35,
          );
      }
    assert.ok([...edges.values()].every((v) => v === 0));
  }
});
test("passenger hip stays anchored, legs straddle a mount and seated LOD clears the floor", async () => {
  const { createCrowd } = await import("../crowd.ts");
  const { Scene, Object3D, Vector3, Matrix4, Box3 } = await import("three");
  const scene = new Scene(),
    crowd = createCrowd(scene),
    actor = new Object3D();
  const pose = (horse, far) => {
    crowd.reset();
    crowd.draw(
      actor,
      1,
      "ride",
      0,
      new Vector3(0, 0, far ? 80 : 1),
      true,
      1,
      horse,
    );
    crowd.finish();
    return scene.children
      .filter((m) => m.visible)
      .map((m) => {
        const box = new Box3(),
          matrix = new Matrix4();
        m.geometry.computeBoundingBox();
        for (let j = 0; j < m.count; j++) {
          m.getMatrixAt(j, matrix);
          box.union(m.geometry.boundingBox.clone().applyMatrix4(matrix));
        }
        return box;
      });
  };
  const chair = pose(false, false),
    mounted = pose(true, false);
  assert.equal(mounted.length, 4);
  assert.deepEqual(chair[0], mounted[0]);
  assert.ok(mounted[3].max.x > chair[3].max.x + 0.09);
  const distant = pose(true, true),
    resting = pose(false, true);
  assert.equal(distant.length, 1);
  assert.equal(resting.length, 1);
  assert.ok(distant[0].min.y > -0.65 && resting[0].min.y > -0.5);
  assert.ok(distant[0].max.x > resting[0].max.x + 0.06);
});

test("Laurel gallopers clear the platform through the cycle and support poles remain behind the seat", async () => {
  const { model, solid } = await import("../art.ts");
  const { Box3, Vector3 } = await import("three");
  const ride = model(make(3, 0, 0));
  for (const distance of [10, 80]) {
    ride.detail(distance);
    const bounds = ride.seats.map((seat, index) => {
      const horse = seat.parent;
      const sculpture = ride.root.getObjectByName("carriage-" + (index % 5));
      const fitting = ride.root.getObjectByName("rotor-frame");
      assert.equal(fitting.material, solid);
      const post = new Box3(),
        point = new Vector3(),
        positions = fitting.geometry.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        point.fromBufferAttribute(positions, i);
        if (point.y < 1) post.expandByPoint(point);
      }
      assert.ok(!post.isEmpty());
      assert.ok(post.max.x < seat.position.x - 0.28);
      sculpture.geometry.computeBoundingBox();
      return { horse, foot: sculpture.geometry.boundingBox.min.y };
    });
    for (let i = 0; i < 360; i++) {
      ride.tick((ride.duration * i) / 360);
      for (const { horse, foot } of bounds)
        assert.ok(horse.position.y + foot > 0.755);
    }
  }
});

test("Laurel and Tide overhead beams reach from the hub to each moving support", async () => {
  const { model, solid } = await import("../art.ts");
  for (const k of [3, 5]) {
    const ride = model(make(k, 0, 0));
    for (const distance of [10, 80]) {
      ride.detail(distance);
      for (const eye of ride.seats) {
        const frame = k === 3 ? eye.parent.parent : eye.parent.parent.parent;
        const beam = ride.root.getObjectByName("rotor-frame");
        assert.ok(beam, "the arm must rotate in its seat frame");
        assert.equal(beam.material, solid);
        assert.equal(beam.parent, frame.parent);
        const points = beam.geometry.attributes.position;
        let hub = false,
          tip = false;
        for (let i = 0; i < points.count; i++) {
          const x = points.getX(i),
            y = points.getY(i),
            z = points.getZ(i);
          if (y < (k === 3 ? 4 : 8)) continue;
          if (Math.hypot(x, z) < 0.16) hub = true;
          if (
            Math.hypot(x - (k === 3 ? -0.476 : 0), z - (k === 3 ? 3.5 : 3.88)) <
            0.16
          )
            tip = true;
        }
        assert.ok(hub && tip, "disconnected carousel support");
      }
    }
  }
});

test("instanced supports, swinging cables and cars follow every seat across a complete cycle", async () => {
  const { model } = await import("../art.ts");
  const { Matrix4 } = await import("three");
  for (const k of [3, 5]) {
    const ride = model(make(k, 9, 21)),
      frame = ride.root.getObjectByName("rotor-frame");
    assert.equal(frame.count, ride.seats.length);
    let calls = 0;
    ride.root.traverse((o) => {
      if (o.isMesh) calls++;
    });
    assert.ok(calls <= (k === 3 ? 13 : 8));
    const actual = new Matrix4();
    function matches(mesh, i, anchor) {
      mesh.getMatrixAt(i, actual);
      actual.premultiply(mesh.parent.matrixWorld);
      const e = anchor.matrixWorld.elements;
      assert.ok(actual.elements.every((x, j) => Math.abs(x - e[j]) < 0.00001));
    }
    for (let t = 0; t <= 120; t++) {
      ride.detail(t % 2 ? 10 : 90);
      ride.tick((t * ride.duration) / 120);
      ride.root.updateMatrixWorld(true);
      ride.seats.forEach((eye, i) => {
        const carriage = eye.parent,
          arm = k === 3 ? carriage : carriage.parent;
        matches(frame, i, arm.parent);
        if (k === 5) matches(ride.root.getObjectByName("suspension"), i, arm);
        if (k === 5)
          matches(ride.root.getObjectByName("tide-chairs"), i, carriage);
        else
          matches(
            ride.root.getObjectByName("carriage-" + (i % 5)),
            Math.floor(i / 5),
            carriage,
          );
      });
    }
  }
});

test("coaster tread geometry follows both rails over the loop, including the station seam", async () => {
  const { model } = await import("../art.ts");
  const { Matrix4, Vector3, Color } = await import("three");
  const b = make(1, 0, 0),
    track = rail(b.points, b.bend),
    ride = model(b);
  const pair = ride.root.getObjectByName("rail-carriers"),
    matrix = new Matrix4();
  assert.equal(pair.count, 8);
  const tire = new Color(0x27323c);
  for (const distance of [5, 85]) {
    ride.detail(distance);
    const { position, color } = pair.geometry.attributes;
    for (const side of [-1, 1]) {
      const tread = [];
      for (let i = 0; i < position.count; i++) {
        const v = new Vector3().fromBufferAttribute(position, i);
        if (
          Math.abs(v.x * side - 0.65) < 0.09 &&
          Math.abs(color.getX(i) - tire.r) < 1e-6
        )
          tread.push(v);
      }
      assert.ok(tread.length > 10);
      const bottom = Math.min(...tread.map((v) => v.y));
      assert.ok(Math.abs(bottom - 0.125) < 0.018);
      for (let i = 0; i <= 90; i++) {
        const t = (track.time * i) / 90;
        ride.tick(t);
        for (let j = 0; j < 8; j++) {
          pair.getMatrixAt(j, matrix);
          const offset = (j % 2 ? 0.68 : -0.68) - Math.floor(j / 2) * 2.48;
          const u =
            (track.start + track.at(t) + 2 + offset / track.curve.getLength()) %
            1;
          const d = track.curve.getTangentAt(u),
            x = new Vector3(d.z, 0, -d.x).normalize();
          const up = new Vector3().crossVectors(d, x);
          const railTop = track.curve
            .getPointAt(u)
            .addScaledVector(x, 0.65 * side)
            .addScaledVector(up, 0.125);
          const edge = new Vector3(side * 0.65, bottom, 0).applyMatrix4(matrix);
          assert.ok(edge.distanceTo(railTop) < 0.018);
        }
      }
    }
  }
});

test("aerial posts keep a full-height cap and all rail runs keep their close mesh", async () => {
  const { model } = await import("../art.ts");
  for (let k = 1; k <= 6; k++) {
    const view = model(make(k, 0, 0));
    if (k === 5 || k === 3) {
      // Four independent index ranges now share one draw. Compare every
      // side in local space at both LODs, including the cap and pennant.
      const rail = view.root.getObjectByName(
        k === 3 ? "laurel-fences" : "tide-fences",
      );
      const near = rail.geometry;
      function sides(geo) {
        assert.equal(geo.groups.length, 4);
        let total = 0;
        const ranges = geo.groups.map(({ start, count }, i) => {
          assert.equal(start, total);
          total += count;
          const bounds = new T.Box3();
          for (let n = start; n < start + count; n++) {
            const p = new T.Vector3().fromBufferAttribute(
              geo.attributes.position,
              geo.index.getX(n),
            );
            bounds.expandByPoint(
              p.applyAxisAngle(new T.Vector3(0, 1, 0), (-i * Math.PI) / 2),
            );
          }
          const span = k === 3 ? 5 : 9;
          assert(
            bounds.max.y > 4.3 && bounds.min.x < -span && bounds.max.x > span,
          );
          return { bounds, count };
        });
        assert.equal(total, geo.index.count);
        return ranges;
      }
      const high = sides(near);
      view.detail(90);
      sides(rail.geometry).forEach(({ bounds, count }, i) => {
        assert(count < high[i].count);
        for (const side of ["min", "max"])
          assert(bounds[side].distanceTo(high[i].bounds[side]) < 0.1);
      });
      view.detail(10);
      assert.equal(rail.geometry, near);
      continue;
    }
    const edges = view.root.children[0].children
      .filter(
        (m) =>
          m.isGroup &&
          m.children.length === 1 &&
          m.children[0].geometry?.userData.detail &&
          Math.abs(m.position.y) < 1e-5,
      )
      .slice(0, 4);
    assert.equal(edges.length, 4);
    const mesh = edges.map((g) => g.children[0]);
    const primary = mesh.map((m) => m.geometry);
    view.detail(90);
    for (const [i, m] of mesh.entries()) {
      assert.ok(m.geometry.index.count < primary[i].index.count);
      m.geometry.computeBoundingBox();
      primary[i].computeBoundingBox();
      for (const side of ["min", "max"])
        assert.ok(
          m.geometry.boundingBox[side].distanceTo(
            primary[i].boundingBox[side],
          ) < 0.1,
        );
    }
    view.detail(10);
    assert.deepEqual(
      mesh.map((m) => m.geometry),
      primary,
    );
  }
});
test("maples, lamps and flowers switch detail independently, preserve matrices, hide empty batches and avoid threshold flicker", async () => {
  const { fixtureLOD } = await import("../lod.ts");
  const { InstancedMesh, Matrix4, Vector3 } = await import("three");
  const { model } = await import("../art.ts");
  for (const k of [11, 12, 13]) {
    const src = model(make(k, 0, 0)).root.children[0].children.find(
      (m) => m.isMesh,
    );
    const near = new InstancedMesh(src.geometry, src.material, 3);
    const source = [0, 20, 45].map((x) =>
      new Matrix4().makeRotationY(0.7).setPosition(x, 0, 0),
    );
    source.forEach((m, i) => near.setMatrixAt(i, m));
    const { far, refresh } = fixtureLOD(near, 18);
    const m = new Matrix4();
    for (const [x, expected] of [
      [-40, []],
      [0, [0]],
      [3, [0, 20]],
      [0, [0, 20]],
      [46, [45]],
      [90, []],
    ]) {
      refresh(new Vector3(x, 0, 0));
      for (const batch of [near, far]) {
        const rows = source.filter(
          (mt) => expected.includes(mt.elements[12]) === (batch === near),
        );
        assert.equal(batch.count, rows.length);
        assert.equal(batch.visible, rows.length > 0);
        rows.forEach((r, i) => {
          batch.getMatrixAt(i, m);
          assert.deepEqual(
            m.elements,
            Array.from(new Float32Array(r.elements)),
          );
          assert.ok(
            batch.boundingSphere.containsPoint(
              new Vector3().setFromMatrixPosition(m),
            ),
          );
        });
      }
    }
  }
});

test("seated fingers wrap both sides of each lap bar and disappear on release or distant LOD", async () => {
  const { Scene, Vector3, Matrix4, Object3D } = await import("three");
  const { createCrowd } = await import("../crowd.ts");
  const { riderDrop } = await import("../grip.ts");
  const scene = new Scene(),
    crowd = createCrowd(scene),
    actor = new Object3D(),
    matrix = new Matrix4();
  for (let k = 1; k <= 6; k++) {
    const lens = [0, 1.07, 0.91, 1.39, 1.08, 1.04, 1][k];
    const pose = (blend, far = false, gripping = true) => {
      actor.position.set(0, lens - riderDrop(k), 0);
      crowd.reset();
      crowd.draw(
        actor,
        k % 5,
        blend === 1 ? "ride" : "walk",
        0,
        new Vector3(0, 0, far ? 100 : 1),
        true,
        blend,
        k === 3,
        gripping,
      );
      crowd.finish();
      return scene.children.filter(
        (m) => m.visible && ["rider-left", "rider-right"].includes(m.name),
      );
    };
    assert.equal(pose(0).length, 0);
    assert.equal(pose(1, true).length, 0);
    assert.equal(pose(1, false, false).length, 0);
    const previous = new Map();
    for (let f = 1; f <= 40; f++) {
      const hands = pose(f / 40);
      assert.equal(hands.length, 2);
      for (const hand of hands) {
        hand.getMatrixAt(0, matrix);
        const center = new Vector3(0, -0.344, 0).applyMatrix4(matrix);
        if (previous.has(hand))
          assert.ok(center.distanceTo(previous.get(hand)) < 0.06);
        previous.set(hand, center);
        if (f < 40) continue;
        const d = hand.name === "rider-left" ? -1 : 1;
        const target = new Vector3(d * 0.258, k === 3 ? 0.68 : 0.4, 0.34);
        assert.ok(center.distanceTo(target) < 1e-5);
        const vertices = hand.geometry.attributes.position;
        const sides = new Set();
        for (let i = 0; i < vertices.count; i++) {
          const v = new Vector3()
            .fromBufferAttribute(vertices, i)
            .applyMatrix4(matrix)
            .sub(target);
          if (
            Math.abs(v.x) > 0.06 ||
            Math.abs(Math.hypot(v.y, v.z) - 0.05) > 0.005
          )
            continue;
          if (v.y > 0.04) sides.add("upper");
          if (v.y < -0.04) sides.add("lower");
          if (v.z > 0.04) sides.add("front");
        }
        assert.equal(sides.size, 3);
      }
    }
  }
});

test("all five outfits share two grip draws with matching skin, even after seats change", async () => {
  const { Scene, Object3D, Vector3, Color } = await import("three");
  const { createCrowd } = await import("../crowd.ts");
  const scene = new Scene(),
    crowd = createCrowd(scene);
  const skin = [0xffc295, 0x985836, 0xea9e6c, 0xd9875a, 0xffceaa];
  for (const order of [
    [4, 2, 1, 3, 0],
    [0, 1, 1],
    Array.from({ length: 155 }, (_, i) => i % 5),
  ]) {
    crowd.reset();
    for (const i of order)
      crowd.draw(
        new Object3D(),
        i,
        "ride",
        0,
        new Vector3(),
        false,
        1,
        false,
        true,
      );
    crowd.finish();
    const hands = scene.children.filter(
      (m) => m.visible && ["rider-left", "rider-right"].includes(m.name),
    );
    assert.equal(hands.length, 2);
    for (const m of hands) {
      assert.equal(m.count, order.length);
      assert.ok(m.geometry.attributes.color.array.every((c) => c === 1));
      for (const [i, outfit] of order.entries()) {
        const color = new Color();
        m.getColorAt(i, color);
        assert.equal(color.getHex(), skin[outfit]);
      }
    }
  }
});

test("finger caps face away from the curved centreline at both ends", async () => {
  const { fingerTube } = await import("../crowd.ts");
  const { Vector3, CatmullRomCurve3, Triangle } = await import("three");
  const path = new CatmullRomCurve3([
    new Vector3(0, 0, 0),
    new Vector3(0.01, 0.02, 0.04),
    new Vector3(-0.03, 0.04, 0.05),
  ]);
  const tube = fingerTube(path, 0.01);
  const { radialSegments: n, tubularSegments: length } = tube.parameters;
  let count = 0;
  for (let i = 0; i < tube.index.count; i += 3) {
    const indices = [0, 1, 2].map((j) => tube.index.getX(i + j));
    for (const t of [0, 1]) {
      if (!indices.every((j) => Math.floor(j / (n + 1)) === length * t))
        continue;
      const triangle = new Triangle(
        ...indices.map((j) =>
          new Vector3().fromBufferAttribute(tube.attributes.position, j),
        ),
      );
      assert.ok(
        triangle.getNormal(new Vector3()).dot(path.getTangentAt(t)) *
          (t * 2 - 1) >
          0.999,
      );
      count++;
    }
  }
  assert.equal(count, 2 * (n - 2));
});

test("boarding retains the approach tangent when walking stops and a rider turns to sit", async () => {
  const { transition } = await import("../transfer.ts");
  const { model } = await import("../art.ts");
  const { riderDrop } = await import("../grip.ts");
  const { Object3D } = await import("three");
  for (let k = 1; k <= 6; k++) {
    const b = make(k, -12, 4, Math.PI / 2),
      ride = model(b);
    ride.root.updateMatrixWorld(true);
    const anchor = new Object3D(),
      eye = ride.seats[0];
    eye.getWorldPosition(anchor.position);
    eye.getWorldQuaternion(anchor.quaternion);
    anchor.rotateY(Math.PI);
    anchor.translateY(-riderDrop(k));
    for (const phase of ["enter", "exit"]) {
      const pose = (t) => {
        const actor = anchor.clone();
        transition(
          actor,
          b,
          0,
          { phase, progress: phase === "enter" ? t : 1 - t },
          0,
        );
        return actor;
      };
      assert.ok(
        pose(0.86999).quaternion.angleTo(pose(0.87001).quaternion) < 0.002,
      );
      assert.ok(pose(1).position.distanceTo(anchor.position) < 1e-6);
      assert.ok(pose(1).quaternion.angleTo(anchor.quaternion) < 1e-6);
    }
  }
});

test("street distance reduces triangles while preserving arm, knee and sole transforms between bands", async () => {
  const { createCrowd } = await import("../crowd.ts");
  const { Scene, Object3D, Vector3, Matrix4 } = await import("three");
  const scene = new Scene(),
    crowd = createCrowd(scene),
    id = {};
  function draw(distance) {
    crowd.reset();
    crowd.draw(
      new Object3D(),
      1,
      "ride",
      0,
      new Vector3(0, 0, distance),
      true,
      1,
      false,
      true,
      6,
      id,
    );
    crowd.finish();
    const live = scene.children.filter((m) => m.visible);
    const transforms = {};
    for (const name of [
      "rider-right",
      "rider-left",
      "lower-leg",
      "rider-upper",
    ]) {
      const batch = live.find((m) => m.name === name);
      transforms[name] = Array.from({ length: batch.count }, (_, i) => {
        const matrix = new Matrix4();
        batch.getMatrixAt(i, matrix);
        return matrix.elements;
      });
    }
    return {
      transforms,
      triangles: live.reduce(
        (n, m) => n + (m.count * m.geometry.index.count) / 3,
        0,
      ),
    };
  }
  const close = draw(3);
  assert.deepEqual(draw(12), close);
  const mid = draw(18);
  assert.ok(mid.triangles < close.triangles);
  assert.deepEqual(mid.transforms, close.transforms);
  assert.deepEqual(draw(12), mid);
  assert.deepEqual(draw(10), close);
});

test("eye highlights retain their physical radius at street distance", async () => {
  const { simplify } = await import("../lod.ts");
  const { SphereGeometry } = await import("three");
  const eye = simplify(new SphereGeometry(0.005, 6, 4));
  eye.computeBoundingSphere();
  assert.ok(Math.abs(eye.boundingSphere.radius - 0.005) < 1e-7);
});

test("full groups exit on the connected tile at four rotations and three port offsets", async () => {
  const { transition } = await import("../transfer.ts");
  const { Object3D } = await import("three");
  const { types } = await import("../sim.ts");
  for (const k of [1, 3, 4, 5, 6])
    for (const offset of [-4, 0, 4])
      for (let q = 0; q < 4; q++) {
        const b = make(k, 8, -12, (q * Math.PI) / 2);
        b.exitOffset = offset;
        b.batch = types[k][4];
        const [x, z] = port(b, true),
          positions = [];
        for (let i = 0; i < b.batch; i++) {
          const actor = new Object3D();
          transition(actor, b, i, { phase: "exit", progress: 1 }, 0);
          assert.ok(
            Math.max(
              Math.abs(actor.position.x - x),
              Math.abs(actor.position.z - z),
            ) <= 1.63,
          );
          for (const other of positions)
            assert.ok(actor.position.distanceTo(other) > 0.67);
          positions.push(actor.position);
        }
      }
});

test("street spacing crosses a tile seam, stays fixed during pause and leaves simulation untouched", async () => {
  const { createSpacing } = await import("../spacing.ts");
  const s = fresh(true),
    n = roads(s),
    layout = createSpacing();
  s.people = [1.99, 2.01].map((x) => ({
    x,
    z: 12,
    state: "walk",
    path: [[4, 12]],
  }));
  const before = JSON.stringify(s);
  layout.update(s, n.reach, 0);
  const feet = s.people.map((p) => layout.at(p));
  assert.ok(feet[1].x - feet[0].x > 0.67);
  const copy = structuredClone(feet);
  layout.update(s, n.reach, 0);
  assert.deepEqual(feet, copy);
  assert.equal(JSON.stringify(s), before);
  s.people[0].state = "queue";
  layout.update(s, n.reach, 0);
  assert.equal(layout.at(s.people[0]), undefined);
});

test("split gate funnels both files inside the 1.5 m rails before spreading", async () => {
  const { transition } = await import("../transfer.ts");
  const { Object3D } = await import("three");
  const { types } = await import("../sim.ts");
  for (const k of [1, 2, 3, 4, 5, 6])
    for (const offset of [-4, 4]) {
      const b = make(k, 0, 0);
      b.exitOffset = offset;
      b.batch = types[k][4];
      const r = 2 * types[k][1];
      for (let i = 0; i < b.batch; i++) {
        let samples = 0;
        for (let j = 0; j <= 100; j++) {
          const actor = new Object3D();
          transition(
            actor,
            b,
            i,
            { phase: "exit", progress: 0.5 + j * 0.005 },
            0.9,
          );
          if (actor.position.z >= r - 1.65 && actor.position.z <= r) {
            assert.ok(Math.abs(actor.position.x - offset) < 0.34);
            samples++;
          }
        }
        assert.ok(samples >= 5);
      }
    }
});

test("all wheel cabins follow the same dock path when aligned by time to disembark", async () => {
  const { transition } = await import("../transfer.ts");
  const { Object3D } = await import("three");
  const b = make(2, 0, 0);
  b.batch = 16;
  b.exitOffset = -4;
  for (const progress of [0.62, 0.7, 0.81, 0.9, 0.97, 1]) {
    let first;
    for (let i = 0; i < b.batch; i++) {
      const actor = new Object3D();
      transition(actor, b, i, { phase: "exit", progress }, 0);
      first ??= actor.position.clone();
      assert.ok(first.distanceTo(actor.position) < 1e-6);
    }
  }
});

test("shared and split exits keep rows separated inside the railings, including partial batches", async () => {
  const { transition } = await import("../transfer.ts");
  const { types } = await import("../sim.ts");
  const { Object3D } = await import("three");
  const { stile } = await import("../gate.ts");
  for (const k of [1, 3, 4, 5, 6])
    for (const offset of [-4, 0, 4]) {
      const b = make(k, 0, 0);
      b.exitOffset = offset;
      const r = 2 * types[k][1];
      for (let n = 1; n <= types[k][4]; n++) {
        b.batch = n;
        const seen = new Set();
        for (let tick = 0; tick <= 70; tick++) {
          const points = [];
          for (let i = 0; i < n; i++) {
            const actor = new Object3D();
            const progress =
              1 - (tick * 0.05) / (dwell(b) - Math.min(0.9, i * 0.08));
            transition(actor, b, i, { phase: "exit", progress }, 0);
            const { x, z } = actor.position;
            if (z < r - stile.inner || z > r - stile.outer) continue;
            seen.add(i);
            const center = offset || stile.shared;
            assert.ok(
              Math.abs(x - center) + 0.33 + stile.cap <
                (offset ? stile.split : stile.shared),
            );
            for (const p of points)
              assert.ok(Math.hypot(x - p.x, z - p.z) > 0.6);
            points.push(actor.position);
          }
        }
        assert.equal(seen.size, n);
      }
    }
});

test("mountain rings are deterministic, welded across north and entirely outside the playable square", async () => {
  const { relief, woodland } = await import("../range.ts");
  const g = relief(),
    p = g.attributes.position;
  const h = relief();
  assert.deepEqual(p.array, h.attributes.position.array);
  const edgeCount = new Map();
  for (let i = 0; i < g.index.count; i += 3) {
    for (let j = 0; j < 3; j++) {
      const a = g.index.getX(i + j),
        b = g.index.getX(i + ((j + 1) % 3));
      const id = Math.min(a, b) * p.count + Math.max(a, b);
      edgeCount.set(id, (edgeCount.get(id) || 0) + 1);
      assert.ok(g.attributes.normal.getY(a) > 0);
      assert.ok(Math.max(Math.abs(p.getX(a)), Math.abs(p.getZ(a))) > 63);
    }
  }
  for (const [key, n] of edgeCount) {
    if (n === 2) continue;
    assert.equal(n, 1);
    for (const index of [Math.floor(key / p.count), key % p.count]) {
      const radius = Math.hypot(p.getX(index), p.getZ(index));
      assert.ok(
        Math.abs(radius - 91) < 0.001 || Math.abs(radius - 358) < 0.001,
      );
    }
  }
  const trees = woodland(g);
  assert.deepEqual(trees, woodland(h));
  for (const tree of trees)
    assert.ok(Math.max(Math.abs(tree.x), Math.abs(tree.z)) > 63);
});

test("angular range culling retains every frustum-intersecting triangle across the seam", async () => {
  const { relief, cullRange } = await import("../range.ts");
  const { Mesh, PerspectiveCamera, Frustum, Matrix4, Vector3, Box3 } =
    await import("three");
  const g = relief(),
    p = g.attributes.position,
    mesh = new Mesh(g),
    n = g.index.count;
  const triangleBounds = [],
    update = cullRange(mesh),
    v = new Vector3();
  for (let i = 0; i < n; i += 3) {
    const box = new Box3();
    for (let j = 0; j < 3; j++)
      box.expandByPoint(v.fromBufferAttribute(p, g.index.getX(i + j)));
    box.min.y = -4;
    triangleBounds.push(box);
  }
  const cam = new PerspectiveCamera(49, 1.75, 0.06, 560),
    fr = new Frustum();
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16;
    cam.position.set(31 * Math.cos(a), i % 2 ? 36 : 1.74, 20);
    cam.lookAt(cam.position.x + 90 * Math.sin(a), 0, 20 + 90 * Math.cos(a));
    cam.updateMatrixWorld(true);
    update(cam);
    fr.setFromProjectionMatrix(
      new Matrix4().multiplyMatrices(
        cam.projectionMatrix,
        cam.matrixWorldInverse,
      ),
    );
    const { start, count } = g.drawRange;
    assert.ok(count > 0 && count < n);
    for (let k = 0; k < n; k += 3) {
      if (fr.intersectsBox(triangleBounds[k / 3]))
        assert.ok((k + n - start) % n < count);
    }
  }
});

import * as T from "three";
import { flatGrid, sculpt, soilLevel } from "../ground.ts";
import { scatter, blades, pasture } from "../meadow.ts";

test("terrain brush matches dense surface, seam normals and pick heights", () => {
  const g = flatGrid(),
    ref = flatGrid();
  const land = { "0,0": 3, "1,0": -2, "-6,4": 4, "15,15": 2, "-15,-15": -1 };
  sculpt(g, land);
  const p = ref.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let h = 0;
    for (const [key, d] of Object.entries(land)) {
      const [x, z] = key.split(",").map(Number);
      h +=
        d *
        Math.max(0, 1 - Math.hypot(p.getX(i) - 4 * x, p.getZ(i) - 4 * z) / 6);
    }
    p.setY(i, h);
    assert.ok(Math.abs(g.attributes.position.getY(i) - h) < 1e-6);
  }
  ref.computeVertexNormals();
  const edges = new Map();
  for (let i = 0; i < g.drawRange.count; i++) {
    const a = g.index.getX(i),
      b = g.index.getX(i % 3 === 2 ? i - 2 : i + 1);
    const key = [Math.min(a, b), Math.max(a, b)].join(",");
    edges.set(key, (edges.get(key) || 0) + 1);
    assert.ok(
      new T.Vector3()
        .fromBufferAttribute(g.attributes.normal, a)
        .distanceTo(
          new T.Vector3().fromBufferAttribute(ref.attributes.normal, a),
        ) < 1e-5,
    );
  }
  for (const [edge, count] of edges) {
    const [a, b] = edge.split(",").map(Number);
    const boundary = ["getX", "getZ"].some(
      (f) => Math.abs(p[f](a)) === 144 && p[f](a) === p[f](b),
    );
    assert.equal(count, boundary ? 1 : 2, edge);
  }
  const meshes = [g, ref].map((geo) => new T.Mesh(geo));
  for (const [x, z] of [
    [0, 0],
    [1.9, -1.3],
    [4.3, 2.1],
    [-24, 16.5],
    [24, 10],
    [-24.1, 16],
    [-59.3, -60.4],
    [60.7, 61.8],
    [48, 48],
  ]) {
    const ray = new T.Raycaster(
      new T.Vector3(x, 50, z),
      new T.Vector3(0, -1, 0),
    );
    for (const m of meshes)
      assert.ok(
        Math.abs(ray.intersectObject(m)[0].point.y - soilLevel(g, x, z)) < 1e-5,
      );
  }
  sculpt(g, {});
  assert.equal(g.drawRange.count, 864);
  assert.equal(soilLevel(g, 0, 0), 0);
});
test("meadow regrows deterministically and respects paved and ride footprints", () => {
  const g = flatGrid();
  sculpt(g, { "0,0": 2 });
  const s = scatter(g, [], 0, 0);
  assert.ok(s.some((t) => t.y > 1));
  for (const k of [0, 3]) {
    const covered = scatter(g, [make(k, 0, 0)], 0, 0);
    assert.ok(covered.length < s.length);
    assert.ok(
      covered.every((t) => Math.max(Math.abs(t.x), Math.abs(t.z)) >= 2.34),
    );
  }
  assert.deepEqual(scatter(g, [], 0, 0), s);
});

test("grass crowns taper and stay planted on edited slopes", () => {
  const g = flatGrid();
  sculpt(g, { "0,0": 3 });
  const blade = blades().attributes.position;
  for (let i = 0; i < blade.count; i += 7) {
    const at = (j) => new T.Vector3().fromBufferAttribute(blade, i + j);
    assert.ok(at(0).distanceTo(at(1)) < 0.5 * at(2).distanceTo(at(3)));
    assert.ok(at(0).y < 0 && at(1).y < 0 && at(6).y > 0);
  }
  let sampled = 0;
  for (const t of scatter(g, [], 0, 0)) {
    if (Math.hypot(t.slopeX, t.slopeZ) < 0.25) continue;
    sampled++;
    const c = Math.cos(t.angle) * t.size,
      s = Math.sin(t.angle) * t.size;
    for (let i = 0; i < blade.count; i += 7) {
      const x = c * blade.getX(i) + s * blade.getZ(i),
        z = c * blade.getZ(i) - s * blade.getX(i);
      const root = t.y + x * t.slopeX + z * t.slopeZ + blade.getY(i) * t.size;
      assert.ok(root <= soilLevel(g, t.x + x, t.z + z) + 0.001);
    }
  }
  assert.ok(sampled > 100);
});

test("wind can run without re-uploading stationary grass, while edit and movement refresh it", () => {
  const g = flatGrid();
  sculpt(g, {});
  const scene = new T.Scene(),
    grass = pasture(scene, g),
    mesh = scene.children[0];
  const cam = new T.PerspectiveCamera(60, 1.6, 0.01, 100);
  cam.position.set(0, 1.74, 3);
  cam.lookAt(0, 0, 0);
  grass.draw(cam, []);
  const v = mesh.instanceMatrix.version,
    n = mesh.count;
  assert.ok(n > 0);
  grass.draw(cam, []);
  assert.equal(mesh.instanceMatrix.version, v);
  assert.equal(mesh.instanceMatrix.updateRanges[0].count, n * 16);
  grass.invalidate();
  grass.draw(cam, [make(0, 0, 0)]);
  assert.ok(mesh.count < n);
  cam.position.x += 2;
  grass.draw(cam, [make(0, 0, 0)]);
  assert.equal(mesh.instanceMatrix.version, v + 2);
  cam.position.y = 25;
  grass.draw(cam, []);
  assert.equal(mesh.visible, false);
});

test("maple root collars keep continuous UV seams and height controls preserve ground contact", async () => {
  const { model } = await import("../art.ts");
  const tree = make(11, 0, 0);
  for (const h of [0, 0.25, 0.5, 0.75]) {
    tree.h = h;
    const view = model(tree);
    const wood = view.root.children[0].children[0];
    assert.ok(wood.material.bumpMap && wood.material.roughness > 0.8);
    for (const d of [1, 80, 1]) {
      view.detail(d);
      view.root.updateMatrixWorld(true);
      const g = wood.geometry;
      assert.ok(g.index.count / 3 <= (d === 80 ? 188 : 3000));
      const { position: p, normal: n, uv } = g.attributes;
      let minY = Infinity,
        maxY = -Infinity,
        first = 0;
      for (let i = 0; i < p.count; i++) {
        const v = new T.Vector3()
          .fromBufferAttribute(p, i)
          .applyMatrix4(wood.matrixWorld);
        assert.ok(Number.isFinite(v.length()));
        minY = Math.min(minY, v.y);
        maxY = Math.max(maxY, v.y);
        if (uv.getX(i) === 0) first = i;
        if (uv.getX(i) === 1) {
          for (const a of [p, n])
            assert.ok(
              new T.Vector3()
                .fromBufferAttribute(a, first)
                .distanceTo(new T.Vector3().fromBufferAttribute(a, i)) < 1e-6,
            );
        }
      }
      assert.ok(minY < 0 && minY > -0.1);
      assert.ok(Math.abs(maxY - 4.61 - h) < 1e-4);
    }
  }
});

test("maple foliage grows from all eighteen terminal branches after rotation, elevation and culling", async () => {
  const { canopyDetails } = await import("../canopy.ts");
  const { mapleFork, mapleHeight } = await import("../maple.ts");
  const b = make(11, 12, 28, Math.PI / 2);
  b.h = 0.75;
  b.id = 32;
  const f = canopyDetails([b]);
  const update = f.userData.update;
  const eye = new T.Vector3(b.x, 1.74, b.z);
  update(eye);
  assert.equal(f.count, 18);
  const matrix = new T.Matrix4();
  for (let i = 0; i < 9; i++) {
    const { tip, side } = mapleFork(i);
    for (const [j, v] of [tip, side].entries()) {
      v.y *= mapleHeight(b.h);
      v.applyAxisAngle(new T.Vector3(0, 1, 0), b.a).add(
        new T.Vector3(b.x, 0, b.z),
      );
      f.getMatrixAt(2 * i + j, matrix);
      assert.ok(
        v.distanceTo(new T.Vector3().setFromMatrixPosition(matrix)) < 1e-5,
      );
    }
  }
  const arr = f.instanceMatrix.array.slice(),
    rev = f.instanceMatrix.version;
  update(eye);
  assert.equal(f.instanceMatrix.version, rev);
  update(eye.clone().addScalar(45));
  assert.ok(!f.visible && f.count === 0);
  update(eye);
  assert.deepEqual(f.instanceMatrix.array, arr);
  assert.ok(f.customDepthMaterial);
});
test("folded leaves stay attached to wind-deformed twigs and only the tips are free to flutter", async () => {
  const { branchlets } = await import("../canopy.ts");
  const g = branchlets(),
    a = g.attributes;
  for (let i = 0; i < a.position.count; i++)
    assert.ok(
      Math.abs(new T.Vector3().fromBufferAttribute(a.normal, i).length() - 1) <
        1e-5,
    );
  for (let i = 0; i < 6; i++) {
    const base = i * 162;
    for (let j = 0; j < 10; j++) {
      const t = (j + 0.65) / 10,
        index = base + (t < 0.5 ? 0 : 6),
        origin = base + 12 + j * 15 + 1;
      const s = t < 0.5 ? t * 2 : t * 2 - 1;
      const root = (i) =>
        [0, 1, 2]
          .reduce(
            (sum, k) =>
              sum.add(new T.Vector3().fromBufferAttribute(a.position, i + k)),
            new T.Vector3(),
          )
          .divideScalar(3);
      assert.ok(
        root(index)
          .lerp(root(index + 3), s)
          .distanceTo(new T.Vector3().fromBufferAttribute(a.position, origin)) <
          1e-6,
      );
      const weight = T.MathUtils.lerp(
        a.flex.getX(index),
        a.flex.getX(index + 3),
        s,
      );
      assert.ok(Math.abs(a.flex.getX(origin) - weight) < 1e-6);
      assert.ok(a.flex.getX(origin + 7) > weight);
    }
  }
});

test("screen batches keep full sun casters, paired colors and stable order across camera reversals", async () => {
  const { screenLists } = await import("../visibility.ts");
  const camera = new T.PerspectiveCamera(54, 1.7, 0.06, 560);
  const mesh = new T.InstancedMesh(
    new T.BoxGeometry(1, 1, 1),
    new T.MeshBasicMaterial(),
    100,
  );
  const entries = [];
  for (let i = 0; i < 100; i++) {
    const m = new T.Matrix4()
      .makeRotationY(i * 0.29)
      .scale(new T.Vector3(1 + (i % 3) * 0.25, 1, 1))
      .setPosition(
        ((i % 10) - 5) * 4,
        (i % 3) - 1,
        (Math.floor(i / 10) - 5) * 4,
      );
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, new T.Color(i, 0, 0));
    entries.push(Array.from(new Float32Array(m.elements)));
  }
  const ci = screenLists();
  ci.add(mesh);
  for (let step = 0; step < 24; step++) {
    camera.rotation.y = (step * Math.PI) / 12;
    ci.update(camera);
    const v = mesh.instanceMatrix.version;
    ci.update(camera);
    assert.equal(mesh.instanceMatrix.version, v);
    const frustum = new T.Frustum().setFromProjectionMatrix(
      new T.Matrix4().multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    );
    const ids = [];
    for (let i = 0; i < mesh.count; i++) {
      const id = mesh.instanceColor.getX(i);
      ids.push(id);
      assert.deepEqual(
        Array.from(mesh.instanceMatrix.array.slice(i * 16, i * 16 + 16)),
        entries[id],
      );
    }
    assert.equal(new Set(ids).size, 100);
    mesh.onBeforeRender();
    assert.ok(mesh.count < 100 && mesh.count > 0);
    const visible = ids.slice(0, mesh.count);
    assert.deepEqual(
      visible,
      [...visible].sort((a, b) => a - b),
    );
    entries.forEach((arr, id) => {
      const m = new T.Matrix4().fromArray(arr);
      const pos = mesh.geometry.attributes.position;
      for (let k = 0; k < pos.count; k++) {
        if (
          frustum.containsPoint(
            new T.Vector3().fromBufferAttribute(pos, k).applyMatrix4(m),
          )
        )
          assert.ok(visible.includes(id));
      }
    });
    mesh.onAfterRender();
    assert.equal(mesh.count, 100);
  }
});

test("camera compaction observes fresh LOD transforms and the animated foliage envelope", async () => {
  const { screenLists } = await import("../visibility.ts");
  const { canopyDetails } = await import("../canopy.ts");
  const cam = new T.PerspectiveCamera(49, 1.7, 0.06, 560);
  cam.position.y = 1.74;
  const fine = canopyDetails([make(11, 0, -6), make(11, 0, 6)]);
  const ci = screenLists();
  ci.add(fine);
  const { position, flex } = fine.geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const ball = fine.geometry.boundingSphere;
    const r = new T.Vector3()
      .fromBufferAttribute(position, i)
      .distanceTo(ball.center);
    assert.ok(r + flex.getX(i) * 0.04 <= ball.radius);
    assert.ok(ball.containsPoint(new T.Vector3()));
  }
  for (const z of [0, 8, -7, 0]) {
    cam.position.z = z;
    fine.userData.update(cam.position);
    ci.update(cam);
    const count = fine.count;
    assert.equal(count, z === 0 ? 36 : 18);
    fine.onBeforeRender();
    if (z === 0) {
      assert.equal(fine.count, 18);
      for (let i = 0; i < 18; i++)
        assert.ok(fine.instanceMatrix.array[16 * i + 14] < 0);
    }
    fine.onAfterRender();
    assert.equal(fine.count, count);
  }
});
test("promenade meshes fit each rotated plot and leave space for customers", async () => {
  const { model } = await import("../art.ts");
  for (const k of [7, 8]) {
    const { root } = model(make(k, 0, 0));
    let special = false,
      near = 0,
      far = 0;
    root.updateMatrixWorld(true);
    root.traverse((m) => {
      if (!m.isMesh) return;
      special ||= k === 7 ? m.material.transparent : !!m.material.bumpMap;
      for (const g of [m.geometry, m.geometry.userData.detail ?? m.geometry]) {
        const pos = g.attributes.position,
          v = new T.Vector3();
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
          assert.ok(
            Number.isFinite(v.y) && Math.max(Math.abs(v.x), Math.abs(v.z)) <= 2,
            v.toArray().join(),
          );
          if (Math.abs(v.x) < 1.15 && v.y > 0.28 && v.y < 2.2)
            assert.ok(v.z < 1.54, v.toArray().join());
        }
      }
      near += m.geometry.index.count;
      far += (m.geometry.userData.detail ?? m.geometry).index.count;
    });
    assert.ok(special && near > far);
    for (let i = 0; i < 4; i++) {
      root.rotation.y = (i * Math.PI) / 2;
      const b = new T.Box3().setFromObject(root, true);
      assert.ok(
        Math.min(b.min.x, b.min.z) >= -2 && Math.max(b.max.x, b.max.z) <= 2,
      );
    }
  }
});
test("kiosk and washroom charge once and satisfy the appropriate need", () => {
  for (const k of [7, 8]) {
    const s = fresh(true),
      b = s.items.find((o) => o.k === k),
      net = roads(s);
    const p = {
      outfit: 0,
      x: 0,
      z: 32,
      money: 50,
      fav: 1,
      hunger: 99,
      tired: 99,
      happy: 80,
      target: b.id,
      state: "queue",
      wait: 6,
      last: 0,
      visits: 0,
      lane: 0,
    };
    s.people = [p];
    s.open = true;
    step(s, net, 0.2);
    assert.equal(p.state, "ride");
    s.open = false;
    for (let i = 0; i < 60 && b.clock; i++) step(s, net, 0.2);
    assert.equal(p.visits, 1);
    assert.equal(b.earned, k === 7 ? 5 : 0);
    assert.equal(p.money, 50 - b.earned);
    assert.ok((k === 7 ? p.hunger : p.tired) < 1);
  }
});
test("order fingertip clears the case throughout the service, including the street LOD", async () => {
  const { createCrowd } = await import("../crowd.ts");
  const scene = new T.Scene(),
    crowd = createCrowd(scene),
    actor = new T.Object3D(),
    matrix = new T.Matrix4(),
    v = new T.Vector3();
  actor.position.y = 0.26;
  for (const z of [3, 19]) {
    const camera = new T.Vector3(0, 1.7, z);
    let max = 0,
      first,
      prev;
    for (let i = 0; i <= 240; i++) {
      crowd.reset();
      crowd.draw(
        actor,
        2,
        "shop",
        i / 60,
        camera,
        true,
        0,
        false,
        false,
        7,
        undefined,
        i / 240,
      );
      crowd.finish();
      const hands = scene.children.filter(
        (m) => m.name === "order-hand" && m.visible,
      );
      assert.equal(hands.length, 1);
      const hand = hands[0];
      assert.equal(hand.count, 1);
      hand.getMatrixAt(0, matrix);
      if (i === 0) first = matrix.clone();
      if (i === 240) assert.ok(matrix.equals(first));
      let tip = 0;
      const p = hand.geometry.attributes.position;
      for (let j = 0; j < p.count; j++) {
        v.fromBufferAttribute(p, j).applyMatrix4(matrix);
        assert.ok(Math.abs(v.x) < 0.36);
        const gap = 1.88 - v.z - (v.y <= 1.135 ? 1.532 : 1.426);
        assert.ok(gap > 0.01, JSON.stringify({ i, gap, y: v.y, z: v.z }));
        tip = Math.max(tip, v.z);
      }
      if (prev !== undefined) assert.ok(Math.abs(tip - prev) < 0.02);
      prev = tip;
      max = Math.max(max, tip);
    }
    assert.ok(max > 0.33);
  }
  crowd.reset();
  crowd.draw(actor, 2, "walk", 1, new T.Vector3(), false);
  crowd.finish();
  assert.ok(!scene.children.some((m) => m.visible && m.name === "order-hand"));
});
test("fixture light tiles follow rotated raised walls and are cleared after edits", async () => {
  const { lampGrid, cells, capacity, stride } = await import("../lantern.ts");
  const { texture, rebuild } = lampGrid(),
    data = texture.image.data;
  const index = (x, z) =>
    (Math.floor(z * 0.5 + 32) * cells + Math.floor(x * 0.5 + 32)) * stride;
  const b = make(7, 0, 0);
  b.a = Math.PI / 2;
  b.h = 0.75;
  rebuild([b]);
  const off = index(0, 0);
  assert.equal(data[off + 3], 2);
  assert.equal(data[off + 11], 2);
  assert.equal(data[off + 19], 3);
  assert.ok(
    Math.abs(data[off] - 1.316) < 0.00001 &&
      Math.abs(data[off + 1] - 2.985) < 0.00001 &&
      Math.abs(Math.abs(data[off + 2]) - 1.61) < 0.00001,
  );
  assert.ok(
    Math.abs(data[off + 4] - 1) < 0.00001 && Math.abs(data[off + 5]) < 0.00001,
  );
  const version = texture.version;
  rebuild([b, make(11, 16, 0)]);
  assert.equal(texture.version, version);
  b.x = -32;
  rebuild([b]);
  assert.equal(data[off + 3], 0);
  assert.equal(data[index(-32, 0) + 3], 2);
  b.k = 8;
  rebuild([b]);
  assert.equal(data[index(-32, 0) + 19], 0);
  rebuild([]);
  assert.ok(data.every((v) => v === 0));
  const lamps = [];
  for (let z = -60; z <= 60; z += 4)
    for (let x = -60; x <= 60; x += 4) lamps.push(make(12, x, z));
  rebuild(lamps);
  assert.equal(texture.image.width, capacity * 2 * cells);
  assert.ok(data.every(Number.isFinite));
  for (let i = 0; i < data.length; i += stride) {
    let end = false;
    for (let j = i; j < i + stride; j += 8) {
      if (data[j + 3] === 0) {
        end = true;
        continue;
      }
      assert.ok(!end);
      assert.equal(data[j + 3], 1);
      assert.ok(data[j + 7] > 0);
    }
  }
  for (const lamp of lamps) {
    let included = false;
    const o = index(lamp.x, lamp.z);
    for (let j = o; j < o + stride; j += 8)
      if (data[j] === lamp.x && data[j + 2] === lamp.z && data[j + 3])
        included = true;
    assert.ok(included);
  }
});
test("street occluders track elevated, rotated and deleted shops and skip distant cells", async () => {
  const { lampGrid, cells, stride, slots } = await import("../lantern.ts");
  const g = lampGrid(),
    lights = g.texture.image.data,
    blocks = g.blockers.texture.image.data;
  const lamp = make(12, 0, 0),
    shop = make(7, 0, 4),
    wc = make(8, 4, 4, Math.PI / 2);
  wc.h = 0.25;
  const offset = (x, z) =>
    (Math.floor(z * 0.5 + 32) * cells + Math.floor(x * 0.5 + 32)) * stride;
  const ids = (x, z) => {
    const o = offset(x, z);
    assert.equal(lights[o + 3], 4);
    return [...lights.slice(o + 4, o + 8)]
      .flatMap((p) => [p % slots, Math.floor(p / slots)])
      .filter(Boolean);
  };
  g.rebuild([lamp, shop, wc]);
  assert.deepEqual(ids(1, 7), [1, 2]);
  assert.deepEqual(ids(-3, 7), [1]);
  assert.equal(lights[offset(-1, -7) + 3], 1);
  assert.deepEqual([...blocks.slice(8, 12)], [4, 0.25, 4, 8]);
  assert.ok(Math.abs(blocks[4 * slots + 8] - 1) < 1e-6);
  shop.x = -32;
  g.rebuild([lamp, shop, wc]);
  assert.deepEqual(ids(1, 7), [2]);
  g.rebuild([lamp, wc]);
  assert.deepEqual(ids(1, 7), [1]);
  g.rebuild([lamp]);
  assert.equal(lights[offset(1, 7) + 3], 1);
  assert.ok(blocks.every((v) => !v));
});
test("ridge culling keeps sunken silhouettes, tint and atlas ownership through turns", async () => {
  const { ridgeBatch } = await import("../visibility.ts");
  const g = new T.PlaneGeometry(1, 1).translate(0, 0.5, 0),
    count = 162;
  const atlas = new T.InstancedBufferAttribute(new Float32Array(count * 2), 2);
  g.setAttribute("patchOrigin", atlas);
  const m = new T.InstancedMesh(g, new T.MeshLambertMaterial(), count);
  const obj = new T.Object3D(),
    source = [];
  for (let i = 0; i < count; i++) {
    const phi = (2 * Math.PI * i) / count;
    obj.position.set(85 * Math.cos(phi), i % 20, 85 * Math.sin(phi));
    obj.rotation.y = phi * 3.27;
    obj.scale.set(5 + (i % 7), 7 + (i % 11), 1);
    obj.updateMatrix();
    m.setMatrixAt(i, obj.matrix);
    m.setColorAt(i, new T.Color(i + 1, 1, 1));
    atlas.setXY(i, (i % 2) / 2, i % 3 === 0 ? 0.5 : 0);
    const a = new T.Matrix4();
    m.getMatrixAt(i, a);
    source.push(a);
  }
  const update = ridgeBatch(m),
    cam = new T.PerspectiveCamera(49, 844 / 500, 0.06, 560);
  const clip = new T.Matrix4(),
    frustum = new T.Frustum();
  let reduced = 0,
    empty = 0;
  for (let j = 0; j < 49; j++) {
    const a = (j * Math.PI) / 12,
      r = [0, 74, 92, 137][j % 4];
    cam.position.set(r * Math.sin(a), [1.74, 4, 6, 34][j % 4], r * Math.cos(a));
    cam.lookAt(
      j === 48
        ? new T.Vector3(0, 100, 0)
        : new T.Vector3(16 * Math.cos(a), 4, 17 * Math.sin(a)),
    );
    cam.updateMatrixWorld();
    clip.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    frustum.setFromProjectionMatrix(clip);
    update(clip, frustum, cam.position);
    const version = m.instanceMatrix.version;
    update(clip, frustum, cam.position);
    assert.equal(m.instanceMatrix.version, version);
    assert.equal(m.visible, m.count > 0);
    if (!m.count) empty++;
    const seen = new Set();
    for (let k = 0; k < m.count; k++) {
      const i = m.instanceColor.getX(k) - 1;
      assert.ok(i >= 0 && i < count && !seen.has(i));
      seen.add(i);
      const mat = new T.Matrix4();
      m.getMatrixAt(k, mat);
      assert.ok(mat.equals(source[i]));
      assert.equal(atlas.getX(k), (i % 2) / 2);
      assert.equal(atlas.getY(k), i % 3 === 0 ? 0.5 : 0);
    }
    for (let i = 0; i < count; i++) {
      if (seen.has(i)) continue;
      const e = source[i].elements,
        x = e[12],
        z = e[14],
        dx = cam.position.x - x,
        dz = cam.position.z - z;
      const facing =
        Math.abs(dx * e[8] + dz * e[10]) / Math.max(Math.hypot(dx, dz), 0.001);
      if (T.MathUtils.smoothstep(facing, 0.1, 0.59) < 0.42) continue;
      const cut =
        T.MathUtils.smoothstep((dx * x + dz * z) / Math.hypot(x, z), -10, -1) *
        T.MathUtils.smoothstep(cam.position.y, 3, 8);
      const corners = Array.from({ length: 4 }, (_, n) =>
        new T.Vector3(
          (n % 2) - 0.5,
          (n >> 1) - cut * (1.1 + Math.max(0, e[13]) / e[5]),
          0,
        ).applyMatrix4(source[i]),
      );
      assert.ok(
        frustum.planes.some((p) =>
          corners.every((v) => p.distanceToPoint(v) < 0),
        ),
      );
      reduced++;
    }
  }
  assert.ok(reduced > 0 && empty > 0);
});
test("both woodland silhouettes include all measured atlas bands, match UVs and have no reversed faces", async () => {
  const { readFileSync } = await import("node:fs");
  const { outline, woodlandCard } = await import("../outline.ts");
  const { atlases } = JSON.parse(
    readFileSync(
      new URL("../docs/evidence/v0419/coverage.json", import.meta.url),
    ),
  );
  for (const evergreen of [false, true]) {
    const profile = outline(evergreen);
    const bands = atlases[Number(evergreen)].bands;
    assert.equal(bands.length, 16);
    for (let y = 0; y <= 640; y++) {
      const [l, r] = bands[Math.min(15, Math.floor(y / 40))];
      if (l > r) continue;
      const j = profile.findIndex(([row], i) => i > 0 && row >= y);
      const [a, w] = profile[j - 1],
        [b, v] = profile[j];
      const half = w + ((v - w) * (y - a)) / (b - a);
      assert.ok(
        256 - half <= l - 12 && 256 + half >= r + 1 + 12,
        JSON.stringify({ evergreen, y, l, r, half }),
      );
    }
    const g = woodlandCard(evergreen),
      { position: p, uv } = g.attributes;
    for (let i = 0; i < p.count; i++) {
      assert.equal(p.getX(i) + 0.5, uv.getX(i));
      assert.equal(p.getY(i), uv.getY(i));
    }
    let size = 0;
    for (let i = 0; i < g.index.count; i += 3) {
      const [a, b, c] = [0, 1, 2].map((j) =>
        new T.Vector3().fromBufferAttribute(p, g.index.getX(i + j)),
      );
      const cross = b.sub(a).cross(c.sub(a));
      assert.ok(cross.z > 0);
      size += cross.z / 2;
    }
    assert.ok(size > 0.5 && size < 0.8);
  }
});
test("repainted ridge atlas preserves pose, tint, patch and filtered margins", async () => {
  const { readFileSync } = await import("node:fs");
  const { outline } = await import("../outline.ts");
  const [previous, current] = [20, 21].map(
    (v) =>
      JSON.parse(
        readFileSync(
          new URL(`../docs/evidence/v0421/${v}.json`, import.meta.url),
        ),
      ).groups,
  );
  for (const i of [0, 1]) {
    const a = previous[i],
      b = current[i];
    for (const key of ["poses", "tints", "uv", "size", "count"]) {
      assert.ok(a[key]);
      assert.equal(a[key], b[key], key);
    }
    assert.equal(b.bands.length, 16);
    const profile = outline(i === 1);
    for (const [j, [left, right]] of b.bands.entries()) {
      if (left > right) continue;
      const from = j * 40,
        to = from + 40;
      for (let y = from; y <= to; y++) {
        const k = profile.findIndex(([row], n) => n > 0 && row >= y);
        const [x, w] = profile[k - 1],
          [z, v] = profile[k];
        const half = w + ((v - w) * (y - x)) / (z - x);
        assert.ok(
          half >= Math.max(256 - left, right + 1 - 256) + 12,
          JSON.stringify({ i, j, y, left, right, half }),
        );
      }
    }
  }
});
test("coastal timber is deterministic with buried roots, finite geometry and guarded texture coordinates", async () => {
  const { timberModel, detailWeight } = await import("../timber.ts");
  for (const fir of [false, true]) {
    const g = timberModel(fir);
    const { position: p, uv, normal, color } = g.attributes;
    assert.deepEqual(p.array, timberModel(fir).attributes.position.array);
    g.computeBoundingBox();
    assert.ok(g.boundingBox.min.y < 0 && g.boundingBox.max.y > 0.9);
    for (const a of [p, normal, color, uv])
      assert.ok(a.count === p.count && a.array.every(Number.isFinite));
    for (const n of uv.array)
      assert.ok(Math.abs(n - 0.5) > 0.004 && n > 0.004 && n < 0.996);
    assert.ok(g.index.array.every((i) => i < p.count));
  }
  assert.equal(detailWeight(14, 1.74), 1);
  assert.equal(detailWeight(22, 1.74), 0);
  assert.equal(detailWeight(0, 7), 0);
  assert.equal(detailWeight(18, 5), 0.25);
});
test("tree coverage uses the colour buffer sample path only on MSAA and keeps shadow gating independent", async () => {
  const { treeFade } = await import("../timber.ts");
  for (const near of [true, false])
    for (const coverage of [true, false]) {
      const shader = {
        uniforms: {},
        vertexShader: T.ShaderLib.lambert.vertexShader,
        fragmentShader: T.ShaderLib.lambert.fragmentShader,
      };
      const eye = new T.Vector3();
      treeFade(shader, near, eye, coverage);
      assert.ok(shader.vertexShader.includes("float rangeXZ"));
      assert.equal(shader.vertexShader.includes("gl_Position=vec4(2."), !near);
      assert.equal(shader.fragmentShader.includes("float woodGate"), !coverage);
      assert.equal(
        shader.fragmentShader.includes("diffuseColor.a<alphaTest"),
        coverage,
      );
      if (near) assert.equal(shader.uniforms.timberEye.value, eye);
    }
  const depth = {
    uniforms: {},
    vertexShader: T.ShaderLib.depth.vertexShader,
    fragmentShader: T.ShaderLib.depth.fragmentShader,
  };
  treeFade(depth, true, new T.Vector3());
  assert.ok(
    depth.fragmentShader.includes("woodGate") &&
      depth.vertexShader.includes("timberEye"),
  );
});
test("sample coverage affects the fragment mask without reducing framebuffer alpha", async () => {
  const { sampleMask } = await import("../timber.ts");
  const m = new T.MeshLambertMaterial(sampleMask(true));
  assert.equal(m.alphaToCoverage, true);
  assert.deepEqual(
    [m.blending, m.blendSrc, m.blendDst, m.blendSrcAlpha, m.blendDstAlpha],
    [T.CustomBlending, T.OneFactor, T.ZeroFactor, T.ZeroFactor, T.OneFactor],
  );
  assert.deepEqual(sampleMask(false), {});
});
test("ship approach clears both fixed legs above the boarding deck", async () => {
  const { model } = await import("../art.ts");
  const ride = model(make(6, 0, 0));
  ride.tick(0);
  ride.root.updateMatrixWorld(true);
  const frame = ride.root.children[0].children.find(
    (o) => o.isMesh && o.geometry.attributes.position.count > 1000,
  );
  for (let i = -45; i <= 45; i++) {
    const ray = new T.Raycaster(
      new T.Vector3(i / 10, 4.13, 3),
      new T.Vector3(0, 1, 0),
      0,
      1.95,
    );
    assert.equal(ray.intersectObject(frame, false).length, 0);
  }
});
test("swing boarding and alighting reach the raised landing at all twelve chairs", async () => {
  const { model } = await import("../art.ts"),
    { transition } = await import("../transfer.ts"),
    { riderDrop } = await import("../grip.ts");
  const b = make(5, 0, 0),
    ride = model(b),
    actor = new T.Object3D();
  b.batch = 12;
  ride.tick(0);
  ride.root.updateMatrixWorld(true);
  for (const [i, eye] of ride.seats.entries())
    for (const phase of ["enter", "exit"]) {
      eye.getWorldPosition(actor.position);
      eye.getWorldQuaternion(actor.quaternion);
      actor.rotateY(Math.PI);
      actor.translateY(-riderDrop(5));
      transition(
        actor,
        b,
        i,
        { phase, progress: phase === "enter" ? 0.845 : 0.155 },
        0,
      );
      assert(
        Math.abs(actor.position.y - 1.95) < 0.001,
        phase + i + " " + actor.position.y,
      );
    }
});
test("the single ship seat batch stays registered to every moving passenger", async () => {
  const { model } = await import("../art.ts");
  const ride = model(make(6, -32, 8, Math.PI / 2)),
    bank = ride.root.getObjectByName("ship-seats");
  assert(bank.isInstancedMesh && bank.castShadow && bank.receiveShadow);
  assert.equal(bank.count, 14);
  assert.equal(ride.seats.length, 14);
  const world = new T.Matrix4();
  for (const distance of [3, 58, 45, 38]) {
    ride.detail(distance);
    for (let i = 0; i <= 40; i++) {
      ride.tick((ride.duration * i) / 40);
      ride.root.updateMatrixWorld(true);
      ride.seats.forEach((eye, j) => {
        bank.getMatrixAt(j, world);
        world.premultiply(bank.matrixWorld);
        assert(
          world.elements.every(
            (v, n) => Math.abs(v - eye.parent.matrixWorld.elements[n]) < 1e-5,
          ),
        );
      });
    }
  }
});
test("swing landing LOD preserves each tread and brass lip through zoom hysteresis", async () => {
  const { model } = await import("../art.ts"),
    { treadHeight, treadRadius } = await import("../dock.ts");
  const ride = model(make(5, 0, 0)),
    frame = ride.root.children[0].children.find(
      (o) =>
        o.isMesh &&
        o.name !== "tide-fences" &&
        o.geometry.attributes.position.count > 1000,
    );
  ride.root.updateMatrixWorld(true);
  const near = frame.geometry;
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 2);
  for (const d of [3, 58, 45, 38]) {
    ride.detail(d);
    const far = d === 58 || d === 45;
    assert.equal(frame.geometry === near, !far);
    if (far) assert(frame.geometry.index.count < near.index.count);
    for (let step = 1; step <= 10; step++) {
      const a = Math.PI / 48;
      for (const offset of [0.16, 0.03]) {
        const r = treadRadius(step) - offset;
        ray.ray.origin.set(Math.sin(a) * r, 2.05, Math.cos(a) * r);
        const [hit] = ray.intersectObject(frame, false);
        assert(hit && Math.abs(hit.point.y - treadHeight(step)) < 1e-5);
        const color = new T.Color().fromBufferAttribute(
          frame.geometry.attributes.color,
          hit.face.a,
        );
        assert.equal(color.getHex() === 0xffb232, offset === 0.03);
      }
    }
  }
});
test("guest head surfaces stay closed, finite and correctly wound in both detail levels", async () => {
  const { coiffure, face, capCrown, knot, bill } = await import(
    "../portrait.ts"
  );
  for (const build of [
    face,
    capCrown,
    bill,
    knot,
    ...Array.from({ length: 5 }, (_, i) => (mid) => coiffure(i, mid)),
  ]) {
    const near = build(false),
      mid = build(true);
    assert(mid.index.count < near.index.count);
    for (const geo of [near, mid]) {
      const { position: p, normal: n, tint } = geo.attributes;
      assert.equal(p.count, tint.count);
      assert(n.array.every(Number.isFinite));
      assert(tint.array.every((x) => x > 0 && x <= 1.4));
      const edges = new Map(),
        a = new T.Vector3(),
        b = new T.Vector3(),
        c = new T.Vector3();
      let volume = 0;
      const ix = geo.index.array;
      for (let j = 0; j < ix.length; j += 3) {
        a.fromBufferAttribute(p, ix[j]);
        b.fromBufferAttribute(p, ix[j + 1]);
        c.fromBufferAttribute(p, ix[j + 2]);
        volume += a.dot(b.cross(c)) / 6;
        for (let t = 0; t < 3; t++) {
          const x = ix[j + t],
            y = ix[j + ((t + 1) % 3)],
            key = x * p.count + y;
          assert(!edges.has(key));
          edges.set(key, y * p.count + x);
        }
      }
      assert(volume > 0);
      for (const rev of edges.values()) assert(edges.has(rev));
      geo.computeBoundingBox();
      assert(geo.boundingBox.max.y < 1.89 && geo.boundingBox.min.y > 1.3);
    }
  }
});
test("crowd view preserves shadow casters and passenger tint through camera reversals", async () => {
  const { crowdView } = await import("../crowd-view.ts");
  const batch = new T.InstancedMesh(
    new T.SphereGeometry(0.25),
    new T.MeshBasicMaterial(),
    6,
  );
  const matrix = new T.Matrix4(),
    color = new T.Color();
  const coords = [
    [0, 0, 3],
    [0, 0, -4],
    [10, 0, -1],
    [1, 0, -4],
    [2.15, 0, -2],
    [0, 0, 7],
  ];
  coords.forEach((v, i) => {
    batch.setMatrixAt(i, matrix.makeTranslation(...v));
    batch.setColorAt(i, new T.Color(i + 1, 0, 0));
  });
  const partition = crowdView([batch]),
    cam = new T.PerspectiveCamera(90, 1, 0.1, 50),
    sun = new T.OrthographicCamera();
  function ids() {
    return Array.from({ length: batch.count }, (_, i) => {
      batch.getColorAt(i, color);
      batch.getMatrixAt(i, matrix);
      const xyz = new T.Vector3().setFromMatrixPosition(matrix);
      assert(xyz.distanceTo(new T.Vector3(...coords[color.r - 1])) < 1e-5);
      return color.r;
    });
  }
  for (const [yaw, expected] of [
    [0, [2, 4, 5]],
    [Math.PI, [1, 6]],
    [0, [2, 4, 5]],
  ]) {
    cam.rotation.y = yaw;
    partition(cam);
    assert.deepEqual(ids().sort(), [1, 2, 3, 4, 5, 6]);
    batch.onBeforeRender(null, null, cam);
    assert.deepEqual(ids().sort(), expected);
    batch.onAfterRender();
    assert.equal(batch.count, 6);
    batch.onBeforeRender(null, null, sun);
    assert.equal(batch.count, 6);
    batch.onAfterRender();
  }
  batch.count = 0;
  partition(cam);
  batch.onBeforeRender(null, null, cam);
  assert.equal(batch.count, 0);
});
test("walkers open a lane on either axis without changing routes, crossing the curb or sliding on pause", async () => {
  const { createSpacing } = await import("../spacing.ts");
  for (const [x, z, dx, dz] of [
    [0, 40, 0, 4],
    [8, 32, 4, 0],
  ]) {
    for (const offset of [-1.5, 0, 1.5]) {
      const park = fresh(true),
        net = roads(park),
        layout = createSpacing();
      const observer = { x: x + (dz ? offset : 0), z: z + (dx ? offset : 0) };
      park.people = [
        {
          ...observer,
          path: [[observer.x + dx, observer.z + dz]],
          state: "walk",
        },
      ];
      const snapshot = JSON.stringify(park),
        actor = park.people[0];
      layout.update(park, net.reach, 0, observer);
      const feet = layout.at(actor);
      assert(Math.hypot(feet.x - observer.x, feet.z - observer.z) > 0.68);
      assert(Math.abs(feet.x - x) <= 1.63 && Math.abs(feet.z - z) <= 1.63);
      const paused = structuredClone(feet);
      layout.update(park, net.reach, 0, observer);
      assert.deepEqual(feet, paused);
      assert.equal(JSON.stringify(park), snapshot);
      layout.update(park, net.reach, 0.1);
      assert(Math.hypot(feet.x - paused.x, feet.z - paused.z) <= 0.232001);
    }
  }
});
test("flying-chair shoes hold each tread through stance with connected knees", async () => {
  const { Object3D, Vector3 } = await import("three");
  const { railAngle, stairSolver } = await import("../stair.ts");
  const { treadHeight, treadRadius, landing } = await import("../dock.ts");
  const solve = stairSolver(),
    actor = new Object3D();
  for (const up of [true, false])
    for (const turn of [-3, 0, 3])
      for (let i = 0; i <= 10; i++) {
        let planted;
        for (const offset of [-0.48, 0, 0.48]) {
          const q = i + offset,
            gate = 1.8,
            angle = railAngle(gate, turn, q),
            radius = treadRadius(q) + landing.run / 2;
          actor.position.set(
            8 + radius * Math.sin(angle),
            0,
            -4 + radius * Math.cos(angle),
          );
          actor.rotation.set(0, angle + (up ? Math.PI : 0), 0);
          const legs = solve(
            { q, gate, turn, x: 8, z: -4, base: 0.42, up, weight: 1 },
            actor,
          );
          const foot = new Vector3(0, -0.393, 0.052).applyMatrix4(
            legs[i % 2].shoe,
          );
          assert(Math.abs(foot.y - 0.42 - treadHeight(i) - 0.0015) < 1e-6);
          if (planted) assert(foot.distanceTo(planted) < 1e-6);
          planted = foot;
          for (const leg of legs) {
            assert(
              new Vector3(0, -0.35, 0)
                .applyMatrix4(leg.thigh)
                .distanceTo(new Vector3().setFromMatrixPosition(leg.calf)) <
                1e-6,
            );
            assert(
              new Vector3(0, -0.275, 0)
                .applyMatrix4(leg.calf)
                .distanceTo(leg.ankle) < 1e-6,
            );
          }
        }
      }
});
test("paired swing riders keep shoulder clearance and stay within leg reach across all batch sizes", async () => {
  const { scan } = await import("./lanes.mjs");
  const samples = await scan(process.cwd(), Math.PI / 2);
  assert.equal(samples.length, 66);
  for (const r of samples) {
    assert(
      r.reach > 0.5 && r.reach <= 0.625 && r.height > 0.5,
      JSON.stringify(r),
    );
    for (const band of r.stats) assert(band.min >= 0.53, JSON.stringify(r));
  }
});
test("an old flying-chair trip keeps its seat order until the next dispatch", async () => {
  const { chairIndex } = await import("../transfer.ts");
  const { board } = await import("../sim.ts");
  const b = make(5, 0, 0),
    s = fresh();
  delete b.paired;
  b.batch = 12;
  b.clock = 3;
  const order = () => Array.from({ length: 12 }, (_, i) => chairIndex(b, i));
  assert.deepEqual(
    order(),
    Array.from({ length: 12 }, (_, i) => i),
  );
  b.clock = 0;
  b.batch = 0;
  board(s, { missing: () => false }, b);
  assert(b.paired);
  assert.equal(order()[0], 0);
  assert.equal(new Set(order()).size, 12);
  assert.deepEqual(
    order().sort((a, b) => a - b),
    Array.from({ length: 12 }, (_, i) => i),
  );
});
test("Tide sliding restraints clear the boarding side, then lock before rotation at both detail levels", async () => {
  const { model, swingStay } = await import("../art.ts");
  const { grip } = await import("../grip.ts");
  const b = make(5, 8, 4, Math.PI / 2),
    v = model(b);
  b.batch = 12;
  const bar = v.root.getObjectByName("tide-bar"),
    stays = v.root.getObjectByName("suspension"),
    mat = new T.Matrix4();
  assert.equal(bar.count, 12);
  for (const lod of [3, 80]) {
    v.detail(lod);
    for (const d of [-1, 1]) {
      const vertices = stays.geometry.attributes.position;
      let count = 0;
      for (let j = 0; j < vertices.count; j++) {
        const y = vertices.getY(j);
        if (Math.abs(y + 4.02) > 0.001 && Math.abs(y + 5.97) > 0.001) continue;
        const dx = vertices.getX(j) - swingStay.back,
          dz = vertices.getZ(j) - d * swingStay.half;
        if (Math.abs(Math.hypot(dx, dz) - swingStay.radius) < 0.001) count++;
      }
      assert(count >= 12);
    }
    for (const [remaining, slide] of [
      [36, 0.82],
      [30.16, 0.41],
      [30, 0],
      [19, 0],
      [6, 0],
      [5.84, 0.41],
      [4, 0.82],
    ]) {
      b.clock = remaining + 0.02;
      v.tick(Math.min(24, Math.max(0, 30 - remaining)), 0.02);
      v.root.updateMatrixWorld(true);
      v.seats.forEach((eye, i) => {
        bar.getMatrixAt(i, mat);
        mat.premultiply(bar.parent.matrixWorld);
        for (const d of [-1, 1]) {
          const tip = new T.Vector3(d * grip.side, grip.y, grip.z);
          assert(
            tip
              .clone()
              .applyMatrix4(mat)
              .distanceTo(
                tip
                  .add(new T.Vector3(slide, 0, 0))
                  .applyMatrix4(eye.parent.matrixWorld),
              ) < 1e-5,
          );
        }
      });
    }
  }
});
test("Tide reuses motionless seat matrices while a stationary rotor can still close its gate", async () => {
  const { model } = await import("../art.ts");
  const b = make(5, 0, 0),
    ride = model(b);
  b.batch = 12;
  b.clock = 31;
  const layers = ["rotor-frame", "suspension", "tide-chairs", "tide-bar"].map(
    (k) => ride.root.getObjectByName(k),
  );
  const versions = () => layers.map((m) => m.instanceMatrix.version);
  ride.tick(0);
  const initial = versions();
  for (let i = 0; i < 5; i++) ride.tick(0);
  assert.deepEqual(versions(), initial);
  b.clock = 30.16;
  ride.tick(0);
  assert.deepEqual(
    versions(),
    initial.map((n, i) => n + Number(i === 3)),
  );
  b.clock = 29;
  ride.tick(1);
  assert.deepEqual(
    versions(),
    initial.map((n, i) => n + Number(i > 0) + Number(i === 3)),
  );
  const active = versions();
  ride.tick(1);
  assert.deepEqual(versions(), active);
  for (const distance of [3, 80, 3]) {
    ride.detail(distance);
    const g = layers[2].geometry;
    assert.equal(g.attributes.chairColor.count, 12);
    assert.equal(g.attributes.chairFinish.count, 12);
    assert.deepEqual(new Set(g.attributes.shell.array), new Set([0, 1]));
    assert.equal(
      new Set(
        Array.from({ length: 12 }, (_, i) =>
          new T.Vector3()
            .fromBufferAttribute(g.attributes.chairColor, i)
            .toArray()
            .join(),
        ),
      ).size,
      5,
    );
  }
});
test("rigid vertex compaction preserves paint, material, hard edges and indexed ranges", async () => {
  const { compactRigid } = await import("../compact.ts");
  const g = new T.BufferGeometry();
  const field = (key, N, values, norm = false) =>
    g.setAttribute(key, new T.BufferAttribute(values, N, norm));
  const count = 7;
  for (const key of ["position", "normal", "color", "finish", "shell"]) {
    const size = key === "shell" ? 1 : 3;
    const data =
      key === "finish" || key === "shell"
        ? new Uint8Array(count * size)
        : new Float32Array(count * size);
    data[
      ["position", "normal", "color", "finish", "shell"].indexOf(key) * size
    ] = key === "position" ? 1e-9 : 1;
    field(key, size, data, key === "finish");
  }
  g.setIndex([0, 1, 3, 4, 5, 6, 2, 5, 0]);
  g.addGroup(0, 3);
  g.addGroup(3, 6);
  function expand() {
    return Array.from(g.index.array, (i) =>
      Object.values(g.attributes).map((a) =>
        Array.from(a.array.slice(a.itemSize * i, a.itemSize * (i + 1))),
      ),
    );
  }
  const original = expand();
  compactRigid(g);
  assert.equal(g.attributes.position.count, 6);
  assert.equal(g.attributes.finish.normalized, true);
  assert.deepEqual(expand(), original);
  assert.deepEqual(
    g.groups.map(({ start, count }) => [start, count]),
    [
      [0, 3],
      [3, 6],
    ],
  );
});

test("coastal prefix reuses stable slots, preserves offscreen shadows and follows turns", async () => {
  const { timberSelection } = await import("../timber.ts");
  const mesh = new T.InstancedMesh(
    new T.BoxGeometry(1, 9, 1).translate(0, 4, 0),
    new T.MeshBasicMaterial(),
    4,
  );
  const poses = [
    [8, -6],
    [0, -6],
    [0, 6],
    [0, -22],
  ].map(([x, z], i) =>
    new T.Matrix4()
      .makeRotationY(0.5 * i)
      .scale(new T.Vector3(i === 1 ? -1 : 1, 1, 1))
      .setPosition(x, 0, z),
  );
  const update = timberSelection(
    mesh,
    poses,
    poses.map((_, i) => new T.Color(i, 1, 1)),
  );
  const camera = new T.PerspectiveCamera(60, 1, 0.1, 100);
  function pass(x, y, angle, ids, total) {
    camera.position.set(x, y, 0);
    camera.rotation.y = angle;
    camera.updateMatrixWorld();
    const clip = new T.Matrix4().multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    update(
      camera.position,
      clip,
      new T.Frustum().setFromProjectionMatrix(clip),
    );
    assert.equal(mesh.visible, total > 0);
    assert.equal(mesh.count, total);
    if (!total) return;
    const order = Array.from({ length: total }, (_, i) =>
      mesh.instanceColor.getX(i),
    );
    assert.deepEqual(order.slice().sort(), [0, 1, 2]);
    order.forEach((id, i) =>
      assert.deepEqual(
        mesh.instanceMatrix.array.slice(i * 16, i * 16 + 16),
        new Float32Array(poses[id].elements),
      ),
    );
    mesh.onBeforeRender();
    assert.deepEqual(order.slice(0, mesh.count), ids);
    mesh.onAfterRender();
    assert.equal(mesh.count, total);
  }
  pass(0, 1, 0, [1], 3);
  const v = mesh.instanceMatrix.version;
  pass(0.001, 1, 0, [1], 3);
  assert.equal(mesh.instanceMatrix.version, v);
  pass(0, 1, Math.PI, [2], 3);
  assert.equal(mesh.instanceMatrix.version, v + 1);
  pass(0, 7, 0, [], 0);
  pass(0, 1, 0, [1], 3);
});

test("both canvas packs clear the shared chair shell in close and street batches", async () => {
  const { measure } = await import("./pack-clearance.mjs");
  const rows = await measure(".");
  assert.deepEqual(
    rows.map((r) => [r.distance, r.outfit]),
    [
      [3, 0],
      [3, 3],
      [17, 0],
      [17, 3],
    ],
  );
  for (const row of rows) {
    assert.ok(row.samples >= 40);
    assert.ok(row.minDepthMm > 12);
    assert.equal(row.penetration, 0);
  }
});
test("both shoulder straps span the chest and wrap over the shirt in each detailed mesh", async () => {
  const { satchel } = await import("../satchel.ts");
  for (const teal of [false, true]) {
    const body = new T.Group();
    satchel(body, teal);
    const straps = body.children.filter(
      (m) => m.geometry instanceof T.TubeGeometry && m.userData.distant,
    );
    assert.equal(straps.length, 2);
    for (const [i, m] of straps.entries()) {
      for (const g of [m.geometry, m.userData.distant]) {
        const p = g.attributes.position;
        const side = i === 0 ? -1 : 1;
        let chest = false,
          top = false;
        for (let j = 0; j < p.count; j++) {
          assert.ok(p.getX(j) * side > 0.09);
          if (p.getY(j) > 1.36) top = true;
          if (p.getZ(j) > 0.12 && p.getY(j) > 1.1 && p.getY(j) < 1.3)
            chest = true;
        }
        assert.ok(chest && top);
        assert.ok(p.getZ(0) < -0.12 && p.getZ(p.count - 1) < -0.12);
      }
    }
  }
});

test("Laurel saddle and irons follow the occupied hip and both boot soles", async () => {
  const { inspect } = await import("./saddle-fit.mjs");
  const rows = await inspect(".");
  assert.deepEqual(
    rows.map((x) => x.distance),
    [3, 17],
  );
  for (const r of rows) {
    assert.ok(Math.abs(r.seatGap) < 0.002);
    assert.equal(r.stepGap.length, 2);
    for (const gap of r.stepGap)
      assert.ok(Number.isFinite(gap) && Math.abs(gap) < 0.001);
    for (const part of ["thigh", "body", "lower-leg"]) {
      assert.ok(r[part].samples >= 150);
      assert.equal(r[part].hits, 0);
    }
  }
});
test("Laurel carving keeps five finite paint variants and switches back from aerial silhouettes", async () => {
  const { model } = await import("../art.ts");
  const ride = model(make(3, 0, 0));
  const meshes = Array.from({ length: 5 }, (_, i) =>
    ride.root.getObjectByName("carriage-" + i),
  );
  const sources = meshes.map((m) => m.geometry);
  for (const d of [3, 80, 4]) {
    ride.detail(d);
    for (const [i, m] of meshes.entries()) {
      const g = m.geometry;
      assert.equal(g === sources[i], d !== 80);
      if (d === 80) assert.ok(g.index.count < sources[i].index.count * 0.5);
      for (const k of ["position", "color", "normal", "finish"]) {
        const attr = g.attributes[k];
        assert.equal(attr.count, g.attributes.position.count);
        assert.ok(attr.array.every(Number.isFinite));
      }
    }
    assert.equal(
      new Set(
        meshes.map((m) => m.geometry.attributes.color.array.slice(0, 3).join()),
      ).size,
      5,
    );
  }
});

test("Laurel lifts use the passenger clock at rest and stow before motion in all ten bays", async () => {
  const { model } = await import("../art.ts");
  const { deck, elevation, stopHeight } = await import("../mount.ts");
  const b = make(3, 0, 0),
    v = model(b),
    step = v.root.getObjectByName("mount-step"),
    skirt = v.root.getObjectByName("mount-skirt"),
    m = new T.Matrix4();
  b.batch = 10;
  assert.equal(step.count, 10);
  for (let j = 0; j <= 500; j++) {
    const elapsed = j * 0.01;
    for (const exit of [false, true]) {
      b.clock = (exit ? 5 : 29) - elapsed;
      const time = exit ? 19 : 0;
      v.tick(time);
      for (let i = 0; i < 10; i++) {
        const p = passenger(b, i);
        const t =
          p.phase === "enter"
            ? p.progress
            : p.phase === "exit"
              ? 1 - p.progress
              : 1;
        step.getMatrixAt(i, m);
        assert.ok(Math.abs(m.elements[13] - deck - elevation(t)) < 1e-6);
        assert.ok(Math.abs(v.seats[i].parent.position.y - stopHeight) < 1e-6);
        skirt.getMatrixAt(i, m);
        assert.ok(m.elements[5] > 0);
      }
      const n = step.instanceMatrix.version;
      v.tick(time);
      assert.equal(n, step.instanceMatrix.version);
    }
  }
  b.clock = 12;
  v.tick(12);
  for (let i = 0; i < 10; i++) {
    step.getMatrixAt(i, m);
    assert.ok(Math.abs(m.elements[13] - deck) < 1e-6);
  }
});

test("Laurel boarding keeps the inside boot and lifted hand clear of the mount at every bay", async () => {
  const { scan } = await import("./mount-fit.mjs");
  const samples = await scan(".", true);
  assert.equal(samples.length, 4);
  for (const { rows } of samples) {
    for (const key of [
      "boot0",
      "boot1",
      "body",
      "paired",
      "rider-left",
      "rider-right",
      "rider-upper",
    ]) {
      assert.ok(rows[key].frames >= 400);
      assert.equal(rows[key].hit, 0, JSON.stringify(rows[key]));
    }
    assert.equal(rows.boot0.frames, 710);
    assert.equal(rows.boot1.frames, 710);
    assert.ok(rows["rider-left"].gripSamples > 0);
    assert.ok(rows["rider-right"].gripSamples > 0);
  }
});

test("Laurel keeps two clear entry files regardless of the departure gate", async () => {
  const { spacing } = await import("./mount-spacing.mjs");
  const result = (await spacing(".", true)).filter(s => s.phase === "enter");
  assert.deepEqual(result.map(s => s.offset), [-4, 0, 4]);
  for (const gate of result) {
    for (const row of gate.rows) {
      assert.ok(row.min >= 0.53, JSON.stringify({gate:gate.offset, row}));
    }
  }
});

test("Laurel cubic paths clear posts and avoid a sprint spike between keys", async () => {
  const { motion } = await import("./gate-motion.mjs");
  const metrics = await motion(".");
  assert.ok(metrics.rail > 0.39);
  assert.ok(metrics.min >= 0.53);
  assert.ok(metrics.at168 >= 0.53);
  // Do not exceed the fastest approach of the 0.4.36 station.
  assert.ok(metrics.peak <= 5.69);
});

test("Laurel departure curves keep every load clear through all three openings", async () => {
  const { departures } = await import("./exit-motion.mjs");
  const results = await departures(".");
  assert.equal(results.length, 30);
  for (const row of results) {
    const detail = JSON.stringify(row);
    assert.ok(row.size === 1 || row.min >= 0.53, detail);
    assert.ok(row.rail > 0.394 && Number.isFinite(row.rail), detail);
    assert.ok(row.peak < 8.7, detail);
  }
});

test("sun cache restores dynamic depth each frame and invalidates on layout, light, LOD and quality changes", async () => {
  const { sunCache } = await import("../sun-cache.ts");
  const { Scene, Mesh, BoxGeometry, DirectionalLight, PerspectiveCamera, PCFShadowMap } = await import("three");
  const sun = new DirectionalLight(), scene = new Scene(), camera = new PerspectiveCamera();
  const fixed = new Mesh(new BoxGeometry()), rotor = new Mesh(new BoxGeometry());
  fixed.castShadow = rotor.castShadow = true;
  scene.add(fixed, rotor, sun);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(1024);
  let target = null, disposed = 0, copies = 0, complete = true;
  const log = [];
  const gl = {
    FRAMEBUFFER_COMPLETE: 1,
    getParameter: () => target,
    checkFramebufferStatus: () => Number(complete),
    bindFramebuffer() {},
    blitFramebuffer() { copies++; },
  };
  const renderer = {
    domElement: {addEventListener() {}},
    getContext: () => gl,
    getRenderTarget: () => target,
    setRenderTarget(t) { target = t; },
    clear() {},
    shadowMap: {
      enabled: true, autoUpdate: true, type: PCFShadowMap,
      render() {
        target = sun.shadow.map ??= {dispose() { disposed++; }};
        renderer.clear();
        log.push([fixed.castShadow,rotor.castShadow]);
        target = null;
      }
    }
  };
  const clear=renderer.clear;
  sunCache(renderer,sun)(fixed);
  function frame() {
    log.length=0;
    scene.updateMatrixWorld(true);
    renderer.shadowMap.render([sun],scene,camera);
    assert.equal(renderer.clear,clear);
    assert.ok(fixed.castShadow && rotor.castShadow);
    return log.slice();
  }
  const rebuild=[[true,false],[false,true]], reuse=[[false,true]], full=[[true,true]];
  assert.deepEqual(frame(),rebuild);
  rotor.position.x=1;
  assert.deepEqual(frame(),reuse);
  assert.equal(copies,2);
  fixed.position.x=3;
  assert.deepEqual(frame(),rebuild);
  fixed.geometry=new BoxGeometry(2);
  assert.deepEqual(frame(),rebuild);
  sun.position.y=27;
  assert.deepEqual(frame(),rebuild);
  sun.shadow.mapSize.setScalar(2048);
  assert.deepEqual(frame(),full);
  assert.equal(disposed,1);
  sun.shadow.mapSize.setScalar(1024);
  complete=false;
  assert.deepEqual(frame(),[[true,false],[true,true]]);
  assert.deepEqual(frame(),full);
  assert.equal(disposed,2);
});

test("coaster shares body buffers within one train and releases both levels once", async () => {
  const { model } = await import("../art.ts");
  const { releaseModel } = await import("../lod.ts");
  const train = model(make(1, 0, 0));
  const ghost = model(make(1, 0, 0));
  const shells = ride => ride.seats.filter((_,i) => !(i%2))
    .map(seat => seat.parent.children.find(o => o.isMesh));
  const cars = shells(train), preview = shells(ghost);
  assert.equal(cars.length,4);
  assert.equal(new Set(cars.map(m=>m.parent)).size,4);
  const buffers = [cars[0].geometry,cars[0].geometry.userData.detail];
  const disposed = [0,0];
  buffers.forEach((g,i)=>g.addEventListener("dispose",()=>disposed[i]++));
  for (const d of [3,80,3,80]) {
    train.detail(d);
    ghost.detail(d);
    for(const m of cars) assert.equal(m.geometry,buffers[Number(d===80)]);
    assert.notEqual(preview[0].geometry,cars[0].geometry);
  }
  releaseModel(ghost.root);
  assert.deepEqual(disposed,[0,0]);
  train.tick(train.duration*.37);
  train.root.updateMatrixWorld(true);
  assert.equal(new Set(cars.map(m=>m.matrixWorld.elements.join())).size,4);
  releaseModel(train.root);
  assert.deepEqual(disposed,[1,1]);
});

test("ship restraint stays centred on both hand targets and inside a paired seat", async () => {
  const { model } = await import("../art.ts");
  const { grip } = await import("../grip.ts");
  const ship = model(make(6,0,0));
  const bank = ship.root.getObjectByName("ship-seats");
  const ray = new T.Raycaster();
  for (const distance of [3,80,3]) {
    ship.detail(distance);
    const geo = bank.geometry;
    geo.computeBoundingBox();
    assert.ok(geo.boundingBox.min.x > -0.46 && geo.boundingBox.max.x < 0.46);
    const sample = new T.Mesh(geo,new T.MeshBasicMaterial());
    for (const d of [-1,1]) {
      ray.set(new T.Vector3(d*grip.side,grip.y,1), new T.Vector3(0,0,-1));
      const hit = ray.intersectObject(sample)[0];
      assert.ok(Math.abs(hit.point.z - grip.z - grip.radius)<0.011);
      const paint = new T.Color().fromBufferAttribute(geo.attributes.color,hit.face.a);
      assert.equal(paint.getHex(),distance===3 ? 0x245667 : 0xffb232);
      ray.set(new T.Vector3(d,grip.y,grip.z),new T.Vector3(-d,0,0));
      if(distance===3) assert.ok(Math.abs(ray.intersectObject(sample)[0].point.x*d-0.455)<1e-5);
    }
  }
});

test("ship badge sits against an outward facing crown and leaves the far shell intact", async () => {
  const { model } = await import("../art.ts");
  const ship = model(make(6, 0, 0));
  const bank = ship.root.getObjectByName("ship-seats");
  for (const distance of [3, 80, 3]) {
    ship.detail(distance);
    const geo = bank.geometry;
    const sample = new T.Mesh(geo, new T.MeshBasicMaterial());
    const layers = (x,y) => new T.Raycaster(
      new T.Vector3(x,y,-1), new T.Vector3(0,0,1)
    ).intersectObject(sample).map(h => ({
      z:h.point.z,
      color:new T.Color().fromBufferAttribute(geo.attributes.color,h.face.a).getHex()
    }));
    if (distance===80) {
      assert.equal(layers(0,0.68)[0].color,0xe95239);
      continue;
    }
    assert.equal(layers(0,0.68)[0].color,0xffb232);
    for (const x of [-0.25,-0.12,0,0.12,0.25]) {
      for (const y of [0.65,0.68,0.71]) {
        const hits=layers(x,y);
        const pad=hits.find(h=>h.color===0x245667);
        const rim=hits.findLast(h=>h.color===0xffb232);
        const shell=hits.find(h=>h.color===0xe95239);
        assert.ok(pad && rim && shell);
        assert.ok(rim.z<pad.z && pad.z<shell.z && shell.z-rim.z<0.035);
      }
    }
    for(const d of [-1,1]){
      // The original shell used to pierce the rolled front at its bevel.
      for(const u of [0.315,0.34,0.35,0.375]){
        const front=new T.Raycaster(new T.Vector3(u*d,0.727,0),new T.Vector3(0,0,-1));
        const hit=front.intersectObject(sample)[0];
        assert.equal(new T.Color().fromBufferAttribute(geo.attributes.color,hit.face.a).getHex(),0x245667);
      }
      assert.equal(layers(0.12*d,0.7)[0].color,0xffe9ba);
      assert.equal(layers(0.162*d,0.26)[0].color,0xa9babb);
    }
  }
});

test("both bag styles clear the ship upholstery in close and street views", async () => {
  const { measure } = await import("./pack-clearance.mjs");
  const rows = await measure(".", true);
  assert.equal(rows.length,4);
  for (const row of rows) {
    assert.ok(row.samples >= 40);
    assert.ok(row.minDepthMm > 12);
    assert.equal(row.penetration, 0);
  }
});

test("wheel ceiling encloses the lens and conceals four post ends at both LODs", async () => {
  const { model } = await import("../art.ts");
  const wheel = model(make(2, 0, 0));
  const cabins = [];
  wheel.root.traverse(m => {
    if (m.isInstancedMesh && m.count < 16) cabins.push(m);
  });
  assert.deepEqual(cabins.map(m => m.count), [4,3,3,3,3]);
  for (const distance of [3,80,3]) {
    wheel.detail(distance);
    for (const cabin of cabins) {
      const sample = new T.Mesh(cabin.geometry,new T.MeshBasicMaterial());
      const ray = new T.Raycaster();
      function hit(x,z,up) {
        ray.set(new T.Vector3(x,up ? -0.8 : 0.4,z),new T.Vector3(0,up ? 1 : -1,0));
        const h = ray.intersectObject(sample)[0];
        assert.ok(h);
        return h;
      }
      for (let j=0;j<24;j++) {
        const a=(j+.31)*Math.PI/12;
        for (const r of [.081,.37,.64,.83,1.06]) {
          const x=r*Math.cos(a), z=r*Math.sin(a);
          const ceiling=hit(x,z,true),roof=hit(x,z,false);
          assert.ok(ceiling.point.y>=-.5 && ceiling.point.y<-.2);
          assert.ok(roof.point.y>ceiling.point.y);
          if(distance===3 && r===.081){
            const paint=new T.Color().fromBufferAttribute(cabin.geometry.attributes.color,ceiling.face.a);
            assert.equal(paint.getHex(),0xffedc9);
          }
        }
      }
      for (const x of [-.72,.72]) for (const z of [-.63,.63]) {
        assert.ok(hit(x,z,false).point.y > -.39);
        assert.ok(hit(x*.923,z*.923,true).point.y < -.40);
      }
    }
  }
});

test("wheel passengers follow the four treads and clear both handrails for every gate", async () => {
  const {transition}=await import("../transfer.ts");
  for(const offset of [-4,0,4]) for(const phase of ["enter","exit"]) {
    const b=make(2,0,0);
    b.batch=16;
    b.exitOffset=offset;
    const seen=new Set();
    const actor=new T.Object3D();
    for(let j=0;j<=1000;j++){
      actor.position.set(0,1.43,0.84);
      actor.quaternion.identity();
      transition(actor,b,0,{phase,progress:j/1000},0);
      const {x,y,z}=actor.position;
      const gap=Math.hypot(2.39-Math.abs(x),z-Math.max(2.14,Math.min(z,4.46)));
      assert.ok(gap>0.58);
      for(let i=0;i<4;i++) if(Math.abs(z-(3.5+i*.38))<.055) {
        seen.add(i);
        assert.ok(Math.abs(y-(.68-.09*i))<.01,JSON.stringify({offset,phase,i,y,z}));
      }
    }
    assert.equal(seen.size,4);
  }
});

test("wheel culling retains all shadow casters and restores every cabin after a camera turn", async () => {
  const {model}=await import("../art.ts");
  const b=make(2,16,-8);
  b.a=Math.PI/2;
  b.h=1.5;
  const ride=model(b),camera=new T.PerspectiveCamera(54,1.7,.05,150);
  const shadow=new T.OrthographicCamera();
  const shells=[];
  ride.root.traverse(m=>{if(m.isInstancedMesh && m.count<16) shells.push(m)});
  assert.equal(shells.length,5);
  const matrix=new T.Matrix4();
  function positions(mesh) {
    return Array.from({length:mesh.count},(_,i)=>{
      mesh.getMatrixAt(i,matrix);
      return matrix.elements.join(",");
    }).sort();
  }
  for(const phase of [0,.27,.71]) {
    ride.tick(phase*ride.duration,0);
    const full=shells.map(positions);
    const eye=ride.seats[0];
    eye.getWorldPosition(camera.position);
    eye.getWorldQuaternion(camera.quaternion);
    for(const mode of ["seat","away","wide"]){
      if(mode==="away") camera.position.y+=70;
      if(mode==="wide"){
        camera.position.set(16,14,55);
        camera.lookAt(16,14,-8);
      }
      camera.updateMatrixWorld();
      ride.prepareCabins(camera);
      let visible=0;
      for(const [i,m] of shells.entries()){
        assert.deepEqual(positions(m),full[i]);
        m.onBeforeRender(null,null,camera);
        visible+=m.count;
        if(mode==="seat" && i===0) assert.ok(positions(m).includes(eye.parent.matrix.elements.map(Math.fround).join(",")));
        m.onAfterRender();
        assert.equal(m.count,full[i].length);
        m.onBeforeRender(null,null,shadow);
        assert.equal(m.count,full[i].length);
        m.onAfterRender();
      }
      if(mode==="seat")assert.ok(visible>=1&&visible<16);
      else assert.equal(visible,mode==="wide"?16:0);
    }
  }
});

test("wheel shoe meshes stay grounded across all treads at both crowd distances", async () => {
  const { scan } = await import("./wheel-feet.mjs");
  const rows = await scan(".");
  assert.equal(rows.length, 8);
  for (const row of rows) {
    assert.ok(row.frames > 300);
    assert.equal(row.contacts, row.frames);
    assert.equal(row.levels, 4);
    assert.equal(row.buried + row.air, 0);
    assert.ok(row.min >= 0 && row.max < 0.004);
  }
});

test("rotated wheel exits keep feet fixed in stance with connected knees and smooth hip travel", async () => {
  const { transition } = await import("../transfer.ts");
  const { stairSolver } = await import("../stair.ts");
  const solve = stairSolver(),
    actor = new T.Object3D();
  for (const phase of ["enter", "exit"])
    for (const exit of [-4, 0, 4]) {
      const b = make(2, -8, 12);
      b.a = Math.PI / 2;
      b.h = 0.65;
      b.exitOffset = exit;
      b.batch = 16;
      const planted = new Map();
      let previous;
      for (let i = 0; i <= 5000; i++) {
        actor.position.set(b.x + 0.84, b.h + 1.45, b.z);
        actor.rotation.set(0, b.a, 0);
        const { stairs } = transition(
          actor,
          b,
          0,
          { phase, progress: i / 5000 },
          0,
        );
        if (!stairs || stairs.weight !== 1) continue;
        const legs = solve(stairs, actor);
        if (previous !== undefined)
          assert.ok(Math.abs(previous - actor.position.y) < 0.0015);
        previous = actor.position.y;
        for (const l of legs) {
          assert.ok(
            new T.Vector3(0, -0.35, 0)
              .applyMatrix4(l.thigh)
              .distanceTo(new T.Vector3().setFromMatrixPosition(l.calf)) < 1e-6,
          );
          assert.ok(
            new T.Vector3(0, -0.275, 0)
              .applyMatrix4(l.calf)
              .distanceTo(l.ankle) < 1e-6,
          );
        }
        const n = Math.round(stairs.q);
        if (n < 1 || n > 4 || Math.abs(n - stairs.q) > 0.48) continue;
        const sole = new T.Vector3(0, -0.393, 0.052).applyMatrix4(
          legs[n % 2].shoe,
        );
        if (!planted.has(n)) planted.set(n, sole);
        assert.ok(sole.distanceTo(planted.get(n)) < 1e-6);
      }
      assert.equal(planted.size, 4);
    }
});

import { staticCaster } from "../shadow-faces.ts";
test("sun indices preserve colour order and cover every instance orientation", () => {
  const g = new T.BufferGeometry();
  g.setAttribute(
    "position",
    new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3),
  );
  const original = Array(160).fill([0, 1, 2, 0, 2, 1]).flat();
  g.setIndex(original);
  const m = new T.InstancedMesh(g, new T.MeshStandardMaterial(), 2);
  const sun = new T.DirectionalLight(),
    light = sun.shadow.camera;
  const renderer = { shadowMap: { autoUpdate: true, type: T.PCFShadowMap } };
  const flip = new T.Matrix4().makeRotationY(Math.PI);
  m.castShadow = true;
  m.setMatrixAt(1, flip);
  staticCaster(m, sun);
  function draw(expected) {
    const args = [renderer, m, null, light, g, { side: T.BackSide }, null];
    m.onBeforeShadow(...args);
    const { start, count } = g.drawRange;
    assert.deepEqual([...g.index.array.slice(start, start + count)], expected);
    m.onAfterShadow(...args);
    assert.deepEqual(g.drawRange, { start: 0, count: original.length });
    assert.deepEqual([...g.index.array.slice(0, original.length)], original);
  }
  const front = Array(160).fill([0, 1, 2]).flat();
  const back = Array(160).fill([0, 2, 1]).flat();
  draw(original);
  m.count = 1;
  draw(back);
  const stable = g.index.version;
  draw(back);
  assert.equal(g.index.version, stable);
  light.matrixWorldInverse.copy(flip);
  draw(front);
  m.setMatrixAt(0, flip);
  m.instanceMatrix.needsUpdate = true;
  draw(back);
  renderer.shadowMap.autoUpdate = false;
  draw(original);
});

import { sweep } from "./lift-check.mjs";
test("Aurora frame and both guide tracks clear the moving deck and chairs at both LODs", async () => {
  const { model } = await import("../art.ts");
  const ride = model(make(4, 0, 0));
  const pad = ride.root.getObjectByName("aurora-carriage");
  assert.equal(ride.seats.length, 6);
  for (const distance of [3, 80, 3]) {
    const result = sweep(ride, distance);
    assert.ok(result.faces && result.fixed);
    assert.equal(result.deckRisk, 0);
    assert.equal(result.seatRisk, 0);
    const deck = pad.children.find((part) => part.isMesh);
    // Probe the annulus itself to reject an absent or solid deck.
    const probe = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0));
    for (let i = 0; i < 24; i++) {
      for (const r of [1.15, 1.85, 2.5]) {
        const a = i * Math.PI / 12 + 0.03;
        probe.ray.origin.set(r * Math.cos(a), 3, r * Math.sin(a));
        assert.equal(probe.intersectObject(deck, false).length > 0, r > 1.47);
      }
    }
  }
  for (const [fraction, height] of [[0, 1], [0.32, 14], [0.64, 27], [0.75, 27], [0.85, 14], [1, 1]]) {
    ride.tick(fraction * ride.duration);
    assert.ok(Math.abs(pad.position.y - height) < 1e-6);
  }
});
test("Aurora night halos stay on the mast or crown", async () => {
  const { auroraLights, model, solid } = await import("../art.ts");
  const ride = model(make(4, 0, 0));
  ride.root.updateMatrixWorld(true);
  const body = ride.root.children[0].children.find((m) => m.material === solid);
  let lights = 0;
  auroraLights((x, y, z) => {
    const radial = new T.Vector3(x, 0, z).normalize();
    const origin = new T.Vector3(x, y, z).addScaledVector(radial, 0.15);
    const hit = new T.Raycaster(origin, radial.negate(), 0, 0.19).intersectObject(body, false);
    assert.ok(hit.length && Math.abs(hit[0].distance - 0.153) < 0.001, "missing lamp lens");
    lights++;
  });
  assert.equal(lights, 62);
});

test("Aurora treads and stationary concourse meet the carriage across both LODs", async () => {
  const { model, solid } = await import("../art.ts");
  const { stepZ, stepLevel } = await import("../aurora.ts");
  const ride = model(make(4, 0, 0));
  ride.root.updateMatrixWorld(true);
  const fixed = ride.root.children[0].children.find(m => m.material === solid);
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0,-1,0));
  function level(x,z) {
    ray.ray.origin.set(x, 2, z);
    return ray.intersectObject(fixed,false)[0].point.y;
  }
  for (const d of [3,80]) {
    ride.detail(d);
    for (const x of [-4.31,-.42,.42,4.31])
      for (let i=1;i<=5;i++) assert.ok(Math.abs(level(x,stepZ(i))-stepLevel(i)) < .003);
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12+.025;
      assert.ok(Math.abs(level(3.01*Math.sin(a),3.01*Math.cos(a))-1.26)<.003);
      assert.ok(level(2.72*Math.sin(a),2.72*Math.cos(a))<.4);
    }
  }
});
test("Aurora shoes clear the five risers, deck and grip strips", async () => {
  const { scan } = await import("./tower-feet.mjs");
  const rows=await scan(process.cwd());
  for(const row of rows) for(const part of [row.steps,row.deck,row.sit]){
    assert.ok(part.frames>0);
    assert.equal(part.buried,0);
    assert.equal(part.air,0);
  }
});
test("Aurora entry and discharge separate all six load sizes at all gates", async()=>{
  const {scan}=await import("./tower-spacing.mjs");
  const rows=await scan(process.cwd());
  assert.equal(rows.length,36);
  for(const row of rows){
    assert.ok(row.min>.6);
    assert.ok(row.turn<.26);
    assert.ok(row.speed<7);
  }
});

import { stationaryView } from "../shadow-faces.ts";
test("stationary perspective selection preserves picking, sun indices and camera reversals", () => {
  const g = new T.BufferGeometry();
  g.setAttribute(
    "position",
    new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3),
  );
  const source = Array(500).fill([0, 1, 2, 0, 2, 1]).flat();
  g.setIndex(source);
  const m = new T.Mesh(g, new T.MeshStandardMaterial()),
    sun = new T.DirectionalLight();
  const c = new T.PerspectiveCamera(49, 2, 0.06, 560);
  m.castShadow = true;
  staticCaster(m, sun);
  stationaryView(m, c);
  let width = 800;
  const r = {
    getCurrentViewport: (v) => v.set(0, 0, width, 400),
    getRenderTarget: () => null,
    shadowMap: { autoUpdate: true, type: T.PCFShadowMap },
  };
  const front = Array(500).fill([0, 1, 2]).flat(),
    back = Array(500).fill([0, 2, 1]).flat();
  function verify(expected) {
    const { start, count } = g.drawRange;
    assert.deepEqual([...g.index.array.slice(start, start + count)], expected);
  }
  function draw(expected) {
    const args = [r, null, c, g, m.material, null];
    m.onBeforeRender(...args);
    verify(expected);
    m.onAfterRender(...args);
    verify(source);
  }
  function face(z) {
    c.position.z = z;
    c.lookAt(0, 0, 0);
    c.updateMatrixWorld();
    draw(source);
  }
  face(3);
  draw(front);
  const v = g.index.version;
  draw(front);
  assert.equal(g.index.version, v);
  const args = [r, m, c, sun.shadow.camera, g, { side: T.BackSide }, null];
  m.onBeforeShadow(...args);
  verify(back);
  m.onAfterShadow(...args);
  draw(front);
  width = 400;
  draw(source);
  draw(front);
  face(-3);
  draw(back);
  face(0.08);
  draw(source);
  face(3);
  draw(front);
  m.matrixWorld.makeRotationY(Math.PI);
  draw(source);
  draw(back);
  m.material.side = T.DoubleSide;
  draw(source);
});

import { entrance } from "../entrance.ts";
test("promenade bays meet the limestone arch on both sides and keep a clear opening at each LOD", () => {
  const scene = new T.Scene(),
    { near, far, refresh } = entrance(scene);
  const original = near.instanceMatrix.array.slice();
  for (const x of [0, 40, -40, 0]) {
    refresh(new T.Vector3(x, 1.74, 58));
    assert.equal(near.count + far.count, 38);
    const keys = new Set();
    for (const part of [near, far]) {
      for (let i = 0; i < part.count; i++) {
        const m = new T.Matrix4();
        part.getMatrixAt(i, m);
        const j = Array.from({ length: 38 }, (_, j) => j).find((j) =>
          m.elements.every((v, k) => v === original[16 * j + k]),
        );
        assert.notEqual(j, undefined);
        keys.add(j);
      }
    }
    assert.equal(keys.size, 38);
  }
  for (const y of [1.74, 70]) {
    refresh(new T.Vector3(0, y, 58));
    const sample = (x, h) =>
      new T.Raycaster(
        new T.Vector3(x, h, 52),
        new T.Vector3(0, 0, -1),
        0,
        2,
      ).intersectObjects([near, far].filter((m) => m.visible)).length;
    for (const side of [-1, 1]) {
      for (const x of [0, 1.7, 2.6, 3.25])
        assert.equal(sample(x * side, 0.65), 0);
      for (const x of [3.32, 4, 6.39, 6.41, 59, 62.16])
        assert.ok(sample(x * side, 0.65));
      for (const h of [1.86, 1.905, 1.96, 2.015, 2.18, 2.39])
        assert.ok(sample(6.39 * side, h), h);
    }
  }
});

import { causeway } from "../arrival.ts";
test("approach follows the actual ground triangles after sculpt, load and flatten", () => {
  const lawn = flatGrid(),
    { geometry, fit } = causeway();
  const path = new T.Mesh(geometry),
    soil = new T.Mesh(lawn);
  const down = new T.Vector3(0, -1, 0);
  const ray = new T.Raycaster();
  const zlist = [
    50.001, 50.02, 50.25, 51.05, 51.853, 52.045, 53.8, 54.2, 55.26, 56.29,
    57.997, 58.02, 59.45, 59.999,
  ];
  let baseline;
  for (const land of [
    {},
    { "0,15": 4 },
    { "0,15": -2 },
    { "1,14": 4, "-1,14": -2, "0,15": 3 },
    {},
  ]) {
    sculpt(lawn, land);
    fit(lawn);
    if (!baseline) baseline = geometry.attributes.position.array.slice();
    for (const x of [
      -1.99, -1.9, -1.8, -1.769, -0.7, 0.017, 0.63, 1.6, 1.793, 1.875, 1.984,
    ]) {
      const u = Math.abs(x),
        expected =
          0.094 +
          Math.min(1, Math.max(0, (u - 1.786) / 0.026)) * 0.024 -
          Math.max(0, u - 1.978);
      for (const z of zlist) {
        ray.set(new T.Vector3(x, 30, z), down);
        const top = ray.intersectObject(path)[0],
          bottom = ray.intersectObject(soil)[0];
        assert.ok(
          top &&
            bottom &&
            Math.abs(top.point.y - bottom.point.y - expected) < 0.00001,
          JSON.stringify([x, z, land, top?.point.y, bottom?.point.y]),
        );
      }
    }
  }
  assert.deepEqual(geometry.attributes.position.array, baseline);
});

import { pavementGeometry } from "../paving.ts";
test("the eight paving neighbours follow edits in all 256 layouts without creating diagonal paths", () => {
  const source = new T.BoxGeometry(4, 0.094, 4);
  const offsets = [
    [-4, 0],
    [4, 0],
    [0, -4],
    [0, 4],
    [-4, -4],
    [4, -4],
    [-4, 4],
    [4, 4],
  ];
  for (let mask = 0; mask < 256; mask++) {
    const tiles = [
      make(0, 0, 0),
      ...offsets
        .filter((_, i) => mask & (1 << i))
        .map(([x, z]) => make(0, x, z)),
    ];
    const g = pavementGeometry(source, tiles);
    for (const [i, t] of tiles.entries()) {
      const bits = ["neighbours", "diagonals"].flatMap((name) =>
        Array.from(g.attributes[name].array.slice(i * 4, 4 * i + 4)),
      );
      assert.deepEqual(
        bits,
        offsets.map(([x, z]) =>
          Number(tiles.some((o) => o.x === x + t.x && o.z === z + t.z)),
        ),
      );
    }
    assert.equal(source.attributes.neighbours, undefined);
    g.dispose();
  }
  const s = fresh(false);
  const diagonal = make(0, 4, 44);
  s.items.push(diagonal);
  const read = () =>
    Array.from(
      pavementGeometry(source, s.items).attributes.neighbours.array.slice(0, 4),
    );
  assert.deepEqual(read(), [0, 0, 0, 1]);
  assert.equal(roads(s).reach.size, 1);
  s.items.push(make(0, 0, 44));
  assert.deepEqual(read(), [0, 0, 1, 1]);
  assert.equal(roads(s).reach.size, 3);
  s.items.pop();
  assert.deepEqual(read(), [0, 0, 0, 1]);
});

import { roadLayer } from "../paving.ts";
test("road layer reuses buffers through edits, releases replaced capacity and refreshes bounds", () => {
  const scene = new T.Scene(),
    source = new T.BoxGeometry(4, 0.094, 4);
  const refresh = roadLayer(scene, source);
  const tiles = [
    make(0, 0, 48),
    make(0, 0, 44),
    make(0, 4, 44),
    make(0, 8, 44),
  ];
  const initial = refresh(tiles),
    attr = initial.geometry.attributes.neighbours;
  let oldGeometry = 0,
    oldInstance = 0;
  initial.geometry.addEventListener("dispose", () => oldGeometry++);
  initial.addEventListener("dispose", () => oldInstance++);
  const v = attr.version;
  const initialMatrix = initial.instanceMatrix;
  const updated = refresh([tiles[0], tiles[1], make(9, 4, 44)]);
  assert.equal(updated, initial);
  assert.equal(updated.count, 2);
  assert.equal(updated.instanceMatrix, initialMatrix);
  assert.equal(updated.geometry.attributes.neighbours, attr);
  assert.ok(attr.version > v);
  assert.deepEqual([...attr.array.slice(0, 8)], [0, 0, 1, 1, 0, 0, 0, 1]);
  assert.equal(oldGeometry + oldInstance, 0);
  const grown = refresh([...tiles, make(0, 60, 60)]);
  assert.notEqual(grown, initial);
  assert.deepEqual(
    [oldGeometry, oldInstance, scene.children.length],
    [1, 1, 1],
  );
  assert.ok(grown.boundingSphere.containsPoint(new T.Vector3(60, 0, 60)));
  const shrunk = refresh(tiles.slice().reverse());
  assert.equal(shrunk, grown);
  assert.ok(!shrunk.boundingSphere.containsPoint(new T.Vector3(60, 0, 60)));
  const m = new T.Matrix4();
  shrunk.getMatrixAt(0, m);
  assert.deepEqual(m.elements.slice(12, 15), [8, 0, 44]);
  assert.equal(source.attributes.neighbours, undefined);
  assert.equal(shrunk.geometry.attributes.diagonals.getW(0), 0);
  assert.equal(shrunk.geometry.attributes.diagonals.getZ(1), 1);
});

test("paving draft updates bordering tiles without changing the park or leaving a moved tile", () => {
  const refresh = roadLayer(new T.Scene(), new T.BoxGeometry(4, 0.094, 4));
  const items = [make(0, 0, 48), make(0, 0, 44), make(0, -4, 44)];
  items.forEach((b, i) => (b.id = i + 1));
  const saved = structuredClone(items);
  const layer = refresh(items);
  const links = () =>
    Array.from(layer.geometry.attributes.neighbours.array.slice(4, 8));
  assert.deepEqual(links(), [1, 0, 0, 1]);
  const draft = make(0, 4, 44);
  refresh(items, draft);
  assert.equal(layer.count, 4);
  assert.deepEqual(links(), [1, 1, 0, 1]);
  const shown = layer.instanceMatrix.array.slice();
  refresh([...items, draft]);
  assert.deepEqual(layer.instanceMatrix.array, shown);
  refresh(items, { ...items[2], x: 4 });
  assert.equal(layer.count, 3);
  assert.deepEqual(links(), [0, 1, 0, 1]);
  refresh(items);
  assert.deepEqual(links(), [1, 0, 0, 1]);
  assert.deepEqual(items, saved);
});

test("stationary instance union respects opposing faces, matrix updates and LOD counts", () => {
  const g = new T.BufferGeometry();
  g.setAttribute(
    "position",
    new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3),
  );
  const source = Array(150).fill([0, 1, 2, 0, 2, 1]).flat();
  g.setIndex(source);
  const m = new T.InstancedMesh(g, new T.MeshStandardMaterial(), 33);
  const sun = new T.DirectionalLight();
  const c = new T.PerspectiveCamera(49, 2, 0.06, 560);
  c.position.z = 4;
  c.updateMatrixWorld();
  m.castShadow = true;
  m.count = 2;
  staticCaster(m, sun);
  stationaryView(m, c);
  const r = {
    getCurrentViewport: (v) => v.set(0, 0, 800, 400),
    getRenderTarget: () => null,
  };
  const full = source.length;
  function draw(count) {
    const args = [r, null, c, g, m.material, null];
    m.onBeforeRender(...args);
    assert.equal(g.drawRange.count, count);
    if (count < full)
      assert.deepEqual(
        [...g.index.array.slice(g.drawRange.start, g.drawRange.start + 3)],
        [0, 1, 2],
      );
    m.onAfterRender(...args);
    assert.deepEqual(g.drawRange, { start: 0, count: full });
  }
  draw(full);
  draw(full / 2);
  m.setMatrixAt(1, new T.Matrix4().makeRotationY(Math.PI));
  m.instanceMatrix.needsUpdate = true;
  draw(full);
  draw(full);
  m.count = 1;
  draw(full);
  draw(full / 2);
  m.count = 33;
  draw(full);
  draw(full);
});

test("embroidered rotating awnings share fabric by style and meet at all sixteen seams", async () => {
  const { awning } = await import("../awning.ts");
  const { model } = await import("../art.ts");
  const materials = new Set();
  for (const [y, radius, tide] of [[5, 5, false], [9, 4.3, true]]) {
    const panel = awning(y, radius, tide);
    const { geometry, material } = panel;
    materials.add(material);
    assert.equal(awning(y, radius, tide).material, material);
    assert.equal(material.side, T.DoubleSide);
    assert.equal(geometry.index.count, 2304 * 3);
    const { position: p, normal, uv } = geometry.attributes;
    for (let i = 0; i < p.count; i++) {
      assert.ok(Math.abs(new T.Vector3().fromBufferAttribute(normal,i).length()-1)<1e-5);
      assert.ok(uv.getX(i)>0 && uv.getX(i)<1);
      assert.ok(uv.getY(i)>0 && uv.getY(i)<=1);
    }
    for (let i = 0; i < 16; i++) {
      for (let j = 0; j < 10; j++) {
        const a = new T.Vector3().fromBufferAttribute(p, i*90+j*9+8);
        const b = new T.Vector3().fromBufferAttribute(p, ((i+1)%16)*90+j*9);
        assert.ok(a.distanceTo(b)<1e-5);
      }
    }
    const ride=model(make(tide?5:3,0,0));
    const canopy=ride.root.getObjectByName("Sunline awning");
    assert.equal(canopy.material,material);
    assert.equal(canopy.parent,ride.root.getObjectByName("rotor-frame").parent);
    const before=canopy.parent.rotation.y;
    ride.tick(ride.duration*.35);
    assert.notEqual(canopy.parent.rotation.y,before);
  }
  assert.equal(materials.size,2);
});

test("Tide canopy stays above the swept suspension and pivot caps at both LODs", async () => {
  const { model } = await import("../art.ts");
  const ride = model(make(5, 0, 0));
  const roof = ride.root.getObjectByName("Sunline awning");
  const pins = ride.root.getObjectByName("suspension");
  assert.equal(pins.parent,roof.parent);
  const hem = () => {
    const {position,uv}=roof.geometry.attributes;
    let low=Infinity;
    for(let i=0;i<position.count;i++)if(uv.getX(i)>0)low=Math.min(low,position.getY(i));
    assert.ok(Number.isFinite(low));
    return low;
  };
  const matrix = new T.Matrix4(), point = new T.Vector3();
  for(const distance of [2,70]){
    ride.detail(distance);
    const bottom=hem();
    const vertices=pins.geometry.attributes.position;
    let top=-Infinity;
    for(let f=0;f<=120;f++){
      ride.tick(ride.duration*f/120);
      for(let n=0;n<pins.count;n++){
        pins.getMatrixAt(n,matrix);
        for(let i=0;i<vertices.count;i++){
          top=Math.max(top,point.fromBufferAttribute(vertices,i).applyMatrix4(matrix).y);
        }
      }
    }
    console.log({distance,bottom,top,clearance:bottom-top});
    assert.ok(bottom-top>.1);
  }
});
