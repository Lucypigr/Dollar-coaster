// Concentric sampling keeps angular detail approximately constant at the
// park centre. Heights are evaluated in Cartesian coordinates across the seam.
import * as T from "three";
import { noise, randomStream } from "./finishes.ts";
const tau = 2 * Math.PI;
const sectors = 292;
const rings = [
  91, 97, 103, 109, 115, 121, 127, 134, 141, 149, 157, 166, 175, 184, 193, 202,
  212, 223, 235, 247, 259, 272, 286, 301, 318, 336, 358,
];
const smooth = (x: number, a: number, b: number) =>
  T.MathUtils.smoothstep(x, a, b);
function hash(x: number, z: number) {
  let h = Math.imul(x, 1597334677) ^ Math.imul(z, 3812015801);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function field(x: number, z: number) {
  const i = Math.floor(x),
    j = Math.floor(z),
    u = smooth(x - i, 0, 1),
    v = smooth(z - j, 0, 1);
  return (
    (1 - v) * ((1 - u) * hash(i, j) + u * hash(i + 1, j)) +
    v * ((1 - u) * hash(i, j + 1) + u * hash(i + 1, j + 1))
  );
}
const ridge = (x: number, z: number) => 1 - Math.abs(2 * field(x, z) - 1);
function profile(x: number, z: number, r: number) {
  const u = x + 29 * field(x / 56, z / 65) - 15,
    v = z + 24 * field(z / 72, x / 48) - 12;
  const warp = r + 23 * (field(u / 64, v / 61) - 0.5);
  const crest = (c: number, w: number) =>
    Math.max(0, 1 - Math.abs(warp - c) / w);
  const spurs =
    0.58 * ridge(u / 56, v / 56) +
    0.29 * ridge((u - v) / 35, (v + u) / 35) +
    0.13 * ridge(u / 12, v / 12);
  const mass = field(x / 102, z / 108);
  const foothill = crest(129, 38) * (6 + 14 * spurs + 6 * mass);
  const wall = crest(193, 57) * (14 + 32 * mass + 26 * spurs);
  const divide =
    crest(288, 76) * (46 + 42 * field(u / 98, v / 114) + 27 * spurs);
  const body = Math.max(foothill, wall, divide);
  return (
    -1.4 +
    smooth(r, 91, 112) *
      (4 + body * (0.73 + 0.35 * spurs) + 3 * field(x / 18, z / 18))
  );
}

export function relief() {
  const positions: number[] = [],
    triangles: number[] = [],
    shades: number[] = [];
  for (const [j, r] of rings.entries()) {
    for (let i = 0; i < sectors; i++) {
      const a = (i * tau) / sectors,
        x = r * Math.sin(a),
        z = r * Math.cos(a);
      const y = profile(x, z, r);
      positions.push(x, y, z);
      const d = 6,
        avg =
          (profile(x + d, z, Math.hypot(x + d, z)) +
            profile(x - d, z, Math.hypot(x - d, z)) +
            profile(x, z + d, Math.hypot(x, z + d)) +
            profile(x, z - d, Math.hypot(x, z - d))) /
          4;
      const contour = T.MathUtils.clamp(0.92 + (y - avg) * 0.038, 0.61, 1.14);
      shades.push(contour, contour, contour);
      if (j) {
        const a = (j - 1) * sectors + i,
          b = (j - 1) * sectors + ((i + 1) % sectors);
        triangles.push(a + sectors, b, a, b + sectors, b, a + sectors);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(shades, 3));
  g.setIndex(triangles);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

// Seed directly on the mesh triangles. A second evaluation of the continuous
// height function would float above or sink below the rendered surface.
export function woodland(g: T.BufferGeometry, expanded = false) {
  const p = g.attributes.position,
    idx = g.index!,
    rng = randomStream(3921);
  const trees = [];
  for (let i = 0; i < 570; i++) {
    const a = i * 2.4,
      s = Math.sin(a),
      c = Math.cos(a);
    const inner = (expanded ? 96 : 68) / Math.max(Math.abs(s), Math.abs(c));
    const r =
      inner + rng() * Math.max(2, Math.min(26, (expanded ? 128 : 97) - inner));
    trees.push({
      id: i,
      a,
      x: s * r,
      z: c * r,
      h: -0.32,
      size: 6 + rng() * 10,
    });
  }
  const v = new T.Vector3(),
    a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3();
  for (let i = 0; i < 960; i++) {
    const band = Math.floor(Math.pow(rng(), 1.4) * 13);
    const first = 3 * (2 * band * sectors + Math.floor(rng() * sectors * 2));
    a.fromBufferAttribute(p, idx.getX(first));
    b.fromBufferAttribute(p, idx.getX(first + 1));
    c.fromBufferAttribute(p, idx.getX(first + 2));
    const t = Math.sqrt(rng()),
      s = rng();
    v.copy(a)
      .multiplyScalar(1 - t)
      .addScaledVector(b, t * (1 - s))
      .addScaledVector(c, t * s);
    if (v.y > 36 || field(v.x / 18, v.z / 18) < 0.19) continue;
    const size = (4 + rng() * 8) * (1 - 0.38 * smooth(v.y, 14, 36));
    trees.push({
      id: i + 570,
      a: Math.atan2(v.x, v.z),
      x: v.x,
      z: v.z,
      h: Math.max(0, v.y) - 0.11 * size,
      size,
    });
  }
  return trees;
}

// A line from a camera outside the ring to any in-park focus crosses
// the near slope from outside its tangent plane. Ease that foreground
// below ground. The far range and in-park eye heights remain unchanged.
export const cutaway = `
float coastCut(vec2 point){
  float outside=dot(cameraPosition.xz-point,normalize(point));
  return smoothstep(-10.,-1.,outside)*smoothstep(3.,8.,cameraPosition.y);
}`;
export function crags() {
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.94,
  });
  material.onBeforeCompile = (s) => {
    s.uniforms.terrainField = { value: noise };
    s.vertexShader =
      cutaway +
      "varying vec3 ridgePoint,ridgeNormal; varying float slope;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
 ridgePoint=position;ridgeNormal=normal;slope=normal.y;
 transformed.y -= coastCut(position.xz)*(max(0.,position.y)+2.);`,
      );
    s.fragmentShader =
      "uniform sampler2D terrainField; varying vec3 ridgePoint,ridgeNormal; varying float slope;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `
 #include <color_fragment>
 vec3 p=ridgePoint;
 vec2 uv=p.xz+vec2(.14,.18)*p.y;
 vec3 large=texture2D(terrainField,uv/79.).rgb;
 vec3 chips=texture2D(terrainField,vec2(p.x-p.z,p.y*3.+.28*p.x+.17*p.z)/27.+.045*large.rr).rgb;
 vec3 w=ridgeNormal*ridgeNormal;
 w=w*w;
 w/=max(.0001,dot(w,vec3(1.)));
 vec3 q=p/21.+.064*large.rgr;
 vec3 moss=w.x*texture2D(terrainField,q.zy).rgb+
           w.y*texture2D(terrainField,q.xz).rgb+
           w.z*texture2D(terrainField,q.xy).rgb;
 float crest=p.y+14.*(large.r-.5)+7.*(chips.r-.5);
 float cliff=smoothstep(.24,.49,1.-slope+.19*(chips.r-.5)+.15*(large.r-.5));
 float high=smoothstep(28.,51.,crest);
 vec3 brush=mix(vec3(.009,.049,.038),vec3(.094,.193,.043),smoothstep(.25,.78,large.r*.62+moss.g*.38));
 brush*=.59+.48*moss.g+.29*moss.b;
 vec3 stone=mix(vec3(.043,.08,.106),vec3(.256,.254,.203),smoothstep(.25,.8,chips.r*.55+large.g*.45));
 stone*=.68+.49*chips.g+.18*chips.b;
 vec3 pigment=mix(brush,stone,max(high,cliff*smoothstep(6.,24.,crest)));
 pigment=mix(pigment,vec3(.61,.71,.76),smoothstep(62.,86.,crest)*smoothstep(.4,.8,slope+.24*(chips.g-.5)));
 diffuseColor.rgb*=pigment;
 `,
      );
  };
  return material;
}

// Reorder the static triangles as angular strips. Two copies of the small
// index buffer let a view that crosses north wrap without a second draw.
export function cullRange(mesh: T.Mesh<T.BufferGeometry>) {
  const g = mesh.geometry,
    original = g.index!,
    p = g.attributes.position;
  const stride = 4,
    count = sectors / stride,
    width = stride * (rings.length - 1) * 6;
  const boxes: T.Box3[] = [],
    point = new T.Vector3();
  const indices = new Uint16Array(2 * original.count);
  let cursor = 0;
  for (let wedge = 0; wedge < count; wedge++) {
    const bounds = new T.Box3();
    for (let band = 0; band < rings.length - 1; band++) {
      const start = 6 * (band * sectors + wedge * stride);
      for (let n = 0; n < 6 * stride; n++) {
        const idx = original.getX(start + n);
        indices[cursor++] = idx;
        bounds.expandByPoint(point.fromBufferAttribute(p, idx));
      }
    }
    bounds.min.y = -4; // includes vertex displacement on the near slope
    boxes.push(bounds);
  }
  indices.set(indices.subarray(0, cursor), cursor);
  g.setIndex(new T.BufferAttribute(indices, 1));
  g.setDrawRange(0, cursor);
  const frustum = new T.Frustum(),
    matrix = new T.Matrix4(),
    visible = new Uint8Array(count);
  function update(camera: T.Camera) {
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    );
    for (let i = 0; i < count; i++)
      visible[i] = Number(frustum.intersectsBox(boxes[i]));
    let gap = 0,
      longest = 0,
      start = 0;
    for (let i = 0; i < 2 * count; i++) {
      gap = visible[i % count] ? 0 : gap + 1;
      if (gap > longest) {
        longest = gap;
        start = (i + 1) % count;
      }
      if (gap === count) break;
    }
    g.setDrawRange(start * width, (count - longest) * width);
  }
  mesh.onBeforeRender = (_renderer, _scene, camera) => update(camera);
  return update;
}
