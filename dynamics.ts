// SI units, station-local coordinates. Only the incident owns a WASM world.
import R from "@dimforge/rapier3d-compat";
import { Vector3 as V, Quaternion as Q, Euler } from "three";
import { profile, freeTrack } from "./flight.ts";
import { flatGrid, sculpt, soilLevel } from "./ground.ts";
import type { Building, Park, Incident } from "./sim.ts";
await R.init();
const Y = new V(0, 1, 0),
  zero = new V(),
  H = 1 / 120;
type Route = ReturnType<typeof profile>;
function pose(f: Route, u: number) {
  u = ((u % 1) + 1) % 1;
  const d = f.curve.getTangentAt(u);
  return {
    p: f.curve.getPointAt(u),
    q: new Q().setFromEuler(
      new Euler(-Math.asin(d.y), Math.atan2(d.x, d.z), f.roll(u), "YXZ"),
    ),
    d,
  };
}
const offset = (p: V, q: Q, x: number, y: number, z: number) =>
  new V(x, y, z).applyQuaternion(q).add(p);
type Block = { p: V; q: Q; h: V; name: string; own?: number };
function scenery(s: Park, b: Building, types: readonly any[]) {
  const blocks: Block[] = [];
  const local = (p: V) => p.sub(new V(b.x, b.h, b.z)).applyAxisAngle(Y, -b.a);
  for (const o of s.items) {
    const turn = new Q().setFromAxisAngle(Y, o.a - b.a);
    const base = local(new V(o.x, o.h, o.z));
    const world = (p: V) => p.applyQuaternion(turn).add(base);
    if (!freeTrack(o)) {
      const r = types[o.k][1] * 2;
      const height =
        [0.15, 12, 26, 8, 31, 14, 18, 6, 5, 3, 3, 9, 5, 2][o.k] ?? 4;
      blocks.push({
        p: base.add(new V(0, height / 2, 0)),
        h: new V(r, height / 2, r),
        q: turn,
        name: types[o.k][0],
      });
      continue;
    }
    const f = profile(o.points),
      a = f.samples;
    for (let i = 0; i < a.length; i += 2) {
      if (f.holes.length) {
        // Split the collision proxies at both lips, including the wrap at u=1.
        let start = a[i].u,
          end = start + Math.min(2, a.length - i) / a.length;
        const rail = (l: number, r: number) => {
          if (r <= l + 1e-7) return;
          const p = pose(f, l).p,
            t = pose(f, r).p,
            q = pose(f, (l + r) / 2).q;
          const h = new V(0.82, 0.22, p.distanceTo(t) / 2);
          blocks.push({
            p: world(offset(p.lerp(t, 0.5), q, 0, -0.16, 0)),
            h,
            q: turn.clone().multiply(q),
            name: "鐵軌",
            own: o === b ? i : undefined,
          });
        };
        for (const h of f.holes) {
          if (h.end <= start || h.start >= end) continue;
          rail(start, h.start);
          start = h.end;
        }
        rail(start, end);
        continue;
      }
      const p = a[i].p.clone(),
        end = a[(i + Math.min(2, a.length - i)) % a.length].p;
      const q = pose(f, a[(i + 1) % a.length].u).q;
      const mid = p.clone().lerp(end, 0.5);
      blocks.push({
        p: world(offset(mid, q, 0, -0.16, 0)),
        h: new V(0.82, 0.22, p.distanceTo(end) / 2 + 0.04),
        q: turn.clone().multiply(q),
        name: "鐵軌",
        own: o === b ? i : undefined,
      });
    }
    for (const post of o.piers ?? []) {
      const p = f.curve.getPointAt(post.u),
        h = (p.y - 0.45 - post.base) / 2;
      if (h > 0) {
        p.y = post.base + h;
        blocks.push({
          p: world(p),
          h: new V(0.19, h, 0.19),
          q: turn,
          name: "支架",
        });
      }
    }
    blocks.push({
      p: world(new V(0, 0.14, 18)),
      h: new V(9, 0.13, 4),
      q: turn,
      name: "月台",
    });
    for (const x of [-6, 6])
      for (const z of [14, 18])
        blocks.push({
          p: world(new V(x, 2.5, z)),
          h: new V(0.16, 2.4, 0.16),
          q: turn,
          name: "站柱",
        });
  }
  return blocks;
}
const cache = new WeakMap<
  Building,
  {
    items: Building[];
    count: number;
    points: number[][];
    blocks: Block[];
    bins: Map<number, Block[]>;
    ground: ReturnType<typeof flatGrid>;
  }
>();
const cell = (x: number, z: number) =>
  Math.floor(x / 8) * 4096 + Math.floor(z / 8);
function obstacles(s: Park, b: Building, types: readonly any[]) {
  let c = cache.get(b);
  if (
    !c ||
    c.items !== s.items ||
    c.count !== s.items.length ||
    b.points !== c.points
  ) {
    const ground = Object.keys(s.land).length ? flatGrid() : null;
    if (ground) sculpt(ground, s.land);
    c = {
      items: s.items,
      count: s.items.length,
      points: b.points,
      blocks: scenery(s, b, types),
      bins: new Map(),
      ground,
    };
    for (const o of c.blocks) {
      const r = Math.hypot(o.h.x, o.h.z) + 2.6;
      for (let x = o.p.x - r; x <= o.p.x + r + 8; x += 8)
        for (let z = o.p.z - r; z <= o.p.z + r + 8; z += 8) {
          const key = cell(x, z);
          if (!c.bins.has(key)) c.bins.set(key, []);
          c.bins.get(key).push(o);
        }
    }
    cache.set(b, c);
  }
  return c;
}
export function invalidate(b: Building) {
  cache.delete(b);
}
// Sweep the leading carriage between adjacent arc samples. The running rails
// and the rail directly beneath its bogies are not foreign obstructions.
function strike(
  s: Park,
  b: Building,
  types: readonly any[],
  f: Route,
  i: number,
) {
  const a = f.samples[i],
    end = f.samples[(i + 1) % f.samples.length].p;
  const { p, q } = pose(f, a.u),
    center = offset(p, q, 0, 1.08, 0);
  const shape = new R.Cuboid(0.94, 0.77, 1.04);
  const env = obstacles(s, b, types);
  const pos = center
    .clone()
    .applyAxisAngle(Y, b.a)
    .add(new V(b.x, b.h, b.z));
  if (pos.y - 0.77 < (env.ground ? soilLevel(env.ground, pos.x, pos.z) : 0))
    return "地面";
  for (const o of env.bins.get(cell(center.x, center.z)) ?? []) {
    if (o.own != null) {
      const n = Math.abs(o.own - i);
      if (
        (Math.min(n, f.samples.length - n) * f.length) / f.samples.length <
        4.6
      )
        continue;
    }
    if (o.p.distanceToSquared(center) > (o.h.length() + 2.4) ** 2) continue;
    const hit = shape.castShape(
      center,
      q,
      end.clone().sub(p),
      new R.Cuboid(o.h.x, o.h.y, o.h.z),
      o.p,
      o.q,
      zero,
      0,
      1,
      true,
    );
    if (hit) return o.name;
  }
  return "";
}
export function guide(
  s: Park,
  b: Building,
  types: readonly any[],
  from: number,
  to: number,
) {
  const f = profile(b.points),
    n = f.samples.length;
  if (to <= from) return;
  let i = Math.floor(f.at(from) * n);
  for (; i < n && f.seconds[i] < to; i++) {
    const a = f.samples[i],
      dt = Math.min(to, f.seconds[i + 1]) - Math.max(from, f.seconds[i]);
    if (dt <= 0) continue;
    b.peakLoad = Math.max(b.peakLoad ?? 0, a.g);
    if (i > 0 && a.speed < 0.01 && i < n - 1)
      return { index: i, kind: "失速" as const, reason: "動能不足" };
    if (a.gap) return { index: i, kind: "脫軌" as const, reason: "斷軌飛行" };
    const obstacle = strike(s, b, types, f, i);
    if (obstacle) return { index: i, kind: "撞擊" as const, reason: obstacle };
    // Overload impulse in the retaining wheels relaxes under normal rolling.
    const excess = Math.max(0, Math.hypot(a.normal, a.lateral) - 2.55);
    const decay = Math.exp(-dt / 0.16);
    b.strain = (b.strain ?? 0) * decay + excess * 0.16 * (1 - decay);
    if (b.strain > 0.057 && a.speed > 3)
      return { index: i, kind: "脫軌" as const, reason: "導輪持續超載" };
  }
}
export function result(dv: number) {
  return dv >= 13 ? "模擬死亡" : dv >= 7 ? "重傷" : dv >= 3 ? "輕傷" : "無傷";
}
const vec = (v: R.Vector) => new V(v.x, v.y, v.z);
const quat = (v: R.Rotation) => new Q(v.x, v.y, v.z, v.w);
export type BodyPose = { p: number[]; q: number[] };
type Frame = BodyPose[];
class Wreck {
  world = new R.World({ x: 0, y: -9.81, z: 0 });
  bodies: R.RigidBody[] = [];
  frames: Frame[] = [];
  quiet = 0;
  time = 0;
  changes: V[][] = [];
  // The train remains fully dynamic until even the rear bogie has crossed.
  // Test the actual Rapier transforms against the receiving rail after contact.
  catchIndex(f: Route, e: Incident) {
    if (e.reason !== "斷軌飛行" || !e.hit || Math.max(...e.loads) >= 3) return;
    let lead = -1;
    const ds = f.length / f.samples.length;
    for (let j = 0; j < 4; j++) {
      const r = this.bodies[j * 5],
        p = vec(r.translation()),
        v = vec(r.linvel());
      let nearest = -1,
        d = 0.45;
      const center = j ? lead - (j * 2.48) / ds : e.index;
      const end = Math.min(
        f.samples.length,
        center + (j ? 4 : Math.ceil(((e.speed + 4) * this.time) / ds) + 2),
      );
      for (
        let i = Math.max(e.index + 1, Math.floor(center) - 3);
        i < end;
        i++
      ) {
        const a = f.samples[i],
          dist = p.distanceTo(a.p);
        if (dist < d) {
          d = dist;
          nearest = i;
        }
      }
      if (nearest < 0) return;
      const a = f.samples[nearest],
        t = pose(f, a.u);
      if (
        a.gap ||
        f.samples[nearest - 1].gap ||
        v.dot(t.d) < 3 ||
        v.distanceTo(t.d.multiplyScalar(a.speed)) > 2.5 ||
        quat(r.rotation()).angleTo(t.q) > 0.24
      )
        return;
      if (!j) lead = nearest;
    }
    return lead;
  }
  constructor(s: Park, b: Building, types: readonly any[], ev: Incident) {
    const w = this.world,
      f = profile(b.points);
    w.timestep = H;
    w.maxCcdSubsteps = 3;
    w.numSolverIterations = 8;
    for (const o of obstacles(s, b, types).blocks) {
      const { x, y, z } = o.h;
      w.createCollider(
        R.ColliderDesc.cuboid(x, y, z)
          .setTranslation(o.p.x, o.p.y, o.p.z)
          .setRotation(o.q)
          .setFriction(o.name === "鐵軌" && ev.reason === "斷軌飛行" ? 0 : 0.6),
      );
    }
    if (!Object.keys(s.land).length)
      w.createCollider(
        R.ColliderDesc.cuboid(250, 1, 250).setTranslation(0, -1 - b.h, 0),
      );
    else {
      const grid = flatGrid();
      sculpt(grid, s.land);
      const a = grid.attributes.position;
      const verts = new Float32Array(a.count * 3);
      for (let i = 0; i < a.count; i++)
        new V(a.getX(i) - b.x, a.getY(i) - b.h, a.getZ(i) - b.z)
          .applyAxisAngle(Y, -b.a)
          .toArray(verts, 3 * i);
      w.createCollider(
        R.ColliderDesc.trimesh(verts, new Uint32Array(grid.index.array)),
      );
      grid.dispose();
    }
    for (let j = 0; j < 4; j++) {
      const u = f.samples[ev.index].u - (j * 2.48) / f.length;
      const { p, q, d } = pose(f, u),
        v = d.multiplyScalar(ev.speed);
      const dq = pose(f, u + 0.08 / f.length).q.multiply(q.clone().invert());
      const spin = new V(dq.x, dq.y, dq.z).multiplyScalar(
        (Math.sign(dq.w) * 2 * ev.speed) / 0.08,
      );
      function body(at: V, shape: R.ColliderDesc, mass: number) {
        const vel = spin
          .clone()
          .cross((at === p ? offset(p, q, 0, 0.87, 0) : at.clone()).sub(p))
          .add(v);
        const r = w.createRigidBody(
          R.RigidBodyDesc.dynamic()
            .setTranslation(at.x, at.y, at.z)
            .setRotation(q)
            .setLinvel(vel.x, vel.y, vel.z)
            .setAngvel(spin)
            .setCcdEnabled(true)
            .setLinearDamping(ev.reason === "斷軌飛行" ? 0.04 : 0.18)
            .setAngularDamping(1.25),
        );
        w.createCollider(
          shape
            .setMass(mass)
            .setFriction(ev.reason === "斷軌飛行" ? 0.04 : 0.64)
            .setRestitution(0.08),
          r,
        );
        return r;
      }
      const car = body(
        p,
        (ev.reason === "斷軌飛行"
          ? R.ColliderDesc.roundCuboid(0.78, 0.47, 0.86, 0.18)
          : R.ColliderDesc.cuboid(0.96, 0.65, 1.04)
        )
          .setTranslation(0, 0.87, 0)
          .setCollisionGroups(0x20003),
        420,
      );
      if (j) {
        const other = this.bodies[(j - 1) * 5],
          mid = vec(other.translation())
            .lerp(p, 0.5)
            .add(new V(0, 0.48, 0));
        const anchor = (r: R.RigidBody) =>
          mid
            .clone()
            .sub(vec(r.translation()))
            .applyQuaternion(quat(r.rotation()).invert());
        w.createImpulseJoint(
          R.JointData.spherical(anchor(other), anchor(car)),
          other,
          car,
          true,
        );
      }
      this.bodies.push(car);
      for (const x of [-0.46, 0.46]) {
        const torso = body(
          offset(p, q, x, 1.29, 0),
          R.ColliderDesc.cuboid(0.19, 0.28, 0.12).setCollisionGroups(0x40001),
          32,
        );
        const head = body(
          offset(p, q, x, 1.84, 0),
          R.ColliderDesc.ball(0.18).setCollisionGroups(0x40001),
          5,
        );
        const hinge = (
          a: R.RigidBody,
          c: R.RigidBody,
          one: V,
          two: V,
          limit: number,
          k: number,
        ) => {
          const h = w.createImpulseJoint(
            R.JointData.revolute(one, two, new V(1, 0, 0)),
            a,
            c,
            true,
          ) as R.RevoluteImpulseJoint;
          h.setLimits(-limit, limit);
          h.configureMotorPosition(0, k, Math.sqrt(k) * 1.5);
        };
        hinge(car, torso, new V(x, 1, 0), new V(0, -0.29, 0), 0.48, 140);
        hinge(torso, head, new V(0, 0.33, 0), new V(0, -0.22, 0), 0.64, 95);
        this.bodies.push(torso, head);
        this.changes.push([vec(head.linvel())]);
      }
    }
    this.frames = [this.capture()];
  }
  capture() {
    return this.bodies.map((r) => ({
      p: vec(r.translation()).toArray(),
      q: quat(r.rotation()).toArray(),
    }));
  }
  run(ev: Incident, until: number) {
    this.frames = this.frames.slice(-1);
    while (this.time < until - 1e-6) {
      this.world.step();
      this.time += H;
      let movement = 0;
      for (let j = 0; j < 8; j++) {
        const head = this.bodies[Math.floor(j / 2) * 5 + 2 + (j % 2) * 2];
        const h = this.changes[j],
          v = vec(head.linvel());
        h.push(v);
        if (h.length > 5) h.shift();
        const dv = v.clone().sub(h[0]);
        dv.y += 9.81 * H * (h.length - 1);
        ev.loads[j] = Math.max(ev.loads[j], dv.length());
      }
      for (let j = 0; j < 4; j++) {
        const r = this.bodies[j * 5];
        movement += vec(r.linvel()).lengthSq() + vec(r.angvel()).lengthSq();
        if (ev.hit == null)
          this.world.contactPairsWith(r.collider(0), (other) => {
            if (!other.parent())
              this.world.contactPair(r.collider(0), other, (m) => {
                for (let i = 0; i < m.numContacts(); i++)
                  if (m.contactImpulse(i) > 1) ev.hit = this.time;
              });
          });
      }
      this.quiet = movement < 0.09 ? this.quiet + H : 0;
      if (this.time >= until - 0.201) this.frames.push(this.capture());
    }
  }
}
const sessions = new WeakMap<Incident, Wreck>();
export function integrate(
  s: Park,
  b: Building,
  types: readonly any[],
  dt: number,
) {
  const e = b.incident;
  if (e.stopped != null) return;
  let w = sessions.get(e);
  if (!w) {
    w = new Wreck(s, b, types, e);
    sessions.set(e, w);
  }
  w.run(e, e.elapsed + dt);
  e.frames = w.frames;
  const caught = w.catchIndex(profile(b.points), e);
  if (caught != null || w.quiet > 0.45) {
    e.stopped = e.elapsed + dt;
    w.world.free();
    sessions.delete(e);
    return caught;
  }
}
export function transform(e: Incident, j: number, acc: number) {
  const frames = e.frames;
  if (!frames?.length) return null;
  const t = Math.min(frames.length - 1, Math.max(0, acc / H)),
    i = Math.floor(t);
  const a = frames[i][j],
    z = frames[Math.min(i + 1, frames.length - 1)][j];
  return {
    p: new V().fromArray(a.p).lerp(new V().fromArray(z.p), t - i),
    q: new Q().fromArray(a.q).slerp(new Q().fromArray(z.q), t - i),
  };
}
