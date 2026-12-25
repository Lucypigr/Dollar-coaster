import { Curve, Vector3 as V } from "three";
import type { Building, Park } from "./sim.ts";
import { flatGrid, sculpt, soilLevel } from "./ground.ts";

// Extended v1 points: xyz, bank in degrees, outgoing drive, local tangent scale.
export const drives = ["滑行", "提升鏈", "推進", "煞車"];
export const station = [
  [-7, 2, 16, 0, 2, 0.5],
  [7, 2, 16, 0, 1, 0.5],
];
export const freeTrack = (b: Building) =>
  b.k === 1 && b.points?.[0]?.length === 6;
export function validNodes(a: number[][]) {
  return (
    Array.isArray(a) &&
    a.length >= 6 &&
    a.length <= 80 &&
    a.every(
      (p, i) =>
        Array.isArray(p) &&
        p.length === 6 &&
        p.every(Number.isFinite) &&
        (i >= 2 || p.every((x, j) => x === station[i][j])) &&
        Math.abs(p[0]) <= 124 &&
        Math.abs(p[2]) <= 124 &&
        p[1] >= 1.4 &&
        p[1] <= 42 &&
        Math.abs(p[3]) <= 55 &&
        Number.isInteger(p[4]) &&
        p[4] >= 0 &&
        p[4] <= 3 &&
        p[5] >= 0.15 &&
        p[5] <= 0.85,
    )
  );
}
export const names = ["海風家庭", "雷霆俯衝", "雲上巡航", "雙灣交錯"];
export function design(n: number) {
  const layouts = [
    [
      [15, 3, 11],
      [17, 6, -3],
      [12, 7, -14],
      [0, 5, -17],
      [-13, 4, -13],
      [-17, 4, 0],
      [-14, 3, 12],
    ],
    [
      [17, 5, 11],
      [21, 14, -6],
      [18, 23, -25],
      [6, 24, -36],
      [-9, 13, -32],
      [-14, 4, -13],
      [-23, 8, 0],
      [-18, 4, 11],
    ],
    [
      [14, 4, 13],
      [20, 11, 1],
      [18, 17, -16],
      [8, 19, -26],
      [-5, 18, -28],
      [-16, 17, -20],
      [-22, 13, -8],
      [-21, 9, 5],
      [-15, 4, 13],
    ],
    [
      [16, 3, 11],
      [18, 6, 0],
      [12, 10, -11],
      [0, 13, -20],
      [-12, 15, -29],
      [-17, 16, -39],
      [-13, 16, -48],
      [0, 15, -53],
      [13, 13, -48],
      [17, 10, -39],
      [12, 7, -29],
      [0, 5, -20],
      [-13, 3, -11],
      [-18, 3, 0],
      [-15, 3, 12],
    ],
  ];
  return [
    ...structuredClone(station),
    ...layouts[n].map(([x, y, z], i) => [
      x,
      y,
      z,
      n === 3
        ? i >= 3 && i <= 10
          ? 14
          : -14
        : n === 1
          ? i === 5
            ? 18
            : -24
          : -10,
      i < (n === 3 ? 6 : n === 0 ? 2 : 3)
        ? 1
        : i === layouts[n].length - 1
          ? 3
          : n === 1 && i === 3
            ? 2
            : n === 2
              ? 3
              : 0,
      0.5,
    ]),
  ];
}
class Route extends Curve<V> {
  pts: V[];
  tangents: V[];
  constructor(nodes: number[][]) {
    super();
    this.pts = nodes.map(([x, y, z]) => new V(x, y, z));
    const a = this.pts;
    this.arcLengthDivisions = a.length * 100;
    this.tangents = a.map((p, i) =>
      i < 2
        ? new V(14, 0, 0)
        : a[(i + 1) % a.length]
            .clone()
            .sub(a[i - 1])
            .multiplyScalar(nodes[i][5]),
    );
  }
  getPoint(t: number, out = new V()) {
    const n = this.pts.length,
      w = t * n,
      i = Math.floor(w) % n,
      j = (i + 1) % n,
      f = w - Math.floor(w),
      s = f * f * (3 - 2 * f);
    return out
      .copy(this.pts[i])
      .multiplyScalar(1 - s)
      .addScaledVector(this.pts[j], s)
      .addScaledVector(this.tangents[i], f * (1 - f) ** 2)
      .addScaledVector(this.tangents[j], f * f * (f - 1));
  }
}
const clamp = (x: number, m = 100) => Math.max(0, Math.min(m, x));
export function flight(nodes: number[][]) {
  const curve = new Route(nodes),
    length = curve.getLength(),
    start = 10 / length,
    n = Math.min(1400, Math.max(100, Math.ceil(length / 0.55))),
    ds = length / n;
  const param = (u: number) => curve.getUtoTmapping(u, 0) * nodes.length;
  function roll(u: number) {
    const w = param(u),
      i = Math.floor(w),
      f = w - i;
    return (
      ((nodes[i % nodes.length][3] +
        (nodes[(i + 1) % nodes.length][3] - nodes[i % nodes.length][3]) *
          f *
          f *
          (3 - 2 * f)) *
        Math.PI) /
      180
    );
  }
  const samples = Array.from({ length: n }, (_, i) => {
    const u = (start + i / n) % 1,
      segment = Math.floor(param(u)) % nodes.length;
    return {
      u,
      p: curve.getPointAt(u),
      segment,
      bank: roll(u),
      drive: nodes[segment][4],
      speed: 0,
      g: 1,
      warning: "",
    };
  });
  let error = "",
    bad = -1;
  function fail(i: number, msg: string) {
    if (!error) {
      bad = i;
      error = "第 " + (samples[i].segment + 1) + " 段 · " + msg;
    }
  }
  if (length < 55 || length > 550 || !validNodes(nodes))
    fail(0, "檢查節點或全長 55–550m");
  const tangents = samples.map(({ p }, i) =>
    samples[(i + 1) % n].p.clone().sub(p),
  );
  const limits = samples.map(({ p, drive }, i) => {
    const d = tangents[i],
      angle = d.angleTo(tangents[(i + n - 1) % n]),
      r = ds / Math.max(angle, 1e-6);
    if (d.length() < ds * 0.86 || r < 1.95)
      fail(i, "轉向過急，拉開節點或加大曲率半徑");
    if (Math.abs(d.y) > ds * 0.78 || p.y > 43) fail(i, "坡度過大，延長坡道");
    if (
      Math.abs(p.x) < 8 &&
      p.z > 13 &&
      p.z < 23 &&
      p.y < 8 &&
      Math.min(i, n - i) * ds > 12
    )
      fail(i, "撞到車站，繞開月台");
    return Math.min(drive === 3 ? 6 : drive === 1 ? 7 : 26, Math.sqrt(17 * r));
  });
  // Non-adjacent swept volumes in neighbouring 4m cells.
  const cells = new Map<string, number[]>();
  samples.forEach(({ p }, i) => {
    const x = Math.floor(p.x / 4),
      z = Math.floor(p.z / 4);
    for (let a = x - 1; a <= x + 1; a++)
      for (let b = z - 1; b <= z + 1; b++)
        for (const j of cells.get(a + "," + b) || []) {
          const q = samples[j].p;
          if (
            Math.min(i - j, n - i + j) * ds > 4.6 &&
            Math.abs(p.y - q.y) < 4.2 &&
            Math.hypot(p.x - q.x, p.z - q.z) < 3.3
          )
            fail(i, "軌道交錯，增加高差至 4.2m 以上");
        }
    const key = x + "," + z;
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(i);
  });
  limits.push(0);
  for (let i = n - 1; i >= 0; i--)
    limits[i] = Math.min(limits[i], Math.sqrt(limits[i + 1] ** 2 + 11 * ds));
  const speed = [0],
    seconds = [0];
  let peak = 0,
    lateral = 0,
    jerk = 0,
    drops = 0,
    scenic = 0,
    prev = 1;
  for (let i = 0; i < n; i++) {
    const s = samples[i],
      d = tangents[i],
      v = (s.speed = speed[i]),
      motor = s.drive === 1 || s.drive === 2;
    const energy = v * v - 19.62 * d.y - (0.42 + 0.004 * v * v) * ds;
    const next = Math.min(
      limits[i + 1],
      Math.sqrt(v * v + (s.drive === 2 ? 12 : 8) * ds),
      Math.sqrt(Math.max(0, energy, motor ? (s.drive === 1 ? 36 : 324) : 0)),
    );
    if (i < n - 1 && next < 0.35) fail(i, "失速，於上坡前加提升鏈或推進");
    speed.push(next);
    seconds.push(seconds[i] + (2 * ds) / Math.max(0.35, v + next));
    const a = d
      .clone()
      .normalize()
      .sub(tangents[(i + n - 1) % n].clone().normalize())
      .multiplyScalar((v * v) / (9.81 * ds));
    const side = new V(d.z, 0, -d.x)
      .normalize()
      .applyAxisAngle(d.clone().normalize(), s.bank);
    a.y += 1;
    s.g = a.length();
    const lat = Math.abs(side.dot(a));
    peak = Math.max(peak, s.g);
    lateral += lat;
    jerk += Math.abs(s.g - prev);
    prev = s.g;
    if (d.y < -0.13 * ds) drops += -d.y * v;
    if (s.p.y > 9 && v < 10) scenic += ds;
    if (s.g > 2.8 || lat > 1.9) fail(i, "加速度超限，彎前煞車或放寬彎道");
    s.warning =
      lat > 0.8
        ? "側力大，調整側傾"
        : s.g > 1.75
          ? "負荷高，提前煞車"
          : v < 4 && i > 9 && i < n - 10
            ? "慢速，可加推進"
            : "";
  }
  const time = seconds[n],
    maxSpeed = Math.max(...speed),
    ys = samples.map((s) => s.p.y);
  const thrill = Math.round(
    clamp(maxSpeed * 1.8 + Math.sqrt(drops) * 1.6 + 12 * (peak - 1)),
  );
  const nausea = Math.round(clamp((lateral / n) * 105 + (jerk / length) * 95));
  const comfort = Math.round(clamp(103 - nausea * 0.86 - 12 * (peak - 1)));
  const appeal = Math.round(
    clamp(
      comfort * 0.47 +
        thrill * 0.48 +
        Math.min(21, scenic * 0.19) -
        nausea * 0.12,
    ),
  );
  return {
    curve,
    length,
    start,
    samples,
    roll,
    error,
    bad,
    time,
    maxSpeed,
    peak,
    thrill,
    nausea,
    comfort,
    appeal,
    range: Math.max(...ys) - Math.min(...ys),
    at(t: number) {
      const sec = t % time;
      let lo = 0,
        hi = n;
      while (hi - lo > 1) {
        const m = (hi + lo) >> 1;
        if (seconds[m] > sec) hi = m;
        else lo = m;
      }
      const dt = sec - seconds[lo];
      return (
        (lo +
          ((speed[lo] +
            (0.5 * (speed[hi] - speed[lo]) * dt) /
              (seconds[hi] - seconds[lo])) *
            dt) /
            ds) /
        n
      );
    },
  };
}

type Run = ReturnType<typeof flight>;
const cache = new WeakMap<number[][], { key: string; run: Run }>();
export function profile(nodes: number[][]) {
  const key = JSON.stringify(nodes),
    hit = cache.get(nodes);
  if (hit?.key === key) return hit.run;
  const run = flight(nodes);
  cache.set(nodes, { key, run });
  return run;
}
export function quote(b: Building, old?: Building) {
  if (!freeTrack(b)) return old ? 0 : 5200;
  // Estimate column steel from the same 5 m nominal support spacing as the survey.
  const total = (o: Building) =>
    freeTrack(o)
      ? Math.round(
          2000 +
            profile(o.points).length * 16 +
            ((profile(o.points).samples.reduce(
              (sum, s) => sum + s.p.y + o.h,
              0,
            ) *
              profile(o.points).length) /
              profile(o.points).samples.length) *
              0.65 +
            o.points.reduce((a, p) => a + [0, 65, 130, 55][p[4]], 0),
        )
      : 5200;
  if (!old) return total(b);
  const changed = b.points.filter(
    (p, i) => JSON.stringify(p) !== JSON.stringify(old.points[i]),
  ).length;
  return (
    Math.max(0, total(b) - total(old)) +
    changed * 38 +
    Math.max(0, old.points.length - b.points.length) * 22 +
    (b.x !== old.x || b.z !== old.z || b.a !== old.a || b.h !== old.h ? 120 : 0)
  );
}
export function review(b: Building, p: { fav: number; lane?: number }) {
  const f = profile(b.points),
    goal = p.fav === 1 ? 80 : 25 + ((p.lane ?? 0) + 1) * 18;
  return Math.round(
    (f.appeal - 40) * 0.36 +
      f.comfort * 0.09 -
      Math.abs(goal - f.thrill) * 0.43 -
      f.nausea * 0.14,
  );
}
const world = (b: Building, p: V) =>
  p
    .clone()
    .applyAxisAngle(new V(0, 1, 0), b.a)
    .add(new V(b.x, b.h, b.z));
function platform(b: Building, x: number, z: number, margin: number) {
  const dx = x - b.x,
    dz = z - b.z;
  return (
    Math.abs(dx * Math.cos(b.a) - dz * Math.sin(b.a)) < 9 + margin &&
    Math.abs(dx * Math.sin(b.a) + dz * Math.cos(b.a) - 18) < 4 + margin
  );
}
export type Pier = { u: number; base: number };
export function survey(
  s: Park,
  b: Building,
  types: [string, number, ...unknown[]][],
) {
  const run = profile(b.points),
    piers: Pier[] = [],
    others = s.items.filter((o) => o.id !== b.id);
  const fail = (i: number, msg: string) => ({
    error: "第 " + (run.samples[i].segment + 1) + " 段 · " + msg,
    bad: i,
    piers,
  });
  const land = Object.keys(s.land).length ? flatGrid() : null;
  if (land) sculpt(land, s.land);
  const ground = (x: number, z: number) => (land ? soilLevel(land, x, z) : 0);
  const pts = run.samples.map(({ p }) => world(b, p));
  const tracks = others.filter(freeTrack).map((o) => ({
    o,
    pts: profile(o.points).samples.map(({ p }) => world(o, p)),
    posts: (o.piers || []).map((q) =>
      world(o, profile(o.points).curve.getPointAt(q.u)),
    ),
  }));
  const fixed = others.filter((o) => !freeTrack(o));
  for (let x = -9; x <= 9; x++)
    for (let z = 14; z <= 22; z++) {
      const p = world(b, new V(x, 0, z));
      if (
        Math.max(Math.abs(p.x), Math.abs(p.z)) > 62 ||
        Math.abs(ground(p.x, p.z)) > 0.03
      )
        return fail(0, "車站需園內平地");
      if (
        fixed.some(
          (o) =>
            Math.max(Math.abs(p.x - o.x), Math.abs(p.z - o.z)) <
            types[o.k][1] * 2 - 0.01,
        ) ||
        tracks.some(
          (t) =>
            platform(t.o, p.x, p.z, 0) ||
            t.pts.some(
              (q) =>
                q.y < 8 && q.distanceToSquared(new V(p.x, q.y, p.z)) < 2.56,
            ) ||
            t.posts.some((q) => Math.hypot(p.x - q.x, p.z - q.z) < 0.6),
        )
      )
        return fail(0, "車站重疊，移動月台");
    }
  let last = -1,
    first = -1;
  const ds = run.length / pts.length;
  for (let i = 0; i < pts.length; i++) {
    const { x, y, z } = pts[i],
      height = ground(x, z);
    if (
      Math.max(Math.abs(x), Math.abs(z)) > 60.3 ||
      (Math.abs(x) < 6 && z > 48)
    )
      return fail(i, "拉回園內並避開大門");
    if (y - height < 1.35) return fail(i, "軌道太低，抬高或整地");
    let post = true;
    for (const o of fixed) {
      const gap =
        Math.max(Math.abs(x - o.x), Math.abs(z - o.z)) - types[o.k][1] * 2;
      if (gap < 0.65) post = false;
      if (
        gap < 1.7 &&
        y < o.h + [4.8, 45, 27, 10, 45, 18, 23, 8, 7, 4, 4, 15, 7, 3][o.k]
      )
        return fail(i, "避開" + types[o.k][0] + "或提高淨空");
    }
    for (const t of tracks) {
      if (platform(t.o, x, z, 1.7)) {
        if (y < 8) return fail(i, "避開其他月台");
        post = false;
      }
      for (const p of t.pts)
        if (Math.hypot(p.x - x, p.z - z) < 3.4) {
          if (Math.abs(p.y - y) < 4.2) return fail(i, "與其他列車過近");
          if (p.y < y) post = false;
        }
      if (
        t.posts.some((q) => q.y > y - 1 && Math.hypot(q.x - x, q.z - z) < 2.2)
      )
        return fail(i, "避開其他支柱");
    }
    if (
      post &&
      (last < 0 || (i - last) * ds >= 5) &&
      (first < 0 || (pts.length - i + first) * ds >= 4)
    ) {
      if (
        pts.some(
          (q, j) =>
            Math.min(Math.abs(j - i), pts.length - Math.abs(j - i)) * ds > 4 &&
            q.y < y &&
            Math.hypot(q.x - x, q.z - z) < 2.35,
        )
      )
        continue;
      piers.push({ u: run.samples[i].u, base: height - b.h });
      if (first < 0) first = i;
      if (last >= 0 && (i - last) * ds > 15)
        return fail(i, "支柱跨度過長，移開下方障礙");
      last = i;
    }
  }
  if (last < 0 || (pts.length - last + first) * ds > 15)
    return fail(0, "月台附近缺少支柱空間");
  return { error: "", bad: -1, piers };
}
export function obstructs(o: Building, b: Building, r: number) {
  if (platform(o, b.x, b.z, r - 0.01)) return true;
  const f = profile(o.points),
    near = (p: V, m: number) =>
      Math.max(Math.abs(b.x - p.x), Math.abs(b.z - p.z)) < r + m;
  return (
    f.samples.some((s) => {
      const q = world(o, s.p);
      return (
        near(q, 1.7) &&
        q.y < b.h + [4.8, 45, 27, 10, 45, 18, 23, 8, 7, 4, 4, 15, 7, 3][b.k]
      );
    }) ||
    (o.piers || []).some((p) => near(world(o, f.curve.getPointAt(p.u)), 0.65))
  );
}
