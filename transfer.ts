import { raftWalk } from "./raft-walk.ts";
import { landingHeight } from "./flume.ts";
import { settled } from "./restraint.ts";
import {
  bayFor,
  hasAisle,
  landing as aisleLanding,
  approachBay,
  roadLanding,
  steer,
} from "./aisle.ts";
import { gates } from "./options.ts";
import {
  stepLevel,
  towerQ,
  route,
  crossing as towerCrossing,
  distanceAt,
} from "./aurora.ts";
import { exits } from "./exits.ts";
import { boarding } from "./boarding.ts";
import {
  approach,
  astride,
  deck,
  elevation,
  liftRadius,
  pelvis,
} from "./mount.ts";
import { railAngle, stepAt, type Flight } from "./stair.ts";
import { apronHeight, landing } from "./dock.ts";
import { dwell } from "./station.ts";
import { stile } from "./gate.ts";
import { Object3D, Vector3, MathUtils } from "three";
import { type Building, types, port } from "./sim.ts";

const up = new Vector3(0, 1, 0);
function toWorld(p: Vector3, b: Building) {
  p.applyAxisAngle(up, b.a);
  p.x += b.x;
  p.y += b.h;
  p.z += b.z;
  return p;
}
// Retain the original seat order for a saved trip already underway.
// Keep the front chair for the player. Both files then fill from the back.
export function chairIndex(b: Building | undefined, i: number) {
  if (b?.aisle && b.batch) return bayFor(b.k, i);
  if (b?.k === 2 && b.batch) return (16 - i) % 16;
  if (b?.k === 5 && b.paired)
    return i === 0 ? 0 : i % 2 ? 6 - Math.floor(i / 2) : 6 + i / 2;
  return i;
}
export function queuePosition(p: Vector3, b: Building, j: number) {
  if (b.k === 5 && b.paired) {
    const z = 8.62 + Math.floor(j / 2) * 0.65;
    return toWorld(
      p.set(
        -stile.shared + (j % 2 ? 1 : -1) * stile.lane,
        z > 10 ? 0.11 - b.h : 0.26,
        z,
      ),
      b,
    );
  }
  if (b.k === 4) {
    const z = 4.83 + Math.floor(j / 2) * 0.71;
    return toWorld(
      p.set(
        -stile.shared + (j % 2 ? 1 : -1) * stile.lane,
        z > 6 ? 0.11 - b.h : 0.32,
        z,
      ),
      b,
    );
  }
  if (b.k === 1 && b.gates) {
    const g = gates[b.gates[0]];
    return toWorld(
      p
        .set(
          (j % 2 ? 1 : -1) * 0.34,
          0.11 - b.h,
          Math.floor(j / 2) * 0.64 - 0.86,
        )
        .applyAxisAngle(up, g.a)
        .add(platform.set(g.x, 0, g.z)),
      b,
    );
  }
  const split = b.exitOffset && b.k !== 3;
  const side = split ? ((j % 4) - 1.5) * 0.65 : -0.98 + (j % 2) * 0.56;
  const z = types[b.k][1] * 2 - 1.38 + Math.floor(j / (split ? 4 : 2)) * 0.63;
  return toWorld(p.set(side, z > types[b.k][1] * 2 ? 0.11 - b.h : 0.26, z), b);
}
const seat = new Vector3(),
  road = new Vector3(),
  platform = new Vector3(),
  walk = new Vector3(),
  ahead = new Vector3();
// Follow the deck around the central tower, then approach the selected seat.
// For the wheel the dock stays fixed while other gondolas are in the air.
export function transition(
  actor: Object3D,
  b: Building,
  index: number,
  crossing: { phase: string; progress: number },
  lane: number,
  guest?: { x: number; z: number },
) {
  const entering = crossing.phase === "enter";
  const progress = entering ? crossing.progress : 1 - crossing.progress;
  const t = b.k >= 14 && b.k <= 30 ? Math.min(1, progress / settled) : progress;
  const r = types[b.k][1] * 2;
  const turn = actor.quaternion.clone();
  seat.copy(actor.position);
  seat.x -= b.x;
  seat.z -= b.z;
  seat.y -= b.h;
  seat.applyAxisAngle(up, -b.a);
  // Wheel cabins unload singly. Simultaneous departures fan out in
  // local coordinates, including rotated and left-side station exits.
  const group = entering || b.k === 2 ? 1 : b.batch || 1;
  // Keep two independent files in angular order, including partial loads.
  // The first bay left of the opening is 8, 0 or 1 in rotor coordinates.
  const laurel = !entering && b.k === 3 && !!b.batch;
  const first = b.exitOffset === -4 ? 8 : b.exitOffset === 4 ? 1 : 0;
  const bay = (index - first + 10) % 10;
  // The nearest pair uses the gate first. Filter the angular order for
  // partial loads without remapping the saved rider seat numbers.
  const slot =
    b.k === 4 && !entering
      ? (b.exitOffset === -4 ? [5, 0, 4, 1, 3, 2] : [0, 1, 5, 2, 4, 3])
          .filter((i) => i < group)
          .indexOf(index)
      : index;
  const side = laurel ? (bay > 0 && bay <= 5 ? 1 : -1) : slot % 2 ? 1 : -1;
  const row = Math.floor(slot / 2);
  // Reverse each file on exit so the nearest occupied chairs clear
  // the landing before riders from the far side reach them.
  const rank = laurel
    ? side > 0
      ? bay - 1
      : (10 - bay) % 10
    : group === 1
      ? 0
      : b.k === 5 && b.paired && index > 0
        ? Math.floor((group - 1 - index) / 2) + (index % 2 ? 0 : 1)
        : row;
  const rows = laurel ? 5 : Math.ceil(group / 2);
  const wide = laurel || group > 6;
  const lateral =
    side * (wide && rank % 2 === 0 && rank !== rows - 1 ? 1.11 : 0.37);
  const depth =
    ((Math.ceil(rows / (wide ? 2 : 1)) - 1) / 2 -
      Math.floor(rank / (wide ? 2 : 1))) *
    (b.k === 5 && b.paired ? 0.93 : 0.74);
  if (entering) {
    queuePosition(road, b, index);
  } else {
    const [x, z] = port(b, true);
    if (group === 1 && !laurel) road.set(x + 0.7 * (lane ?? 0), 0.11, z);
    else
      road
        .set(
          lateral +
            ((laurel || (b.k === 5 && b.paired)) && !b.exitOffset ? 0.4 : 0),
          0,
          depth,
        )
        .applyAxisAngle(up, b.a)
        .add(platform.set(x, 0.11, z));
  }
  road.x -= b.x;
  road.z -= b.z;
  road.y -= b.h;
  road.applyAxisAngle(up, -b.a);
  if (b.k >= 14 && entering && guest) {
    road.set(guest.x - b.x, 0.11 - b.h, guest.z - b.z).applyAxisAngle(up, -b.a);
  }
  if (b.aisle && hasAisle(b.k)) {
    if (!entering) {
      const end = aisleLanding(index, b.batch);
      road.set((b.exitOffset || 0) + end.x, 0.11 - b.h, r + 2 + end.z);
    }
    const gate = entering ? -0.71 : b.exitOffset || 0;
    const { p, yaw, blend, turnWeight } = approachBay(
      b.k,
      r,
      index,
      gate,
      road,
      seat,
      t,
      entering,
    );
    actor.position.copy(toWorld(p, b));
    actor.rotation.set(0, b.a + yaw + (entering ? 0 : Math.PI), 0);
    actor.quaternion.slerp(turn, turnWeight);
    return {
      pose: t >= 1 ? "ride" : "walk",
      blend,
      stairs: undefined,
      stepScale: (1 - blend) * MathUtils.smoothstep(t, 0, 0.035),
    };
  }
  if (b.k >= 14) {
    const reverse = !entering && [20, 30].includes(b.k),
      sign = reverse ? -1 : 1;
    if (!entering) {
      const end = roadLanding(index, group, b.k);
      road.set((b.exitOffset || 0) + end.x, 0.11 - b.h, sign * (r + 2) + end.z);
    }
    const transit = b.k === 20 || b.k === 30;
    const offset = entering ? 0 : b.exitOffset || 0;
    // Carry each file through the gate without collapsing to a single
    // midpoint. Keep the front and back rows apart on the platform.
    const mid = new Vector3(
      offset + MathUtils.clamp(road.x - offset, -1.1, 1.1),
      transit ? 0.66 : 0.32,
      sign * (r - 1.8) + MathUtils.clamp(road.z - sign * (r + 2), -0.69, 0.69),
    );
    const w =
      t < 0.29
        ? road.clone().lerp(mid, t / 0.29)
        : mid.clone().lerp(seat, Math.min(1, (t - 0.29) / 0.71));
    const blend = MathUtils.smoothstep(t, 0.81, 1);
    w.y = MathUtils.lerp(t < 0.29 ? w.y : mid.y, seat.y, blend);
    if (b.k === 26 && w.z < r) {
      const ramp = MathUtils.smoothstep(r - w.z, 0, 0.28);
      w.y = MathUtils.lerp(
        w.y,
        MathUtils.lerp(landingHeight(w.z), seat.y, blend),
        ramp,
      );
    }
    if (transit && t < 0.29) {
      const depth = r - sign * w.z;
      w.y =
        MathUtils.lerp(road.y, 0.35, MathUtils.smoothstep(depth, -0.6, 0.05)) +
        0.31 * MathUtils.smoothstep(depth, 0.32, 0.85);
    }
    if (b.k === 26 && t > 0.29) {
      const { p, stairs, blend, yaw } = raftWalk(t, seat, turn, b);
      const f = MathUtils.smoothstep(t, 0.29, 0.65);
      const approach = steer(
        Math.atan2(mid.x - road.x, mid.z - road.z),
        Math.atan2(seat.x - mid.x, seat.z - mid.z),
        MathUtils.smoothstep(t, 0.21, 0.37),
      );
      w.x = MathUtils.lerp(mid.x, p.x, f);
      w.z = MathUtils.lerp(mid.z, p.z, f);
      w.y = t < 0.65 ? landingHeight(w.z) : p.y;
      actor.position.copy(toWorld(w, b));
      actor.rotation.set(
        0,
        b.a +
          steer(
            approach + (entering ? 0 : Math.PI),
            yaw,
            MathUtils.smoothstep(t, 0.43, 0.67),
          ),
        0,
      );
      actor.quaternion.slerp(turn, MathUtils.smoothstep(t, 0.962, 1));
      return {
        pose: t >= 1 ? "ride" : "walk",
        blend,
        stairs: stairs.weight > 0 ? stairs : undefined,
        stepScale: 1 - MathUtils.smoothstep(t, 0.57, 0.68),
      };
    }
    actor.position.copy(toWorld(w, b));
    const yaw = steer(
      Math.atan2(mid.x - road.x, mid.z - road.z),
      Math.atan2(seat.x - mid.x, seat.z - mid.z),
      MathUtils.smoothstep(t, 0.21, 0.37),
    );
    actor.rotation.set(0, b.a + yaw + (entering ? 0 : Math.PI), 0);
    actor.quaternion.slerp(turn, blend);
    return {
      pose: t >= 1 ? "ride" : "walk",
      blend,
      stairs: undefined,
      stepScale: 1 - blend,
    };
  }
  const paired = b.k === 5 && b.paired && (b.batch ?? 0) > 1;
  const gate = entering
    ? paired
      ? -stile.shared + side * stile.lane
      : b.k === 3 || b.k === 4
        ? -stile.shared + side * stile.lane
        : -0.7
    : (b.exitOffset || stile.shared) +
      (group > 1 || laurel
        ? side * (paired && b.exitOffset ? 0.332 : stile.lane)
        : 0);
  // Earlier rows reach the mouth first. Keep two files inside the rails
  // and only turn towards the curb once the shoulders have cleared them.
  // Synchronise each file in physical seconds. Different boarding lags
  // must not cause the following row to catch up inside the handrails.
  const duration =
    (b.k === 4 ? 4 : dwell(b)) - (b.k === 2 ? 0 : Math.min(0.9, index * 0.08));
  const departing = !entering && duration > 0;
  const lastDepth =
    2 - (Math.ceil(rows / (wide ? 2 : 1)) - 1) * (paired ? 0.465 : 0.37);
  const stride = lastDepth + 1.65 + (paired ? 0.8 : 0.71) * (rows - rank - 1);
  const velocity = laurel ? 3.6 : b.k === 4 ? 3.85 : 2.85;
  const through = departing
    ? stride / (velocity * duration)
    : b.k === 4
      ? (0.28 + row * 0.36 - index * 0.08) / duration
      : paired
        ? (0.25 + 0.33 * row - (dwell(b) - duration)) / duration
        : b.k === 3 && duration > 0
          ? (0.15 + row * 0.29 - index * 0.08) / duration
          : 0.87 * 0.22;
  const join =
    departing && b.k !== 5 ? through + 1.02 / (duration * velocity) : through;
  const floor = 0.36;
  const gateAngle = Math.atan2(gate, r - 1.65);
  const seatAngle = Math.atan2(seat.x, seat.z);
  const turnAngle = paired
    ? (index === 1 && seatAngle < 0 ? seatAngle + 2 * Math.PI : seatAngle) -
      gateAngle
    : Math.atan2(
        Math.sin(seatAngle - gateAngle),
        Math.cos(seatAngle - gateAngle),
      );
  // Stagger approach times in seconds. The six-second dwell includes
  // each passenger's delay, the approach, the turn and the seat blend.
  const approachEnd = paired
    ? (entering ? 2.23 - 0.06 * row : 1.49 + 0.08 * rank) /
      (duration * (0.87 - join))
    : 0.54;
  // Limit sideways stride on the stairs. At the left gate the left
  // file needs extra clearance around the front passenger's turn.
  const fanTurn = paired
    ? ((turnAngle +
        (entering && index >= 8 ? side * (row === 5 ? 0.39 : 0.19) : 0) +
        (!entering && rank > 0 && side < 0 && b.exitOffset === -4
          ? -0.48
          : 0)) *
        0.13) /
      0.085
    : turnAngle;
  const apron = 4.34;
  const tower =
    b.k === 4
      ? towerCrossing(index, group, b.exitOffset || 0, entering, seatAngle)
      : undefined;
  const approachQ = (u: number) =>
    distanceAt(tower!, u * duration + (entering ? index * 0.08 : 0));
  function path(p: Vector3, u: number) {
    if (b.k === 1 && b.gates) {
      const g = gates[b.gates[entering ? 0 : 1]];
      const lane = side * 0.32;
      const edge = g.a
        ? new Vector3(Math.sign(g.x) * 8.45, 0.3, g.z - Math.sign(g.x) * lane)
        : new Vector3(g.x + lane, 0.3, 21.84);
      const foot = new Vector3(
        g.a ? Math.sign(g.x) * 4.85 : g.x + lane,
        0.37,
        21.37,
      );
      if (u < 0.24) return p.copy(road).lerp(edge, u / 0.24);
      if (u < 0.42) return p.copy(edge).lerp(foot, (u - 0.24) / 0.18);
      if (u < 0.65)
        return p
          .copy(foot)
          .lerp(platform.set(foot.x, 2, 19.7), (u - 0.42) / 0.23);
      if (u < 0.82)
        return p.set(
          MathUtils.lerp(foot.x, seat.x, (u - 0.65) / 0.17),
          2,
          MathUtils.lerp(19.7, 18.35, (u - 0.65) / 0.17),
        );
      return p.set(
        seat.x,
        2,
        MathUtils.lerp(18.35, seat.z, Math.min(1, (u - 0.82) / 0.14)),
      );
    }
    // The entry path is shared. Each exit has a separate curved approach
    // that joins the live straight lane before the first rail post.
    const departure =
      laurel && (b.exitOffset === 4 || b.exitOffset === -4 || !b.exitOffset);
    const curve = departure
      ? exits[1 + (b.exitOffset || 0) / 4][index]
      : entering && b.k === 3
        ? boarding[index]
        : undefined;
    const frame = departure
      ? (5 - u * duration) * 10 - 15
      : curve
        ? Math.max(Math.ceil(index * 0.8), (5 - (1 - u) * duration) * 10)
        : 0;
    if (curve && (departure ? frame >= 1 && u > through : frame < 29)) {
      const j = Math.max(0, Math.floor(frame));
      const f = frame - j;
      const sample = (axis: number) => {
        const k = 2 * j + axis;
        const a = curve[j ? k - 2 : k],
          b = curve[k],
          c = curve[k + 2],
          d = curve[k + 4];
        const m = (c - a) / 2,
          n = (d - b) / 2;
        return (
          (b +
            f *
              (m + f * (3 * (c - b) - 2 * m - n + f * (2 * (b - c) + m + n)))) /
          1000
        );
      };
      const y = departure
        ? floor
        : MathUtils.lerp(road.y, floor, Math.min(u / through, 1));
      return p.set(sample(0), y, sample(1));
    }
    if (u < through) {
      const ratio = u / through;
      p.copy(road).lerp(platform.set(gate, floor, r - 1.65), ratio);
      if (departing) {
        const z = r - 1.65 + stride * (1 - ratio);
        const mouth = r + 0.22;
        if (z <= mouth) p.z = z;
        else {
          const span = road.z - mouth,
            length = stride - 1.87;
          const a = (z - mouth) / length;
          // Rational easing retains the walking speed through the opening.
          p.z = mouth + (span * a) / (a + ((1 - a) * span) / length);
        }
      }
      if (!entering) {
        const fan = MathUtils.smoothstep(
          p.z,
          r + 0.32,
          Math.max(r + 0.45, road.z),
        );
        p.x = MathUtils.lerp(gate, road.x, fan);
        p.y = MathUtils.lerp(
          floor,
          road.y,
          MathUtils.smoothstep(p.z, r - 0.15, r + 0.55),
        );
      }
      return p;
    }
    if (b.k === 3) {
      const q = MathUtils.clamp((u - through) / (0.663 - through), 0, 1);
      const radius0 = Math.hypot(gate, r - 1.65);
      const start = radius0 > 4.7 ? 0.17 : 0;
      const arc = Math.max(0, (q - start) / (1 - start));
      const angle = gateAngle + turnAngle * arc;
      const lane =
        liftRadius +
        (entering
          ? Math.min(0.46, 0.55 * Math.abs(turnAngle) - 0.21) *
            MathUtils.smoothstep(arc, 0, 0.16) *
            (1 - MathUtils.smoothstep(arc, 0.68, 1))
          : (0.04 + (0.25 * Math.abs(turnAngle)) / Math.PI) *
            Math.sin(Math.PI * arc));
      const radius = MathUtils.lerp(
        radius0,
        lane,
        Math.min(1, q / (start || 0.12)),
      );
      return p.set(
        radius * Math.sin(angle),
        MathUtils.lerp(floor, deck - 0.03, MathUtils.smoothstep(q, 0, 0.2)),
        radius * Math.cos(angle),
      );
    }
    if (tower) return route(p, tower, approachQ(u));
    const v = MathUtils.clamp((u - join) / (0.87 - join), 0, 1);
    if (u < join)
      return p.set(gate, floor, r - 1.65 - (u - through) * duration * velocity);
    if (b.k === 5) {
      // Travel across the concentric steps, then turn on the flat upper
      // landing. Keep the original gate lanes and service window.
      const across = Math.min(1, v / approachEnd);
      const arc = MathUtils.clamp((v - approachEnd) / (1 - approachEnd), 0, 1);
      const distance = MathUtils.lerp(
        Math.hypot(gate, r - 1.65),
        apron,
        across,
      );
      const angle =
        railAngle(gateAngle, fanTurn, stepAt(distance)) +
        (turnAngle - 0.085 * fanTurn) *
          arc *
          (paired
            ? index === 0 && entering
              ? Math.pow(arc, 0.65)
              : 1
            : arc * (2 - arc));
      // A concentric walking lane clears the backs of adjacent chairs.
      const radius = distance;
      return p.set(
        Math.sin(angle) * radius,
        0.35 + 0.01 * (1 - across),
        Math.cos(angle) * radius,
      );
    }
    if (b.k === 2) {
      p.set(gate * (1 - v), 0.32, r - 1.65 + (1.8 - r + 1.65) * v);
    } else if (b.k === 1 || b.k === 6) {
      const deck = b.k === 1 ? 2 : 4.12;
      const endZ = b.k === 1 ? 18.42 : 2.25;
      p.set(
        MathUtils.lerp(gate, seat.x, Math.min(1, v * 1.4)),
        MathUtils.lerp(0.52, deck, Math.min(1, v * 1.9)),
        MathUtils.lerp(r - 1.65, endZ, Math.min(1, v * 1.42)),
      );
      if (v > 0.71)
        p.lerp(platform.set(seat.x, deck, seat.z), (v - 0.71) / 0.29);
    } else {
      const angle = Math.atan2(seat.x, seat.z);
      const radius = MathUtils.lerp(
        r - 1.65,
        Math.hypot(seat.x, seat.z) + 0.5,
        Math.min(1, v * 3),
      );
      p.set(
        Math.sin(angle * v) * radius + gate * (1 - v),
        b.k === 3 ? 0.77 : 0.35,
        Math.cos(angle * v) * radius,
      );
    }
    if (departing) {
      // Start turning behind the grille and keep a straight approach
      // for the final metre. Bound side excursions on compact decks.
      const bend = MathUtils.smoothstep(v, 0, 0.25);
      p.x = MathUtils.lerp(gate, MathUtils.clamp(p.x, 1 - r, r - 1), bend);
      const depth = Math.min(p.z, r - 2.68);
      p.z = MathUtils.lerp(r - 2.67 - Math.min(v, 0.1) * 1.3, depth, bend);
    }
    p.y = MathUtils.lerp(floor, p.y, MathUtils.smoothstep(v, 0, 0.16));
    if (b.k === 2) {
      // Follow the physical nosings on both the shared and split exit paths.
      for (let j = 0; j < 4; j++) {
        const edge = 4.83 - 0.38 * j;
        p.y += 0.09 * MathUtils.smoothstep(edge - p.z, -0.105, 0.105);
      }
    }
    return p;
  }
  // At the end of the approach both samples used to coincide, snapping
  // the rider to world-forward just before the final turn into the seat.
  const u = Math.min(t, b.k === 3 ? 0.647 : b.k === 4 ? 0.74 : 0.858);
  const tangent = tower ? 0.036 : 0;
  path(ahead, u + (tangent || 0.012));
  path(walk, Math.max(0, u - tangent));
  const facing =
    ahead.x === walk.x && ahead.z === walk.z && entering && b.k === 3
      ? Math.PI
      : Math.atan2(ahead.x - walk.x, ahead.z - walk.z);
  if (u !== t || tower) path(walk, t);
  // Follow the stationary steps by radius, including the approach
  // to a side gate. A short ramp smooths each riser between footfalls.
  if (b.k === 3) {
    const radius = Math.hypot(walk.x, walk.z);
    const y =
      0.36 +
      0.11 * MathUtils.smoothstep(-radius, -5.59, -5.41) +
      0.135 * MathUtils.smoothstep(-radius, -5.33, -5.15) +
      0.16 * MathUtils.smoothstep(-radius, -5.09, -4.91);
    walk.y = MathUtils.lerp(
      walk.y,
      y,
      MathUtils.smoothstep(r - walk.z, 0.05, 0.52) *
        (entering ? MathUtils.smoothstep(t, 0, 0.08) : 1),
    );
  }
  // The approach and return use the same landing, even at split exits.
  let stairs: Flight | undefined;
  if (b.k === 4) {
    const q = t >= through ? approachQ(t) : towerQ(walk.z);
    const reached = t >= through;
    if (reached || q > -0.75) {
      const floorHeight = stepLevel(q) - 0.03;
      walk.y = reached
        ? floorHeight
        : MathUtils.lerp(
            walk.y,
            floorHeight,
            MathUtils.smoothstep(q, -0.75, 0),
          );
      const weight =
        MathUtils.smoothstep(q, -0.65, 0.2) *
        (1 - MathUtils.smoothstep(t, 0.825, 0.85));
      if (weight > 0)
        stairs = {
          q,
          tower,
          towerRest: MathUtils.smoothstep(t, 0.787, 0.825),
          gate: b.a,
          turn: 0,
          x: b.x,
          z: b.z,
          base: b.h,
          up: entering,
          weight,
        };
    }
  }
  if (b.k === 2) {
    const q = (5.02 - walk.z) / 0.38;
    const weight =
      MathUtils.smoothstep(q, -1.6, -0.4) *
      (1 - MathUtils.smoothstep(q, 4.75, 5.85));
    if (weight > 0 && t < 0.85)
      stairs = {
        q,
        gate: b.a,
        turn: 0,
        x: b.x,
        z: b.z,
        base: b.h,
        up: entering,
        weight,
        wheelSlope: gate / (r - 1.65 - 1.8),
      };
  }
  if (b.k === 5) {
    const radius = Math.hypot(walk.x, walk.z);
    walk.y += apronHeight(radius) - landing.base;
    const weight =
      MathUtils.smoothstep(radius, 4.35, 4.63) *
      (1 - MathUtils.smoothstep(radius, 7.96, 8.31));
    if (weight > 0 && t >= through && t < 0.85)
      stairs = {
        q: stepAt(radius),
        gate: gateAngle + b.a,
        turn: fanTurn,
        x: b.x,
        z: b.z,
        base: b.h,
        up: entering,
        weight,
      };
  }
  const blend = b.k === 3 ? astride(t) : MathUtils.smoothstep(t, 0.85, 1);
  if (b.k === 3) {
    if (t > 0.58) {
      const align = MathUtils.smoothstep(t, 0.58, 0.663);
      walk.y = MathUtils.lerp(walk.y, deck - 0.03 + elevation(t), align);
    }
    if (t >= 0.8) {
      const travel = 1 - approach(t);
      walk.lerp(seat, travel);
      walk.y = pelvis(t) - 0.78 * (1 - blend);
    }
  } else if (b.k === 5) {
    // Centre the hips before the moving restraint reaches the outer grip.
    // Keep the slower turn and seated pitch independent of lateral travel.
    const y = MathUtils.lerp(walk.y, seat.y, blend);
    walk.lerp(seat, MathUtils.smoothstep(t, 0.85, 0.971));
    // Step around the leading edge before lowering onto the pan.
    const stride =
      0.39 *
      Math.sin(Math.PI * MathUtils.clamp((t - 0.847) / 0.128, 0, 1)) ** 2;
    walk.x += stride * Math.cos(seatAngle);
    walk.z -= stride * Math.sin(seatAngle);
    walk.y = y;
  } else walk.lerp(seat, blend);
  actor.position.copy(toWorld(walk, b));
  actor.rotation.set(0, b.a + facing + (entering ? 0 : Math.PI), 0);
  actor.quaternion.slerp(
    turn,
    b.k === 3
      ? MathUtils.smoothstep(t, 0.54, 0.642)
      : b.k === 4
        ? MathUtils.smoothstep(t, 0.74, 0.826)
        : b.k === 5
          ? MathUtils.smoothstep(t, 0.75, 0.875)
          : blend,
  );
  return {
    pose: t <= 0 ? "queue" : t >= 1 ? "ride" : "walk",
    blend,
    stairs,
    stepScale:
      b.k === 3
        ? 1 - MathUtils.smoothstep(t, 0.596, 0.674)
        : b.k === 4
          ? 1 - MathUtils.smoothstep(t, 0.78, 0.84)
          : b.k === 5
            ? 1 - MathUtils.smoothstep(t, 0.735, 0.845)
            : 1,
  };
}
