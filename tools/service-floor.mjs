import { model } from "../art.ts";
import { Raycaster, Vector3 } from "three";
import { test } from "node:test";
import assert from "node:assert/strict";
import { make, port, types } from "../sim.ts";
import { serviceFrame, servicePlace } from "../service-floor.ts";
import { roadLanding } from "../aisle.ts";

for (let k = 31; k <= 37; k++)
  test(types[k][0] + " · positions, action and handoff", () => {
    for (let turn = 0; turn < 4; turn++) {
      const b = make(k, 8, 12, (turn * Math.PI) / 2),
        c = Math.cos(b.a),
        s = Math.sin(b.a);
      const [ex, ez] = port(b, true);
      const mid = [],
        end = [];
      // Every prefix also represents a partially filled service.
      for (let i = 0; i < types[k][4]; i++) {
        const p = { x: ex + i * 0.27, z: ez + 0.44 };
        const f = (t) => serviceFrame(b, i, p, t);
        assert.equal(f(0).x, p.x);
        assert.equal(f(0).z, p.z);
        const m = f(0.56),
          e = f(1),
          slot = servicePlace(k, i);
        assert.equal(m.pose, k === 37 ? "choose" : "shop");
        assert.equal(m.blend, +(k === 35 || k === 36));
        assert.ok(m.service > 0.5 && m.service < 0.76);
        assert.ok(
          Math.abs(
            m.x - b.x - slot.x * c - (slot.z + (k <= 34 ? 0.66 : 0)) * s,
          ) < 1e-6,
        );
        const a = roadLanding(i, 0, k);
        assert.ok(
          Math.abs(e.x - ex - a.x * c - a.z * s) < 1e-6 &&
            Math.abs(e.z - ez - a.z * c + a.x * s) < 1e-6,
        );
        for (const [points, at] of [
          [mid, m],
          [end, e],
        ]) {
          for (const v of points)
            assert.ok(Math.hypot(at.x - v.x, at.z - v.z) > 0.65);
          points.push(at);
        }
        let prev = f(0);
        for (let n = 1; n <= b.cycle * 30; n++) {
          const q = f(n / (b.cycle * 30));
          assert.ok(
            Number.isFinite(q.yaw) &&
              Math.hypot(q.x - prev.x, q.y - prev.y, q.z - prev.z) < 0.25,
          );
          prev = q;
        }
      }
    }
  });

test("Awnings and trim stay behind every shop name", () => {
  for (let k = 31; k <= 37; k++) {
    const v = model(make(k, 0, 0)),
      mesh = [];
    v.tick(0);
    v.root.updateMatrixWorld(true);
    v.root.traverseVisible((o) => {
      if (o.isMesh) mesh.push(o);
    });
    const sign = mesh.find((o) => o.geometry.type === "PlaneGeometry");
    assert.ok(sign, types[k][0]);
    const { width, height } = sign.geometry.parameters;
    for (let i = -4; i <= 4; i++)
      for (let j = -1; j <= 1; j++) {
        const p = sign.localToWorld(
          new Vector3(i * width * 0.11, j * height * 0.31, 0),
        );
        p.z += 5;
        const ray = new Raycaster(p, new Vector3(0, 0, -1), 0, 5.01);
        const hits = ray.intersectObjects(mesh, false);
        const hit = hits.find((h) => h.object !== sign);
        assert.ok(
          hits.some((h) => h.object === sign) && !hit,
          types[k][0] + " obstruction at " + [i, j, hit?.distance],
        );
      }
  }
});
