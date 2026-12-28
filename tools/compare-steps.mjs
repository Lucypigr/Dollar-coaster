// Compare a separate reference checkout against the shared stair solver.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Object3D } from "three";
import assert from "node:assert/strict";
import { make } from "../sim.ts";
import { model } from "../art.ts";
import { riderDrop } from "../grip.ts";
import { transition, chairIndex } from "../transfer.ts";
import { stairSolver } from "../stair.ts";
assert(process.argv[2], "Pass the path to the prior checkout");
const ref = pathToFileURL(resolve(process.argv[2], "stair.ts"));
const old = (await import(ref.href)).stairSolver(),
  current = stairSolver();
for (const k of [2, 4, 5]) {
  const b = make(k, 12, 4, Math.PI / 2),
    v = model(b);
  b.batch = v.seats.length;
  let matched = 0;
  for (const phase of ["enter", "exit"])
    for (const offset of phase === "enter" ? [0] : [0, 4, -4]) {
      b.exitOffset = offset;
      v.tick(0);
      v.root.updateMatrixWorld(true);
      const actor = new Object3D(),
        copy = new Object3D();
      for (let i = 0; i < b.batch; i++)
        for (let f = 0; f <= 100; f++) {
          const s = v.seats[chairIndex(b, i)];
          s.getWorldPosition(actor.position);
          s.getWorldQuaternion(actor.quaternion);
          actor.rotateY(Math.PI);
          actor.translateY(-riderDrop(k));
          const { stairs } = transition(
            actor,
            b,
            i,
            { phase, progress: f / 100 },
            0,
          );
          if (!stairs) continue;
          copy.copy(actor);
          const a = old(stairs, copy),
            z = current(stairs, actor);
          assert(copy.position.equals(actor.position));
          for (const side of [0, 1])
            for (const part of ["shoe", "calf", "thigh"])
              assert(a[side][part].equals(z[side][part]));
          matched++;
        }
    }
  console.log({ k, matched });
  assert(matched > 0);
}
