// Run against the previous release's sim.ts (absolute path as argument).
import { pathToFileURL } from "node:url";
const { fresh, roads, step } = await import(
  pathToFileURL(process.argv[2]).href
);
Math.random = () => 0.99;
const park = fresh(true);
const b = park.items.find((o) => o.k === 7 && o.x === -8);
park.people = Array.from({ length: 3 }, (_, i) => ({
  x: -8,
  z: 32,
  state: "queue",
  wait: 6 + i,
  lane: 0,
  outfit: i,
  target: b.id,
  fav: 1,
  visits: 0,
  happy: 75,
  last: 0,
  tired: 0,
  money: 50,
  hunger: 98,
}));
const net = roads(park);
step(park, net);
park.open = false;
for (let i = 0; i < 10; i++) step(park, net);
if (b.earned !== 15 || Math.abs(b.clock - 2) > 0.00001)
  throw Error("incomplete fixture");
console.log(JSON.stringify(park));
