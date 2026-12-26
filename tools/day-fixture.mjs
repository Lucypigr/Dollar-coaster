import { fresh, make, roads, step, configure, conflict } from "../sim.ts";
import { profile, design } from "../flight.ts";
import { identity } from "../life.ts";
import assert from "node:assert/strict";
export function scene(name) {
  const s = fresh(false, true);
  function put(k, x, z, a = 0) {
    const o = make(k, x, z, a);
    o.id = s.next++;
    s.items.push(o);
    return o;
  }
  function person(x, z, uid = 1) {
    s.nextGuest = uid;
    const p = {
      x,
      z,
      outfit: uid % 5,
      money: 80,
      fav: 2,
      hunger: 12,
      happy: 88,
      tired: 5,
      visits: 0,
      lane: ((uid % 3) - 1) * 0.69,
      wait: 0,
      state: "choose",
      target: 0,
      last: 0,
      yaw: Math.PI,
    };
    identity(s, p);
    p.bladder = p.thirst = 15;
    s.people.push(p);
    return p;
  }
  for (let z = 44; z >= (name === "ride" || name === "sick" ? 36 : 28); z -= 4)
    put(0, 0, z);
  for (let x = -16; x <= 16; x += 4) if (x) put(0, x, 36);
  if (name === "ride" || name === "sick") {
    const o = put(1, 0, 12);
    o.points = design(name === "sick" ? 1 : 0);
    o.cycle = profile(o.points).time;
    configure(s, o);
    o.tested = o.ready = true;
    put(9, 12, 32);
    const p = person(0, 40);
    p.fav = 1;
    p.style = 0;
    p.tolerance = name === "sick" ? 27 : 62;
    if (name === "sick") p.sick = 20;
  } else if (name === "photo" || name === "toss") {
    put(name === "photo" ? 13 : 10, 4, 32);
    const p = person(0, 36);
    p.style = 2;
    p.waste = name === "toss" ? 1 : 0;
  } else if (name === "food") {
    put(7, 4, 32);
    const p = person(0, 36),
      q = person(-2, 36, 2);
    p.hunger = q.thirst = 98;
  } else if (name === "wc" || name === "bench") {
    put(name === "wc" ? 8 : 9, 4, 32);
    person(0, 36)[name === "wc" ? "bladder" : "tired"] = 98;
  } else if (name === "cross") {
    put(7, 12, 32);
    put(8, -12, 32);
    for (let j = 0; j < 6; j++) {
      const p = person(-11 + j * 1.3, 36 + (j % 2) * 0.75, 1 + j);
      p.hunger = 99;
      p.cool = 24;
      const q = person(11 - j * 1.3, 36 - (j % 2) * 0.75, 10 + j);
      q.bladder = 99;
      q.cool = 24;
    }
  } else if (name === "chat") {
    put(7, 12, 32);
    const a = person(-5, 37.4, 1),
      b = person(-3.68, 37.4, 4);
    a.hunger = b.hunger = 93;
  } else person(0, 40, 2);
  for (const o of s.items) assert.equal(conflict(s, o), "", name + " " + o.k);
  s.open = true;
  return s;
}
if (process.argv[1]?.endsWith("day-fixture.mjs")) {
  const s = scene(process.argv[2]);
  const net = roads(s);
  if (process.argv[3]) {
    Math.random = () => 0.99;
    for (let i = 0; i < 300; i++) {
      step(s, net);
      const p = s.people[0];
      if (!p) break;
      const msg = [p.intent, p.state, p.action].join("/");
      if (p.msg !== msg) {
        console.log(
          s.time.toFixed(1),
          msg,
          p.x.toFixed(1),
          p.z.toFixed(1),
          p.sick.toFixed(1),
          p.money,
        );
        p.msg = msg;
      }
    }
  } else console.log(JSON.stringify(s));
}
