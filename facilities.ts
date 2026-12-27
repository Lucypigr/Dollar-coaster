// Append-only v1 IDs. The tuple projection keeps existing construction and
// accounting clients compatible without a second editable price/capacity table.
type Base = { id: number; name: string; size: number; cost: number };
type Ticket = { price: number; capacity: number; seconds: number };
export type Facility = Base &
  (
    | { kind: "road" | "bin" | "scenery" | "decoration" }
    | (Ticket & {
        kind: "ride";
        thrill: number;
        load: number;
        dwell: number;
        lens: number;
      })
    | (Ticket & { kind: "shop" | "restaurant" | "toilet" | "rest" | "show" })
  );
type Row = [string, number, number, number?, number?, number?];
const rows: Row[] = [];
export const types: ReadonlyArray<Readonly<Row>> = rows;
const catalog: Readonly<Facility>[] = [];
const heights: number[] = [0];
export const seatLens: readonly number[] = heights;
const rides: number[] = [];
export const rideIds: readonly number[] = rides;
const modes = {
  road: "none",
  decoration: "none",
  scenery: "edge",
  bin: "edge",
  ride: "boarding",
  shop: "completion",
  restaurant: "completion",
  toilet: "completion",
  rest: "completion",
  show: "completion",
} as const;
export function registerFacility(f: Facility) {
  const { id, name, size, cost, kind } = f;
  const positive = (n: number) => Number.isFinite(n) && n > 0;
  if (
    id !== catalog.length ||
    !name?.trim() ||
    catalog.some((o) => o.name === name) ||
    !Number.isSafeInteger(size) ||
    size <= 0 ||
    size % 2 !== 1 ||
    !Number.isFinite(cost) ||
    cost < 0 ||
    !Object.hasOwn(modes, kind) ||
    (id === 0) !== (kind === "road")
  )
    throw Error("Invalid facility identity or footprint");
  const row: Row = [name, size, cost];
  if ("price" in f) {
    if (
      !["completion", "boarding"].includes(modes[kind]) ||
      !Number.isFinite(f.price) ||
      f.price < 0 ||
      !Number.isSafeInteger(f.capacity) ||
      f.capacity < 1 ||
      !positive(f.seconds)
    )
      throw Error("Invalid facility service");
    row.push(f.price, f.capacity, f.seconds);
  } else if (
    ["completion", "boarding"].includes(modes[kind]) ||
    "capacity" in f ||
    "seconds" in f
  )
    throw Error("Inconsistent facility service");
  if ("capacity" in f && f.kind !== "ride" && f.capacity > size * 4)
    throw Error("Service slots exceed frontage");
  if (f.kind === "ride") {
    if (
      !positive(f.lens) ||
      f.dwell <= Math.min((f.capacity - 1) * 0.08, 0.9) ||
      !positive(f.dwell) ||
      ![f.thrill, f.load].every((n) => Number.isFinite(n) && n >= 0)
    )
      throw Error("Invalid ride experience");
    heights[id] = f.lens;
    rides.push(id);
  }
  catalog.push(Object.freeze({ ...f }));
  Object.freeze(row);
  rows.push(row);
  return id;
}
export const facility = (k: number) => catalog[k];
export const kindOf = (k: number) => catalog[k]?.kind;
export const isRide = (k: number) => kindOf(k) === "ride";
export const isService = (k: number) => modes[kindOf(k)] === "completion";
export const queues = (k: number) => isRide(k) || isService(k);
export const isProp = (k: number) => !!catalog[k] && k !== 0 && !queues(k);
export function edgeAction(k: number) {
  switch (kindOf(k)) {
    case "ride":
    case "show":
      return "watch";
    case "scenery":
      return "photo";
    case "bin":
      return "toss";
  }
}
export function visitIntent(
  k: number,
  p: { thirst: number; hunger: number; sick: number },
) {
  const f = facility(k);
  switch (f.kind) {
    case "restaurant":
      return p.thirst >= p.hunger || p.sick > 24 ? "買飲料" : "買冰淇淋";
    case "shop":
      return "購物：" + f.name;
    case "show":
      return "欣賞" + f.name;
    case "rest":
      return "長椅休息";
    case "toilet":
      return "上洗手間";
    case "ride":
      return "搭乘" + f.name;
    default:
      throw Error("Not a queued destination");
  }
}
// Shared spatial/animation presets. Show spectators stand facing the stage.
export function servicePose(k: number) {
  switch (kindOf(k)) {
    case "toilet":
      return "private";
    case "rest":
      return "sit";
    case "show":
      return "watch";
    case "shop":
      return "counter";
    case "restaurant":
      return "eat";
  }
}
registerFacility({ id: 0, kind: "road", name: "花磚步道", size: 1, cost: 20 });
registerFacility({
  id: 1,
  kind: "ride",
  lens: 1.07,
  name: "星環飛車",
  size: 11,
  cost: 5200,
  price: 18,
  capacity: 8,
  seconds: 30,
  thrill: 53,
  load: 26,
  dwell: 4,
});
registerFacility({
  id: 2,
  kind: "ride",
  lens: 0.91,
  name: "晨曦之輪",
  size: 5,
  cost: 2800,
  price: 14,
  capacity: 16,
  seconds: 42,
  thrill: 12,
  load: 3,
  dwell: 5,
});
registerFacility({
  id: 3,
  kind: "ride",
  lens: 1.39,
  name: "月桂木馬",
  size: 3,
  cost: 950,
  price: 7,
  capacity: 10,
  seconds: 19,
  thrill: 19,
  load: 9,
  dwell: 5,
});
registerFacility({
  id: 4,
  kind: "ride",
  lens: 1.08,
  name: "極光塔",
  size: 3,
  cost: 1600,
  price: 10,
  capacity: 6,
  seconds: 16,
  thrill: 78,
  load: 29,
  dwell: 4,
});
registerFacility({
  id: 5,
  kind: "ride",
  lens: 1.04,
  name: "潮汐飛椅",
  size: 5,
  cost: 1850,
  price: 11,
  capacity: 12,
  seconds: 24,
  thrill: 57,
  load: 38,
  dwell: 6,
});
registerFacility({
  id: 6,
  kind: "ride",
  lens: 1,
  name: "星河海盜船",
  size: 5,
  cost: 2100,
  price: 12,
  capacity: 14,
  seconds: 26,
  thrill: 66,
  load: 34,
  dwell: 5,
});
registerFacility({
  id: 7,
  kind: "restaurant",
  name: "冰果屋",
  size: 1,
  cost: 220,
  price: 5,
  capacity: 3,
  seconds: 4,
});
registerFacility({
  id: 8,
  kind: "toilet",
  name: "洗手間",
  size: 1,
  cost: 180,
  price: 0,
  capacity: 3,
  seconds: 5,
});
registerFacility({
  id: 9,
  kind: "rest",
  name: "長椅",
  size: 1,
  cost: 35,
  price: 0,
  capacity: 2,
  seconds: 7,
});
registerFacility({ id: 10, kind: "bin", name: "回收桶", size: 1, cost: 15 });
registerFacility({ id: 11, kind: "scenery", name: "楓樹", size: 1, cost: 25 });
registerFacility({
  id: 12,
  kind: "decoration",
  name: "星燈",
  size: 1,
  cost: 45,
});
registerFacility({ id: 13, kind: "scenery", name: "花圃", size: 1, cost: 30 });
