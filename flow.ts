import { field } from "./fields.ts";
// The road network owns topology. Only route requests pay for congestion-aware search.
import { key, roads, type Building } from "./sim.ts";
type Net = ReturnType<typeof roads>;
type Tile = Building;
export function pavement(net: Net, x: number, z: number) {
  const i = Math.round(x / 4),
    j = Math.round(z / 4);
  if (!net.surface.has(i * 1024 + j)) return false;
  const a = Math.abs(x - i * 4) > 1.71 ? Math.sign(x - i * 4) : 0,
    b = Math.abs(z - j * 4) > 1.71 ? Math.sign(z - j * 4) : 0;
  return (
    (!a || net.surface.has((i + a) * 1024 + j)) &&
    (!b || net.surface.has(i * 1024 + j + b)) &&
    (!(a && b) || net.surface.has((i + a) * 1024 + j + b))
  );
}
export function shoulder(net: Net, p: any) {
  const x = Math.abs(p.x - Math.round(p.x / 4) * 4),
    z = Math.abs(p.z - Math.round(p.z / 4) * 4);
  return (
    (x > 1.04 &&
      !pavement(
        net,
        p.x + Math.sign(p.x - Math.round(p.x / 4) * 4) * 0.8,
        p.z,
      )) ||
    (z > 1.04 &&
      !pavement(net, p.x, p.z + Math.sign(p.z - Math.round(p.z / 4) * 4) * 0.8))
  );
}
export function plan(
  net: Net,
  p: any,
  dest: number[],
  load: Map<Tile, number>,
  currents: Map<Tile, { x: number; z: number }>,
  shoulders = new Map<Tile, number[]>(),
  now = 0,
) {
  const end = net.reach.get(key(dest[0], dest[1]))?.at(-1),
    start = net.reach.get(key(p.x, p.z))?.at(-1);
  if (!start || !end) return;
  const shared = field(net, end, load, currents, now);
  if (!shared.potential.has(start)) return;
  // Read a strictly descending gradient. At a fork pick a low-cost alternative
  // when the currently preferred cell has filled since the field was built.
  const route = [start];
  let tile = start;
  while (tile !== end) {
    let next = shared.down.get(tile);
    if (!next) return;
    if (net.links.get(tile).length > 2) {
      const limit = shared.potential.get(tile);
      let best = Infinity;
      for (const other of net.links.get(tile)) {
        const value = shared.potential.get(other);
        if (value >= limit) continue;
        const price =
          value +
          0.3 * (load.get(other) || 0) +
          (((p.uid ?? 0) * 0.618 + other.id * 0.387) % 1) * 0.32;
        if (price < best) {
          best = price;
          next = other;
        }
      }
    }
    tile = next;
    route.push(tile);
  }
  // Aim across the shared edge, never back at the tile just entered.
  const path: number[][] = [];
  const lane = p.lane * 1.46;
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1],
      b = route[i],
      dx = (b.x - a.x) / 4,
      dz = (b.z - a.z) / 4;
    // Reserve a passing side only where counterflow exists. Else use both halves.
    const opposing = [a, b, route[i + 1]].some((t) => {
      const v = currents.get(t);
      return v && v.x * dx + v.z * dz < -0.1;
    });
    const bias = opposing ? 0.87 + lane * 0.51 : lane;
    const mx = (a.x + b.x) * 0.5,
      mz = (a.z + b.z) * 0.5;
    let x = mx + dz * bias,
      z = mz - dx * bias;
    // Keep a continuous strip of connected ground out to the selected portal.
    for (let n = 1; n <= 3; n++) {
      const px = x + dz * bias,
        pz = z - dx * bias;
      if (!pavement(net, px, pz)) break;
      x = px;
      z = pz;
    }
    // Preserve the approach to a facility. Route through traffic along
    // the clear strip opposite the two waiting rows on both shared edges.
    const edge = shoulders.get(a) ?? shoulders.get(b);
    if (edge && b !== end) {
      const clear = 0.91 + lane * 0.44;
      if (dx && Math.abs(edge[1]) > 0.9) z = mz + edge[1] * clear;
      if (dz && Math.abs(edge[0]) > 0.9) x = mx + edge[0] * clear;
    }
    path.push([x, z]);
  }
  let x = end.x,
    z = end.z;
  if (p.stroll) {
    if (p.edge) {
      path.push(p.edge);
      return path;
    }
    // Stop off the through lane, beside an exposed edge.
    for (let i = 0; i < 4; i++) {
      const angle = (p.uid + i) * Math.PI * 0.5,
        dx = Math.round(Math.cos(angle)),
        dz = Math.round(Math.sin(angle));
      if (!pavement(net, x + dx * 2.2, z + dz * 2.2)) {
        x += dx * 1.46 + dz * lane * 0.75;
        z += dz * 1.46 + dx * lane * 0.75;
        break;
      }
    }
  } else if (!p.target) x -= lane;
  else {
    x += p.lane * 0.76;
    z += ((p.uid % 7) - 3) * 0.19;
  }
  path.push([x, z]);
  return path;
}
// Sample short velocity arcs. Reserve the closest approach over the next second,
// with extra weight on actual collisions during the current simulation step.
const arcs = [0, 0.37, -0.37, 0.77, -0.77, 1.22, -1.22, 1.65, -1.65].map(
  (a) => [Math.cos(a), Math.sin(a)],
);
export function steer(
  net: Net,
  p: any,
  near: any[],
  ux: number,
  uz: number,
  stride: number,
  dt: number,
) {
  let min = Infinity,
    vx = 0,
    vz = 0;
  const priorX = p.vx || 0,
    priorZ = p.vz || 0;
  for (let i = 0; i < arcs.length + 2; i++) {
    const [c, s] = arcs[i] ?? [i === arcs.length ? 0.45 : 0, 0];
    const dx = (ux * c + uz * s) * stride,
      dz = (uz * c - ux * s) * stride;
    const x = p.x + dx,
      z = p.z + dz;
    let score =
      (1 - c) * 1.1 +
      Math.abs(s) * 0.08 +
      ((dx - priorX) ** 2 + (dz - priorZ) ** 2) * 0.8 +
      (s < 0 ? 0.08 : 0);
    if (score >= min || !pavement(net, x, z)) continue;
    for (const q of near) {
      const rx = p.x - q.x,
        rz = p.z - q.z;
      const moving = q.state === "walk" && !q.pause;
      const wx = dx - (moving ? q.vx || 0 : 0),
        wz = dz - (moving ? q.vz || 0 : 0);
      const t = Math.max(
        0,
        Math.min(1 / dt, -(rx * wx + rz * wz) / (wx * wx + wz * wz + 0.00001)),
      );
      const d = (rx + t * wx) ** 2 + (rz + t * wz) ** 2;
      const hard = (rx + wx) ** 2 + (rz + wz) ** 2;
      if (hard < 0.7 ** 2) score += 7 * (0.49 - hard);
      if (d < 1.05)
        score += ((1.05 - d) * (d < 0.47 ? 2 : 0.92)) / (1 + t * 0.37);
      if (score >= min) break;
    }
    if (score < min) {
      min = score;
      vx = dx;
      vz = dz;
    }
    if (min < 0.018) break;
  }
  // Crowd pressure must decay rather than accumulate into a permanent standstill.
  const push = Math.min(
    0.45,
    (p.stalled || 0) * 0.38 + Math.max(0, near.length - 4) * 0.045,
  );
  const x = vx * (1 - push) + ux * stride * push,
    z = vz * (1 - push) + uz * stride * push;
  return pavement(net, p.x + x, p.z + z) ? [x, z] : [vx, vz];
}
