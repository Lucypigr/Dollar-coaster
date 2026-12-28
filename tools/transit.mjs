// Two paid departures use the same park. Close after each arrival to verify
// the far platform is a real connection to the park exit.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { model } from "../art.ts";
import { identity } from "../life.ts";
import {
  board,
  conflict,
  fresh,
  make,
  port,
  ridePhase,
  roads,
  step,
  types,
} from "../sim.ts";

function circuit(k, turn) {
  const s = fresh(false, true);
  function add(kind, x, z) {
    const b = make(kind, x, z, kind ? (turn * Math.PI) / 2 : 0);
    assert.equal(conflict(s, b), "");
    b.id = s.next++;
    s.items.push(b);
  }
  for (let z = 44; z > 20; z -= 4) add(0, 0, z);
  // Keep the ring reachable when the south platform is removed.
  add(0, 4, 24);
  for (let i = -20; i <= 20; i += 4)
    for (const sign of [-1, 1]) {
      add(0, i, 20 * sign);
      if (Math.abs(i) < 20) add(0, 20 * sign, i);
    }
  add(k, 0, 0);
  return s;
}

function anchors(b, time) {
  const view = model(b);
  view.tick(time);
  view.root.updateMatrixWorld(true);
  return view.seats.map((o) => o.getWorldPosition(new Vector3()));
}

for (const k of [20, 30])
  for (let turn = 0; turn < 4; turn++)
    test(types[k][0] + " · 兩端接駁 " + turn * 90 + "°", () => {
      const random = Math.random;
      try {
        Math.random = () => 0.99;
        let s = circuit(k, turn),
          b = s.items.at(-1),
          net = roads(s);
        const cap = types[k][4];
        const axis = [
          [0, 1],
          [1, 0],
          [0, -1],
          [-1, 0],
        ][turn];
        const along = (p) => p.x * axis[0] + p.z * axis[1];
        assert(net.linked(b));
        for (const rear of [false, true]) {
          const [x, z] = port(b, rear);
          assert.equal(along({ x, z }), rear ? -20 : 20);
          const cut = roads({
            ...s,
            items: s.items.filter((o) => o.x !== x || o.z !== z),
          });
          assert.equal(board(s, cut, b), rear ? "出口未通" : "入口未通");
          assert.equal(b.clock, 0);
        }
        for (let run = 0; run < 2; run++) {
          s.open = true;
          const [x, z] = port(b);
          for (let j = 0; j < cap; j++) {
            const p = {
              x,
              z,
              outfit: 1,
              money: 80,
              fav: k,
              hunger: 10,
              happy: 75,
              tired: 8,
              visits: 0,
              lane: 0,
              wait: 6 + j,
              state: "queue",
              target: b.id,
              last: 0,
              yaw: Math.PI,
            };
            identity(s, p);
            s.people.push(p);
          }
          step(s, net);
          assert.equal(b.batch, cap);
          assert.equal(new Set(s.people.map((p) => p.seat)).size, cap);
          const start = anchors(b, 0),
            end = anchors(b, b.cycle);
          assert.equal(start.length, cap);
          assert(start.every((p) => along(p) > 10));
          assert(end.every((p) => along(p) < -10));
          const half = b.clock / 2;
          for (let i = 0; i < 500 && b.clock > half; i++) step(s, net);
          assert(b.clock > 0 && b.clock <= half);
          const before = anchors(b, ridePhase(b));
          s = JSON.parse(JSON.stringify(s));
          b = s.items.at(-1);
          net = roads(s);
          assert(
            anchors(b, ridePhase(b)).every(
              (p, i) => p.distanceTo(before[i]) < 1e-6,
            ),
          );
          for (let i = 0; i < 500 && b.clock; i++) step(s, net);
          assert.equal(b.clock, 0);
          assert.equal(s.people.length, cap);
          assert.equal(b.earned, cap * b.price * (run + 1));
          if (k === 30) assert.equal(b.reverseCable, run === 0);
          for (const p of s.people) {
            assert.equal(p.visits, 1);
            assert.equal(p.money, 80 - b.price);
            assert.equal(p.last, b.id);
            assert.equal(p.seat, undefined);
            assert(Math.abs(along(p) + 20) < 2);
          }
          s.open = false;
          for (let i = 0; i < 900 && s.people.length; i++) step(s, net);
          assert.equal(s.people.length, 0);
          console.log({ k, turn, run, cap, earned: b.earned, time: s.time });
        }
      } finally {
        Math.random = random;
      }
    });
