import { boardingSpace } from "../boarding-space.ts";
// Screen real guest mesh vertices against a conservative envelope enclosing
// each station rail, structural post and the ends of the perimeter fence.
import { Raycaster, Matrix4, Object3D, Scene, Vector3 } from "three";
import { model } from "../art.ts";
import { make, types } from "../sim.ts";
import { createCrowd } from "../crowd.ts";
import { chairIndex, transition } from "../transfer.ts";
import { riderDrop } from "../grip.ts";
import { passenger, span, dwell } from "../station.ts";
import * as gates from "../gate.ts";
import assert from "node:assert/strict";
const scene = new Scene(),
  crowd = createCrowd(scene),
  actor = new Object3D(),
  pos = new Vector3(),
  m = new Matrix4();
const { stile } = gates;
for (let k = 14; k <= 30; k++) {
  const b = make(k, 0, 0),
    r = types[k][1] * 2;
  b.batch = types[k][4];

  const transit = k === 20 || k === 30;
  for (const offset of transit ? [0] : [0, 4, -4]) {
    b.exitOffset = offset;
    const view = model(b);
    const result = { k, offset, enter: 0, exit: 0, samples: 0 };
    for (const exit of [false, true]) {
      const rear = transit && exit;
      const rails = gates.festivalRails
        ? gates.festivalRails(offset, rear)
        : rear
          ? []
          : [-1.46, 0, 1.46, ...(offset ? [offset - 0.75, offset + 0.75] : [])];
      const widths = [-1, 1].map((d) =>
        gates.opening
          ? gates.opening(k, offset, rear ? 2 : 0, d)
          : !rear && d * offset > 0
            ? 5.38
            : 2.1,
      );
      const d = dwell(b);
      view.tick(exit ? b.cycle : 0);
      view.root.updateMatrixWorld(true);
      if (gates.festivalRails) {
        // Test the batched render, not just the design coordinates.
        const ray = new Raycaster();
        const height = (x, depth) => {
          ray.set(
            new Vector3(x, 1.5, (rear ? -1 : 1) * (r - depth)),
            new Vector3(0, -1, 0),
          );
          ray.far = 1.5;
          const hit = ray
            .intersectObject(view.root, true)
            .find((h) => h.object.visible);
          return hit ? 1.5 - hit.distance : -1;
        };
        for (const x of rails)
          assert(
            height(x, 0.77) > 1.04,
            JSON.stringify({ k, offset, rear, x }),
          );
        const center = exit ? offset : 0;
        for (const x of [center - 0.78, center + 0.78]) {
          const y = height(x, 0.27);
          if (transit)
            assert(
              Math.abs(height(x, rear ? 0.86 : 1.26) - 0.68) < 0.001,
              JSON.stringify({ k, x, exit }),
            );
          assert(y >= 0.345 && y <= 0.365, JSON.stringify({ k, exit, x, y }));
        }
        assert(
          Math.abs(
            height(center, 0.77) -
              (transit ? 0.66 : center === 0 ? 0.27 : 0.24),
          ) < 0.001,
          JSON.stringify({ k, offset, rear, center }),
        );
      }
      const rows = new Map();
      const queue = Array.from({ length: b.batch }, (_, j) => ({
        x: ((j % 4) - 1.5) * 0.81,
        z: r + 0.56 + Math.floor(j / 4) * 0.8,
      }));
      const space = boardingSpace(b, view.seats, queue, exit);
      for (let j = 0; j < b.batch; j++) {
        const anchor = view.seats[chairIndex(b, j)];
        const guest = queue[j];
        for (let f = 0; f <= d * 15; f++) {
          b.clock = (exit ? d : span(b)) - f / 15;
          const c = passenger(b, j);
          if (c.phase === "seated") continue;
          anchor.getWorldPosition(actor.position);
          anchor.getWorldQuaternion(actor.quaternion);
          actor.rotateY(Math.PI);
          actor.translateY(-riderDrop(k));
          const motion = transition(actor, b, j, c, 0, guest);
          space?.(actor.position, j, f / 15);
          if (Math.abs(actor.position.z * (rear ? -1 : 1) - r + 0.75) > 1.6)
            continue;
          if (rear && Math.abs(actor.position.z + r) < 1.36) {
            const earlier = rows.get(f) ?? [];
            for (const other of earlier) {
              const separation = actor.position.distanceTo(other);
              result.closest = Math.min(result.closest ?? Infinity, separation);
            }
            earlier.push(actor.position.clone());
            rows.set(f, earlier);
          }
          crowd.reset();
          crowd.draw(
            actor,
            j % 5,
            motion.pose,
            f / 15,
            actor.position.clone(),
            true,
            motion.blend,
            false,
            true,
            k,
            undefined,
            0,
            motion.stairs,
            motion.stepScale,
          );
          crowd.finish();
          result.samples++;
          let hit = false;
          parts: for (const mesh of scene.children) {
            if (!mesh.visible) continue;
            const attr = mesh.geometry.attributes.position;
            for (let inst = 0; inst < mesh.count; inst++) {
              mesh.getMatrixAt(inst, m);
              for (let v = 0; v < attr.count; v++) {
                pos.fromBufferAttribute(attr, v).applyMatrix4(m);
                const z = r - (rear ? -pos.z : pos.z),
                  x = pos.x;
                if (z < 0.06 || z > 1.47) continue;
                if (
                  !rear &&
                  Math.abs(Math.abs(x) - (gates.festivalPier ?? 1.64)) <
                    0.145 &&
                  Math.abs(z - 0.31) < 0.145
                )
                  hit = true;
                if (
                  pos.y < 1.22 &&
                  Math.abs(z - 0.45) < 0.14 &&
                  (x < 0.13 - widths[0] || x > widths[1] - 0.13)
                )
                  hit = true;
                if (
                  pos.y < 1.16 &&
                  z >= stile.outer - 0.085 &&
                  z <= stile.inner + 0.085
                )
                  for (const rail of rails)
                    if (Math.abs(x - rail) < stile.foot) hit = true;
                if (hit) {
                  result[exit ? "exit" : "enter"]++;
                  result.first ??= [
                    exit,
                    j,
                    f,
                    +x.toFixed(2),
                    +z.toFixed(2),
                    +pos.y.toFixed(2),
                  ];
                  break parts;
                }
              }
            }
          }
        }
      }
    }
    console.log(JSON.stringify(result));
    assert(result.samples > 0);
    if (transit && !(result.closest >= 0.46)) process.exitCode = 1;
    if (result.enter || result.exit) process.exitCode = 1;
  }
}
