// Convert the running benchmark train to a tested custom layout before dispatch.
import { design, profile } from "../flight.ts";
import { configure, approveRisk, roads, board, step } from "../sim.ts";
import { readFileSync } from "node:fs";
const s = JSON.parse(readFileSync(0, "utf8")),
  b = s.items.find((o) => o.k === 1);
b.points = design(0);
b.points[3][4] = 2;
configure(s, b);
b.cycle = profile(b.points).time;
b.tested = true;
b.batch = b.clock = 0;
if (!approveRisk(b)) throw Error("fixture consent");
for (const p of s.people)
  if (p.state === "ride" && p.target === b.id) {
    p.state = "queue";
    p.money += b.price;
    delete p.seat;
  }
let seed = 6;
Math.random = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};
const net = roads(s);
if (board(s, net, b) || !b.batch || !b.pending) throw Error("fixture dispatch");
let prev;
for (let i = 0; i < 400; i++) {
  const snapshot = JSON.stringify(s);
  step(s, net);
  if (b.incident) {
    prev = JSON.parse(snapshot);
    break;
  }
}
if (!prev || s.people.length < 100) throw Error("missing incident");
console.log(JSON.stringify([prev, s]));
