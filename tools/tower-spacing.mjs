// Sample the full service interval with the same seat delays as the simulation.
import { make } from "../sim.ts";
import { passenger } from "../station.ts";
import { Object3D } from "three";
import { resolve } from "node:path";
export async function scan(base) {
  const { transition } = await import(resolve(base, "transfer.ts"));
  const rows = [];
  for (const phase of ["enter", "exit"])
    for (const offset of [-4, 0, 4])
      for (let batch = 1; batch <= 6; batch++) {
        const b = make(4, 0, 0);
        b.batch = batch;
        b.exitOffset = offset;
        const row = {
          phase,
          offset,
          batch,
          risks: 0,
          min: Infinity,
          turn: 0,
          speed: 0,
        };
        let prev = [];
        for (let frame = 0; frame <= 400; frame++) {
          b.clock = (phase === "enter" ? 24 : 4) - frame / 100;
          const pts = [];
          for (let i = 0; i < batch; i++) {
            const move = passenger(b, i),
              p = new Object3D(),
              a = (Math.PI * i) / 3;
            p.position.set(2 * Math.sin(a), 1.66, 2 * Math.cos(a));
            p.rotation.y = a;
            if (move.phase !== "seated") transition(p, b, i, move, 0);
            for (let j = 0; j < i; j++) {
              const d = p.position.distanceTo(pts[j].position);
              if (d < 0.5) row.risks++;
              if (d < row.min) {
                row.min = d;
                row.worst = [frame, i, j];
              }
            }
            if (prev[i]) {
              const turn = p.quaternion.angleTo(prev[i].quaternion);
              if (turn > row.turn) {
                row.turn = turn;
                row.turnAt = [frame, i];
              }
              const speed = p.position.distanceTo(prev[i].position) * 100;
              if (speed > row.speed) {
                row.speed = speed;
                row.speedAt = [frame, i];
              }
            }
            pts.push(p);
          }
          prev = pts;
        }
        rows.push(row);
      }
  return rows;
}
if (import.meta.main)
  console.log(JSON.stringify(await scan(process.argv[2]), null, 2));
