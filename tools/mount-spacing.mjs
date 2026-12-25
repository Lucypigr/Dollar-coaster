import * as T from "three";
import { resolve } from "node:path";
import { riderDrop } from "../grip.ts";
import { passenger } from "../station.ts";
export async function spacing(root, allGates = false) {
  const { make } = await import(resolve(root, "sim.ts")),
    { model } = await import(resolve(root, "art.ts")),
    { transition } = await import(resolve(root, "transfer.ts"));
  const b = make(3, 0, 0),
    v = model(b),
    a = new T.Object3D();
  b.batch = 10;
  const result = [];
  for (const phase of ["enter", "exit"])
    for (const offset of phase === "enter" && !allGates ? [0] : [-4, 0, 4]) {
      b.exitOffset = offset;
      const rows = Array.from({ length: 5 }, () => ({ near: 0, min: 99 }));
      const enter = phase === "enter";
      for (let j = 0; j <= 250; j++) {
        const f = j / 50;
        b.clock = (enter ? b.cycle + 10 : 5) - f;
        v.tick(enter ? 0 : b.cycle);
        v.root.updateMatrixWorld(true);
        const points = [];
        for (let i = 0; i < 10; i++) {
          const seat = v.seats[i];
          seat.getWorldPosition(a.position);
          seat.getWorldQuaternion(a.quaternion);
          a.rotateY(Math.PI);
          a.translateY(-riderDrop(3));
          const cross = passenger(b, i);
          if (cross.phase !== "seated") transition(a, b, i, cross, 0);
          const r = rows[Math.min(4, Math.floor(enter ? f : 5 - f))];
          const p = a.position;
          for (const [k, q] of points.entries()) {
            const d = Math.hypot(p.x - q.x, p.z - q.z);
            if (d < 0.53) r.near++;
            if (d < r.min) {
              r.min = d;
              r.worst = [f, i, k];
            }
          }
          points.push(p.clone());
        }
      }
      result.push({ phase, offset, rows });
    }
  return result;
}
if (import.meta.main)
  console.log(
    JSON.stringify(
      await spacing(process.argv[2], process.argv.includes("--all")),
      null,
      2,
    ),
  );
