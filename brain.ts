import { isRide, kindOf, edgeAction } from "./facilities.ts";
// Plans and personal history live in the v1 save. Occupancy and group lookups
// are reconstructed, never serialised as references to another guest.
import { key, types, roads, type Building, type Park } from "./sim.ts";
type Net = ReturnType<typeof roads>;
type Site = { tile: Building; object: Building; x: number; z: number };
const places = new WeakMap<Net, Site[]>();
export function surroundings(net: Net, s: Park) {
  let result = places.get(net);
  if (result) return result;
  result = [];
  for (const o of s.items) {
    if (!edgeAction(o.k)) continue;
    const radius = 2 * types[o.k][1] + 2;
    for (const [dx, dz] of [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ]) {
      const tile = net.reach
        .get(key(o.x + radius * dx, o.z + radius * dz))
        ?.at(-1);
      if (!tile || net.links.get(tile).length > 2 || tile.z === 48) continue;
      // Use the kerb directly facing the attraction, never the middle of a junction.
      if (net.reach.has(key(tile.x - dx * 4, tile.z - dz * 4))) continue;
      result.push({
        tile,
        object: o,
        x: tile.x - dx * 1.39,
        z: tile.z - dz * 1.39,
      });
    }
  }
  places.set(net, result);
  return result;
}
export function parties(s: Park) {
  const groups = new Map<number, any[]>();
  for (const p of s.people) {
    if (p.party) {
      let g = groups.get(p.party);
      if (!g) groups.set(p.party, (g = []));
      g.push(p);
    }
  }
  // Link only nearby new admissions. An existing save never acquires fictitious relatives.
  let host;
  for (const p of s.people) {
    if (
      p.party &&
      p.party === p.uid &&
      s.time - p.entered < 4 &&
      groups.get(p.party).length < p.size
    )
      host = p;
    if (p.party != null) continue;
    p.party = 0;
    if (p.entered !== s.time || p.z < 46 || p.visits) continue;
    if (host && Math.hypot(host.x - p.x, host.z - p.z) < 6) {
      const g = groups.get(host.uid);
      p.party = host.uid;
      p.size = host.size;
      p.partyKind = host.partyKind;
      g.push(p);
      p.friend = host.uid;
      host.friend ??= p.uid;
      if (g.length === host.size) host = null;
    } else {
      const roll = (p.uid * 0.754877666 + Math.abs(p.lane) * 0.31) % 1;
      if (roll < 0.42) {
        host = p;
        p.party = p.uid;
        p.size = roll < 0.16 ? 3 : 2;
        p.partyKind = p.size === 3 ? "家庭" : "朋友";
        groups.set(p.uid, [p]);
      }
    }
  }
  return groups;
}
export function companion(p: any, party: any[], friend: any) {
  let chosen = friend,
    score = -Infinity;
  for (const q of party || []) {
    if (q === p) continue;
    const rank =
      (q.target ? 15 : 0) +
      (q.target === p.target ? 6 : 0) -
      0.25 * Math.hypot(q.x - p.x, q.z - p.z);
    if (rank > score) {
      score = rank;
      chosen = q;
    }
  }
  return chosen;
}
export function interest(p: any, o: Building, mate: any, time: number) {
  let bonus = 0;
  const urgent =
    Math.max(p.thirst, p.hunger, p.bladder, p.tired) > 79 || p.sick > 24;
  if (
    p.party &&
    mate?.target === o.id &&
    !urgent &&
    (isRide(o.k) || kindOf(o.k) === "show")
  )
    bonus += p.size === 3 ? 28 : 19;
  if (p.size === 3 && o.k === 2) bonus += 8;
  if (isRide(o.k) || kindOf(o.k) === "show") {
    if (p.nextRide === o.k) bonus += 8;
    if (p.lastTime && time - p.lastTime < 42 && p.last === o.id) bonus -= 10;
    if (o.clock > 0) bonus += 3 - Math.min(8, o.clock * 0.19);
    if (o.price > p.money * 0.55) bonus -= p.style === 0 ? 2 : 9;
    if (o.k === 1 && o.hazard && p.style !== 0) bonus -= 5;
  }
  return bonus;
}
export function chooseSite(
  p: any,
  sites: Site[],
  busy: Set<number>,
  load: Map<Building, number>,
  s: Park,
) {
  if (
    p.sick > 25 ||
    p.bladder > 84 ||
    p.thirst > 88 ||
    p.tired > 105 ||
    p.hunger > 95
  )
    return;
  let winner: Site,
    score = 0;
  for (const site of sites) {
    const { tile, object: o } = site;
    if (busy.has(tile.id) || (load.get(tile) || 0) > 3) continue;
    const d = Math.hypot(p.x - site.x, p.z - site.z);
    if (d > 32) continue;
    const bin = edgeAction(o.k) === "toss";
    if (bin && !p.waste) continue;
    if (
      !bin &&
      (p.viewed === o.id ||
        p.viewAfter > s.time ||
        (p.style !== 2 && p.visits < 1))
    )
      continue;
    const running =
      edgeAction(o.k) === "watch" && o.clock > 0 && o.ready && !o.incident;
    if (!bin && !running && edgeAction(o.k) !== "photo") continue;
    const value =
      (bin ? 100 : running ? 20 : 9) +
      (p.style === 2 ? 7 : 0) -
      d * 0.49 -
      (load.get(tile) || 0) * 2 +
      ((o.id * p.uid) % 7);
    if (value > score) {
      winner = site;
      score = value;
    }
  }
  return winner;
}
export function reserve(p: any, site: Site) {
  const o = site.object;
  p.focusId = o.id;
  p.edge = [site.x, site.z];
  p.stopId = site.tile.id;
  p.intent =
    edgeAction(o.k) === "toss"
      ? "丟回收物"
      : edgeAction(o.k) === "watch"
        ? "看" + types[o.k][0]
        : "拍照";
  p.stroll = true;
  p.target = 0;
  return [site.tile.x, site.tile.z];
}
export function clearSite(p: any) {
  delete p.focusId;
  delete p.edge;
  delete p.stopId;
  delete p.disposing;
}
