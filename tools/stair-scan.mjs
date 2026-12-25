import { Scene, Object3D, Matrix4, Vector3 } from "three";
import { make } from "../sim.ts";
import { riderDrop } from "../grip.ts";
import { treadHeight, treadRadius } from "../dock.ts";
import assert from "node:assert/strict";
const base = process.argv[2];
const { model } = await import(base + "/art.ts"),
  { transition, chairIndex } = await import(base + "/transfer.ts"),
  { createCrowd } = await import(base + "/crowd.ts");
const b = make(5, 0, 0),
  ride = model(b),
  scene = new Scene(),
  crowd = createCrowd(scene),
  actor = new Object3D(),
  m = new Matrix4(),
  v = new Vector3();
ride.tick(0);
ride.root.updateMatrixWorld(true);
const full = process.argv.includes("--full");
b.batch = full ? ride.seats.length : 1;
const floor = (r) =>
  treadHeight(
    Math.max(0, Math.min(10, 1 + Math.floor((treadRadius(1) - r) / 0.32))),
  );
const results = [];
for (const phase of ["enter", "exit"]) {
  for (const offset of phase === "enter" ? [0] : [-4, 0, 4]) {
    b.exitOffset = offset;
    for (const lod of [3, 18]) {
      let min = Infinity,
        max = -Infinity,
        frames = 0,
        buried = 0,
        air = 0,
        contacts = 0;
      const steps = new Set();
      for (const index of ride.seats.keys())
        for (let j = 0; j <= 600; j++) {
          const eye = ride.seats[full ? chairIndex(b, index) : index];
          eye.getWorldPosition(actor.position);
          eye.getWorldQuaternion(actor.quaternion);
          actor.rotateY(Math.PI);
          actor.translateY(-riderDrop(5));
          const t = j / 600;
          const move = transition(
            actor,
            b,
            index,
            { phase, progress: phase === "enter" ? t : 1 - t },
            0,
          );
          const r = Math.hypot(actor.position.x, actor.position.z);
          if (r < 4.85 || r > 7.73) continue;
          crowd.reset();
          crowd.draw(
            actor,
            index % 5,
            move.pose,
            9 + j * 0.01,
            actor.position.clone().add(new Vector3(lod, 0, 0)),
            true,
            move.blend,
            false,
            true,
            5,
            undefined,
            0,
            move.stairs,
          );
          crowd.finish();
          const foot =
            scene.children.find((m) => m.visible && m.name === "stair-shoe") ??
            scene.children.find((m) => m.visible && m.name === "lower-leg");
          assert.equal(foot.count, 2);
          let gap = Infinity;
          for (let k = 0; k < 2; k++) {
            foot.getMatrixAt(k, m);
            const p = foot.geometry.attributes.position;
            for (let i = 0; i < p.count; i++) {
              if (p.getY(i) > -0.27) continue;
              v.fromBufferAttribute(p, i).applyMatrix4(m);
              const h = floor(Math.hypot(v.x, v.z)),
                clear = v.y - h;
              gap = Math.min(gap, clear);
              if (Math.abs(clear) < 0.004) steps.add(h.toFixed(2));
            }
          }
          min = Math.min(min, gap);
          max = Math.max(max, gap);
          frames++;
          if (gap < -0.005) buried++;
          if (gap > 0.02) air++;
          if (Math.abs(gap) < 0.004) contacts++;
        }
      results.push({
        phase,
        offset,
        lod,
        min,
        max,
        frames,
        buried,
        air,
        contacts,
        levels: steps.size,
      });
    }
  }
}
console.log(JSON.stringify(results, null, 2));
if (!process.argv.includes("--baseline"))
  assert(
    results.every(
      (r) =>
        r.buried === 0 &&
        r.air === 0 &&
        r.contacts === r.frames &&
        r.levels >= 9,
    ),
  );
