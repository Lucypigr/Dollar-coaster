import * as T from "three";

// Elliptic sections in the XY plane. Each row carries centre, in-plane
// radius, depth radius, optional longitudinal cant and lateral offset.
type Section = [number, number, number, number, number?, number?];
const profiles = new WeakMap<T.BufferGeometry, Section[]>();
export function distantLoft(geo: T.BufferGeometry) {
  const rows = profiles.get(geo);
  if (!rows) return;
  // Keep both endpoints and bend extrema in a low-sided silhouette.
  const sparse = rows.filter(([x, y, r], i) => {
    if (!i || i === rows.length - 1 || rows.length < 5) return true;
    const a = rows[i - 1],
      b = rows[i + 1];
    return (
      i % 2 === 0 ||
      (x - a[0]) * (x - b[0]) > 0 ||
      (y - a[1]) * (y - b[1]) > 0 ||
      (r > a[2] && r > b[2])
    );
  });
  return loft(sparse, 6);
}
export function loft(rows: Section[], sides = 12) {
  const vertices: number[] = [],
    indices: number[] = [];
  for (let i = 0; i < rows.length; i++) {
    const [x, y, r, d, a = 0, z = 0] = rows[i];
    for (let j = 0; j < sides; j++) {
      const angle = (j * 2 * Math.PI) / sides,
        h = r * Math.cos(angle);
      vertices.push(
        x - h * Math.sin(a),
        y + h * Math.cos(a),
        z + d * Math.sin(angle),
      );
      if (i === 0) continue;
      const u = (i - 1) * sides + j,
        v = (i - 1) * sides + ((j + 1) % sides);
      indices.push(u, v, u + sides, v, v + sides, u + sides);
    }
  }
  const end = vertices.length / 3 - sides;
  for (let i = 1; i < sides - 1; i++)
    indices.push(0, i + 1, i, end, end + i, end + i + 1);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  profiles.set(geo, rows);
  return geo;
}
