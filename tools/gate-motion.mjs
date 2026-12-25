// Record a reference trace or inspect interpolation between the authored keys.
import { resolve } from "node:path";
import { Object3D } from "three";
import { riderDrop } from "../grip.ts";
import { passenger } from "../station.ts";
export async function motion(root, trace = false) {
  const { make } = await import(resolve(root, "sim.ts"));
  const { model } = await import(resolve(root, "art.ts"));
  const { transition } = await import(resolve(root, "transfer.ts"));
  const b = make(3, 0, 0),
    view = model(b),
    actor = new Object3D();
  b.batch = 10;
  b.clock = b.cycle + 10;
  view.tick(0);
  view.root.updateMatrixWorld(true);
  const report = { min: Infinity, peak: 0, rail: Infinity, at168: 0 };
  let prev = [];
  for (let j = 0; j <= 1000; j++) {
    const time = j / 200;
    b.clock = b.cycle + 10 - time;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const seat = view.seats[i];
      seat.getWorldPosition(actor.position);
      seat.getWorldQuaternion(actor.quaternion);
      actor.rotateY(Math.PI);
      actor.translateY(-riderDrop(3));
      const cross = passenger(b, i);
      if (cross.phase !== "seated") transition(actor, b, i, cross, 0);
      const { x, z } = actor.position;
      if (trace && j % 20 === 0 && j <= 600) console.log(x, z);
      if (j) {
        const speed = 200 * Math.hypot(x - prev[i].x, z - prev[i].z);
        if (speed > report.peak) {
          report.peak = speed;
          report.fastest = [time, i];
        }
      }
      for (const [k, p] of pts.entries()) {
        const gap = Math.hypot(x - p.x, z - p.z);
        if (gap < report.min) {
          report.min = gap;
          report.closest = [time, i, k];
        }
        if (j === 336 && i === 4 && k === 3) report.at168 = gap;
      }
      if (z >= 4.64 && z <= 5.81)
        for (const rail of [-1.46, 0, 1.46]) {
          report.rail = Math.min(report.rail, Math.abs(x - rail));
        }
      pts.push({ x, z });
    }
    prev = pts;
  }
  return report;
}
if (import.meta.main) {
  const trace = process.argv.includes("--trace");
  const report = await motion(process.argv[2], trace);
  if (!trace) console.log(JSON.stringify(report, null, 2));
}
