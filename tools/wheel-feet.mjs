// Sample the actual near and street shoe vertices in the wheel's local frame.
import { Scene, Object3D, Matrix4, Vector3 } from "three";
import { resolve } from "node:path";
import { make } from "../sim.ts";
import { riderDrop } from "../grip.ts";
import assert from "node:assert/strict";

export async function scan(base) {
  const { transition } = await import(resolve(base, "transfer.ts"));
  const { createCrowd } = await import(resolve(base, "crowd.ts"));
  const scene = new Scene(),
    crowd = createCrowd(scene),
    actor = new Object3D();
  const m = new Matrix4(),
    v = new Vector3();
  const b = make(2, 0, 0);
  b.batch = 1;
  const rows = [];
  function surface(x, z) {
    // Top of four stone steps including their raised non-slip strips.
    for (let i = 0; i < 4; i++) {
      const centre = 3.5 + 0.38 * i;
      if (z <= centre + 0.19)
        return (
          0.68 -
          0.09 * i +
          (Math.abs(z - centre - 0.123) <= 0.024 && Math.abs(x) <= 2.36
            ? 0.007
            : 0)
        );
    }
    return 0.2975;
  }
  for (const phase of ["enter", "exit"])
    for (const offset of phase === "enter" ? [0] : [-4, 0, 4])
      for (const distance of [3, 18]) {
        b.exitOffset = offset;
        let min = Infinity,
          max = -Infinity,
          frames = 0,
          buried = 0,
          air = 0,
          contacts = 0;
        const levels = new Set();
        for (let j = 0; j <= 2000; j++) {
          actor.position.set(0, 3 - 1.74 + 0.91 - riderDrop(2), 0.84);
          actor.rotation.set(0, 0, 0);
          const progress = j / 2000;
          const move = transition(actor, b, 0, { phase, progress }, 0);
          if (actor.position.z < 3.24 || actor.position.z > 5.08) continue;
          crowd.reset();
          crowd.draw(
            actor,
            0,
            move.pose,
            9 + (phase === "enter" ? 0 : b.cycle + 5) + progress * 5,
            actor.position.clone().add(new Vector3(distance, 0, 0)),
            true,
            move.blend,
            false,
            true,
            2,
            undefined,
            0,
            move.stairs,
            move.stepScale,
          );
          crowd.finish();
          const mesh = scene.children.find(
            (o) =>
              o.visible && (o.name === "stair-shoe" || o.name === "lower-leg"),
          );
          assert.equal(mesh.count, 2);
          let gap = Infinity;
          for (let k = 0; k < 2; k++) {
            mesh.getMatrixAt(k, m);
            const p = mesh.geometry.attributes.position;
            for (let i = 0; i < p.count; i++) {
              if (p.getY(i) > -0.27) continue;
              v.fromBufferAttribute(p, i).applyMatrix4(m);
              const h = surface(v.x, v.z),
                clear = v.y - h;
              gap = Math.min(gap, clear);
              if (Math.abs(clear) < 0.004 && h > 0.4)
                levels.add(Math.round(h * 10));
            }
          }
          min = Math.min(min, gap);
          max = Math.max(max, gap);
          frames++;
          if (gap < -0.005) buried++;
          if (gap > 0.02) air++;
          if (Math.abs(gap) < 0.004) contacts++;
        }
        rows.push({
          phase,
          offset,
          distance,
          frames,
          min,
          max,
          air,
          buried,
          contacts,
          levels: levels.size,
        });
      }
  return rows;
}
if (import.meta.main)
  console.log(JSON.stringify(await scan(process.argv[2]), null, 2));
