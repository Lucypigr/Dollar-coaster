export const settled = 0.95;
import * as T from "three";
import { grip, seatLens } from "./grip.ts";
import { bayFor } from "./aisle.ts";
import { passenger, dwell } from "./station.ts";
import type { Building } from "./sim.ts";

// One pair of folding leaves per passenger seat. Coordinates use the seat
// frame (+Z toward the knees), not the direction of the camera.
export const latch = { pivot: 0.397, sleeve: grip.radius + 0.002 };
export function restraintOpen(phase: string, progress: number) {
  if (phase === "seated") return 0;
  const t = phase === "enter" ? progress : 1 - progress;
  return (
    T.MathUtils.smoothstep(t, 0, 0.11) *
    (1 - T.MathUtils.smoothstep(t, settled, 1))
  );
}
export function restraints(
  root: T.Group,
  b: Building,
  seats: T.Group[],
  prototype: T.Mesh,
) {
  const bars = new T.InstancedMesh(
    prototype.geometry,
    prototype.material,
    2 * seats.length,
  );
  bars.name = "lap-locks";
  bars.userData.keep = true;
  bars.castShadow = bars.receiveShadow = true;
  bars.instanceMatrix.setUsage(T.DynamicDrawUsage);
  // A vehicle can cross the entire plot. Do not reuse the parked bounds.
  bars.boundingSphere = new T.Sphere(new T.Vector3(), 32);
  root.add(bars);
  const base = new T.Matrix4(),
    leaf = new T.Matrix4(),
    upright = new T.Matrix4().makeRotationY(Math.PI);
  const angles = new Float64Array(seats.length);
  let last = -1,
    priorCable = b.reverseCable;
  return (time: number, acc: number) => {
    const moving = last !== time || priorCable !== b.reverseCable;
    const window = dwell(b);
    let changed = false;
    for (let i = 0; i < seats.length; i++) {
      const j = b.aisle ? bayFor(b.k, i) : i;
      let angle = 0;
      if (i < b.batch && b.clock > 0 && window) {
        const c = passenger(b, i, acc);
        angle = (restraintOpen(c.phase, c.progress) * Math.PI) / 2;
      }
      if (!moving && angles[j] === angle) continue;
      changed = true;
      angles[j] = angle;
      const seat = seats[j];
      base.copy(upright);
      for (let p: T.Object3D = seat; p !== root; p = p.parent) {
        p.updateMatrix();
        base.premultiply(p.matrix);
      }
      for (let h = 0; h < 2; h++) {
        leaf.makeRotationZ(h ? Math.PI - angle : angle);
        leaf.setPosition(
          (h ? 1 : -1) * latch.pivot,
          grip.y - seatLens[b.k],
          grip.z,
        );
        bars.setMatrixAt(2 * j + h, leaf.premultiply(base));
      }
    }
    last = time;
    priorCable = b.reverseCable;
    if (changed) bars.instanceMatrix.needsUpdate = true;
  };
}
