import {
  facility,
  kindOf,
  isRide,
  isService,
  edgeAction,
  visitIntent,
  preferences,
} from "./facilities.ts";
import {
  parties,
  companion,
  interest,
  surroundings,
  chooseSite,
  reserve,
  clearSite,
} from "./brain.ts";
import { gates } from "./options.ts";
// Individual needs use simulation seconds. Decisions happen on arrival, an urgent
// interruption or an expired plan. No render-frame or network dependencies.
import { pavement, plan, shoulder, steer } from "./flow.ts";
import { key, port, types, roads, type Building, type Park } from "./sim.ts";
import { profile, freeTrack, review } from "./flight.ts";
import { passenger } from "./station.ts";
type Net = ReturnType<typeof roads>;
const clamp = (x: number, max = 100) => Math.min(max, Math.max(0, x));
export const tastes = ["探險派", "親子派", "慢遊派", "美食派"];
export function identity(s: Park, p: any) {
  if (p.uid) return;
  s.nextGuest ??= 1;
  p.uid = s.nextGuest++;
  const x = (p.uid * 0.618033989 + Math.abs(p.lane ?? 0)) % 1;
  p.style = p.fav === 1 ? 0 : 1 + Math.floor(x * 3);
  p.thirst = 12 + x * 43;
  p.bladder = 8 + ((p.uid * 29) % 48);
  p.sick = 0;
  p.tolerance = 15 + ((p.uid * 17) % 38) + (p.style === 0 ? 12 : 0);
  p.pace = 1.58 + x * 0.76;
  p.intent = "看地圖";
  p.thought = "先去哪裡玩呢？";
  p.entered = s.time;
  p.cool = 0;
  p.pause = 0;
  p.memory = {};
  p.x ??= 0;
  p.z ??= 48;
}
export function sayTo(p: any, text: string, action: string, seconds = 2.4) {
  p.thought = text;
  p.action = action;
  p.speech = seconds;
}
export function experience(b: Building, p: any) {
  const spec = facility(b.k);
  if (spec?.kind !== "ride" || b.incident) return;
  const f = freeTrack(b) ? profile(b.points) : null;
  const thrill = f ? f.thrill : spec.thrill;
  const fear = f ? f.fear : thrill * 0.84;
  const load = f
    ? f.nausea * 0.5 +
      Math.max(0, (b.peakLoad || f.peak) - 1) * 11 +
      f.maxSpeed * 0.55
    : spec.load;
  return { thrill, load, fear, afraid: fear > p.tolerance + 12 };
}
export function finishVisit(s: Park, b: Building, p: any, opinion: number) {
  identity(s, p);
  if (isService(b.k)) {
    // Older v1 guests already paid at dispatch. Only a reserved order is charged here.
    if (p.order != null) {
      const cost = p.order;
      delete p.order;
      if (!s.open || cost > p.money) {
        sayTo(p, "沒趕上服務時間。", "sigh");
        return;
      }
      p.money -= cost;
      s.income += cost;
      b.earned += cost;
      s.cash += cost;
    }
    if (kindOf(b.k) === "restaurant") {
      p.waste = (p.waste || 0) + 1;
      const drink = p.intent === "買飲料" || b.k === 33;
      if (b.k === 35) p.thirst = 0;
      if ([32, 33, 35].includes(b.k))
        p.tired = clamp(p.tired - (b.k === 35 ? 24 : 12), 150);
      if (drink) {
        p.thirst = 0;
        p.bladder += 12;
      } else p.hunger = 0;
      sayTo(
        p,
        drink ? "啊，好清涼！" : b.k === 7 ? "這球好香！" : "好美味！",
        "smile",
      );
    } else if (kindOf(b.k) === "toilet") {
      p.bladder = 0;
      sayTo(p, "呼，舒服多了。", "smile");
    } else if (kindOf(b.k) === "clinic") {
      p.sick = 0;
      p.tired = clamp(p.tired - 16, 150);
      sayTo(p, "好多了！", "smile");
    } else if (kindOf(b.k) === "shop") {
      p.purchases = (p.purchases ?? 0) + 1;
      sayTo(p, "買到紀念品了！", "smile");
    } else if (kindOf(b.k) === "show") {
      p.views = (p.views ?? 0) + 1;
      p.tired = clamp(p.tired - 8, 150);
      sayTo(p, "精彩！", "cheer");
    } else {
      p.tired = 0;
      p.sick = clamp(p.sick - 48);
      sayTo(p, "歇過腳，又有精神了！", "smile");
    }
  } else {
    const e = experience(b, p);
    p.sick = clamp(
      p.sick +
        Math.max(0, e.load * 1.55 - p.tolerance * 0.76) +
        (e.afraid ? 13 : 0),
    );
    if (p.sick >= 56) {
      p.pause = 4.2;
      p.cool = 18;
      p.intent = "下車緩一緩";
      sayTo(p, "唔……有點反胃。", "retch", 3.6);
      opinion -= 16;
    } else if (p.sick >= 28) {
      p.pause = 2.6;
      p.intent = "扶穩休息";
      sayTo(p, "頭有點暈，先坐一下。", "dizzy", 2.6);
      opinion -= 6;
    } else if (opinion >= 0)
      sayTo(p, e.thrill > 40 ? "太過癮了！" : "還想再坐一次！", "cheer");
    else sayTo(p, "下次換別的吧。", "sigh");
    const patience = 26 + p.tolerance * 0.58;
    opinion -= Math.min(12, Math.max(0, (p.wait || 0) - patience) * 0.25);
    if (!freeTrack(b))
      opinion += Math.max(
        -10,
        Math.min(
          6,
          (p.fav === b.k ? 5 : 1) -
            (e.afraid ? 6 : 0) -
            (b.price - types[b.k][3]) * 0.55,
        ),
      );
    p.lastTime = s.time;
    const rideIds = preferences(s.items);
    p.nextRide =
      p.style === 1
        ? 2
        : p.style === 0
          ? 1
          : rideIds[(p.uid + p.visits) % rideIds.length];
    p.memory[b.id] = opinion;
  }
  p.happy = clamp(p.happy + 8 + opinion);
}
export function rank(p: any, b: Building, n: number, distance: number) {
  const price = b.price,
    minutes = (n * b.cycle) / types[b.k][4];
  let value = 0;
  if (kindOf(b.k) === "restaurant") {
    value =
      (b.k === 33
        ? p.thirst
        : b.k === 31 || b.k === 32
          ? p.sick > 24
            ? 0
            : p.hunger
          : b.k === 35
            ? (p.thirst + p.hunger) * 0.69
            : Math.max(p.thirst, p.sick > 24 ? 0 : p.hunger)) -
      (p.style === 3 ? 20 : 35);
  } else if (kindOf(b.k) === "toilet") value = p.bladder - 32;
  else if (kindOf(b.k) === "clinic") value = p.sick * 2.6 - 28;
  else if (kindOf(b.k) === "rest")
    value = p.tired * 0.82 + p.sick * 1.6 - (p.style === 2 ? 20 : 38);
  else if (kindOf(b.k) === "shop")
    value =
      18 + Math.min(12, p.money * 0.12) - Math.min(20, (p.purchases || 0) * 5);
  else if (kindOf(b.k) === "show")
    value = 26 + (p.style === 2 ? 10 : 0) - Math.min(18, (p.views || 0) * 2);
  else {
    const custom = freeTrack(b);
    const appeal = custom
      ? review(
          b,
          p,
          !b.reactions &&
            !profile(b.points).holes.length &&
            !b.points.some((pt) => pt[6]),
        )
      : 0;
    const excitement = experience(b, p).thrill;
    value =
      36 +
      appeal +
      price * 0.1 +
      (p.fav === b.k ? 20 : 0) +
      (p.style === 0
        ? excitement * 0.19
        : p.style === 1
          ? 8 - Math.abs(excitement - 23) * 0.36
          : p.style === 2
            ? 3 - excitement * 0.18
            : -2) +
      (p.memory[b.id] ?? 0) * 0.6 -
      p.sick * (0.6 + excitement * 0.013);
  }
  return (
    value -
    price * (0.72 + (p.uid % 11) * 0.05) -
    minutes * (p.style === 2 ? 0.76 : 0.52) -
    distance * 0.16
  );
}
function turn(p: any, angle: number, dt: number) {
  const d = angle - (p.yaw || 0);
  p.yaw =
    (p.yaw || 0) + Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 6);
}
function cancel(p: any) {
  clearSite(p);
  p.state = "choose";
  p.target = 0;
  p.pause = 0;
  p.wait = 0;
  p.stalled = 0;
  p.path = [];
}
function line(b: Building, i: number) {
  const [x, z] = port(b),
    a = b.a + (freeTrack(b) && b.gates ? gates[b.gates[0]].a : 0),
    side = ((i % 4) - 1.5) * 0.81,
    forward = -1.44 + Math.floor(i / 4) * 0.8;
  return [
    x + side * Math.cos(a) + forward * Math.sin(a),
    z + forward * Math.cos(a) - side * Math.sin(a),
  ];
}
function tickNeeds(p: any, b: Building, s: Park, dt: number) {
  p.speech = Math.max(0, (p.speech || 0) - dt);
  if (!p.speech) p.action = "";
  p.cool = Math.max(0, p.cool - dt);
  p.thirst = clamp(p.thirst + 0.79 * dt);
  if (s.open && p.state !== "ride" && Math.max(p.thirst, p.bladder) > 92)
    p.happy = clamp(p.happy - dt * 0.3);
  p.bladder = clamp(p.bladder + (0.47 + p.thirst * 0.001) * dt);
  p.hunger = clamp(p.hunger + 0.63 * dt, 160);
  p.tired = clamp(p.tired + (p.state === "walk" ? 0.76 : 0.36) * dt, 150);
  if (p.state !== "ride" || kindOf(b?.k) === "rest")
    p.sick = clamp(
      p.sick -
        dt *
          (kindOf(b?.k) === "rest" && p.state === "ride"
            ? 4
            : p.pause
              ? 0.9
              : 0.54),
    );
  if (p.state === "ride" && b && isRide(b.k) && !b.incident) {
    const phase = passenger(b, p.seat).phase;
    if (phase === "seated" && !p.speech && s.time > (p.reactAt ?? 0)) {
      const e = experience(b, p);
      p.reactAt = s.time + 5 + (p.uid % 6);
      const f = freeTrack(b) ? profile(b.points) : null;
      const current = f
        ? f.samples[
            Math.floor(
              f.at(Math.max(0, b.cycle - b.clock + 4)) * f.samples.length,
            ) % f.samples.length
          ]?.g
        : 0;
      if (e.afraid || (current > 2 && p.tolerance < 40))
        sayTo(p, "啊！好高！", "fear", 1.7);
      else if (e.thrill > 40) sayTo(p, "哇嗚！", "cheer", 1.8);
      else sayTo(p, "從這裡看好美。", "smile", 2);
    }
  }
}
const hash = (x: number, z: number) =>
  Math.floor(x / 3.2) * 1024 + Math.floor(z / 3.2);
export function live(
  s: Park,
  net: Net,
  shops: Building[],
  dt: number,
  observer?: { x: number; z: number },
) {
  const people = s.people,
    byId = new Map(shops.map((b) => [b.id, b])),
    group = new Map(),
    bins = new Map<number, any[]>(),
    counts = new Map<number, number>(),
    order = new Map(),
    arriving = new Map<number, number>(),
    friends = new Map();
  const load = new Map<Building, number>();
  const currents = new Map<Building, { x: number; z: number }>();
  const paths = net.reach;
  const open = shops.filter(
    (o) => net.linked(o) && o.ready && !o.fix && o.age < 180,
  );
  const shoulders = new Map<Building, number[]>();
  for (const o of open) {
    const [x, z] = port(o),
      a = o.a + (freeTrack(o) && o.gates ? gates[o.gates[0]].a : 0);
    shoulders.set(paths.get(key(x, z))?.at(-1), [Math.sin(a), Math.cos(a)]);
  }
  const sites = surroundings(net, s);
  const busy = new Set<number>(),
    objects = new Map(s.items.map((o) => [o.id, o]));
  const available = new Set(open);
  for (const p of people) {
    identity(s, p);
    friends.set(p.uid, p);
    if (p.focusId) {
      const target = objects.get(p.focusId);
      if (
        !target ||
        !sites.some(
          (t) =>
            t.object === target &&
            t.tile.id === p.stopId &&
            t.x === p.edge?.[0] &&
            t.z === p.edge?.[1],
        )
      )
        cancel(p);
      else busy.add(p.stopId);
    }
    p.fromYaw = p.yaw || 0;
    p.fromX = p.x;
    p.fromZ = p.z;
    const b = byId.get(p.target);
    tickNeeds(p, b, s, dt);
    if (p.state === "ride") continue;
    if (!s.open || (p.target && (!available.has(b) || b.price > p.money))) {
      if (p.target || p.pause || p.stroll) cancel(p);
      p.stroll = false;
    }
    if (p.target) counts.set(p.target, (counts.get(p.target) || 0) + 1);
    if (p.state === "queue") {
      const q = group.get(p.target) ?? [];
      q.push(p);
      group.set(p.target, q);
    }
    const tile = paths.get(key(p.x, p.z))?.at(-1);
    if (tile) load.set(tile, (load.get(tile) || 0) + 1);
    if (tile && p.state === "walk" && !p.pause) {
      const sum = currents.get(tile) ?? { x: 0, z: 0 };
      sum.x += p.vx || 0;
      sum.z += p.vz || 0;
      currents.set(tile, sum);
    }
    const h = hash(p.x, p.z),
      bucket = bins.get(h) ?? [];
    bucket.push(p);
    bins.set(h, bucket);
  }
  const groups = parties(s);
  for (const list of group.values())
    list
      .sort((a, b) => b.wait - a.wait || a.uid - b.uid)
      .forEach((p, i) => order.set(p, i));
  const destinations = net.stops;
  // Local, road-constrained separation. The next tick uses the corrected feet.
  function shift(p: any, x: number, z: number) {
    if (pavement(net, x, z)) {
      p.x = x;
      p.z = z;
    }
  }
  function nearby(p: any, fn: (q: any) => void) {
    const h = hash(p.x, p.z);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const a = bins.get(h + i * 1024 + j);
        if (a) for (const q of a) if (p !== q) fn(q);
      }
  }
  for (const p of people) {
    if (p.state === "ride") continue;
    if (p.exited === s.time) continue;
    const friend = friends.get(p.friend);
    const mate = companion(p, groups.get(p.party), friend);
    if (p.party && mate) {
      const far = Math.hypot(p.x - mate.x, p.z - mate.z);
      if (far > 9) p.apart = true;
      if (p.apart && far < 2.8) {
        p.apart = false;
        p.reunions = (p.reunions || 0) + 1;
        if (!p.speech) sayTo(p, "在這裡！一起走。", "talk", 1.6);
      }
    }
    // Reconsult the shared field at staggered intervals, not per frame.
    if (
      p.state === "walk" &&
      (!p.flow || (p.path.length > 3 && s.time >= (p.recheck ?? 0)))
    ) {
      const dest = p.target ? port(byId.get(p.target)) : p.path.at(-1);
      const path = plan(net, p, dest, load, currents, shoulders, s.time);
      if (path) p.path = path;
      else cancel(p);
      p.recheck = s.time + 3 + (p.uid % 13) * 0.23;
    }
    p.flow = 1;
    if (p.pause > 0) {
      p.progressAt = undefined;
      p.pause = Math.max(0, p.pause - dt);
      if (p.focusId) {
        const o = objects.get(p.focusId);
        turn(p, Math.atan2(o.x - p.x, o.z - p.z), dt * 0.42);
        if (!p.pause) {
          if (p.disposing && p.waste) {
            o.recycled = (o.recycled || 0) + p.waste;
            p.waste = 0;
            p.happy = clamp(p.happy + 2);
          } else if (!p.disposing) {
            p.views = (p.views || 0) + 1;
            p.happy = clamp(p.happy + 3);
          }
          clearSite(p);
        }
      }
      if (p.action === "talk" && friend)
        turn(p, Math.atan2(friend.x - p.x, friend.z - p.z), dt);
      continue;
    }
    let b = byId.get(p.target);
    if (
      p.state === "walk" &&
      p.target &&
      p.cool === 0 &&
      p.path.length > 2 &&
      ((p.bladder > 88 &&
        kindOf(b.k) !== "toilet" &&
        open.some((o) => kindOf(o.k) === "toilet")) ||
        (p.thirst > 92 &&
          isRide(b.k) &&
          open.some((o) => kindOf(o.k) === "restaurant")))
    ) {
      cancel(p);
      p.cool = 12;
    }
    if (p.state === "choose") {
      const start = paths.get(key(p.x, p.z))?.at(-1);
      if (!start) {
        // Legacy saves only. New road edits preserve a route under every visitor. Recover at its closest boundary.
        let nearest,
          dist = Infinity;
        for (const tile of destinations) {
          const d = Math.hypot(tile.x - p.x, tile.z - p.z);
          if (d < dist) {
            nearest = tile;
            dist = d;
          }
        }
        if (!nearest || dist > 6) {
          p.state = "out";
          continue;
        }
        p.x = nearest.x + clamp(p.x - nearest.x + 1.46, 2.92) - 1.46;
        p.z = nearest.z + clamp(p.z - nearest.z + 1.46, 2.92) - 1.46;
      }
      clearSite(p);
      let best = -8,
        dest = [0, 48];
      p.target = 0;
      p.stroll = false;
      p.intent = "離園";
      const stay =
        s.open &&
        s.time - p.entered < 340 &&
        p.visits < 8 &&
        (p.happy > 20 || p.visits === 0) &&
        (p.sick < 45 ||
          open.some((o) => ["rest", "clinic"].includes(kindOf(o.k)))) &&
        p.tired < 149 &&
        p.hunger < 158 &&
        !p.injured;
      if (stay) {
        for (const o of open) {
          const n = counts.get(o.id) || 0;
          if (
            o.price > p.money ||
            n >= Math.min(12, types[o.k][4] + 5) ||
            (o.id === p.avoid && p.cool > 0) ||
            (o.id === p.last && shops.length > 1 && (p.memory[o.id] ?? 0) < 6)
          )
            continue;
          const score =
            rank(p, o, n, Math.hypot(p.x - o.x, p.z - o.z)) -
            Math.max(
              0,
              (load.get(
                paths.get(key(...(port(o) as [number, number])))?.at(-1),
              ) || 0) - 4,
            ) *
              1.8 +
            interest(p, o, mate, s.time) +
            Math.random() * 9 +
            (friend?.target === o.id && friend.state !== "ride" ? 12 : 0);
          if (score > best) {
            best = score;
            dest = port(o);
            p.target = o.id;
          }
        }
        const site = chooseSite(p, sites, busy, load, s);
        if (site) {
          dest = reserve(p, site);
          busy.add(site.tile.id);
        } else if (
          destinations.length > 3 &&
          (!p.target ||
            (p.style === 2 &&
              p.visits === 0 &&
              p.strolls == null &&
              best < 47)) &&
          (p.strolls ?? 0) < 3 &&
          p.sick < 28
        ) {
          const choices = destinations.filter((t) => {
            const d = Math.hypot(p.x - t.x, p.z - t.z);
            return (
              d >= 8 &&
              d < 26 &&
              t.z !== 48 &&
              net.links.get(t).length < 3 &&
              (load.get(t) || 0) < 3
            );
          });
          if (choices.length) {
            const spot =
              choices[(p.uid * 17 + (p.strolls ?? 0) * 7) % choices.length];
            dest = [spot.x, spot.z];
            p.stroll = true;
            p.target = 0;
            p.strolls = (p.strolls ?? 0) + 1;
            p.intent = "散步觀景";
          }
        }
      }
      b = byId.get(p.target);
      if (b) {
        counts.set(b.id, (counts.get(b.id) || 0) + 1);
        p.intent = visitIntent(b.k, p);
      }
      if (!p.speech)
        p.thought = p.target
          ? "想去" + p.intent + "。"
          : p.stroll
            ? "去那邊看看。"
            : "今天先回家吧。";
      const route = plan(net, p, dest, load, currents, shoulders, s.time);
      if (!route) {
        p.state = "out";
        continue;
      }
      p.path = route;
      p.recheck = s.time + 3 + (p.uid % 13) * 0.23;
      p.state = "walk";
      p.wait = 0;
    }
    let goal: number[];
    if (p.state === "queue") {
      p.wait += dt;
      p.happy = clamp(p.happy - dt * 0.2);
      const index = order.get(p) ?? 0;
      if (p.wait > 18 && !p.speech && !p.grumbled) {
        sayTo(p, "怎麼還沒輪到我？", "sigh");
        p.grumbled = true;
      }
      if (
        p.wait > 32 + p.tolerance * 0.6 ||
        index >= 8 ||
        (p.bladder > 95 && kindOf(b.k) !== "toilet" && p.wait > 12)
      ) {
        p.avoid = p.target;
        p.cool = 18;
        sayTo(p, "排太久了，換一個。", "sigh");
        cancel(p);
        continue;
      }
      goal = line(b, index);
    } else if (p.state === "walk") {
      goal = p.path[0];
      if (!paths.has(key(...(goal as [number, number])))) {
        cancel(p);
        continue;
      }
      if (
        p.party &&
        mate &&
        p.target &&
        mate.target === p.target &&
        mate.state === "walk" &&
        s.open &&
        !p.pause &&
        shoulder(net, p) &&
        s.time > (p.waitAgain || 0) &&
        p.path.length + 1 < mate.path.length &&
        Math.max(p.bladder, p.thirst) < 80
      ) {
        const gap = Math.hypot(p.x - mate.x, p.z - mate.z);
        if (gap > 4 && gap < 11) {
          p.pause = 1.8;
          p.waitAgain = s.time + 24;
          turn(p, Math.atan2(mate.x - p.x, mate.z - p.z), dt);
          sayTo(p, "等你一起去！", "wave", 1.8);
          continue;
        }
      }
      if (p.cool === 0 && s.open && (p.stroll || b) && shoulder(net, p)) {
        nearby(p, (q) => {
          if (
            p.pause ||
            q.pause ||
            q.state !== "walk" ||
            !shoulder(net, q) ||
            (p.friend && p.friend !== q.uid && friends.has(p.friend)) ||
            (q.friend && q.friend !== p.uid && friends.has(q.friend)) ||
            q.cool > 0 ||
            p.uid > q.uid ||
            p.sick > 20 ||
            q.sick > 20
          )
            return;
          const d = Math.hypot(q.x - p.x, q.z - p.z);
          if (
            d < 0.87 ||
            d > 1.55 ||
            ((p.uid + q.uid) % 5 !== 0 && p.friend !== q.uid) ||
            ((p.party || q.party) && p.party !== q.party)
          )
            return;
          p.friend = q.uid;
          q.friend = p.uid;
          p.cool = 26;
          q.cool = 31;
          p.pause = q.pause = 2.8;
          turn(p, Math.atan2(q.x - p.x, q.z - p.z), dt);
          turn(q, Math.atan2(p.x - q.x, p.z - q.z), dt);
          sayTo(p, p.happy > 60 ? "一起去玩嗎？" : "陪我歇一下？", "talk", 2.8);
          sayTo(q, q.tired > 65 ? "坐一會兒吧。" : "好啊，走吧！", "talk", 2.8);
        });
        if (p.pause) continue;
      }
    } else continue;
    if (p.state === "walk") {
      while (p.path.length > 1) {
        const dx = goal[0] - p.x,
          dz = goal[1] - p.z;
        const [nx, nz] = p.path[1];
        if (
          Math.hypot(dx, dz) > 0.85 &&
          (dx * (nx - goal[0]) + dz * (nz - goal[1]) > 0 ||
            !pavement(net, (nx + p.x) / 2, (nz + p.z) / 2))
        )
          break;
        p.path.shift();
        goal = p.path[0];
      }
    }
    const dx = goal[0] - p.x,
      dz = goal[1] - p.z,
      d = Math.hypot(dx, dz);
    if (
      d < (p.target ? 1.02 : 0.54) &&
      p.state === "walk" &&
      p.path.length === 1
    ) {
      p.path.shift();
      if (!p.path.length) {
        if (p.stroll) {
          p.state = "choose";
          if (p.focusId) {
            const obj = objects.get(p.focusId);
            p.stroll = false;
            p.disposing = edgeAction(obj.k) === "toss";
            p.viewed = obj.id;
            p.viewAfter = s.time + 38 + (p.uid % 17);
            p.pause = p.disposing ? 1.6 : 2.6 + (p.uid % 3);
            const running =
              edgeAction(obj.k) === "watch" && obj.clock > 0 && !obj.incident;
            const act = p.disposing
              ? "toss"
              : running
                ? "watch"
                : edgeAction(obj.k) === "photo"
                  ? "photo"
                  : "look";
            sayTo(
              p,
              p.disposing
                ? "空杯放這邊。"
                : running
                  ? "哇，轉得好快！"
                  : act === "photo"
                    ? "拍一張留念。"
                    : "從這裡看好美。",
              act,
              p.pause,
            );
            continue;
          }
          p.pause = 2 + (p.uid % 4);
          p.stroll = false;
          sayTo(p, "這裡風景真好！", "look", p.pause);
        } else if (p.target) {
          const waiting =
            (group.get(p.target)?.length || 0) + (arriving.get(p.target) || 0);
          if (waiting >= 8) {
            p.avoid = p.target;
            p.cool = 16;
            cancel(p);
            sayTo(p, "這裡好擠，先去別處吧。", "sigh");
            continue;
          }
          arriving.set(p.target, (arriving.get(p.target) || 0) + 1);
          p.progressAt = undefined;
          p.state = "queue";
          p.wait = 0;
          p.grumbled = false;
          p.thought = "輪到我還要多久呢？";
        } else p.state = "out";
      }
      continue;
    }
    let speed = p.pace * (p.sick > 24 ? 0.68 : p.tired > 100 ? 0.82 : 1);
    if (
      mate &&
      p.party &&
      p.target &&
      mate.target === p.target &&
      mate.state === "walk"
    ) {
      const along =
        ((mate.x - p.x) * dx) / (d || 1) + ((mate.z - p.z) * dz) / (d || 1);
      if (Math.hypot(mate.x - p.x, mate.z - p.z) < 7)
        speed *= 1 + Math.max(-0.21, Math.min(0.2, along * 0.13));
    }
    if (
      friend?.state === "walk" &&
      friend.target === p.target &&
      p.target &&
      Math.hypot(friend.x - p.x, friend.z - p.z) < 4
    )
      speed = speed * 0.78 + friend.pace * 0.22;
    const stride = Math.min(speed * dt, d),
      ux = dx / (d || 1),
      uz = dz / (d || 1);
    const near = [];
    if (observer && (observer.x - p.x) ** 2 + (observer.z - p.z) ** 2 < 10.24)
      near.push(observer);
    nearby(p, (q) => {
      if ((p.x - q.x) ** 2 + (p.z - q.z) ** 2 < 10.24) near.push(q);
    });
    const [vx, vz] = steer(net, p, near, ux, uz, stride, dt);
    p.vx = vx;
    p.vz = vz;
    p.x += vx;
    p.z += vz;
    if (p.state === "queue")
      turn(
        p,
        b.a + Math.PI + (freeTrack(b) && b.gates ? gates[b.gates[0]].a : 0),
        dt,
      );
    else {
      if (vx * vx + vz * vz > 0.001) turn(p, Math.atan2(vx, vz), dt * 0.52);
      p.stalled =
        Math.hypot(goal[0] - p.x, goal[1] - p.z) > d - 0.03
          ? (p.stalled ?? 0) + dt
          : 0;
      // A crowd can push a pedestrian back after steering. Check net progress
      // across completed ticks too, including oscillation around a junction.
      if (
        p.progressAt == null ||
        Math.hypot(p.x - p.progressX, p.z - p.progressZ) > 0.85
      ) {
        p.progressAt = s.time;
        p.progressX = p.x;
        p.progressZ = p.z;
      }
      if (p.stalled > 2 || s.time - p.progressAt > 2.6) {
        p.progressAt = undefined;
        p.lane = p.lane > 0 ? -0.83 : 0.83;
        if (p.target && p.path.length < 3) {
          p.avoid = p.target;
          p.cool = 8;
        }
        cancel(p);
      }
    }
  }
  for (let pass = 0; pass < 2; pass++)
    for (const p of people)
      if (p.state === "walk" || p.state === "queue") {
        nearby(p, (q) => {
          if (
            q.uid >= p.uid ||
            q.state === "out" ||
            p.exited === s.time ||
            q.exited === s.time
          )
            return;
          const dx = p.x - q.x,
            dz = p.z - q.z,
            d2 = dx * dx + dz * dz;
          if (d2 >= 0.72 ** 2) return;
          const d = Math.sqrt(d2),
            push = Math.min(0.18, (0.73 - d) * 0.5),
            x = d ? (push * dx) / d : push,
            z = d ? (push * dz) / d : 0;
          shift(p, p.x + x, p.z + z);
          shift(q, q.x - x, q.z - z);
        });
      }
  for (const p of people) {
    if (p.state === "walk" || p.state === "queue") {
      const distance = Math.hypot(p.x - p.fromX, p.z - p.fromZ);
      p.stride = Math.min(0.62, distance);
      p.odometer = (p.odometer || 0) + p.stride;
      p.motion =
        (p.motion || 0) * 0.33 + 0.67 * Math.min(1, p.stride / (dt * 1.7));
      if (p.state === "queue" && !p.speech && p.wait < 0.4)
        sayTo(p, "好期待！", "eager", 1.4);
    } else {
      p.stride = p.motion = 0;
    }
  }
  s.people = people.filter((p) => p.state !== "out");
}
