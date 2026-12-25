// Build an old-format sample with the archived simulation, without editing a player's save.
import { resolve } from "node:path";
import assert from "node:assert/strict";
const { fresh, roads, step, board } = await import(
  resolve(process.argv[2], "sim.ts")
);
let seed = 372;
Math.random = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};
const s = fresh(true),
  net = roads(s);
for (let i = 0; i < 500 && s.people.length < 12; i++) step(s, net);
const b = s.items.find((b) => b.k === 5);
assert.equal(s.people.length, 12);
assert.equal(b.paired, undefined);
b.clock = b.batch = 0;
for (const p of s.people)
  Object.assign(p, { state: "queue", target: b.id, money: 100 });
s.open = true;
board(s, net, b);
assert.equal(b.batch, 12);
b.clock = 20;
console.log(JSON.stringify(s));
