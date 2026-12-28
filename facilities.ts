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
    | (Ticket & {
        kind: "clinic" | "shop" | "restaurant" | "toilet" | "rest" | "show";
      })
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
  clinic: "completion",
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
    case "clinic":
      return "接受照護";
    case "restaurant":
      if (festivalInfo[k])
        return { 31: "買漢堡", 32: "買蛋糕", 33: "買拿鐵", 35: "海港套餐" }[k];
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
    case "clinic":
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
export const festivalInfo: Record<
  number,
  { zone: string; label: string; about: string }
> = {};
function ride(
  id: number,
  name: string,
  label: string,
  size: number,
  cost: number,
  price: number,
  capacity: number,
  seconds: number,
  thrill: number,
  load: number,
  about: string,
) {
  registerFacility({
    id,
    name,
    kind: "ride",
    size,
    cost,
    price,
    capacity,
    seconds,
    thrill,
    load,
    dwell: size + 3,
    lens: 1.04,
  });
  festivalInfo[id] = {
    zone: id < 18 ? "刺激" : id < 23 ? "家庭" : id < 27 ? "水上" : "沉浸",
    label,
    about,
  };
}
ride(
  14,
  "大型迴旋擺錘",
  "SOLAR",
  7,
  3950,
  17,
  12,
  28,
  87,
  44,
  "旋轉外圈飛越水平線",
);
ride(
  15,
  "360度翻轉機",
  "ECLIPSE",
  5,
  3200,
  16,
  6,
  22,
  95,
  51,
  "雙臂抬升，座艙倒轉翻滾",
);
ride(
  16,
  "雙臂旋轉機",
  "GEMINI",
  7,
  4100,
  17,
  12,
  26,
  81,
  46,
  "雙星懸臂反向旋舞",
);
ride(
  17,
  "高速迴旋盤",
  "COMET",
  7,
  3750,
  16,
  10,
  24,
  76,
  49,
  "弧形滑軌上的高速轉盤",
);
ride(18, "碰碰車", "DODGE", 5, 1750, 9, 6, 24, 36, 12, "切換內外線，衝刺碰撞其他車輛");
ride(19, "旋轉茶杯", "TEA", 5, 1400, 8, 10, 21, 31, 26, "雙人瓷杯自轉與公轉");
ride(
  20,
  "觀光小火車",
  "SUNLINE",
  9,
  4800,
  12,
  8,
  26,
  14,
  3,
  "沿海岸駛往對側車站，兩端要接路",
);
ride(21, "迷你飛機", "SKY", 5, 1750, 10, 6, 23, 35, 13, "雙翼螺旋槳起落飛行");
ride(
  22,
  "旋轉熱氣球",
  "DAWN",
  5,
  2150,
  11,
  8,
  30,
  22,
  7,
  "升降塔吊起四顆氣球，雙人籃緩轉觀景",
);
ride(
  23,
  "激流泛舟",
  "RAPIDS",
  7,
  3750,
  15,
  6,
  26,
  56,
  24,
  "圓筏漂流穿過礁岩白浪",
);
ride(
  24,
  "急流泛木",
  "FALLS",
  7,
  4250,
  17,
  4,
  23,
  80,
  27,
  "原木舟爬升後俯衝入水",
);
ride(
  25,
  "水上碰碰船",
  "LAGOON",
  5,
  2150,
  11,
  5,
  27,
  32,
  14,
  "切換航線，借慣性衝刺碰船",
);
ride(
  26,
  "水上滑道",
  "SPLASH",
  7,
  3650,
  15,
  2,
  20,
  68,
  23,
  "雙人充氣筏側傾過彎，穿越兩段天窗隧道",
);
ride(
  27,
  "鬼屋",
  "MIDNIGHT",
  7,
  3900,
  16,
  4,
  32,
  71,
  16,
  "無軌夜行車側滑探向三隻幽靈，鐘聲響時驚退",
);
ride(28, "迷宮", "GARDEN", 7, 2550, 12, 4, 33, 24, 7, "搭導覽車，在綠籬間點亮四盞花燈");
ride(
  29,
  "室內故事乘騎",
  "LUNA",
  7,
  4600,
  17,
  4,
  36,
  17,
  5,
  "月兔搭氣球越過雲城，追逐升起的金月",
);
ride(
  30,
  "觀光纜車",
  "VISTA",
  9,
  5200,
  14,
  6,
  29,
  28,
  6,
  "飛越雙塔抵達對側站，兩端要接路",
);
function service(
  id: number,
  name: string,
  label: string,
  kind: "restaurant" | "shop" | "clinic" | "show",
  size: number,
  cost: number,
  price: number,
  capacity: number,
  seconds: number,
  about: string,
) {
  registerFacility({ id, kind, name, size, cost, price, capacity, seconds });
  festivalInfo[id] = { zone: "商服", label, about };
}
service(
  31,
  "漢堡店",
  "BURGER",
  "restaurant",
  1,
  390,
  7,
  3,
  6,
  "炭烤雙層堡補充飽足感",
);
service(
  32,
  "烘焙甜點店",
  "BAKERY",
  "restaurant",
  1,
  340,
  6,
  3,
  5,
  "草莓蛋糕兼補體力",
);
service(
  33,
  "咖啡店",
  "COFFEE",
  "restaurant",
  1,
  360,
  6,
  3,
  5,
  "冰拿鐵解渴提神",
);
service(34, "紀念品店", "GIFTS", "shop", 1, 480, 9, 3, 7, "選購晴灣禮盒");
service(
  35,
  "主題餐廳",
  "MARINA",
  "restaurant",
  3,
  1250,
  13,
  8,
  13,
  "海港套餐同時緩解飢渴及疲勞",
);
service(36, "急救站", "RESCUE", "clinic", 1, 580, 0, 2, 9, "免費照護暈眩遊客");
service(
  37,
  "露天表演舞台",
  "REVUE",
  "show",
  3,
  1450,
  8,
  10,
  18,
  "觀眾欣賞雙人舞與旋轉星光",
);
// Preserve the original six preferences on existing parks. New tastes enter
// the pool once the corresponding attraction actually exists.
export function preferences(items: readonly { k: number }[]) {
  const installed = new Set(items.map((b) => b.k));
  return rideIds.filter((id) => id <= 6 || installed.has(id));
}
