// Compare live batches, including those hidden by the forest in the entrance shot.
import { Scene, Object3D, Vector3 } from "three";
import assert from "node:assert/strict";
import { createCrowd } from "../crowd.ts";
const previous = (await import(process.argv[2] + "/crowd.ts")).createCrowd;
function snapshot(factory, d, state) {
  const scene = new Scene(),
    crowd = factory(scene),
    actor = new Object3D();
  crowd.reset();
  for (let i = 0; i < 5; i++) {
    actor.position.set(i * 0.83, 0, 0);
    crowd.draw(
      actor,
      i,
      state,
      9,
      new Vector3(0, 1.74, d),
      true,
      state === "ride" ? 1 : 0,
      false,
      state === "ride",
      6,
    );
  }
  crowd.finish();
  return scene.children.filter((m) => m.visible && m.count);
}
for (const state of ["walk", "ride"])
  for (const distance of [3, 17, 37]) {
    const a = snapshot(previous, distance, state),
      b = snapshot(createCrowd, distance, state);
    assert.equal(a.length, b.length);
    for (const [i, m] of b.entries()) {
      const prev = a[i];
      assert.equal(m.count, prev.count);
      assert.deepEqual(m.instanceMatrix.array, prev.instanceMatrix.array);
      if (distance === 37) {
        assert.deepEqual(m.geometry.index.array, prev.geometry.index.array);
        for (const key in prev.geometry.attributes)
          assert.deepEqual(
            m.geometry.attributes[key].array,
            prev.geometry.attributes[key].array,
          );
      }
    }
    const triangles = (meshes) =>
      meshes.reduce((n, m) => n + (m.count * m.geometry.index.count) / 3, 0);
    console.log(state, distance, a.length, triangles(a), triangles(b));
  }
