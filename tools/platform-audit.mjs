import { boardingSpace } from "../boarding-space.ts";
import { Object3D, Vector3 } from "three";
import { make, types } from "../sim.ts";
import { model } from "../art.ts";
import { riderDrop } from "../grip.ts";
import { transition, chairIndex } from "../transfer.ts";
import { passenger, span, dwell } from "../station.ts";
export function audit(k, offset = 0, load = types[k][4], departure) {
  const b = departure ? { ...departure.ride } : make(k, 12, 4, Math.PI / 2);
  b.exitOffset = offset;
  b.batch = load;
  const view = model(b),
    d = dwell(b),
    up = new Vector3(0, 1, 0);
  const actor = new Object3D();
  const close = { initial: 0, boarding: 0, leaving: 0 };
  let intrusions = 0,
    overlaps = 0,
    peakStep = 0,
    minimum = 100,
    samples = 0;
  for (const leaving of [false, true]) {
    view.tick(leaving ? b.cycle : 0);
    view.root.updateMatrixWorld(true);
    const queue =
      departure?.queue ??
      Array.from({ length: b.batch }, (_, j) => ({
        x: b.x + types[k][1] * 2 + 0.56 + Math.floor(j / 4) * 0.8,
        z: b.z - ((j % 4) - 1.5) * 0.81,
      }));
    const space = boardingSpace(b, view.seats, queue, leaving);
    let last = [];
    for (let frame = 0; frame <= d * 30; frame++) {
      b.clock = (leaving ? d : span(b)) - frame / 30;
      const positions = [];
      for (let j = 0; j < b.batch; j++) {
        const anchor = view.seats[chairIndex(b, j)];
        anchor.getWorldPosition(actor.position);
        anchor.getWorldQuaternion(actor.quaternion);
        actor.rotateY(Math.PI);
        actor.translateY(-riderDrop(k));
        const c = passenger(b, j);
        if (c.phase !== "seated") transition(actor, b, j, c, 0, queue[j]);
        if (space && c.phase !== "seated") space(actor.position, j, frame / 30);
        const pos = actor.position
          .clone()
          .sub(new Vector3(b.x, 0, b.z))
          .applyAxisAngle(up, -b.a);
        for (const q of positions)
          if (q.distanceTo(pos) < 0.46) {
            overlaps++;
            close[leaving ? "leaving" : frame ? "boarding" : "initial"]++;
          }
        if (last[j]) peakStep = Math.max(peakStep, pos.distanceTo(last[j]));
        positions.push(pos);
        const R = Math.hypot(k === 16 ? Math.abs(pos.x) - 8 : pos.x, pos.z);
        if (R < 1.58) intrusions++;
        minimum = Math.min(minimum, R);
        samples++;
      }
      last = positions;
    }
  }
  return {
    k,
    offset,
    intrusions,
    overlaps,
    peakStep: +peakStep.toFixed(3),
    minimum: +minimum.toFixed(2),
    samples,
    ...(departure ? { close } : {}),
  };
}
if (import.meta.main)
  for (const k of [14, 16, 17, 19, 21, 22])
    console.log(JSON.stringify(audit(k)));
