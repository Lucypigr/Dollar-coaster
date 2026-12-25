// Evaluate the lowest actual shoe vertex relative to the tread underneath
// it. At the rim compare against the raised anti-slip pads and deck.
import { Scene, Object3D, Vector3, Matrix4 } from "three";
import { resolve } from "node:path";
import { make } from "../sim.ts";
import { stepLevel, towerQ } from "../aurora.ts";
import assert from "node:assert/strict";
export async function scan(base, old = false, segments = 240) {
  const { transition } = await import(resolve(base, "transfer.ts"));
  const { createCrowd } = await import(resolve(base, "crowd.ts"));
  const out = [],
    scene = new Scene(),
    crowd = createCrowd(scene),
    actor = new Object3D(),
    v = new Vector3(),
    m = new Matrix4(),
    cam = new Vector3();
  function floor(x, z) {
    const r = Math.hypot(x, z);
    if (r < 2.72) {
      const a = (Math.round((Math.atan2(x, z) * 3) / Math.PI) * Math.PI) / 3;
      const u = x * Math.cos(a) - z * Math.sin(a),
        w = x * Math.sin(a) + z * Math.cos(a);
      if (
        Math.abs(u) <= 0.335 &&
        Math.abs(
          w -
            2.27 -
            0.066 * Math.max(0, Math.min(3, Math.round((w - 2.27) / 0.066))),
        ) <= 0.0165
      )
        return old ? 1.2685 : 1.2625;
      return 1.26;
    }
    if (old) return z > 4.12 ? 0.35 : 0.2975;
    return stepLevel(Math.round(towerQ(z)));
  }
  for (const distance of [3, 18])
    for (const phase of ["enter", "exit"])
      for (const offset of phase === "enter" ? [0] : [-4, 0, 4]) {
        const b = make(4, 0, 0);
        b.exitOffset = offset;
        b.batch = 6;
        const sample = () => ({
          frames: 0,
          buried: 0,
          air: 0,
          min: 1,
          max: -1,
        });
        const row = {
          distance,
          phase,
          offset,
          steps: sample(),
          deck: sample(),
          sit: sample(),
        };
        for (let seat = 0; seat < 6; seat++)
          for (let i = 0; i <= segments; i++) {
            const a = (seat * Math.PI) / 3,
              t = i / segments;
            actor.position.set(2 * Math.sin(a), 1.66, 2 * Math.cos(a));
            actor.rotation.set(0, a, 0);
            const progress = phase === "enter" ? t : 1 - t;
            const move = transition(actor, b, seat, { phase, progress }, 0);
            const z = actor.position.z;
            if (z > 4.61) continue;
            const key = t >= 0.85 ? "sit" : z >= 3.18 ? "steps" : "deck";
            const r = row[key];
            crowd.reset();
            crowd.draw(
              actor,
              0,
              move.pose,
              9 + (phase === "enter" ? 0 : 20) + progress * 4,
              cam.copy(actor.position).addScalar(distance / Math.sqrt(3)),
              true,
              move.blend,
              false,
              true,
              4,
              undefined,
              0,
              move.stairs,
              move.stepScale,
            );
            crowd.finish();
            const mesh = scene.children.find(
              (o) =>
                o.visible &&
                (o.name === "stair-shoe" || o.name === "lower-leg"),
            );
            assert.equal(mesh.count, 2);
            let gap = Infinity;
            for (let leg = 0; leg < 2; leg++) {
              mesh.getMatrixAt(leg, m);
              const p = mesh.geometry.attributes.position;
              for (let j = 0; j < p.count; j++) {
                if (p.getY(j) > -0.27) continue;
                v.fromBufferAttribute(p, j).applyMatrix4(m);
                gap = Math.min(gap, v.y - floor(v.x, v.z));
              }
            }
            if (gap < r.min) {
              r.min = gap;
              r.worst = [seat, t, z];
            }
            r.max = Math.max(r.max, gap);
            r.frames++;
            if (gap < -0.005) r.buried++;
            if (gap > 0.02) r.air++;
          }
        out.push(row);
      }
  return out;
}
if (import.meta.main)
  console.log(
    JSON.stringify(
      await scan(process.argv[2], process.argv.includes("--old")),
      null,
      2,
    ),
  );
