// Deterministic stress save. Leave a 4 m lane between two maple groves.
import { fresh, make, conflict, roads, step } from "../sim.ts";
let seed = 47263;
Math.random = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};
const s = fresh(true);
for (const sign of [-1, 1])
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 7; j++) {
      const b = make(
        11,
        sign * (8 + i * 4),
        20 + 4 * j,
        (((i + j) % 4) * Math.PI) / 2,
      );
      if (conflict(s, b)) continue;
      b.id = s.next++;
      s.items.push(b);
    }
const net = roads(s);
for (let i = 0; i < 1000 && s.people.length < 120; i++) step(s, net);
if (s.people.length !== 120) throw Error("Crowd fixture failed");
console.log(JSON.stringify(s));
