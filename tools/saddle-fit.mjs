// Inspect actual merged vertices in the seat frame. Classify each point
// by the first surface crossed on the way out, along the rider's lateral axis.
import * as T from "three";
import { resolve } from "node:path";
export async function inspect(root) {
  const { createCrowd } = await import(resolve(root, "crowd.ts"));
  const { model } = await import(resolve(root, "art.ts"));
  const { make } = await import(resolve(root, "sim.ts"));
  const { riderDrop } = await import(resolve(root, "grip.ts"));
  const scene = new T.Scene(),
    crowd = createCrowd(scene),
    ride = model(make(3, 0, 0)),
    a = new T.Object3D();
  const results = [];
  for (const distance of [3, 17]) {
    ride.detail(distance);
    ride.tick(0);
    const seat = ride.seats[0];
    const horse = new T.Mesh(
      ride.root.getObjectByName("carriage-0").geometry,
      new T.MeshBasicMaterial({ side: T.DoubleSide }),
    );
    const ray = new T.Raycaster(),
      q = new T.Vector3(),
      mat = new T.Matrix4();
    crowd.reset();
    a.position.copy(seat.position);
    a.quaternion.copy(seat.quaternion);
    a.rotateY(Math.PI);
    a.translateY(-riderDrop(3));
    crowd.draw(
      a,
      0,
      "ride",
      0,
      new T.Vector3(0, 0, distance),
      false,
      1,
      true,
      true,
      3,
    );
    crowd.finish();
    const r = { distance, triangles: horse.geometry.index.count / 3 };
    // Vertical distances at the centre of the hips and the ball of
    // each foot supplement the lateral test, which cannot measure lift.
    ray.ray.origin.copy(a.position);
    ray.ray.direction.set(0, -1, 0);
    const contact = ray.intersectObject(horse, false)[0];
    r.seatGap = contact.distance - (0.78 - 0.774 + 0.12);
    r.stepGap = [];
    for (const batch of scene.children.filter((m) => m.visible)) {
      const p = batch.geometry.attributes.position;
      const key = batch.name || (batch.count === 1 ? "body" : "thigh");
      if (!["body", "thigh", "lower-leg"].includes(key)) continue;
      const row = (r[key] = { samples: 0, hits: 0, depth: 0 });
      for (let j = 0; j < batch.count; j++) {
        batch.getMatrixAt(j, mat);
        if (key === "lower-leg") {
          ray.ray.origin.set(0, -0.36, 0.12).applyMatrix4(mat);
          ray.ray.direction.set(0, -1, 0).transformDirection(mat);
          const floor = ray.intersectObject(horse, false)[0];
          r.stepGap.push(floor ? floor.distance - 0.033 : null);
        }
        for (let i = 0; i < p.count; i++) {
          q.fromBufferAttribute(p, i).applyMatrix4(mat);
          if (q.y > 0.95 || Math.abs(q.z) < 1e-5) continue;
          ray.ray.origin.copy(q);
          ray.ray.direction.set(0, 0, Math.sign(q.z));
          row.samples++;
          const hit = ray.intersectObject(horse, false)[0];
          if (
            hit &&
            hit.face.normal.dot(ray.ray.direction) > 0 &&
            hit.distance > 0.0005
          ) {
            row.hits++;
            if (hit.distance > row.depth) {
              row.depth = hit.distance;
              row.point = q.toArray();
              row.face = hit.faceIndex;
            }
          }
        }
      }
    }
    results.push(r);
  }
  return results;
}
if (import.meta.main)
  console.log(JSON.stringify(await inspect(process.argv[2]), null, 2));
