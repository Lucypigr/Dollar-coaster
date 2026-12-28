import { restraintOpen } from "../restraint.ts";
import { Object3D, Vector3, Matrix4, Scene } from "three";
import { model } from "../art.ts";
import { make, types } from "../sim.ts";
import { transition, chairIndex } from "../transfer.ts";
import { riderDrop } from "../grip.ts";
import assert from "node:assert/strict";
import { createCrowd } from "../crowd.ts";
import { dwell } from "../station.ts";
const scene = new Scene(),
  crowd = createCrowd(scene),
  matrix = new Matrix4();
const actor = new Object3D(),
  steps = 300;
for (let k = 14; k <= 30; k++) {
  const b = make(k, 0, 0);
  b.batch = types[k][4];
  const view = model(b);
  let peak = 0,
    worst,
    count = 0,
    foot = 0,
    hand = 0;
  for (const phase of ["enter", "exit"]) {
    view.tick(phase === "exit" ? b.cycle : 0);
    view.root.updateMatrixWorld(true);
    for (let j = 0; j < b.batch; j++) {
      const anchor = view.seats[chairIndex(b, j)];
      let last,
        points = {};
      for (let i = 0; i <= steps; i++) {
        anchor.getWorldPosition(actor.position);
        anchor.getWorldQuaternion(actor.quaternion);
        actor.rotateY(Math.PI);
        actor.translateY(-riderDrop(k));
        const end = actor.position.clone(),
          turn = actor.quaternion.clone();
        const t = i / steps;
        const motion = transition(
          actor,
          b,
          j,
          { phase, progress: phase === "enter" ? t : 1 - t },
          0,
        );
        if (i === steps) {
          assert(actor.position.distanceTo(end) < 1e-5);
          assert(actor.quaternion.angleTo(turn) < 1e-5);
        }
        if (last) {
          const delta = (last.angleTo(actor.quaternion) * 180) / Math.PI;
          assert(Number.isFinite(delta));
          if (delta > peak) {
            peak = delta;
            worst = [phase, j, i];
          }
          count++;
        }
        last = actor.quaternion.clone();
        const eye = actor.position.clone();
        crowd.reset();
        crowd.draw(
          actor,
          j % 5,
          motion.pose,
          (phase === "enter" ? t : 1 - t) * dwell(b),
          eye,
          true,
          motion.blend,
          false,
          true,
          k,
          undefined,
          0,
          motion.stairs,
          motion.stepScale,
          1, undefined, restraintOpen(phase,phase==="enter"?t:1-t)*Math.PI/2,
        );
        crowd.finish();
        for (const m of scene.children) {
          if (!m.visible) continue;
          const leg = m.name === "lower-leg" || m.name === "stair-shoe";
          if (!leg && !["rider-left", "rider-right"].includes(m.name)) continue;
          for (let a = 0; a < m.count; a++) {
            m.getMatrixAt(a, matrix);
            const tip = (
              leg ? new Vector3(0, -0.393, 0.15) : new Vector3(0, -0.344, 0)
            ).applyMatrix4(matrix);
            const key = (leg ? "lower-leg" : m.name) + a;
            const distance = points[key] ? tip.distanceTo(points[key]) : 0;
            if (leg) foot = Math.max(foot, distance);
            else hand = Math.max(hand, distance);
            points[key] = tip;
          }
        }
        assert(points["lower-leg1"]);
        if (i === steps)
          assert(points["rider-left0"] && points["rider-right0"]);
      }
    }
  }
  console.log(
    JSON.stringify({
      k,
      peak: +peak.toFixed(2),
      worst,
      count,
      footMM: Math.round(foot * 1000),
      handMM: Math.round(hand * 1000),
    }),
  );
  // Guard against a one-sample flip or a limb jumping across the seat.
  assert.equal(count, 2 * steps * b.batch);
  if (peak > 15 || foot > 0.35 || hand > 0.2) process.exitCode = 1;
}
