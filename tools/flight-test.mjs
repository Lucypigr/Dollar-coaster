import { test } from "node:test";
import assert from "node:assert/strict";
import {
  make,
  types,
  rail,
  fresh,
  conflict,
  step,
  roads,
  board,
  port,
  trackShape,
} from "../sim.ts";
import {
  design,
  profile,
  quote,
  survey,
  review,
  validNodes,
} from "../flight.ts";
import { model } from "../art.ts";
import { Matrix4, Vector3 } from "three";

function fixture(style = 0) {
  const s = fresh(),
    b = make(1, 0, 20);
  b.points = design(style);
  assert.equal(conflict(s, b), "");
  b.cycle = rail(b.points).time;
  b.piers = survey(s, b, types).piers;
  b.id = s.next++;
  s.items.push(b);
  const road = make(0, ...port(b));
  road.id = s.next++;
  s.items.push(road);
  return { s, b, road };
}
test("banked route: continuous axle contact at both LODs, timed station return", () => {
  const { b } = fixture(1),
    f = profile(b.points),
    v = model(b),
    axle = v.root.getObjectByName("rail-carriers");
  assert.equal(f.at(f.time), 0);
  assert.ok(f.at(f.time - 0.02) > 0.999);
  for (const dist of [5, 125]) {
    v.detail(dist);
    for (let i = 0; i <= 100; i++) {
      const t = (i * f.time) / 100;
      v.tick(t);
      for (let j = 0; j < 8; j++) {
        const m = new Matrix4();
        axle.getMatrixAt(j, m);
        const u =
          (f.start +
            f.at(t) +
            2 +
            ((j % 2 ? 0.68 : -0.68) - Math.floor(j / 2) * 2.48) / f.length) %
          1;
        const d = f.curve.getTangentAt(u),
          side = new Vector3(d.z, 0, -d.x)
            .normalize()
            .applyAxisAngle(d, f.roll(u));
        assert.ok(
          new Vector3(0.65, 0, 0)
            .applyMatrix4(m)
            .distanceTo(f.curve.getPointAt(u).addScaledVector(side, 0.65)) <
            0.002,
        );
      }
    }
  }
});
test("distinct styles change preference and comfort, no automatic hill rescue", () => {
  const rides = [0, 1, 2].map((i) => fixture(i).b),
    [family, fast, view] = rides.map((b) => profile(b.points));
  assert.ok(
    family.thrill < view.thrill &&
      view.thrill < fast.thrill &&
      family.comfort > fast.comfort,
  );
  for (const [fav, sign] of [
    [1, 1],
    [4, -1],
  ]) {
    const scores = rides.map((b) => review(b, { fav, lane: -1 }));
    assert.ok((scores[1] - scores[0]) * sign > 0);
  }
  for (const ride of rides) {
    const old = profile(ride.points);
    for (const p of ride.points.slice(2)) p[4] = 0;
    assert.equal(profile(ride.points).risk.kind, "失速");
    assert.equal(profile(ride.points).error, "");
    assert.notEqual(old, profile(ride.points));
  }
});
test("world space clearance: overpass, low rail, support, terrain, park edge and rotated platform", () => {
  const { s, b } = fixture(1);
  const o = make(0, 8, -16);
  o.id = s.next++;
  s.items.push(o);
  assert.equal(conflict(s, b), "");
  b.piers = survey(s, b, types).piers;
  assert.equal(conflict(s, o), "");
  o.x = 0;
  o.z = 36;
  assert.ok(conflict(s, b));
  o.x = 8;
  o.z = -16;
  s.land["0,9"] = 1;
  assert.ok(conflict(s, b));
  s.land = {};
  s.items.pop();
  const p = profile(b.points).curve.getPointAt(b.piers[5].u);
  assert.ok(conflict(s, make(0, b.x + p.x, b.z + p.z)));
  b.x = 60;
  assert.ok(conflict(s, b));
  b.x = 0;
  b.z = 0;
  b.a = Math.PI / 2;
  assert.equal(conflict(s, b), "");
  for (const p of b.points.slice(2)) {
    p[0] *= 1.32;
    p[2] *= 1.25;
  }
  assert.ok(profile(b.points).length > 180);
  assert.equal(conflict(s, b), "");
});
test("editing cost cannot generate credit; malformed and incomplete points rejected", () => {
  const a = fixture().b,
    b = fixture(1).b;
  assert.ok(
    quote(b) > quote(a) && quote(a, b) > 0 && quote(b, a) > quote(b) - quote(a),
  );
  assert.equal(quote(a, a), 0);
  const s = fresh();
  s.cash = 0;
  b.id = 0;
  assert.ok(conflict(s, b));
  s.free = true;
  assert.equal(conflict(s, b), "");
  assert.ok(!validNodes(b.points.slice(0, 3)));
  for (const [i, j, x] of [
    [0, 1, 3],
    [3, 3, 80],
    [3, 4, -1],
    [3, 4, 1.5],
    [3, 5, Infinity],
  ]) {
    const n = structuredClone(b.points);
    n[i][j] = x;
    assert.ok(!trackShape(n, 0.5));
  }
});
test("test laps do not sell; disconnect blocks dispatch, paid riders finish once", () => {
  for (let i = 0; i < 3; i++) {
    const { s, b, road } = fixture(i),
      net = roads(s);
    b.test = b.cycle;
    assert.ok(board(s, net, b));
    while (b.test) step(s, net);
    assert.ok(b.ready);
    assert.equal(b.earned, 0);
    s.items = s.items.filter((o) => o !== road);
    assert.ok(board(s, roads(s), b));
    s.items.push(road);
    s.open = true;
    s.people.push({
      outfit: 0,
      fav: 1,
      money: 50,
      wait: 5,
      target: b.id,
      state: "queue",
      lane: 0,
      happy: 60,
      visits: 0,
      tired: 0,
      hunger: 0,
    });
    assert.equal(board(s, net, b), "");
    assert.equal(b.earned, b.price);
    const rider = s.people[0];
    s.open = false;
    s.items.pop();
    const broken = roads(s);
    while (b.clock) step(s, broken);
    assert.equal(b.reactions, 1);
    assert.equal(b.earned, b.price);
    assert.equal(rider.happy, 68 + review(b, rider));
    console.log(
      JSON.stringify({ style: i, opinion: b.sentiment, happy: rider.happy }),
    );
  }
});
test("the same figure eight has a collision warning and can be built when flattened", () => {
  const { s, b } = fixture(3);
  assert.ok(profile(b.points).length > 215);
  assert.equal(conflict(s, b), "");
  for (const p of b.points.slice(2)) p[1] = 3;
  assert.equal(conflict(s, b), "");
  assert.match(profile(b.points).risk.message, /軌道交錯/);
});
