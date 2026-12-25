// Project the merged horse triangles onto 2 cm cells for lateral ray tests.
// Preserve face orientation and barycentric depth, including the open cloth.
import * as T from "three";
import { resolve } from "node:path";
function field(g) {
  const v = g.attributes.position,
    cells = new Map();
  const a = new T.Vector3(),
    b = a.clone(),
    c = a.clone();
  const hash = (x, y) => x * 1024 + y;
  for (let i = 0; i < g.index.count; i += 3) {
    a.fromBufferAttribute(v, g.index.getX(i));
    b.fromBufferAttribute(v, g.index.getX(i + 1));
    c.fromBufferAttribute(v, g.index.getX(i + 2));
    const minX = Math.floor(Math.min(a.x, b.x, c.x) * 50),
      maxX = Math.floor(Math.max(a.x, b.x, c.x) * 50);
    const minY = Math.floor(Math.min(a.y, b.y, c.y) * 50),
      maxY = Math.floor(Math.max(a.y, b.y, c.y) * 50);
    b.sub(a);
    c.sub(a);
    const cross = b.x * c.y - b.y * c.x;
    if (Math.abs(cross) < 1e-10) continue;
    const face = { a: a.clone(), b: b.clone(), c: c.clone(), cross, id: i / 3 };
    for (let x = minX; x <= maxX; x++)
      for (let y = minY; y <= maxY; y++) {
        const key = hash(x, y);
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(face);
      }
  }
  return (q) => {
    const faces = cells.get(hash(Math.floor(q.x * 50), Math.floor(q.y * 50)));
    if (!faces) return 0;
    const dir = q.z >= 0 ? 1 : -1;
    let dist = Infinity,
      inside = false;
    for (const { a, b, c, cross } of faces) {
      const x = q.x - a.x,
        y = q.y - a.y;
      const u = (x * c.y - y * c.x) / cross,
        w = (y * b.x - x * b.y) / cross;
      if (u < 0 || w < 0 || w + u > 1) continue;
      const depth = dir * (a.z + b.z * u + c.z * w - q.z);
      if (depth >= 0 && depth < dist) {
        dist = depth;
        inside = dir * cross > 0;
      }
    }
    return inside ? dist : 0;
  };
}
export async function scan(base, all = false, offset = 0) {
  const load = (name) => import(resolve(base, name + ".ts"));
  const { createCrowd } = await load("crowd"),
    { make } = await load("sim"),
    { model } = await load("art"),
    { transition } = await load("transfer"),
    { riderDrop } = await load("grip");
  const b = make(3, 0, 0);
  b.exitOffset = offset;
  b.batch = 10;
  const ride = model(b),
    scene = new T.Scene(),
    crowd = createCrowd(scene);
  const actor = new T.Object3D(),
    eye = new T.Vector3(),
    q = eye.clone(),
    m = new T.Matrix4();
  const depth = field(ride.root.getObjectByName("carriage-0").geometry);
  const results = [];
  for (const phase of ["enter", "exit"])
    for (const distance of all ? [3, 17] : [3]) {
      const rows = {};
      for (let i = 0; i < (all ? 10 : 1); i++) {
        ride.tick(phase === "enter" ? 0 : ride.duration);
        ride.root.updateMatrixWorld(true);
        const seat = ride.seats[i],
          inv = seat.parent.matrixWorld.clone().invert();
        for (let j = 130; j <= 200; j++) {
          const t = j / 200;
          seat.getWorldPosition(actor.position);
          seat.getWorldQuaternion(actor.quaternion);
          actor.rotateY(Math.PI);
          actor.translateY(-riderDrop(3));
          const move = transition(
            actor,
            b,
            i,
            { phase, progress: phase === "enter" ? t : 1 - t },
            0,
          );
          crowd.reset();
          eye.copy(actor.position);
          eye.z += distance;
          crowd.draw(
            actor,
            i % 5,
            move.pose,
            9 + 5 * t,
            eye,
            true,
            move.blend,
            true,
            true,
            3,
            undefined,
            0,
            undefined,
            move.stepScale,
          );
          crowd.finish();
          for (const mesh of scene.children)
            if (mesh.visible) {
              const p = mesh.geometry.attributes.position;
              for (let k = 0; k < mesh.count; k++) {
                const key =
                  mesh.name === "lower-leg"
                    ? "boot" + k
                    : mesh.name || (mesh.count === 1 ? "body" : "paired");
                const row = (rows[key] ??= {
                  frames: 0,
                  hit: 0,
                  peak: 0,
                  first: 1,
                  last: 0,
                });
                row.frames++;
                mesh.getMatrixAt(k, m);
                m.premultiply(inv);
                let hit = false;
                for (let n = 0; n < p.count; n++) {
                  q.fromBufferAttribute(p, n).applyMatrix4(m);
                  if (q.y > 1.1 || Math.abs(q.z) > 0.49) continue;
                  const d = depth(q);
                  if (d > 0.0005) {
                    if (
                      key.startsWith("rider-") &&
                      Math.hypot(q.x - 0.34, q.y - 0.68) < 0.052 &&
                      Math.abs(q.z) < 0.356
                    ) {
                      row.gripSamples = (row.gripSamples || 0) + 1;
                      continue;
                    }
                    hit = true;
                    if (d > row.peak) {
                      row.peak = d;
                      row.at = [i, t, ...q.toArray()];
                    }
                  }
                }
                if (
                  hit &&
                  process.env.TRACE &&
                  key.startsWith("boot") &&
                  phase === "enter"
                )
                  console.error(key, t);
                if (hit) {
                  row.first = Math.min(row.first, t);
                  row.last = Math.max(row.last, t);
                  row.hit++;
                }
              }
            }
        }
      }
      results.push({ phase, distance, rows });
    }
  return results;
}
if (import.meta.main)
  console.log(
    JSON.stringify(
      await scan(process.argv[2], process.argv.includes("--all")),
      null,
      2,
    ),
  );
