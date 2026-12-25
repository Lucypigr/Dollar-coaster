import { Object3D, Scene, Matrix4, Vector3 } from "three";

import { make, types } from "../sim.ts";
import { createCrowd } from "../crowd.ts";
import { riderDrop } from "../grip.ts";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { strict as assert } from "node:assert";
const scene = new Scene(),
  crowd = createCrowd(scene),
  a = new Object3D(),
  m = new Matrix4(),
  pt = new Vector3();
import { stile } from "../gate.ts";
const old = process.argv.includes("--old");
const { transition } = old
  ? await import(
      pathToFileURL(
        resolve(process.argv[process.argv.indexOf("--old") + 1], "transfer.ts"),
      ).href
    )
  : await import("../transfer.ts");
const { model } = old
  ? await import(
      pathToFileURL(
        resolve(process.argv[process.argv.indexOf("--old") + 1], "art.ts"),
      ).href
    )
  : await import("../art.ts");
const partial = process.argv.includes("--partial");
const seed = Number(process.env.WALK_PHASE || 0);
const summary = [];
for (const offset of [4, -4, 0])
  for (let k = 1; k <= 6; k++) {
    const b = make(k, 0, 0),
      r = 2 * types[k][1];
    b.batch = partial ? Math.ceil(types[k][4] * 0.5) : types[k][4];
    b.exitOffset = offset;
    const ride = model(b);
    const rails = offset
      ? [offset - 0.75, offset + 0.75]
      : [0, old ? 1.4 : 2 * stile.shared];
    let min = 10,
      bad = 0,
      sampled = 0,
      closest = {},
      nearPairs = 0,
      minPair = 10;
    const failed = new Set(),
      seen = new Set();
    const anchors = ride.seats.slice(0, b.batch).map((_, i) => {
      ride.tick(k === 2 ? (i * ride.duration) / 16 : 0);
      ride.root.updateMatrixWorld(true);
      const eye = ride.seats[k === 2 ? (16 - i) % 16 : i],
        seat = new Object3D();
      eye.getWorldPosition(seat.position);
      eye.getWorldQuaternion(seat.quaternion);
      seat.rotateY(Math.PI);
      seat.translateY(-riderDrop(k));
      return seat;
    });
    for (let j = 0; j <= 120; j++) {
      const remaining = (j / 120) * 3,
        positions = [];
      for (const [i, seat] of anchors.entries()) {
        const duration =
          [0, 4, 5, 5, 4, 6, 5][k] - (k === 2 ? 0 : Math.min(0.9, 0.08 * i));
        if (remaining > duration) continue;
        a.copy(seat);
        const { pose, blend } = transition(
          a,
          b,
          i,
          { phase: "exit", progress: 1 - remaining / duration },
          0.85,
        );
        if (a.position.z < r - 2.45 || a.position.z > r + 0.6) continue;
        if (k !== 2) {
          for (const p of positions) {
            const d = p.distanceTo(a.position);
            minPair = Math.min(minPair, d);
            if (d < 0.55) nearPairs++;
          }
          positions.push(a.position.clone());
        }
        sampled++;
        seen.add(i);
        const camera = a.position.clone().add(new Vector3(0, 0, 3));
        crowd.reset();
        crowd.draw(
          a,
          i % 5,
          pose,
          12 + seed - remaining,
          camera,
          false,
          blend,
          k === 3,
          true,
          k,
        );
        crowd.finish();
        let collision = false;
        for (const part of scene.children) {
          if (!part.visible) continue;
          const pos = part.geometry.attributes.position;
          for (let inst = 0; inst < part.count; inst++) {
            part.getMatrixAt(inst, m);
            for (let v = 0; v < pos.count; v++) {
              pt.fromBufferAttribute(pos, v).applyMatrix4(m);
              if (pt.y > 1.55) continue;
              const h = offset ? 1 : 1.07,
                end = r - (offset ? 1.9 : 2),
                dz = Math.max(0, end - pt.z, pt.z - r);
              for (const x of rails) {
                const dx = pt.x - x,
                  dy = pt.y - h;
                if (Math.abs(dx) > 0.5) continue;
                const rail = Math.sqrt(dx * dx + dz * dz + dy * dy) - 0.06;
                const postZ = offset
                  ? Math.min(
                      Math.abs(pt.z - r + 1.84),
                      Math.abs(pt.z - r + 0.16),
                    )
                  : Math.abs(
                      pt.z -
                        r -
                        Math.round(Math.min(0, Math.max(-2, pt.z - r))),
                    );
                const postY = Math.max(0, dy, 0.2 - pt.y);
                const post =
                  Math.sqrt(dx * dx + postZ * postZ + postY * postY) -
                  (offset ? 0.047 : 0.068);
                // Bound the whole decorative insert, including the curved brass
                // ribbons and enamel, with a capsule around the centre plane.
                const depth = Math.max(
                  0,
                  r - stile.inner - pt.z,
                  pt.z - r + stile.outer,
                );
                const above = Math.max(
                  0,
                  pt.y - stile.height,
                  stile.lower - pt.y,
                );
                const footZ = Math.min(
                  Math.abs(pt.z - r + stile.inner),
                  Math.abs(pt.z - r + stile.outer),
                );
                const footY = Math.max(0, pt.y - 0.39, 0.23 - pt.y);
                const bodyY = Math.max(0, pt.y - 1.152, 0.28 - pt.y);
                const d = old
                  ? Math.min(rail, post)
                  : Math.min(
                      Math.hypot(dx, depth, above) - stile.cap,
                      Math.hypot(dx, footZ, bodyY) - stile.cap,
                      Math.hypot(dx, footZ, footY) - stile.foot,
                    );
                if (d < min) {
                  min = d;
                  closest = {
                    i,
                    remaining,
                    x,
                    part: part.name || part.geometry.attributes.position.count,
                    point: pt.toArray(),
                  };
                }
                if (d < 0) collision = true;
              }
            }
          }
        }
        if (collision) {
          failed.add(i);
          bad++;
        }
      }
    }
    assert.equal(seen.size, b.batch);
    if (!old) {
      assert.ok(min > 0.02, JSON.stringify({ offset, k, min, closest }));
      assert.equal(nearPairs, 0);
    }
    const row = {
      offset,
      k,
      batch: b.batch,
      seed,
      sampled,
      min,
      bad,
      failed: [...failed],
      nearPairs,
      minPair: k === 2 ? null : minPair,
      closest,
    };
    summary.push(row);
    console.error(offset, k, sampled, min.toFixed(3), bad, nearPairs);
  }
console.log(JSON.stringify(summary, null, 2));
