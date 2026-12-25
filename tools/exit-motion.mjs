import { resolve } from "node:path";
import { Object3D } from "three";
import { riderDrop } from "../grip.ts";
import { passenger } from "../station.ts";
export async function departures(root, trace = false, hz = 200) {
  const { make } = await import(resolve(root, "sim.ts"));
  const { model } = await import(resolve(root, "art.ts"));
  const { transition } = await import(resolve(root, "transfer.ts"));
  const b = make(3, 0, 0),
    v = model(b),
    actor = new Object3D(),
    reports = [];
  for (const offset of [-4, 0, 4])
    for (let size = trace ? 10 : 1; size <= 10; size++) {
      b.exitOffset = offset;
      b.batch = size;
      b.clock = 5;
      v.tick(b.cycle);
      v.root.updateMatrixWorld(true);
      let prev = [];
      const report = {
        offset,
        size,
        min: null,
        peak: 0,
        near: 0,
        rail: Infinity,
      };
      for (let j = 0; j <= 5 * hz; j++) {
        const time = j / hz;
        b.clock = 5 - time;
        const pts = [];
        for (let i = 0; i < size; i++) {
          const seat = v.seats[i];
          seat.getWorldPosition(actor.position);
          seat.getWorldQuaternion(actor.quaternion);
          actor.rotateY(Math.PI);
          actor.translateY(-riderDrop(3));
          const cross = passenger(b, i);
          if (cross.phase !== "seated") transition(actor, b, i, cross, 0);
          const { x, z } = actor.position;
          if (trace) console.log(x, z);
          if (j) {
            const speed = hz * Math.hypot(x - prev[i].x, z - prev[i].z);
            if (speed > report.peak) {
              report.peak = speed;
              report.fastest = [time, i];
            }
          }
          for (const [k, p] of pts.entries()) {
            const gap = Math.hypot(x - p.x, z - p.z);
            if (report.min === null || gap < report.min) {
              report.min = gap;
              report.closest = [time, i, k];
            }
            if (gap < 0.53) report.near++;
          }
          if (z >= 4.64 && z <= 5.81)
            report.rail = Math.min(
              report.rail,
              (offset ? 0.75 : 0.73) - Math.abs(x - (offset || 0.73)),
            );
          pts.push({ x, z });
        }
        prev = pts;
      }
      reports.push(report);
    }
  return reports;
}
if (import.meta.main) {
  const trace = process.argv.includes("--trace");
  const result = await departures(process.argv[2], trace, trace ? 10 : 200);
  if (!trace) console.log(JSON.stringify(result, null, 2));
}
