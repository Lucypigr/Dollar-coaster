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
    a.length <= 160 &&
    a.every(
      (p, i) =>
        Array.isArray(p) &&
        (p.length === 6 ||
          (i >= 2 &&
            p.length === 7 &&
            ((p[6] >= 8 && p[6] <= 32) || (p[6] <= -1 && p[6] >= -18)))) &&
        p.every(Number.isFinite) &&
        (i >= 2 || p.every((x, j) => x === station[i][j])) &&
        Math.abs(p[0]) <= 180 &&
        Math.abs(p[2]) <= 180 &&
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
      [-19, 6, -13],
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
            ? 3
            : n === 2
              ? 3
              : 0,
      0.5,
    ]),
  ];
}
export function bankAt(nodes: number[][], w: number) {
  const i = Math.floor(w),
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
export class Route extends Curve<V> {
  pts: V[];
  tangents: V[];
  spans: number;
  constructor(nodes: number[][], open = false) {
    super();
    this.pts = nodes.map(([x, y, z]) => new V(x, y, z));
    const a = this.pts;
    this.spans = a.length - (open ? 1 : 0);
    this.arcLengthDivisions = this.spans * 100;
    // Unit chord directions avoid letting a long neighbour reverse a short span.
    this.tangents = a.map((p, i) => {
      if (i < 2) return new V(1, 0, 0);
      if (open && i === a.length - 1)
        return p
          .clone()
          .sub(a[i - 1])
          .normalize()
          .multiplyScalar(nodes[i][5] * 2);
      const left = p.clone().sub(a[i - 1]),
        right = a[(i + 1) % a.length].clone().sub(p);
      const dl = left.length(),
        dr = right.length();
      return left
        .normalize()
        .multiplyScalar(dr)
        .addScaledVector(right.normalize(), dl)
        .normalize()
        .multiplyScalar(nodes[i][5] * 2);
    });
  }
  getPoint(t: number, out = new V()) {
    const n = this.pts.length,
      w = t * this.spans,
      i = Math.floor(w) % n,
      j = (i + 1) % n,
      f = w - Math.floor(w),
      s = f * f * (3 - 2 * f),
      chord = this.pts[i].distanceTo(this.pts[j]);
    return out
      .copy(this.pts[i])
      .multiplyScalar(1 - s)
      .addScaledVector(this.pts[j], s)
      .addScaledVector(this.tangents[i], chord * f * (1 - f) ** 2)
      .addScaledVector(this.tangents[j], chord * f * f * (f - 1));
  }
}
export type Hazard = {
  kind: "失速" | "急停" | "撞擊" | "脫軌";
  index: number;
  severity: number;
  message: string;
};
export function radius(a: V, b: V, c: V) {
  const u = b.clone().sub(a),
    v = c.clone().sub(b),
    area = u.clone().cross(v).length();
  if (Math.min(u.length(), v.length()) < 1e-6) return NaN;
  return area < 1e-10
    ? Infinity
    : (u.length() * v.length() * a.distanceTo(c)) / (2 * area);
}
export function worse(a: Hazard | null, b: Hazard | null) {
  if (!a) return b;
  if (!b) return a;
  if (a.kind === "失速" && a.index <= b.index) return a;
  if (b.kind === "失速" && b.index <= a.index) return b;
  return a.severity >= b.severity ? a : b;
}
export function rating(h: Hazard | null) {
  const score = 100 - (h?.severity ?? 0);
  return {
    score,
    label:
      h?.kind === "失速"
        ? "可能卡坡"
        : score < 35
          ? "極度危險"
          : score < 70
            ? "危險"
            : score < 95
              ? "注意"
              : "安全",
  };
}
const clamp = (x: number, m = 100) => Math.max(0, Math.min(m, x));
// Optional field 7 belongs to this outgoing span: target m/s or negative missing metres.
export function gaps(nodes: number[][], curve: Route) {
  const lengths = curve.getLengths(),
    total = curve.getLength();
  return nodes.flatMap((p, i) => {
    if (!(p[6] < 0) || i >= curve.spans) return [];
    const start = lengths[i * 100],
      end = Math.min(lengths[(i + 1) * 100], start - p[6]);
    return [{ i, start: start / total, end: end / total }];
  });
}
export function marathon() {
  const out = structuredClone(station);
  function add(x: number, z: number, bank = 0) {
    const h =
      2 + 5 * Math.sin(Math.PI * Math.min(1, Math.abs(z - 16) / 120)) ** 2;
    out.push([x, h, z, bank, 1, 0.5]);
  }
  function arc(x: number, z: number, a: number, turn: number) {
    const count = Math.round((Math.abs(turn) * 8) / Math.PI);
    for (let i = 1; i <= count; i++) {
      const angle = a + (turn * i) / count;
      add(
        x + 13 * Math.cos(angle),
        z + 13 * Math.sin(angle),
        Math.sign(turn) * 12,
      );
    }
  }
  for (let i = 1; i <= 5; i++) add(7 + 9 * i, 16);
  arc(52, 3, Math.PI / 2, -Math.PI / 2);
  for (let k = 0; k < 6; k++) {
    const x = 65 - 26 * k,
      sign = k % 2 ? 1 : -1;
    const top = -89,
      bottom = k === 0 || k === 5 ? 3 : -14;
    const start = k % 2 ? top : bottom,
      end = k % 2 ? bottom : top;
    for (let i = 1; i <= 9; i++) add(x, start + ((end - start) * i) / 9);
    if (k < 5) arc(x - 13, end, 0, sign * Math.PI);
  }
  arc(-52, 3, Math.PI, -Math.PI / 2);
  for (let i = 1; i <= 4; i++) add(-52 + 9 * i, 16);
  out.at(-1)[4] = 3;
  return out;
}
export function flight(nodes: number[][]) {
  const curve = new Route(nodes),
    length = curve.getLength(),
    start = 10 / length,
    n = Math.min(2200, Math.max(100, Math.ceil(length / 0.55))),
    ds = length / n;
  const param = (u: number) => curve.getUtoTmapping(u, 0) * nodes.length;
  const roll = (u: number) => bankAt(nodes, param(u));
  const holes = gaps(nodes, curve);
  const samples = Array.from({ length: n }, (_, i) => {
    const u = (start + i / n) % 1,
      segment = Math.floor(param(u)) % nodes.length;
    return {
      u,
      p: curve.getPointAt(u),
      segment,
      bank: roll(u),
      gap: holes.some((h) => u >= h.start && u < h.end),
      target: nodes[segment][6] > 0 ? nodes[segment][6] : 18,
      drive: nodes[segment][4],
      speed: 0,
      longitudinal: 0,
      normal: 1,
      lateral: 0,
      g: 1,
      warning: "",
    };
  });
  const dangers: Hazard[] = [];
  const flag = (
    index: number,
    kind: Hazard["kind"],
    severity: number,
    message: string,
  ) => dangers.push({ index, kind, severity, message });
  let error = "",
    bad = -1;
  function fail(i: number, msg: string) {
    if (!error) {
      bad = i;
      error = "第 " + (samples[i].segment + 1) + " 段 · " + msg;
    }
  }
  if (length < 55 || length > 1100 || !validNodes(nodes))
    fail(0, "檢查節點或全長 55–1100m");
  const tangents = samples.map(({ p }, i) =>
    samples[(i + 1) % n].p.clone().sub(p),
  );
  const diagnostics = samples.map(({ p }, i) => {
    const d = tangents[i],
      before = samples[(i + n - 1) % n].p,
      after = samples[(i + 1) % n].p;
    const r = radius(before, p, after),
      gap = d.length(),
      grade = Math.abs(d.y) / Math.max(1e-8, gap);
    if (!Number.isFinite(gap) || gap < 1e-5 || Number.isNaN(r))
      fail(i, "軌道重疊或折回原點，請分開節點");
    return { r, gap, grade, ds };
  });
  for (let j = 0; j < nodes.length; j++)
    if (curve.pts[j].distanceTo(curve.pts[(j + 1) % nodes.length]) < 0.12)
      fail(
        Math.max(
          0,
          samples.findIndex((s) => s.segment === (j + 1) % nodes.length),
        ),
        "兩點幾乎重疊，請移開或刪除一點",
      );
  const limits = samples.map(({ p, drive }, i) => {
    if (
      Math.abs(p.x) < 8 &&
      p.z > 13 &&
      p.z < 23 &&
      p.y < 8 &&
      Math.min(i, n - i) * ds > 12
    )
      flag(i, "撞擊", 90, "可能撞上月台，請繞開車站");
    // Only marked brake/chain sections and the station impose a target speed.
    return drive === 3 ? 6 : drive === 1 ? 7 : Infinity;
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
            flag(i, "撞擊", 92, "軌道交錯，請把上層拉高或改道");
        }
    const key = x + "," + z;
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(i);
  });
  limits.push(0);
  for (let i = n - 1; i >= 0; i--)
    limits[i] = Math.min(limits[i], Math.sqrt(limits[i + 1] ** 2 + 11 * ds));
  let airtime = 0;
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
    // Work per unit mass. Limit driven acceleration, never cap gravity on a descent.
    const dsActual = d.length();
    const energy = v * v - 19.62 * d.y - (0.42 + 0.004 * v * v) * dsActual;
    const traction = motor
      ? Math.min(
          s.drive === 1 ? 36 : s.target * s.target,
          v * v + (s.drive === 2 ? (s.target * 2) / 3 : 8) * dsActual,
        )
      : 0;
    const next = Math.min(limits[i + 1], Math.sqrt(Math.max(energy, traction)));
    s.longitudinal = (next * next - v * v) / (2 * Math.max(dsActual, 1e-6));
    if (s.gap && !samples[(i + n - 1) % n].gap)
      flag(i, "脫軌", 96, "前方斷軌，可能墜落，請縮短缺口或補軌");
    if (i < n - 1 && next < 0.35)
      flag(i, "失速", 36, "可能失速卡在坡道，請在上坡前加提升鏈");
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
    s.lateral = side.dot(a);
    s.normal = a.dot(d.clone().normalize().cross(side));
    if (s.normal < 0.55 && v > 4) airtime += seconds[i + 1] - seconds[i];
    const lat = Math.abs(s.lateral);
    peak = Math.max(peak, s.g);
    lateral += lat;
    jerk += Math.abs(s.g - prev);
    prev = s.g;
    if (d.y < -0.13 * ds) drops += -d.y * v;
    if (s.p.y > 9 && v < 10) scenic += ds;
    const { r, grade, gap } = diagnostics[i];
    const load = Math.max(s.g / 2.8, lat / 1.9);
    if (gap < ds * 0.86) flag(i, "急停", 72, "軌道突然折返，請拉開節點並平滑");
    if (r < 1.95)
      flag(
        i,
        "脫軌",
        Math.round(clamp(40 + v * 3 + 12 * (1.95 - r), 96)),
        "轉彎太急，可能脫軌，請拉寬彎道",
      );
    if (grade > 0.78 || s.p.y > 43)
      flag(i, "急停", 55, "坡太陡，可能急停，請拉長坡道");
    if (load > 1)
      flag(
        i,
        load > 1.17 ? "脫軌" : "急停",
        Math.round(clamp(30 + (load - 1) * 70, 90)),
        "局部受力高，請平滑或提前減速",
      );
    else if (load > 0.82) flag(i, "急停", 18, "這段較顛簸，可提前煞車");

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
  const fear = Math.round(
    clamp(peak * 8 + nausea * 0.45 + airtime * 10 + thrill * 0.24),
  );
  const appeal = Math.round(
    clamp(
      comfort * 0.47 +
        thrill * 0.48 +
        Math.min(21, scenic * 0.19) -
        nausea * 0.12,
    ),
  );
  const risk = dangers.reduce<Hazard | null>(worse, null);
  return {
    holes,
    risk,
    diagnostics,
    seconds,
    dangers,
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
    fear,
    airtime,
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
export function review(
  b: Building,
  p: { fav: number; lane?: number },
  advertised = false,
) {
  const f = profile(b.points),
    goal = p.fav === 1 ? 80 : 25 + ((p.lane ?? 0) + 1) * 18;
  return Math.round(
    (f.appeal - 40) * 0.36 +
      f.comfort * 0.09 -
      Math.abs(goal - f.thrill) * 0.43 -
      f.nausea * 0.14 -
      Math.max(0, f.fear - goal) * 0.08 +
      (advertised
        ? 0
        : ((goal - 52) / 28) *
            (Math.min(
              10,
              f.maxSpeed * 0.45 + f.range * 0.22 + f.airtime * 0.55,
            ) -
              6) -
          (b.hazard?.severity ?? 0) * (goal > 65 ? 0.06 : 0.22)),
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
  types: ReadonlyArray<readonly [string, number, ...unknown[]]>,
  open?: {
    length: number;
    samples: { u: number; p: V; segment: number; gap?: boolean }[];
  },
) {
  const run = open ?? profile(b.points),
    piers: Pier[] = [],
    others = s.items.filter((o) => o.id !== b.id);
  let risk: Hazard | null = null;
  const strike = (i: number, message: string) => {
    risk = worse(risk, { index: i, kind: "撞擊", severity: 94, message });
  };
  const fail = (i: number, msg: string) => ({
    risk,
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
    pts: profile(o.points)
      .samples.filter((s) => !s.gap)
      .map(({ p }) => world(o, p)),
    posts: (o.piers || []).map((q) =>
      world(o, profile(o.points).curve.getPointAt(q.u)),
    ),
  }));
  const fixed = others.filter((o) => !freeTrack(o));
  for (let x = -9; x <= 9; x++)
    for (let z = 14; z <= 22; z++) {
      const p = world(b, new V(x, 0, z));
      if (
        Math.max(Math.abs(p.x), Math.abs(p.z)) > (s.expanded ? 90 : 62) ||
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
  const ds = open ? run.samples[1].u * run.length : run.length / pts.length;
  for (let i = 0; i < pts.length; i++) {
    const { x, y, z } = pts[i],
      height = ground(x, z);
    if (
      Math.max(Math.abs(x), Math.abs(z)) > (s.expanded ? 88.3 : 60.3) ||
      (Math.abs(x) < 6 && z > 48)
    )
      return fail(i, "拉回園內並避開大門");
    if (y - height < 1.35) strike(i, "軌道太低，請抬高或整地");
    let post = y - height >= 1.35 && !run.samples[i].gap;
    for (const o of fixed) {
      const gap =
        Math.max(Math.abs(x - o.x), Math.abs(z - o.z)) - types[o.k][1] * 2;
      if (gap < 0.65) post = false;
      if (
        gap < 1.7 &&
        y < o.h + [4.8, 45, 27, 10, 45, 18, 23, 8, 7, 4, 4, 15, 7, 3][o.k]
      )
        strike(i, "避開" + types[o.k][0] + "或提高淨空");
    }
    for (const t of tracks) {
      if (platform(t.o, x, z, 1.7)) {
        if (y < 8) strike(i, "避開其他月台");
        post = false;
      }
      for (const p of t.pts)
        if (Math.hypot(p.x - x, p.z - z) < 3.4) {
          if (Math.abs(p.y - y) < 4.2) strike(i, "與其他列車過近");
          if (p.y < y) post = false;
        }
      if (
        t.posts.some((q) => q.y > y - 1 && Math.hypot(q.x - x, q.z - z) < 2.2)
      )
        strike(i, "避開其他支柱");
    }
    if (
      post &&
      (last < 0 || (i - last) * ds >= 5) &&
      (open || first < 0 || (pts.length - i + first) * ds >= 4)
    ) {
      if (
        pts.some(
          (q, j) =>
            (open
              ? Math.abs(j - i)
              : Math.min(Math.abs(j - i), pts.length - Math.abs(j - i))) *
              ds >
              4 &&
            q.y < y &&
            Math.hypot(q.x - x, q.z - z) < 2.35,
        )
      )
        continue;
      piers.push({ u: run.samples[i].u, base: height - b.h });
      if (first < 0) first = i;
      if (last >= 0 && (i - last) * ds > 15)
        strike(i, "支柱跨度過長，移開下方障礙");
      last = i;
    }
  }
  if (last < 0 || (!open && (pts.length - last + first) * ds > 15))
    strike(0, "月台附近缺少支柱空間");
  return { error: "", bad: -1, piers, risk };
}
export function obstructs(o: Building, b: Building, r: number) {
  if (platform(o, b.x, b.z, r - 0.01)) return true;
  const f = profile(o.points),
    near = (p: V, m: number) =>
      Math.max(Math.abs(b.x - p.x), Math.abs(b.z - p.z)) < r + m;
  return (
    f.samples.some((s) => {
      if (s.gap) return false;
      const q = world(o, s.p);
      return (
        near(q, 1.7) &&
        q.y < b.h + [4.8, 45, 27, 10, 45, 18, 23, 8, 7, 4, 4, 15, 7, 3][b.k]
      );
    }) ||
    (o.piers || []).some((p) => near(world(o, f.curve.getPointAt(p.u)), 0.65))
  );
}

// Fit in station coordinates. Never transform the platform, park or other attractions.
export function fitting(
  s: Park,
  b: Building,
  types: Parameters<typeof survey>[2],
  style: number,
) {
  const source = design(style);
  let fallback: number[][] | null = null;
  for (const scale of [1, 0.88, 0.76, 0.65, 0.56, 0.48, 0.4, 0.33]) {
    const points = source.map(([x, y, z, bank, drive, t], i) =>
      i < 2
        ? [...source[i]]
        : [
            Math.sign(x) *
              (Math.min(7, Math.abs(x)) +
                Math.max(0, Math.abs(x) - 7) * Math.sqrt(scale)),
            2 + (y - 2) * scale,
            16 + (z - 16) * scale,
            bank,
            drive,
            t,
          ],
    );
    const f = profile(points);
    if (f.error) continue;
    const layout = survey(s, { ...b, points }, types);
    if (layout.error) continue;
    fallback ??= points;
    if (!layout.risk && (f.risk?.severity ?? 0) < 30)
      return { points, note: scale === 1 ? "" : "已依空地縮短路線" };
  }
  if (style !== 0) {
    const compact = fitting(s, b, types, 0);
    if (!compact.note.includes("無法") && !compact.note.includes("風險"))
      return { points: compact.points, note: "此處改用小型家庭路線" };
  }
  return {
    points: fallback ?? source,
    note: fallback ? "場地狹窄，請查看風險" : "無法適配，請另選車站位置",
  };
}
export function smoothTrack(nodes: number[][]) {
  return nodes.map((p, i) => {
    if (i < 2) return [...p];
    const a = nodes[i - 1],
      c = nodes[(i + 1) % nodes.length];
    const k = 0.22;
    return [
      ...p.slice(0, 3).map((x, j) => x * (1 - 2 * k) + k * (a[j] + c[j])),
      p[3] * 0.8,
      p[4],
      0.5,
      ...p.slice(6),
    ];
  });
}
