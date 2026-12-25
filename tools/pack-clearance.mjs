// In the chair frame, measure depth along -Z to the first occupied shell
// surface. Tide isolates its sliding assembly. Ship includes the new crown.
import * as T from "three";
import { resolve } from "node:path";
import { make } from "../sim.ts";
import { model } from "../art.ts";
import { hipLift } from "../grip.ts";
import assert from "node:assert/strict";
export async function measure(base, ship = false) {
  const rows = [];
  const { createCrowd } = await import(resolve(base, "crowd.ts"));
  const ride = model(make(ship ? 6 : 5, 0, 0));
  const scene = new T.Scene(),
    crowd = createCrowd(scene);
  for (const distance of [3, 17]) {
    ride.detail(distance);
    const geo = ride.root.getObjectByName(ship ? "ship-seats" : "tide-chairs").geometry;
    const index = Array.from(geo.index.array).filter(
      (i) => ship || geo.attributes.shell.getX(i) === 1,
    );
    assert(index.length > 0 && index.length % 3 === 0);
    const shell = new T.Mesh(
      geo.clone().setIndex(index),
      new T.MeshBasicMaterial({ side: T.DoubleSide }),
    );
    for (const outfit of [0, 3]) {
      const actor = new T.Object3D();
      actor.position.y = hipLift;
      crowd.reset();
      crowd.draw(
        actor,
        outfit,
        "ride",
        0,
        new T.Vector3(0, 0, distance),
        false,
        1,
        false,
        true,
        ship ? 6 : 5,
      );
      crowd.finish();
      let samples = 0,
        min = Infinity,
        penetration = 0;
      const m = new T.Matrix4(),
        v = new T.Vector3(),
        ray = new T.Raycaster();
      ray.ray.direction.set(0, 0, -1);
      for (const batch of scene.children.filter((m) => m.visible)) {
        const p = batch.geometry.attributes.position;
        for (let j = 0; j < batch.count; j++) {
          batch.getMatrixAt(j, m);
          for (let k = 0; k < p.count; k++) {
            v.fromBufferAttribute(p, k).applyMatrix4(m);
            if (
              v.y < 0.245 ||
              v.y > 0.77 ||
              v.z > -0.17 ||
              Math.abs(v.x) > 0.21
            )
              continue;
            ray.ray.origin.set(v.x, v.y, 0);
            const hit = ray.intersectObject(shell, false)[0];
            assert(hit);
            const gap = hit.distance + v.z;
            samples++;
            min = Math.min(min, gap);
            if (gap < 0) penetration++;
          }
        }
      }
      rows.push({
        distance,
        outfit,
        samples,
        penetration,
        minDepthMm: min * 1000,
      });
      assert(samples > 0);
    }
  }
  return rows;
}
if (import.meta.main)
  for (const row of await measure(process.argv[2], process.argv.includes("--ship")))
    console.log(JSON.stringify(row));
