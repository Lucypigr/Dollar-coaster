import * as T from "three";

const half = 144,
  side = 144,
  line = side + 1,
  patch = 12,
  tiles = side / patch;
const node = (i: number, j: number) => i + j * line;

export function flatGrid() {
  const grid = new T.PlaneGeometry(half * 2, half * 2, side, side);
  grid.rotateX(-Math.PI / 2);
  grid.index!.setUsage(T.DynamicDrawUsage);
  return grid;
}

// Keep the simulation's 6 m radial brush, but visit only the affected nodes.
// Sum in save order before rounding to a GPU float.
export function sculpt(grid: T.PlaneGeometry, land: Record<string, number>) {
  const h = new Float64Array(line * line);
  for (const [id, delta] of Object.entries(land)) {
    if (!delta) continue;
    const [x, z] = id.split(",").map((v) => Number(v) * 2 + half / 2);
    for (let j = Math.max(0, z - 2); j <= Math.min(side, z + 2); j++)
      for (let i = Math.max(0, x - 2); i <= Math.min(side, x + 2); i++) {
        h[node(i, j)] += delta * (1 - Math.hypot(i - x, j - z) / 3);
      }
  }
  const p = grid.attributes.position;
  for (let i = 0; i < h.length; i++) p.setY(i, h[i]);
  p.needsUpdate = true;
  const fine = new Uint8Array(tiles * tiles);
  const detailed = (x: number, z: number) =>
    x >= 0 && x < tiles && z >= 0 && z < tiles && fine[x + z * tiles] === 1;
  // A one-cell apron retains all faces contributing to a sloping normal.
  for (let z = 0; z < tiles; z++)
    for (let x = 0; x < tiles; x++) {
      for (
        let j = Math.max(0, z * patch - 1);
        j <= Math.min(side, (z + 1) * patch + 1);
        j++
      ) {
        const start = Math.max(0, x * patch - 1),
          end = Math.min(side, (x + 1) * patch + 1);
        for (let i = start; i <= end; i++)
          if (h[node(i, j)]) {
            fine[x + z * tiles] = 1;
            break;
          }
        if (detailed(x, z)) break;
      }
    }
  const index = grid.index!,
    data = index.array;
  let count = 0;
  function tri(a: number, b: number, c: number) {
    data[count++] = a;
    data[count++] = b;
    data[count++] = c;
  }
  function square(i: number, j: number, w: number) {
    const a = node(i, j),
      b = node(i, j + w),
      c = node(i + w, j + w),
      d = node(i + w, j);
    tri(a, b, d);
    tri(b, c, d);
  }
  for (let z = 0; z < tiles; z++)
    for (let x = 0; x < tiles; x++) {
      const i = x * patch,
        j = z * patch;
      if (detailed(x, z)) {
        for (let r = 0; r < patch; r++)
          for (let c = 0; c < patch; c++) square(i + c, j + r, 1);
        continue;
      }
      const edges = [
        detailed(x - 1, z),
        detailed(x, z + 1),
        detailed(x + 1, z),
        detailed(x, z - 1),
      ];
      if (!edges.some(Boolean)) {
        square(i, j, patch);
        continue;
      }
      // A fan shares every edge vertex with its detailed neighbour.
      const centre = node(i + patch / 2, j + patch / 2);
      let at = node(i, j);
      for (const [k, stride] of [line, 1, -line, -1].entries()) {
        const step = edges[k] ? 1 : patch;
        for (let q = 0; q < patch; q += step) {
          const next = at + step * stride;
          tri(centre, at, next);
          at = next;
        }
      }
    }
  data.fill(0, count);
  index.needsUpdate = true;
  grid.setDrawRange(0, count);
  grid.computeVertexNormals();
  grid.computeBoundingSphere();
}

// Interpolate on the original diagonal, including in the edited apron.
export function soilLevel(grid: T.PlaneGeometry, x: number, z: number) {
  const u = (x + half) / 2,
    v = (z + half) / 2,
    i = Math.floor(u),
    j = Math.floor(v);
  const a = u - i,
    b = v - j,
    p = grid.attributes.position;
  const y0 = p.getY(node(i, j)),
    y1 = p.getY(node(i + 1, j)),
    y2 = p.getY(node(i, j + 1)),
    y3 = p.getY(node(i + 1, j + 1));
  return a + b <= 1
    ? y0 * (1 - a - b) + y1 * a + y2 * b
    : y3 * (a + b - 1) + y1 * (1 - b) + y2 * (1 - a);
}
