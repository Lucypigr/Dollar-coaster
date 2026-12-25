import * as T from "three";
import { noise } from "./finishes.ts";

const tau = 2 * Math.PI;
let bark: T.MeshStandardMaterial;

// Tile in both directions. Distort the lengthwise splits with the existing
// periodic noise, then break the ridges into scales of unequal length.
function barkMaterial() {
  if (bark) return bark;
  const n = 512,
    field = noise.image.data,
    pixels = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) {
    const v = y / n;
    for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4,
        cloud = field[i] / 255,
        fleck = field[i + 2] / 255;
      const j = 4 * (y * n + ((x * 3) % n));
      const u = x / n + 0.071 * cloud + (0.008 * field[i + 1]) / 255;
      const ridge = Math.abs(
        Math.sin(
          Math.PI * (u * 36 + 0.19 * Math.sin(7 * tau * v + u * 8 * tau)),
        ),
      );
      const scale = Math.abs(
        Math.sin(
          Math.PI *
            (u * 67 + field[j + 1] / 225 + 0.16 * Math.cos(v * 7 * tau)),
        ),
      );
      const broken = 0.37 + (0.63 * field[i + 1]) / 255;
      const light =
        0.55 +
        0.52 * cloud +
        0.24 * fleck +
        (0.2 * field[i + 1]) / 255 -
        broken * (0.52 * (1 - ridge) ** 4 + 0.32 * (1 - scale) ** 3);
      const lichen = T.MathUtils.smoothstep(cloud + 0.27 * fleck, 0.78, 0.97);
      pixels[i] = 111 * light + 14 * lichen;
      pixels[i + 1] = 83 * light + 31 * lichen;
      pixels[i + 2] = 64 * light + 23 * lichen;
      pixels[i + 3] = 255;
    }
  }
  const map = new T.DataTexture(pixels, n, n);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.SRGBColorSpace;
  map.generateMipmaps = true;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.anisotropy = 4;
  map.needsUpdate = true;
  bark = new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.023,
    roughness: 0.92,
    vertexColors: true,
  });
  return bark;
}

const trunk = (y: number) =>
  new T.Vector3(
    0.066 * Math.sin(2.12 * y) * Math.min(y, 1),
    y,
    0.045 * Math.sin(3.7 * y),
  );
export function mapleFork(i: number) {
  const a = 2.4 * i + 0.16,
    base = 1.36 + 0.246 * i;
  // Keep terminal limbs below the shared leader even in the close mesh.
  const riseScale = Math.min(1, (4.55 - base) / 1.64);
  const point = (rise: number, r: number, turn: number) =>
    trunk(base).add(
      new T.Vector3(
        Math.sin(a + turn) * r * span,
        rise * riseScale,
        Math.cos(a + turn) * r * span,
      ),
    );
  const w = 0.133 - 0.009 * i,
    span = 1.28 - 0.084 * i;
  const elbow = point(0.74, 0.58, 0.05),
    tip = point(1.64, 1, 0.25);
  return { base, w, point, elbow, tip, side: point(1.52, 1.05, -0.45) };
}
// A continuous fluted root collar narrows into the trunk. The same axes
// define the forks at both distances, avoiding detached branches at a swap.
export function mapleWood(far = false) {
  const pos: number[] = [],
    uv: number[] = [],
    tints: number[] = [],
    faces: number[] = [],
    seams: number[][] = [];
  function strip(
    sides: number,
    rows: number,
    at: (j: number, a: number) => [T.Vector3, number, number],
  ) {
    for (let j = 0; j < rows; j++) {
      const start = pos.length / 3;
      seams.push([start, start + sides]);
      for (let i = 0; i <= sides; i++) {
        const [p, v, light] = at(j, ((i % sides) * tau) / sides);
        pos.push(...p.toArray());
        uv.push(i / sides, v);
        tints.push(light, light * (p.y < 0.19 ? 1.12 : 1), light);
        if (j && i) {
          const d = start + i,
            c = d - 1,
            b = d - sides - 1,
            a = b - 1;
          faces.push(a, b, c, c, b, d);
        }
      }
    }
  }
  const rings = far
    ? [-0.06, 0.23, 1.47, 2.52, 4.61]
    : [
        -0.04, 0.009, 0.033, 0.078, 0.15, 0.28, 0.5, 0.77, 1.1, 1.43, 1.75, 2.1,
        2.49, 2.88, 3.33, 3.85, 4.28, 4.61,
      ];
  const roots = [0.12, 1.04, 2.32, 3.07, 4.46, 5.42];
  strip(far ? 10 : 52, rings.length, (i, a) => {
    const y = rings[i],
      h = Math.max(0, y);
    // A second narrow lobe follows each broad buttress into the ground.
    // All lobes share the same vertices and UVs as the trunk.
    let flare = 0,
      toe = 0;
    roots.forEach((axis, k) => {
      const width = 33 + 18 * Math.cos(k * 4);
      const delta = a - axis - 0.17 * Math.sin(5 * h + k);
      const bend = 0.08 * Math.sin(k + 1) * Math.exp(-14 * h);
      toe +=
        (0.29 + 0.14 * Math.sin(k * 4.2)) *
        Math.exp((Math.cos(delta - bend) - 1) * 86 - 22 * h);
      flare +=
        (0.32 + 0.098 * Math.sin(8 * k)) *
        Math.exp(((Math.cos(delta) - 1) * width) / (1 + h * 5));
    });
    const r =
      (0.23 - 0.028 * h) *
        (1 + 0.041 * Math.sin(7 * a + 2 * y) + 0.024 * Math.cos(13 * a - y)) *
        (1 - T.MathUtils.smoothstep(h, 1.52, 4.72)) +
      0.075 * Math.exp(-5 * h) +
      flare * Math.exp(-6 * h) +
      toe;
    const p = trunk(y).add(new T.Vector3(Math.sin(a) * r, 0, Math.cos(a) * r));
    return [
      p,
      y * 0.39 - 0.31 * (flare * Math.exp(-6 * h) + toe),
      (0.56 + 0.44 * T.MathUtils.smoothstep(y, 0, 0.42)) *
        (0.92 + 0.08 * Math.sin(5 * a + y)),
    ];
  });
  function shoot(
    points: T.Vector3[],
    widths: number[],
    sides: number,
    offset: number,
  ) {
    const x = new T.Vector3(),
      z = new T.Vector3();
    strip(sides, points.length, (i, a) => {
      if (a === 0) {
        const tangent = points[Math.min(i + 1, points.length - 1)]
          .clone()
          .sub(points[Math.max(0, i - 1)])
          .normalize();
        x.crossVectors(tangent, new T.Vector3(0, 0, 1)).normalize();
        z.crossVectors(x, tangent).normalize();
      }
      const p = points[i]
        .clone()
        .addScaledVector(x, widths[i] * Math.sin(a))
        .addScaledVector(z, widths[i] * Math.cos(a));
      return [
        p,
        offset + points[i].distanceTo(points[0]) * 0.69,
        0.93 + 0.08 * Math.sin(a * 3),
      ];
    });
  }
  for (let i = 0; i < (far ? 6 : 9); i++) {
    const { base, w, point, elbow, tip, side } = mapleFork(i);
    if (far)
      shoot([trunk(base), elbow, tip], [w, 0.63 * w, 0.006], 4, i * 0.12);
    else {
      shoot(
        [
          trunk(base),
          point(0.31, 0.31, -0.04),
          elbow,
          point(1.24, 0.83, 0.14),
          tip,
        ],
        [w * 1.17, w, 0.7 * w, 0.39 * w, 0.004],
        8,
        i * 0.12,
      );
      shoot(
        [elbow, point(1.06, 0.77, -0.21), side],
        [0.56 * w, 0.33 * w, 0.003],
        5,
        i * 0.24,
      );
    }
  }
  if (!far) {
    // Curled five-lobed fallen leaves share the wood batch. Use a tiny UV
    // patch per leaf so the full bark pattern cannot repeat across its face.
    for (let l = 0; l < 14; l++) {
      const a = l * 2.39996,
        r = 0.66 + 0.46 * (0.5 + 0.5 * Math.cos(l * 7.17)),
        size = 0.057 + 0.023 * Math.sin(l * 4.9);
      const start = pos.length / 3;
      const tint = [
        [2.2, 1.41, 0.53],
        [1.62, 0.67, 0.32],
        [1.12, 1.36, 0.58],
      ][l % 3];
      const vertex = (x: number, z: number, y: number) => {
        pos.push(Math.sin(a) * r + x * size, y, Math.cos(a) * r + z * size);
        uv.push(0.03 * l + x * 0.014, 0.55 + z * 0.012);
        tints.push(...tint.map((v) => v * (0.64 + y * 17)));
      };
      vertex(0, 0, 0.009);
      const profile = [
        0.28, 0.51, 0.37, 0.83, 0.39, 1, 0.39, 0.83, 0.37, 0.51, 0.28, 0.16,
      ];
      profile.forEach((width, i) => {
        const t = (i * tau) / 12 + a * 4.1;
        vertex(
          Math.sin(t) * width,
          Math.cos(t) * width,
          0.007 + 0.019 * width * width,
        );
        faces.push(start, start + i + 1, start + ((i + 1) % 12) + 1);
      });
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new T.Float32BufferAttribute(tints, 3));
  g.setIndex(faces);
  g.computeVertexNormals();
  const normal = g.attributes.normal;
  for (const [a, b] of seams) {
    const n = new T.Vector3()
      .fromBufferAttribute(normal, a)
      .add(new T.Vector3().fromBufferAttribute(normal, b))
      .normalize();
    normal.setXYZ(a, n.x, n.y, n.z);
    normal.setXYZ(b, n.x, n.y, n.z);
  }
  return g;
}
export function maple() {
  const g = mapleWood();
  g.userData.detail = mapleWood(true);
  const m = new T.Mesh(g, barkMaterial());
  m.userData.keep = true;
  m.castShadow = m.receiveShadow = true;
  return m;
}

// Match the canopy height setting without lifting the root collar.
export function mapleHeight(h: number) {
  return 1 + h / 4.61;
}
