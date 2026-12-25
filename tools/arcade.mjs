import { fresh, make, conflict } from "../sim.ts";
const s = fresh();
function put(k, x, z, a = 0, h = 0) {
  const b = make(k, x, z, a);
  b.h = h;
  if (conflict(s, b)) throw Error([k, x, z]);
  b.id = s.next++;
  s.items.push(b);
}
for (let z = 44; z >= 36; z -= 4) put(0, 0, z);
for (let x = -16; x <= 20; x += 4) if (x) put(0, x, 36);
put(0, 16, 32);
put(7, 0, 32);
put(8, 12, 32, Math.PI / 2, 0.25);
put(9, -4, 32);
put(13, 4, 32);
put(11, -8, 32);
if (!process.argv.includes("--control")) {
  put(12, 0, 28);
  if(!process.argv.includes("--single"))put(12, 8, 32, 0, 0.5);
}
console.log(JSON.stringify(s));
