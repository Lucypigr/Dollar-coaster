import * as T from "three";

// Batched rigid models may also include a per-vertex shell mask.
// Match every component exactly. In particular do not weld a hard edge,
// a paint seam or two coincident surfaces with different roughness.
export function compactRigid(g: T.BufferGeometry) {
  const index = g.index;
  const attrs = Object.values(g.attributes);
  const { position, normal, color, finish } = g.attributes;
  if (
    !index ||
    attrs.length !== (g.attributes.shell ? 5 : 4) ||
    !position ||
    !normal ||
    !color ||
    !finish ||
    attrs.some(
      (a) =>
        !(a instanceof T.BufferAttribute) ||
        a.itemSize !== (a === g.attributes.shell ? 1 : 3) ||
        a.count !== position.count,
    )
  )
    return;
  const n = position.count;
  const p = position.array;
  const table = new Int32Array(1 << Math.ceil(Math.log2(2 * n)));
  const mask = table.length - 1;
  const remap = new Uint32Array(n);
  const sources = new Uint32Array(n);
  let count = 0;
  for (let i = 0; i < n; i++) {
    const a = 3 * i;
    let h =
      (Math.imul(p[a] * 1e5, 73856093) ^
        Math.imul(p[a + 1] * 1e5, 19349663) ^
        Math.imul(p[a + 2] * 1e5, 83492791)) &
      mask;
    probe: while (table[h]) {
      const b = 3 * (table[h] - 1);
      for (const attr of attrs) {
        const v = attr.array;
        if (attr.itemSize === 1) {
          if (v[i] !== v[table[h] - 1]) {
            h = (h + 1) & mask;
            continue probe;
          }
          continue;
        }
        if (v[a] !== v[b] || v[a + 1] !== v[b + 1] || v[a + 2] !== v[b + 2]) {
          h = (h + 1) & mask;
          continue probe;
        }
      }
      break;
    }
    if (table[h]) remap[i] = remap[table[h] - 1];
    else {
      table[h] = i + 1;
      sources[count] = i;
      remap[i] = count++;
    }
  }
  if (count === n) return;
  for (const [key, attr] of Object.entries(g.attributes)) {
    const v = attr.array,
      packed = v.slice(0, count * attr.itemSize);
    for (let i = 0; i < count; i++) {
      const src = sources[i] * attr.itemSize;
      for (let j = 0; j < attr.itemSize; j++)
        packed[attr.itemSize * i + j] = v[src + j];
    }
    g.setAttribute(
      key,
      new T.BufferAttribute(packed, attr.itemSize, attr.normalized),
    );
  }
  for (let i = 0; i < index.count; i++) index.array[i] = remap[index.array[i]];
}
