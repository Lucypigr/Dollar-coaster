// The dark vertical panel, gold spine, cornice and plinth must survive LOD swaps.
import { entrance } from "../entrance.ts";
import * as T from "three";
import assert from "node:assert/strict";
const { near, far, refresh } = entrance(new T.Scene());
const samples = [];
for (const y of [1.74, 70]) {
  refresh(new T.Vector3(0, y, 58));
  const mesh = y === 70 ? far : near;
  for (const side of [-1, 1])
    for (const face of [-1, 1]) {
      for (const [offset, h, depth] of [
        [0.066, 1.18, 0.236],
        [0, 1.18, 0.248],
        [0.14, 1.723, 0.248],
        [0.16, 0.14, 0.273],
      ]) {
        const eye = new T.Vector3(side * (6.39 + offset), h, 51 + face);
        const hit = new T.Raycaster(
          eye,
          new T.Vector3(0, 0, -face),
          0,
          2,
        ).intersectObject(mesh)[0];
        assert.ok(hit && Math.abs(1 - hit.distance - depth) < 0.001);
        samples.push({
          mesh: mesh.name,
          side,
          face,
          offset,
          h,
          depth: 1 - hit.distance,
        });
      }
    }
}
console.log(JSON.stringify(samples, null, 2));
