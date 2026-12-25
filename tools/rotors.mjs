// Compare with an extracted 929e13e tree whose dependencies are installed.
import { model } from "../art.ts";
import { make } from "../sim.ts";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { strict as assert } from "node:assert";
import { Matrix4 } from "three";
const { model: previous } = await import(
  pathToFileURL(resolve(process.argv[2], "art.ts")).href
);
const result = [];
for (const k of [3, 5]) {
  const b = make(k, 0, 0),
    a = previous(b),
    z = model(b);
  const cast = z.root.getObjectByName("rotor-frame"),
    matrix = new Matrix4();
  let worst = 0,
    checks = 0;
  for (const distance of [10, 80]) {
    a.detail(distance);
    z.detail(distance);
    for (let t = 0; t <= 120; t++) {
      for (const r of [a, z]) {
        r.tick((t * r.duration) / 120);
        r.root.updateMatrixWorld(true);
      }
      a.seats.forEach((eye, i) => {
        assert.deepEqual(
          eye.matrixWorld.elements,
          z.seats[i].matrixWorld.elements,
        );
        const car = eye.parent,
          arm = k === 3 ? car : car.parent;
        const compare = (o, inst, j) => {
          const src = o.children.find((c) => c.isMesh);
          inst.getMatrixAt(j, matrix);
          matrix.premultiply(inst.parent.matrixWorld);
          matrix.elements.forEach(
            (v, m) =>
              (worst = Math.max(
                worst,
                Math.abs(v - src.matrixWorld.elements[m]),
              )),
          );
          if (!t) {
            assert.deepEqual(
              src.geometry.index.array,
              inst.geometry.index.array,
            );
            for (const field of ["position", "normal", "color", "finish"])
              assert.deepEqual(
                src.geometry.attributes[field].array,
                inst.geometry.attributes[field].array,
              );
          }
          checks++;
        };
        compare(arm.parent, cast, i);
        if (k === 5) compare(arm, z.root.getObjectByName("suspension"), i);
        compare(
          car,
          z.root.getObjectByName("carriage-" + (i % 5)),
          Math.floor(i / 5),
        );
      });
    }
  }
  assert(worst < 0.00001);
  function calls(r) {
    let n = 0;
    r.root.traverse((o) => {
      if (o.isMesh) n++;
    });
    return n;
  }
  result.push({ k, checks, worst, before: calls(a), after: calls(z) });
}
console.log(JSON.stringify(result, null, 2));
