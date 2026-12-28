// Compare actual passenger meshes with the rendered restraint, including the
// intermediate guest LOD. Run on a reference checkout with --baseline.
import { Matrix4, Object3D, Raycaster, Scene, Vector3 } from "three";
import assert from "node:assert/strict";
import { createCrowd } from "../crowd.ts";
import { model } from "../art.ts";
import { make, types } from "../sim.ts";
import { riderDrop, reach } from "../grip.ts";
import { settled, restraintOpen } from "../restraint.ts";
import { passenger, dwell, span } from "../station.ts";
import { transition, chairIndex } from "../transfer.ts";

const scene = new Scene(),
  crowd = createCrowd(scene),
  actor = new Object3D(),
  handMatrix = new Matrix4(),
  leaf = new Matrix4(),
  ray = new Raycaster();
const baseline = process.argv.includes("--baseline");
for (const band of [0, 1]) {
  const hands = scene.children.filter(
    (h) => h.name === "rider-left" || h.name === "rider-right",
  );
  for (const h of hands.slice(2 * band, 2 * band + 2)) {
    const v = h.geometry.attributes.position;
    let low = 1,
      contact = 0;
    for (let i = 0; i < v.count; i++) {
      const r = Math.hypot(v.getY(i) + reach, v.getZ(i));
      low = Math.min(low, r);
      if (Math.abs(r - 0.052) < 0.001) contact++;
    }
    console.log(
      JSON.stringify({ band, hand: h.name, vertices: v.count, low, contact }),
    );
    if (!baseline) assert(low >= 0.0519 && contact >= 8);
  }
}
for (let k = 14; k <= 30; k++) {
  const b = make(k, 12, 4, Math.PI / 2);
  b.batch = types[k][4];
  const v = model(b),
    bars = v.root.getObjectByName("lap-locks");
  if (!baseline) assert.equal(bars.count, 2 * b.batch);
  const d = dwell(b);
  let grips = 0,
    open = 0,
    locked = 0,
    error = 0;
  for (const [elapsed, wantOpen] of [
    [0, false],
    [d * 0.65, true],
    [d, false],
    [d + b.cycle * 0.47, false],
    [d + b.cycle, false],
    [d + b.cycle + d * 0.42, true],
    [span(b), false],
  ]) {
    b.clock = span(b) - elapsed;
    v.tick(Math.max(0, Math.min(b.cycle, elapsed - d)));
    v.root.updateMatrixWorld(true);
    for (let i = 0; i < b.batch; i++) {
      const j = chairIndex(b, i),
        seat = v.seats[j],
        eye = seat.getWorldPosition(new Vector3());
      const local = seat.matrixWorld.clone().invert();
      if (bars)
        for (let h = 0; h < 2; h++) {
          bars.getMatrixAt(2 * j + h, leaf);
          leaf.premultiply(bars.matrixWorld).premultiply(local);
          const end = new Vector3(0.397, 0, 0).applyMatrix4(leaf);
          const expected = new Vector3(
            wantOpen ? (h ? -0.397 : 0.397) : 0,
            (wantOpen ? 0.797 : 0.4) - 1.04,
            -0.34,
          );
          error = Math.max(error, end.distanceTo(expected));
          if (wantOpen) open++;
          else locked++;
        }
      if (wantOpen || elapsed < d || elapsed > d + b.cycle) continue;
      actor.position.copy(eye);
      seat.getWorldQuaternion(actor.quaternion);
      actor.rotateY(Math.PI);
      actor.translateY(-riderDrop(k));
      crowd.reset();
      crowd.draw(actor, i % 5, "ride", elapsed, eye, true, 1, false, true, k);
      crowd.finish();
      for (const hand of scene.children) {
        if (!hand.visible || !["rider-left", "rider-right"].includes(hand.name))
          continue;
        hand.getMatrixAt(0, handMatrix);
        const target = new Vector3(0, -reach, 0).applyMatrix4(handMatrix);
        // Probe from above the hand target toward the sleeve.
        const up = new Vector3(0, 1, 0).transformDirection(seat.matrixWorld);
        ray.set(target.clone().addScaledVector(up, 0.075), up.negate());
        ray.far = 0.036;
        const hit = ray.intersectObject(bars ?? v.root, true)[0];
        assert(hit, JSON.stringify({ k, i, elapsed }));
        assert(Math.abs(0.075 - hit.distance - 0.052) < 0.003);
        grips++;
      }
    }
  }
  let pulls = 0,
    maxGap = 0;
  if (!baseline)
    for (const exit of [false, true])
      for (let n = 0; n <= 10; n++) {
        const delay = exit && b.aisle ? (b.batch - 1) * 0.16 : 0;
        const t = settled + ((1 - settled) * n) / 10;
        const elapsed = exit
          ? d + b.cycle + delay + (1 - t) * (d - delay)
          : d * t;
        b.clock = span(b) - elapsed;
        v.tick(exit ? b.cycle : 0);
        v.root.updateMatrixWorld(true);
        const c = passenger(b, 0),
          j = chairIndex(b, 0),
          seat = v.seats[j];
        const eye = seat.getWorldPosition(new Vector3());
        actor.position.copy(eye);
        seat.getWorldQuaternion(actor.quaternion);
        actor.rotateY(Math.PI);
        actor.translateY(-riderDrop(k));
        if (c.phase !== "seated") {
          const end = actor.position.clone();
          const motion = transition(actor, b, 0, c, 0);
          assert(
            Math.abs(1 - motion.blend) < 1e-5 &&
              actor.position.distanceTo(end) < 1e-5,
          );
        }
        crowd.reset();
        crowd.draw(
          actor,
          0,
          "ride",
          elapsed,
          eye,
          true,
          1,
          false,
          true,
          k,
          undefined,
          0,
          undefined,
          1,
          1,
          undefined,
          (restraintOpen(c.phase, c.progress) * Math.PI) / 2,
        );
        crowd.finish();
        for (const hand of scene.children) {
          if (
            !hand.visible ||
            !["rider-left", "rider-right"].includes(hand.name)
          )
            continue;
          hand.getMatrixAt(0, handMatrix);
          bars.getMatrixAt(2 * j + Number(hand.name === "rider-right"), leaf);
          const target = new Vector3(0.139, 0, 0)
            .applyMatrix4(leaf)
            .applyMatrix4(bars.matrixWorld);
          maxGap = Math.max(
            maxGap,
            new Vector3(0, -reach, 0)
              .applyMatrix4(handMatrix)
              .distanceTo(target),
          );
          pulls++;
        }
      }
  if (!baseline)
    assert(
      pulls === 44 && maxGap < 0.00002,
      JSON.stringify({ k, pulls, maxGap }),
    );
  console.log(JSON.stringify({ k, grips, open, locked, error, pulls, maxGap }));
  assert.equal(grips, b.batch * 6);
  if (!baseline) assert(error < 0.00002);
}
