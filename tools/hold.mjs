// Compare the actual instanced forearm matrices against measured rail centres
// in each seat frame. Use a checkout of c7965b0 for the original eye transforms.
import { strict as assert } from "node:assert";
import { Scene, Object3D, Vector3, Matrix4 } from "three";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { model } from "../art.ts";
import { make } from "../sim.ts";
import { createCrowd } from "../crowd.ts";
import { riderDrop, reach } from "../grip.ts";
const { model: old } = await import(
  pathToFileURL(resolve(process.argv[2], "art.ts")).href
);
const scene = new Scene(),
  crowd = createCrowd(scene),
  actor = new Object3D(),
  matrix = new Matrix4();
const result = [];
for (let k = 1; k <= 6; k++) {
  const b = make(k, -12, 8, Math.PI / 2),
    ride = model(b),
    previous = old(b);
  const height = [0, 1.17, -1.34, 0.68, 0.87, 0.4, 0.4][k];
  let eyes = 0,
    hands = 0,
    worst = 0;
  for (const dist of [10, 80]) {
    ride.detail(dist);
    for (let frame = 0; frame <= 90; frame++) {
      for (const r of [ride, previous]) {
        r.tick((frame * r.duration) / 90);
        r.root.updateMatrixWorld(true);
      }
      for (const [i, eye] of ride.seats.entries()) {
        const orig = previous.seats[i];
        assert(
          eye.matrixWorld.elements.every(
            (n, j) => Math.abs(n - orig.matrixWorld.elements[j]) < 1e-12,
          ),
        );
        eyes++;
        eye.getWorldPosition(actor.position);
        eye.getWorldQuaternion(actor.quaternion);
        actor.rotateY(Math.PI);
        actor.translateY(-riderDrop(k));
        crowd.reset();
        crowd.draw(
          actor,
          i % 5,
          "ride",
          0,
          actor.position.clone(),
          true,
          1,
          k === 3,
          true,
        );
        crowd.finish();
        for (let j = 0; j < 2; j++) {
          const grip = scene.children.find(
            (m) => m.name === (j ? "rider-right" : "rider-left") && m.visible,
          );
          assert.equal(grip.count, 1);
          const x = (2 * j - 1) * 0.258;
          const target = (
            k === 3
              ? new Vector3(0.34, height, -x)
              : new Vector3(eye.position.x + x, height, eye.position.z + 0.34)
          ).applyMatrix4(eye.parent.matrixWorld);
          grip.getMatrixAt(0, matrix);
          const delta = new Vector3(0, -reach, 0)
            .applyMatrix4(matrix)
            .distanceTo(target);
          worst = Math.max(worst, delta);
          hands++;
        }
      }
    }
  }
  result.push({ k, seats: ride.seats.length, eyes, hands, worstMetres: worst });
  assert(worst < 0.00001, JSON.stringify(result.at(-1)));
}
console.log(JSON.stringify(result, null, 2));
