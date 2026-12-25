import { make } from "../sim.ts";
import { model } from "../art.ts";
import { riderDrop } from "../grip.ts";
import { transition } from "../transfer.ts";
import { Object3D } from "three";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const { transition: old } = await import(
  pathToFileURL(resolve(process.argv[2], "transfer.ts")).href
);
const rows = [];
for (let k = 1; k <= 6; k++) {
  const b = make(k, -12, 4, Math.PI / 2),
    v = model(b);
  const anchor = new Object3D();
  let count = 0,
    before = 0,
    after = 0,
    maxStep = 0;
  for (let i = 0; i < v.seats.length; i++) {
    const j = k === 2 ? (16 - i) % 16 : i;
    v.tick(k === 2 ? (i * v.duration) / 16 : 0);
    v.root.updateMatrixWorld(true);
    const eye = v.seats[j];
    eye.getWorldPosition(anchor.position);
    eye.getWorldQuaternion(anchor.quaternion);
    anchor.rotateY(Math.PI);
    anchor.translateY(-riderDrop(k));
    for (const phase of ["enter", "exit"]) {
      function at(t, move) {
        const actor = anchor.clone();
        const { blend } = move(
          actor,
          b,
          i,
          { phase, progress: phase === "exit" ? 1 - t : t },
          0,
        );
        assert(blend >= 0 && blend <= 1);
        return actor;
      }
      const snap = (move) =>
        at(0.86999, move).quaternion.angleTo(at(0.87001, move).quaternion);
      before = Math.max(before, snap(old));
      after = Math.max(after, snap(transition));
      let prev = at(0.85, transition);
      for (let n = 1; n <= 150; n++) {
        const cur = at(0.85 + n * 0.001, transition);
        maxStep = Math.max(maxStep, cur.quaternion.angleTo(prev.quaternion));
        prev = cur;
      }
      assert(prev.position.distanceTo(anchor.position) < 1e-6);
      assert(prev.quaternion.angleTo(anchor.quaternion) < 1e-6);
      count++;
    }
  }
  rows.push({ k, count, before, after, maxStep });
}
console.log(JSON.stringify(rows, null, 2));
assert(rows.every((r) => r.after < 0.002 && r.maxStep < 0.05));
