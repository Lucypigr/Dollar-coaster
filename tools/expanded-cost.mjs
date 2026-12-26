// Same park/guests, same clock, one missing eight-metre span.
import {
  fresh,
  make,
  conflict,
  configure,
  startTrial,
  roads,
  step,
} from "../sim.ts";
import { marathon, profile } from "../flight.ts";
import { paints } from "../options.ts";
import assert from "node:assert/strict";
const s = fresh(false, true);
let seed = 47263;
Math.random = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
function add(k, x, z) {
  const b = make(k, x, z);
  b.id = s.next++;
  s.items.push(b);
  return b;
}
for (let x = -84; x <= 84; x += 4) {
  add(0, x, 44);
  if (Math.abs(x) >= 16) add(7 + ((Math.abs(x) / 4) % 7), x, 40);
  if (Math.abs(x) >= 8 && Math.abs(x) !== 12)
    add(7 + ((Math.abs(x) / 4) % 7), x, 48);
}
add(0, 12, 40);
for (const sign of [-1, 1]) {
  add(0, 88 * sign, 44);
  add(0, 12 * sign, 48);
  for (let x = 12; x <= 84; x += 4) add(0, x * sign, 52);
  for (let x = 16; x <= 80; x += 16)
    add(x % 32 ? 3 : 4, x * sign, 60).a = Math.PI;
}
for (const side of [-1, 1])
  for (let z = 40; z >= -84; z -= 4) {
    add(0, 88 * side, z);
    if (z < 40) add(7 + (Math.abs(z / 4) % 7), 84 * side, z);
  }
const b = add(1, 0, 20);
b.gates = [1, 4];
b.paint = paints[1];
b.points = marathon();
b.cycle = profile(b.points).time;
configure(s, b);
for (const o of s.items)
  assert.equal(conflict(s, o), "", JSON.stringify([o.x, o.z]));
const net = roads(s);
s.open = true;
for (let i = 0; i < 2000 && s.people.length < 120; i++) step(s, net);
assert.equal(s.people.length, 120);
const pair = [],
  initial = seed;
for (const gap of [false, true]) {
  seed = initial;
  const park = structuredClone(s),
    ride = park.items.at(-1),
    network = roads(park);
  if (gap) ride.points[3][6] = -8;
  configure(park, ride);
  ride.cycle = profile(ride.points).time;
  assert.ok(startTrial(ride));
  const times = [];
  for (let i = 0; i < 27; i++) {
    const start = performance.now();
    step(park, network);
    if (i === 20) pair.push(JSON.parse(JSON.stringify(park)));
    if (i >= 18) times.push(performance.now() - start);
  }
  console.error({
    gap,
    items: park.items.length,
    people: park.people.length,
    medianMs: times.sort((a, b) => a - b)[4],
    maxMs: times.at(-1),
  });
}
assert.equal(pair[0].people.length, pair[1].people.length);
assert.ok(!pair[0].items.at(-1).incident && pair[1].items.at(-1).incident);
console.log(JSON.stringify(pair));
