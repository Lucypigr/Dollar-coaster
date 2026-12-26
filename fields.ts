// A reverse cost-to-go field per destination. All agents read the same density
// and momentum snapshot. A road edit replaces the network (and its cache).
import type { Building, roads } from "./sim.ts";
type Net = ReturnType<typeof roads>;
type Cell = Building;
type Flow = { x: number; z: number };
type Field = {
  time: number;
  potential: Map<Cell, number>;
  down: Map<Cell, Cell>;
};
const caches = new WeakMap<Net, Map<Cell, Field>>();
export function field(
  net: Net,
  end: Cell,
  load: Map<Cell, number>,
  momentum: Map<Cell, Flow>,
  now: number,
) {
  let cache = caches.get(net);
  if (!cache) caches.set(net, (cache = new Map()));
  const old = cache.get(end);
  if (old && now >= old.time && now - old.time < 2.2 + (end.id % 7) * 0.2)
    return old;
  const f: Field = {
    time: now,
    potential: new Map([[end, 0]]),
    down: new Map(),
  };
  const heap = [{ t: end, g: 0 }];
  while (heap.length) {
    const { t, g } = heap[0],
      last = heap.pop()!;
    if (heap.length) {
      let i = 0;
      while (2 * i + 1 < heap.length) {
        let j = i * 2 + 1;
        if (j + 1 < heap.length && heap[j + 1].g < heap[j].g) j++;
        if (heap[j].g >= last.g) break;
        heap[i] = heap[j];
        i = j;
      }
      heap[i] = last;
    }
    if (f.potential.get(t) !== g) continue;
    const v = momentum.get(t),
      n = load.get(t) || 0;
    for (const q of net.links.get(t)) {
      const against = v
        ? Math.max(0, (v.x * (q.x - t.x) + v.z * (q.z - t.z)) / 4)
        : 0;
      const next = g + 1 + 0.3 * Math.max(0, n - 1) + against * 0.44;
      if (next >= (f.potential.get(q) ?? Infinity)) continue;
      f.potential.set(q, next);
      f.down.set(q, t);
      let i = heap.length;
      while (i && heap[(i - 1) >> 1].g > next) {
        heap[i] = heap[(i - 1) >> 1];
        i = (i - 1) >> 1;
      }
      heap[i] = { t: q, g: next };
    }
  }
  cache.delete(end);
  if (cache.size >= 32) cache.delete(cache.keys().next().value);
  cache.set(end, f);
  return f;
}
