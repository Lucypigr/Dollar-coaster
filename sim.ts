import { hasAisle, landing } from "./aisle.ts";
import { live, finishVisit, identity } from "./life.ts";
import { gates, validOptions } from "./options.ts";
import {
  guide,
  integrate,
  invalidate,
  result,
  type BodyPose,
} from "./dynamics.ts";
import {
  validNodes,
  freeTrack,
  profile,
  survey,
  obstructs,
  quote,
  review,
  type Pier,
  worse,
  type Hazard,
} from "./flight.ts";
import { dwell, span, runningTime, passenger, rotations } from "./station.ts";
import { CatmullRomCurve3, Vector3 } from "three";
import { types, isRide, isService, queues, preferences } from "./facilities.ts";
export { types } from "./facilities.ts";
export const loop = [
  [-7, 2, 16],
  [7, 2, 16],
  [15, 4, 11],
  [16, 10, -2],
  [11, 13, -14],
  [-2, 7, -16],
  [-14, 3, -12],
  [-16, 6, 1],
  [-14, 3, 12],
];
export function trackShape(points: unknown, bend: number) {
  return (
    Array.isArray(points) &&
    (validNodes(points) ||
      (points.length >= 6 &&
        points.length <= 20 &&
        Number.isFinite(bend) &&
        bend >= 0.25 &&
        bend <= 0.85 &&
        points.every(
          (p, i) =>
            Array.isArray(p) &&
            p.length === 3 &&
            p.every(
              (v, j) =>
                Number.isFinite(v) &&
                Math.abs(v) <= 64 &&
                (i > 1 || v === loop[i][j]),
            ),
        )))
  );
}
export function splitSegment(b: Building, i: number) {
  if (i < 2 || i >= b.points.length || b.points.length >= 20) return false;
  const p = rail(b.points, b.bend).curve.getPoint((i + 0.5) / b.points.length);
  b.points.splice(
    i + 1,
    0,
    p.toArray().map((v) => Math.round(v * 10) / 10),
  );
  return true;
}
export function rail(points: number[][], bend = 0.5) {
  if (points[0]?.length === 6) return profile(points);
  const curve = new CatmullRomCurve3(
    points.map((p) => new Vector3(...p)),
    true,
    "catmullrom",
    bend,
  );
  curve.arcLengthDivisions = 1000;
  const length = curve.getLength(),
    dt = length / 200;
  // Start the front axle 10m along the 14m station. Car offsets are in metres.
  const start = 10 / Math.max(length, 1);
  const path = Array.from({ length: 201 }, (_, i) =>
    curve.getPointAt((start + i / 200) % 1),
  );
  const limits = [];
  let error = "",
    seconds = [0],
    v = 0;
  if (
    !trackShape(points, bend) ||
    length < 55 ||
    length > 180 ||
    path[0].distanceTo(path[200]) > 0.01 ||
    points.some(
      (p, i) =>
        Math.hypot(
          p[0] - points[(i + 1) % points.length][0],
          p[2] - points[(i + 1) % points.length][2],
        ) > 22,
    )
  )
    error = "接點距離過長或未閉合";
  for (let i = 0; i < 200; i++) {
    const p = path[i],
      q = path[i + 1],
      a = q.clone().sub(p),
      r = dt / a.angleTo(p.clone().sub(path[(i + 199) % 200]));
    const limit = Math.min(16, Math.sqrt(12 * r));
    limits.push(limit);
    if (!Number.isFinite(limit) || a.length() < 0.75 * dt)
      error = "節點過近或軌道折返";
    if (
      (Math.hypot(p.x, p.z) < 6 && p.y < 7) ||
      Math.max(Math.abs(p.x), Math.abs(p.z)) > 19.6 ||
      p.y < 1.4 ||
      p.y > 20
    )
      error = "超出安全淨空";
    if (Math.abs(a.y) > dt * 0.73 || r < 2 || limit < 4.8)
      error = "坡度或彎速超限";
    for (let j = 0; j < i; j++)
      if (
        i - j > 8 &&
        i - j < 192 &&
        Math.hypot(p.x - path[j].x, p.z - path[j].z) < 2.6
      )
        error = "軌道或支柱相交";
  }
  // Plan braking backwards, then integrate gravity, drag and the lift-chain
  // minimum speed forward. Acceleration and braking are capped at 4 m/s².
  const speed = [0];
  limits.push(0);
  for (let i = 199; i >= 0; i--)
    limits[i] = Math.min(limits[i], Math.sqrt(limits[i + 1] ** 2 + 8 * dt));
  for (let i = 0; i < 200; i++) {
    let gravity = Math.sqrt(
      Math.max(0, v * v + 19.62 * (path[i].y - path[i + 1].y) - 0.6 * dt),
    );
    let next = Math.min(
      limits[i + 1],
      Math.sqrt(v * v + 8 * dt),
      Math.max(5, gravity),
    );
    seconds.push(seconds[i] + (2 * dt) / Math.max(0.01, v + next));
    speed.push(next);
    v = next;
  }
  return {
    curve,
    error,
    time: seconds[200],
    maxSpeed: Math.max(...speed),
    start,
    at(t: number) {
      let k = seconds.findIndex((s) => s > t % seconds[200]);
      const elapsed = (t % seconds[200]) - seconds[k - 1];
      const slope = (speed[k] - speed[k - 1]) / (seconds[k] - seconds[k - 1]);
      return (
        (k - 1 + ((speed[k - 1] + 0.5 * slope * elapsed) * elapsed) / dt) / 200
      );
    },
  };
}
export const key = (x, z) => Math.round(x / 4) + "," + Math.round(z / 4);
export function port(b, exit = false) {
  let d = (types[b.k][1] + 1) * 2;
  const gate = freeTrack(b) && b.gates ? gates[b.gates[+exit]] : null;
  if (gate) d = gate.z;
  if (exit && [20, 30].includes(b.k)) d = -d;
  const shift = gate ? gate.x : exit ? (b.exitOffset ?? 0) : 0;
  return [
    b.x + Math.sin(b.a) * d + Math.cos(b.a) * shift,
    b.z + Math.cos(b.a) * d - Math.sin(b.a) * shift,
  ].map((v) => Math.round(v / 4) * 4);
}
export function make(k, x, z, a = 0) {
  return {
    k,
    x,
    z,
    a,
    h: 0,
    id: 0,
    price: types[k][3] || 0,
    age: 0,
    fix: 0,
    batch: 0,
    ...(k === 5 ? { paired: true } : {}),
    clock: 0,
    earned: 0,
    recycled: 0,
    test: 0,
    ready: k !== 1,
    exitOffset: 0,
    ...(hasAisle(k) ? { aisle: true } : {}),
    ...(k === 30 ? { reverseCable: false } : {}),
    ...(k >= 14 ? { livery: k % 5 } : {}),
    gates: null as number[] | null,
    paint: null as number[] | null,
    hazard: null as Hazard | null,
    incident: null as Incident | null,
    lastIncident: null as Incident | null,
    tested: false,
    accepted: false,
    pending: false,
    strain: 0,
    peakLoad: 0,
    landings: 0,
    trialReport: "",
    piers: undefined as Pier[],
    reactions: 0,
    sentiment: 0,
    points: structuredClone(loop),
    bend: 0.5,
    cycle: types[k][5] || 0,
  };
}
export type Building = ReturnType<typeof make>;
export function fresh(demo = false, free = false) {
  const s = {
    version: 1,
    expanded: free,
    reputation: 100,
    free,
    cash: 10000,
    income: 0,
    cost: 0,
    open: demo,
    time: 0,
    staff: 1,
    nextGuest: 1,
    next: 1,
    land: {} as Record<string, number>,
    items: [] as Building[],
    people: [] as any[],
  };
  function put(k, x, z, a = 0) {
    const b = make(k, x, z, a);
    b.id = s.next++;
    s.items.push(b);
    return b;
  }
  put(0, 0, 48);
  if (demo) {
    for (let z = -36; z <= 44; z += 4) put(0, 0, z);
    for (let z of [-12, 12, 32])
      for (let x = -40; x <= 40; x += 4) if (x) put(0, x, z);
    let b = put(1, -24, -12 - 24);
    b.ready = true;
    b.cycle = rail(loop).time;
    put(2, 20, -24);
    put(3, -12, 4);
    put(4, 12, 4);
    put(5, 36, 0);
    put(6, -36, 0);
    for (const ride of s.items) if (isRide(ride.k)) ride.exitOffset = 4;
    for (let [k, x, z] of [
      [7, -8, 28],
      [8, 16, 28],
      [9, 24, 28],
      [10, 4, 28],
      [7, 4, -20],
      [9, 4, 16],
    ])
      put(k, x, z, z === -20 || z === 16 ? -Math.PI / 2 : 0);
    for (let x = -40; x <= 40; x += 8)
      if (x)
        for (let z of [16, 36])
          if (!s.items.some((b) => b.x === x && b.z === z))
            put(x % 16 ? 11 : 12, x, z);
    for (let z = 20; z <= 44; z += 4)
      for (let x of [-4, 4])
        if (!s.items.some((b) => b.x === x && b.z === z))
          put(z % 8 ? 13 : 12, x, z);
  }
  return s;
}
export type Park = ReturnType<typeof fresh>;
export function conflict(s: Park, b: Building, loading = false) {
  if (
    b.k &&
    s.items.some(
      (o) =>
        o.id !== b.id &&
        o.gates &&
        [false, true].some((exit) => {
          const [x, z] = port(o, exit);
          return freeTrack(b)
            ? validNodes(b.points) && obstructs(b, { ...o, k: 0, x, z }, 2)
            : Math.max(Math.abs(x - b.x), Math.abs(z - b.z)) <
                types[b.k][1] * 2 + 1.99;
        }),
    )
  )
    return "請保留出入口步道";
  if (freeTrack(b)) {
    if (!validOptions(b)) return "請選擇不同的出入口";
    if (b.gates)
      for (const exit of [false, true]) {
        const [x, z] = port(b, exit);
        if (
          Math.max(Math.abs(x), Math.abs(z)) > (s.expanded ? 88 : 60) ||
          s.items.some(
            (o) =>
              o.id !== b.id &&
              o.k &&
              (freeTrack(o)
                ? obstructs(o, { ...b, k: 0, x, z }, 2)
                : Math.max(Math.abs(o.x - x), Math.abs(o.z - z)) <
                  types[o.k][1] * 2 + 1.99),
          )
        )
          return "出入口需要空地或步道";
      }
    if (!validNodes(b.points)) return "請閉合軌道並檢查節點";
    const f = profile(b.points);
    if (f.error) return f.error;
    invalidate(b);
    const layout = survey(s, b, types);
    if (layout.error) return layout.error;
    if (!b.id && !s.free && s.cash < quote(b)) return "預算不足";
    return "";
  }
  let r = types[b.k][1] * 2;
  if (
    Math.abs(b.x) + r > (s.expanded ? 90 : 62) ||
    Math.abs(b.z) + r > (s.expanded ? 90 : 62) ||
    (b.z + r > 50 && Math.abs(b.x) < r + 4)
  )
    return "超出園界或擋住大門";
  if (
    s.items.some(
      (o) =>
        o.id !== b.id &&
        (freeTrack(o)
          ? !loading && obstructs(o, b, r)
          : Math.max(Math.abs(b.x - o.x), Math.abs(b.z - o.z)) <
            r + 2 * types[o.k][1] - 0.01),
    )
  )
    return "位置重疊";
  if (
    Object.keys(s.land).some((t) => {
      let [x, z] = t.split(",").map(Number);
      return Math.hypot(x * 4 - b.x, z * 4 - b.z) < r * 1.42 + 6 && s.land[t];
    })
  )
    return "請先整平地形";
  if (!s.free && !b.id && s.cash < types[b.k][2]) return "預算不足";
  return "";
}
export function roads(s: Park) {
  let tiles = new Map(
    s.items.filter((b) => !b.k).map((b) => [key(b.x, b.z), b]),
  );
  let searches = 0;
  const cache = new Map<string, Map<string, Building[]>>();
  function find(x = 0, z = 48) {
    const origin = key(x, z);
    if (cache.has(origin)) return cache.get(origin)!;
    searches++;

    const paths = new Map<string, Building[]>(),
      start = tiles.get(key(x, z));
    if (start) paths.set(key(x, z), [start]);
    for (const path of paths.values()) {
      const b = path.at(-1)!;
      for (let [dx, dz] of [
        [4, 0],
        [-4, 0],
        [0, 4],
        [0, -4],
      ]) {
        let id = key(b.x + dx, b.z + dz),
          n = tiles.get(id);
        if (n && !paths.has(id)) paths.set(id, [...path, n]);
      }
    }
    if (cache.size >= 12) cache.delete(cache.keys().next().value);
    cache.set(origin, paths);
    return paths;
  }
  let reach = find();
  const surface = new Set<number>(),
    links = new Map<Building, Building[]>();
  for (const path of reach.values()) {
    const a = path.at(-1);
    surface.add((a.x / 4) * 1024 + a.z / 4);
    links.set(
      a,
      [
        [4, 0],
        [-4, 0],
        [0, 4],
        [0, -4],
      ]
        .map(([x, z]) => tiles.get(key(a.x + x, a.z + z)))
        .filter(Boolean),
    );
  }
  function connected(b, exit = false) {
    const [x, z] = port(b, exit);
    return reach.has(key(x, z));
  }
  function missing(b) {
    return !connected(b) ? "入口未通" : !connected(b, true) ? "出口未通" : "";
  }
  return {
    get searches() {
      return searches;
    },
    surface,
    links,
    stops: Array.from(reach.values(), (path) => path.at(-1)),
    reach,
    find,
    connected,
    missing,
    linked(b) {
      return !missing(b);
    },
  };
}
export function queueFor(s: Park, b: Building) {
  return s.people
    .filter((p) => p.target === b.id && p.state === "queue")
    .sort((a, b) => b.wait - a.wait);
}
// A player can take the front-seat view of a running cycle or initiate a
// departure. Only simulated customers pay, once, at the actual departure.
export type Incident = {
  reason?: string;
  frames?: BodyPose[][];
  loads?: number[];
  hit?: number;
  stopped?: number;
  rollback?: number;
  reverse?: number;
  settled?: boolean;
  kind: Hazard["kind"];
  index: number;
  time: number;
  elapsed: number;
  trial: boolean;
  injured: number;
  loss: number;
  segment: number;
  speed: number;
};
export function configure(s: Park, b: Building) {
  invalidate(b);
  const layout = survey(s, b, types);
  b.piers = layout.piers;
  b.hazard = worse(profile(b.points).risk, layout.risk);
}
// Version 0.5.1 recorded the impact sample on the hazard. Keep the actual
// impact even if a physics update changes the predicted worst point.
export function resumeTrack(s: Park, b: Building) {
  const saved = b.hazard,
    e = b.incident;
  configure(s, b);
  if (!e) return;
  const f = profile(b.points);
  const index = e.index ?? saved?.index;
  if (
    !Number.isSafeInteger(index) ||
    !f.samples[index] ||
    f.samples[index].segment + 1 !== e.segment ||
    !["失速", "急停", "撞擊", "脫軌"].includes(e.kind) ||
    !Number.isFinite(e.speed) ||
    e.speed < 0
  )
    throw Error("Invalid incident sample");
  e.index = index;
  e.time = f.seconds[index];
}
export function needsConsent(b: Building) {
  return (b.hazard?.severity ?? 0) >= 30;
}
export function permission(b: Building) {
  return !needsConsent(b) || !!(b.tested && b.accepted);
}
export function approveRisk(b: Building) {
  if (
    !b.tested ||
    !needsConsent(b) ||
    b.clock ||
    b.test ||
    b.fix ||
    b.age >= 180 ||
    b.incident
  )
    return false;
  b.accepted = b.ready = true;
  return true;
}
export function startTrial(b: Building) {
  if (b.clock || b.test || b.fix || b.age >= 180 || b.incident) return false;
  b.ready = b.accepted = b.tested = false;
  b.peakLoad = 0;
  b.strain = 0;
  b.landings = 0;
  b.trialReport = "";
  b.lastIncident = null;
  invalidate(b);
  b.test = b.cycle;
  return true;
}
function emergency(s: Park, b: Building, dt: number) {
  if (!freeTrack(b) || (!b.test && !b.clock)) return false;
  const f = profile(b.points);
  if (!b.incident) {
    const detected = guide(s, b, types, ridePhase(b), ridePhase(b, dt));
    if (!detected) return false;
    const index = detected.index,
      a = f.samples[index];
    b.incident = {
      ...detected,
      trial: !!b.test,
      time: f.seconds[index],
      elapsed: 0,
      injured: 0,
      loss: 0,
      segment: a.segment + 1,
      speed: a.speed,
      loads: Array(8).fill(0),
    };
    b.ready = b.accepted = b.pending = false;
    if (detected.reason !== "斷軌飛行")
      for (const p of s.people)
        if (p.target === b.id && p.state !== "ride") {
          p.target = 0;
          p.state = "choose";
        }
  }
  const e = b.incident;
  if (!e.loads) {
    e.stopped ??= 0;
    e.settled = true;
  } else if (e.kind === "失速") {
    const d = f.samples[e.index].p
      .clone()
      .sub(f.samples[e.index - 1].p)
      .normalize();
    e.reverse = (e.reverse ?? 0) + Math.max(0, 9.81 * d.y - 0.21) * dt;
    e.rollback = Math.min(2, (e.rollback ?? 0) + e.reverse * dt);
    if (e.rollback >= 2 || e.reverse === 0) e.stopped ??= e.elapsed + dt;
  } else {
    const caught = integrate(s, b, types, dt);
    if (caught != null) {
      b.landings = (b.landings ?? 0) + 1;
      if (e.trial) b.test = b.cycle - f.seconds[caught];
      else {
        b.ready = b.accepted = true;
        b.clock = span(b) - dwell(b) - f.seconds[caught];
      }
      b.strain = 0;
      b.incident = null;
      return true;
    }
  }
  e.elapsed += dt;
  if (e.stopped == null) return true;
  if (!e.settled) {
    e.settled = true;
    if (!e.trial) {
      for (const p of s.people)
        if (p.target === b.id && p.state === "ride") {
          p.injured = (e.loads[p.seat] ?? 0) >= 3;
          if (p.injured) e.injured++;
          p.happy = Math.max(0, p.happy - (p.injured ? 65 : 30));
          p.tired = 160;
        }
      e.loss = 80 + b.batch * (b.price + 30) + e.injured * 180;
      s.cash -= e.loss;
      s.cost += e.loss;
      s.reputation = Math.max(
        10,
        (s.reputation ?? 100) - (e.hit ? 18 : 6) - e.injured * 2,
      );
      b.age = 180;
    }
  }
  if (e.elapsed - e.stopped < (e.trial ? 1.2 : 7)) return true;
  const [x, z] = port(b, true);
  for (const p of s.people)
    if (p.target === b.id && p.state === "ride") {
      p.state = "choose";
      p.last = b.id;
      p.x = x + p.lane * 0.7;
      p.z = z;
      delete p.seat;
    }
  if (e.trial && e.loads) {
    const grades = e.loads.map(result);
    b.trialReport =
      "實測 · 第 " +
      e.segment +
      " 段 " +
      e.kind +
      " · " +
      e.reason +
      (e.hit != null ? "，發生碰撞" : "") +
      "。假人 " +
      [...new Set(grades)]
        .map((k) => k + " " + grades.filter((g) => g === k).length)
        .join("、") +
      "。" +
      (e.reason === "斷軌飛行"
        ? "縮短缺口或補回鐵軌"
        : e.kind === "失速"
          ? "上坡前加提升鏈"
          : e.kind === "撞擊"
            ? "拉開交叉軌道或提高淨空"
            : "拉大彎道半徑或提早減速");
  }
  if (e.trial && e.frames) e.frames = [e.frames.at(-1)];
  else delete e.frames;
  b.lastIncident = e;
  b.incident = null;
  b.tested = e.trial;
  b.batch = b.test = b.clock = 0;
  return true;
}

function dispatch(s: Park, b: Building, manual: boolean) {
  if (b.clock || !permission(b)) return;
  const queue = s.open ? queueFor(s, b) : [];
  const cap = types[b.k][4];
  if (
    !manual &&
    (!queue.length ||
      (queue[0].wait < (b.k === 1 ? (queue.length >= cap / 2 ? 16 : 10) : 4) &&
        queue.length < cap))
  )
    return;
  let occupied = 0;
  for (const p of queue) {
    if (p.money < b.price) {
      p.state = "choose";
      continue;
    }
    identity(s, p);
    if (isService(b.k)) p.order = b.price;
    else {
      p.money -= b.price;
      s.cash += b.price;
      s.income += b.price;
      b.earned += b.price;
    }
    p.state = "ride";
    p.seat = occupied++;
    if (occupied === cap) break;
  }
  if (occupied || manual) {
    if (b.k === 5) b.paired = true;
    if (hasAisle(b.k)) b.aisle = true;
    b.batch = isRide(b.k) ? occupied : 0;
    b.clock = span(b);
    b.landings = 0;
    b.peakLoad = 0;
    b.strain = 0;
    b.pending = false;
    b.lastIncident = null;
    invalidate(b);
  }
}
export function board(s: Park, net: ReturnType<typeof roads>, b: Building) {
  if (
    !permission(b) ||
    !isRide(b.k) ||
    !b.ready ||
    b.test ||
    b.age >= 180 ||
    b.fix
  )
    return "請先完成試車或維修";
  if (!b.clock && net.missing(b)) return net.missing(b);
  dispatch(s, b, true);
  return "";
}
export function ridePhase(b: Building, acc = 0) {
  if (
    b.incident ||
    (!b.test && !b.clock && b.lastIncident?.trial && b.lastIncident.loads)
  ) {
    const e = b.incident ?? b.lastIncident;
    if (e.kind !== "失速") return e.time;
    const f = profile(b.points),
      i = e.index;
    const retreat = Math.min(
      i,
      (Math.min(2, (e.rollback ?? 0) + (e.reverse ?? 0) * acc) *
        f.samples.length) /
        f.length,
    );
    const j = Math.floor(i - retreat);
    return f.seconds[j] + (i - retreat - j) * (f.seconds[j + 1] - f.seconds[j]);
  }
  if (b.clock) return runningTime(b, acc);
  return b.test ? Math.min(b.cycle, Math.max(0, b.cycle - b.test + acc)) : 0;
}
export function step(
  s: Park,
  net: ReturnType<typeof roads>,
  dt = 0.2,
  observer?: { x: number; z: number },
) {
  s.nextGuest ??= 1;
  s.time += dt;
  const people = s.people,
    shops = s.items.filter((b) => queues(b.k));
  if (
    s.open &&
    people.length < 155 &&
    Math.random() < dt * 1.6 * ((s.reputation ?? 100) / 100) &&
    shops.some((b) => net.linked(b) && b.ready)
  ) {
    const rideIds = preferences(shops);
    const slots = [-1.48, -0.74, 0, 0.74, 1.48];
    const lane = slots
      .map((_, i) => slots[(s.nextGuest * 3 + i) % 5])
      .find((x) =>
        people.every(
          (q) => q.state === "ride" || Math.hypot(q.x - x, q.z - 49.32) > 0.66,
        ),
      );
    if (lane != null)
      people.push({
        outfit: Math.floor(Math.random() * 5),
        x: lane,
        z: 49.32,
        money: 35 + Math.random() * 60,
        fav: rideIds[Math.floor(Math.random() * rideIds.length)],
        hunger: Math.random() * 40,
        tired: 0,
        happy: 80,
        target: 0,
        state: "choose",
        wait: 0,
        last: 0,
        visits: 0,
        lane: -lane / 1.53 + (Math.random() - 0.5) * 0.06,
      });
  }
  let workers = s.staff,
    expense = s.staff * 0.36 * dt;
  for (let b of shops) {
    if (b.k === 1 && emergency(s, b, dt)) continue;
    if (b.fix && workers > 0) {
      workers--;
      b.fix = Math.max(0, b.fix - dt);
      if (!b.fix) b.age = 0;
      continue;
    }
    if (b.test) {
      b.test = Math.max(0, b.test - dt);
      if (!b.test) {
        if (freeTrack(b))
          b.trialReport =
            (b.landings ? "成功接軌 " + b.landings + " 次 · " : "") +
            "實測 · 全程到站，8 具假人無傷 · 峰值 " +
            (b.peakLoad ?? 0).toFixed(2) +
            " G";
        b.tested = true;
        b.ready = permission(b);
      }
      continue;
    }
    if ((!net.linked(b) && !b.clock) || !b.ready) continue;
    expense += types[b.k][2] * 0.00014 * dt;
    if (b.clock > 0) {
      b.clock = Math.max(0, b.clock - dt);
      if (!b.clock) {
        b.age += b.cycle * rotations(b);
        if (b.k === 30) b.reverseCable = !b.reverseCable;
      }
      // A gondola releases its rider at the platform, independently of
      // later riders. Other rides release everyone after the exit walk.
      if (!b.clock || rotations(b) > 1) {
        for (const p of people) {
          if (p.target !== b.id || p.state !== "ride") continue;
          if (b.clock) {
            const crossing = passenger(b, p.seat);
            if (crossing.phase !== "exit" || crossing.progress < 1) continue;
          }
          p.state = "choose";
          const [ex, ez] = port(b, true);
          const end =
            b.aisle && hasAisle(b.k) ? landing(p.seat, b.batch) : null;
          const side = end
              ? end.x
              : b.batch <= 2
                ? p.seat
                  ? 0
                  : -0.72
                : (((p.seat ?? 0) % 4) - 1.5) * 0.69,
            depth = end
              ? end.z
              : b.batch <= 2
                ? 0
                : (Math.floor((p.seat ?? 0) / 4) - 0.5) * 0.69;
          p.x = ex + side * Math.cos(b.a) + depth * Math.sin(b.a);
          p.z = ez + depth * Math.cos(b.a) - side * Math.sin(b.a);
          delete p.seat;
          p.last = b.id;
          if (
            isService(b.k) &&
            p.order != null &&
            (!s.open || p.money < p.order)
          ) {
            finishVisit(s, b, p, 0);
            p.exited = s.time;
            continue;
          }
          p.visits++;
          if (s.reputation < 100)
            s.reputation = Math.min(100, s.reputation + 0.2);
          const opinion = freeTrack(b) ? review(b, p) : 0;
          finishVisit(s, b, p, opinion);
          if (freeTrack(b)) {
            b.reactions = (b.reactions || 0) + 1;
            b.sentiment = (b.sentiment || 0) + p.memory[b.id];
          }
          p.exited = s.time;
        }
      }
      if (!b.clock) {
        b.batch = 0;
        b.pending = false;
        if (!permission(b)) b.ready = false;
      }
    } else if (b.age < 180 && s.open) {
      dispatch(s, b, false);
    }
  }
  s.cash -= expense;
  s.cost += expense;
  live(s, net, shops, dt, observer);
}
