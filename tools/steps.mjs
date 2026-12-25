// Probe the rendered supporting surface beneath each sole. Mounts and flying
// chairs have no deck directly under the foot. Distances are in metres.
import { strict as assert } from "node:assert";
import { Scene, Object3D, Vector3, Matrix4, Raycaster } from "three";
import { model } from "../art.ts";
import { make } from "../sim.ts";
import { createCrowd } from "../crowd.ts";
import { riderDrop } from "../grip.ts";
const scene = new Scene(),
  crowd = createCrowd(scene),
  actor = new Object3D();
const ray = new Raycaster(),
  down = new Vector3(),
  m = new Matrix4(),
  v = new Vector3();
const rows = [];
for (const k of [1, 2, 4, 6]) {
  const ride = model(make(k, -12, 8, Math.PI / 2));
  for (const lod of [3, 18]) {
    const errors = [];
    for (const fraction of [0, 0.32, 0.72]) {
      ride.tick(ride.duration * fraction);
      ride.root.updateMatrixWorld(true);
      // Targets are rigidly attached to their own moving seat assembly.
      for (const [index, seat] of ride.seats.entries()) {
        seat.getWorldPosition(actor.position);
        seat.getWorldQuaternion(actor.quaternion);
        actor.rotateY(Math.PI);
        actor.translateY(-riderDrop(k));
        crowd.reset();
        crowd.draw(
          actor,
          index % 5,
          "ride",
          0,
          actor.position.clone().add(new Vector3(0, 0, lod)),
          true,
          1,
          false,
          true,
          k,
        );
        crowd.finish();
        const shin = scene.children.find(
          (x) => x.visible && x.name === "lower-leg",
        );
        assert.equal(shin.count, 2);
        down.set(0, -1, 0).applyQuaternion(actor.quaternion);
        for (let foot = 0; foot < 2; foot++) {
          shin.getMatrixAt(foot, m);
          const pos = shin.geometry.attributes.position;
          let bottom = -Infinity;
          for (let i = 0; i < pos.count; i++)
            bottom = Math.max(
              bottom,
              v.fromBufferAttribute(pos, i).applyMatrix4(m).dot(down),
            );
          for (const z of [-0.032, 0.055, 0.138]) {
            v.set(0, 0, z).applyMatrix4(m);
            v.addScaledVector(down, bottom - v.dot(down) - 0.15);
            ray.set(v, down);
            ray.far = 0.55;
            const hits = ray.intersectObject(
              k === 1 ? seat.parent : seat.parent.parent,
              true,
            );
            assert(hits.length, "missing foot support " + k);
            errors.push(hits[0].distance - 0.15);
          }
        }
      }
    }
    rows.push({
      k,
      lod,
      probes: errors.length,
      min: Math.min(...errors),
      max: Math.max(...errors),
    });
  }
}
console.log(JSON.stringify(rows, null, 2));
assert(rows.every((r) => r.min > -0.001 && r.max < 0.005));
