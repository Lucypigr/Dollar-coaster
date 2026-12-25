import { stairSolver } from "../stair.ts";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

import { passenger } from "../station.ts";
import { Object3D } from "three";
import { riderDrop } from "../grip.ts";
export async function scan(base, angle = 0) {
  const { transition, chairIndex = (_, i) => i } = await import(
    base + "/transfer.ts"
  );
  const { model } = await import(base + "/art.ts");
  const { make } = await import(base + "/sim.ts");
  const solve = stairSolver();
  const b = make(5, 0, 0, angle),
    v = model(b);
  v.tick(0);
  v.root.updateMatrixWorld(true);
  const anchors = v.seats.map((s) => {
    const a = new Object3D();
    s.getWorldPosition(a.position);
    s.getWorldQuaternion(a.quaternion);
    a.rotateY(Math.PI);
    a.translateY(-riderDrop(5));
    return a;
  });
  const actors = anchors.map((a) => a.clone());
  let rows = [];
  for (const phase of ["enter", "exit"])
    for (const offset of [-4, 0, 4]) {
      b.exitOffset = offset;
      for (let n = 2; n <= 12; n++) {
        b.batch = n;
        let reach = 0,
          height = 1;
        const stats = Array.from({ length: 4 }, () => ({
          min: 99,
          close: 0,
          overlap: 0,
          total: 0,
          worst: [],
        }));
        for (let j = 0; j <= 360; j++) {
          b.clock = (phase === "enter" ? 12 + b.cycle : 6) - j / 60;
          for (let i = 0; i < n; i++) {
            const a = actors[i],
              p = passenger(b, i);
            const anchor = anchors[chairIndex(b, i)];
            a.position.copy(anchor.position);
            a.quaternion.copy(anchor.quaternion);
            if (p.phase === phase) {
              const f = transition(a, b, i, p, 0).stairs;
              if (f && f.weight === 1) {
                const legs = solve(f, a);
                for (const l of legs) {
                  reach = Math.max(reach, l.ankle.distanceTo(l.hip));
                  height = Math.min(height, l.hip.y - 0.3 - f.q * 0.16);
                }
              }
            }
            a.position.applyAxisAngle(a.up, -angle);
            for (let k = 0; k < i; k++) {
              const c = actors[k].position,
                { x, z } = a.position,
                d = Math.hypot(x - c.x, z - c.z),
                r = (Math.hypot(x, z) + Math.hypot(c.x, c.z)) / 2;
              const s =
                stats[
                  r < 4.85 ? 0 : r < 7.73 ? 1 : (c.z + z) * 0.5 < 10.22 ? 2 : 3
                ];
              if (d < s.min) {
                s.min = d;
                s.worst = [i, k, j];
              }
              s.total++;
              if (d < 0.53) s.close++;
              if (d < 0.3) s.overlap++;
            }
          }
        }
        rows.push({ phase, offset, n, stats, reach, height });
      }
    }
  return rows;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(
    JSON.stringify(await scan(resolve(process.argv[2] ?? ".")), null, 2),
  );
