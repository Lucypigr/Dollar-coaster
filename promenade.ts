import { litByStreet } from "./lantern.ts";
import * as T from "three";
import { enamel } from "./sign.ts";
import { phaseIndex, randomStream } from "./finishes.ts";

const navy = 0x174658,
  brass = 0xc99643,
  cream = 0xffe9ba,
  opal = 0xffedc9,
  teal = 0x197a76,
  coral = 0xc44939;
const ceramic = new T.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 0.28,
});
litByStreet(ceramic, phaseIndex);
const clear = new T.MeshStandardMaterial({
  color: 0xbfeaff,
  transparent: true,
  opacity: 0.17,
  roughness: 0.09,
  metalness: 0.26,
  depthWrite: false,
  side: T.DoubleSide,
});

// The glaze and mortar repeat at the same physical size on all four walls.
function tiledShell(g: T.Group) {
  if (!ceramic.map) {
    const rng = randomStream(211),
      size = 256,
      pixels = new Uint8Array(size * size * 4);
    const tile = Array.from({ length: 32 }, () => 0.84 + rng() * 0.27);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const i = (x + y * size) * 4,
          u = x % 32,
          v = y % 64;
        const l =
          tile[(x >> 5) + (y >> 6) * 8] *
          (0.96 + rng() * 0.07) *
          (u === 1 || v === 62 ? 1.23 : u === 31 || v === 1 ? 0.75 : 1);
        pixels.set(
          !u || !v ? [184, 195, 165, 255] : [84 * l, 158 * l, 142 * l, 255],
          i,
        );
      }
    const tex = new T.DataTexture(pixels, size, size);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.colorSpace = T.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = T.LinearMipMapLinearFilter;
    tex.magFilter = T.LinearFilter;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    ceramic.map = tex;
    ceramic.bumpMap = tex;
    ceramic.bumpScale = 0.004;
  }
  const geo = new T.BoxGeometry(3.32, 2.94, 2.82);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, uv.getX(i) * (i < 8 ? 2.375 : 2.75), uv.getY(i) * 2.5);
  const wall = new T.Mesh(geo, ceramic);
  wall.position.set(0, 1.71, -0.3);
  wall.castShadow = wall.receiveShadow = true;
  wall.userData.keep = true;
  g.add(wall);
}

export function promenade(
  g: T.Group,
  k: number,
  kit: Pick<typeof import("./art.ts"), "mesh" | "box" | "ball" | "drum">,
) {
  const { mesh, box, ball, drum } = kit;
  const ice = k === 7;
  function beam(color: number, a: number[], b: number[], r = 0.02) {
    const v = new T.Vector3(...a),
      w = new T.Vector3(...b),
      dir = w.clone().sub(v);
    const m = drum(g, color, 0, 0, 0, r, dir.length(), r, 7);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
    m.position.lerpVectors(v, w, 0.5);
    return m;
  }
  function mould(
    shape: T.Shape,
    color: number,
    x: number,
    y: number,
    z: number,
    depth: number,
  ) {
    const geo = new T.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: false,
      curveSegments: 16,
    });
    const m = mesh(g, geo, color, x, y, z);
    // These are vertical mouldings; never use the track extrusion LOD.
    m.userData.distant = geo;
    return m;
  }
  // Four sloping copper roof panels meet on raised seams around the lantern.
  const roof = (y: number, w: number, d: number, h: number, crown: number) => {
    const row = (s: number, t: number, top: boolean) => [
      s * (top ? crown : w),
      y + (top ? h : 0),
      -0.06 + t * (top ? crown * 0.73 : d),
    ];
    const corners = [
      [-1, 1],
      [1, 1],
      [1, -1],
      [-1, -1],
    ];
    const points: number[] = [],
      indices: number[] = [];
    corners.forEach(([s, t], i) => {
      const [u, v] = corners[(i + 1) % 4],
        a = row(s, t, false),
        b = row(u, v, false),
        c = row(u, v, true),
        e = row(s, t, true);
      points.push(...a, ...b, ...c, ...e);
      const n = i * 4;
      indices.push(n, n + 1, n + 2, n, n + 2, n + 3);
      for (const f of [0, 0.25, 0.5, 0.75]) {
        const mix = (p: number[], q: number[]) =>
          p.map((val, j) => val * (1 - f) + q[j] * f);
        const m = beam(0x367574, mix(a, b), mix(e, c), 0.018);
        if (f) m.userData.nearOnly = true;
      }
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    mesh(g, geo, 0x205965);
    box(g, navy, 0, y - 0.047, -0.06, w * 2, 0.096, d * 2);
    box(g, brass, 0, y + 0.005, -0.06, w * 2 + 0.014, 0.027, d * 2 + 0.014);
    box(
      g,
      navy,
      0,
      y + h,
      -0.06,
      crown * 2 + 0.065,
      0.075,
      crown * 1.46 + 0.07,
    );
  };
  if (ice) {
    box(g, 0x7e392a, 0, 1.72, -0.69, 3.31, 2.96, 2.04);
    for (let j = 0; j < 17; j++) {
      const y = 0.412 + j * 0.17;
      for (const side of [-1, 1]) {
        const m = box(
          g,
          j % 3 === 1 ? 0xd45842 : coral,
          side * 1.665,
          y,
          -0.28,
          0.055,
          0.176,
          2.8,
        );
        m.rotation.z = -side * 0.108;
      }
      box(g, coral, 0, y, -1.725, 3.34, 0.166, 0.055);
    }
    for (const x of [-1.51, 1.51])
      box(g, 0x874332, x, 1.74, 0.68, 0.275, 2.99, 0.89);
  } else tiledShell(g);
  for (const s of [-1, 1]) {
    for (const z of [-1.666, 1.097]) {
      const x = s * 1.61;
      box(g, cream, x, 1.72, z, 0.241, 2.99, 0.234);
      box(g, navy, x, 0.538, z, 0.272, 0.596, 0.268);
      for (const y of [0.321, 0.795, 2.885, 3.04])
        box(g, brass, x, y, z, 0.286, 0.038, 0.282);
      box(g, navy, x, 2.985, z, 0.271, 0.162, 0.26);
    }
    box(g, navy, 1.67 * s, 0.398, -0.288, 0.086, 0.31, 2.68);
    box(g, brass, 1.673 * s, 0.554, -0.288, 0.094, 0.036, 2.68);
    // Shielded opal wall sconces.
    const x = s * 1.61;
    box(g, navy, x, 2.235, 1.23, 0.185, 0.411, 0.11);
    drum(g, opal, x, 2.235, 1.316, 0.072, 0.294, 0.072, 10);
    for (const y of [2.08, 2.39])
      drum(g, brass, x, y, 1.316, 0.09, 0.045, 0.088, 10);
    for (const z of [-0.98, 0.37]) {
      box(g, cream, 1.71 * s, 2.06, z, 0.09, 1.24, 0.94);
      box(g, navy, 1.77 * s, 2.06, z, 0.053, 1.125, 0.82);
      for (let j = 0; j < 10; j++) {
        const slat = box(
          g,
          ice ? 0xa64734 : teal,
          1.81 * s,
          1.57 + 0.109 * j,
          z,
          0.048,
          0.103,
          0.758,
        );
        slat.rotation.z = 0.39 * s;
      }
      box(g, cream, 1.768 * s, 1.431, z, 0.232, 0.075, 1.029);
    }
  }
  box(g, cream, 0, 3.146, -0.116, 3.66, 0.19, 3.52);
  box(g, navy, 0, 3.242, -0.06, 3.82, 0.106, 3.7);
  roof(3.34, 1.93, 1.862, 0.497, 0.578);
  for (const s of [-1, 1]) {
    beam(brass, [1.09 * s, 2.95, 1.21], [1.09 * s, 2.95, 1.944], 0.031);
    beam(brass, [1.09 * s, 2.955, 1.886], [1.09 * s, 3.245, 1.44], 0.02);
  }
  box(g, brass, 0, 2.946, 1.909, 2.49, 0.467, 0.079);
  enamel(g, ice ? "G E L A T O" : "W C", 0, 2.946, 1.954, 2.45);
  if (!ice) {
    // Recessed fanlights and splayed brass muntins above louvred doors.
    for (const s of [-1, 1]) {
      const x = s * 0.722;
      const arch = (radius: number) => {
        const p = new T.Shape();
        p.moveTo(-radius, -1.818);
        p.lineTo(-radius, 0);
        p.absellipse(0, 0, radius, radius * 0.79, Math.PI, 0, true, 0);
        p.lineTo(radius, -1.818);
        p.closePath();
        return p;
      };
      mould(arch(0.619), cream, x, 2.06, 1.1, 0.173);
      mould(arch(0.538), navy, x, 2.06, 1.268, 0.022);
      mould(arch(0.484), 0x336171, x, 2.06, 1.286, 0.02);
      for (const a of [-0.86, 0, 0.86])
        beam(
          brass,
          [x, 2.055, 1.323],
          [x + 0.48 * Math.sin(a), 2.06 + 0.378 * Math.cos(a), 1.323],
          0.017,
        );
      box(g, brass, x, 2.052, 1.338, 1.01, 0.043, 0.049);
      box(g, teal, x, 1.146, 1.32, 0.952, 1.764, 0.063);
      box(g, navy, x, 1.559, 1.358, 0.787, 0.755, 0.037);
      for (let i = 0; i < 9; i++)
        box(
          g,
          0x34887b,
          x,
          1.241 + i * 0.079,
          1.395,
          0.741,
          0.079,
          0.053,
        ).rotation.x = 0.508;
      box(g, 0x125652, x, 0.76, 1.364, 0.779, 0.566, 0.044);
      box(g, teal, x, 0.76, 1.391, 0.719, 0.506, 0.032);
      box(g, brass, x, 0.347, 1.363, 0.9, 0.085, 0.039);
      const hx = x - s * 0.396;
      for (const y of [1.05, 1.295])
        beam(brass, [hx, y, 1.353], [hx, y, 1.477], 0.028);
      beam(0xffb232, [hx, 1.03, 1.49], [hx, 1.314, 1.49], 0.024);
      box(g, cream, x, 0.255, 1.397, 1.12, 0.03, 0.344);
    }
    box(g, navy, 0, 4.012, -0.06, 1.064, 0.364, 0.77);
    for (let j = 0; j < 4; j++)
      box(g, teal, 0, 3.914 + j * 0.071, -0.06, 1.11, 0.042, 0.82);
    roof(4.194, 0.731, 0.581, 0.288, 0.051);
    ball(g, brass, 0, 4.538, -0.06, 0.082);
    return;
  }
  // Shadowed service recess, tiled backboard and shelves of stacked cups.
  box(g, navy, 0, 1.87, 0.35, 2.85, 1.96, 0.086);
  for (const y of [1.52, 2.025]) {
    box(g, 0x9b6036, 0, y, 0.528, 2.73, 0.057, 0.331);
    box(g, brass, 0, y, 0.701, 2.73, 0.026, 0.023);
    for (let i = 0; i < 9; i++) {
      if (y < 2 && i > 3) continue;
      const x = (i - 4) * 0.251;
      drum(
        g,
        i % 3 ? cream : teal,
        x,
        y + 0.157,
        0.526,
        0.061,
        0.255,
        0.089,
        12,
      );
      for (let j = 0; j < 3; j++)
        drum(
          g,
          i % 3 ? coral : brass,
          x,
          y + 0.223 + j * 0.034,
          0.526,
          0.092,
          0.015,
          0.092,
          12,
        ).userData.nearOnly = true;
    }
  }
  box(g, opal, 0, 2.565, 0.821, 2.457, 0.046, 0.068);
  box(g, 0x9f382e, 0, 0.66, 1.024, 2.92, 0.832, 0.861);
  for (let i = 0; i < 16; i++)
    box(g, coral, (i - 7.5) * 0.17, 0.666, 1.464, 0.161, 0.565, 0.034);
  for (const y of [0.341, 0.986])
    box(g, brass, 0, y, 1.486, 2.78, 0.037, 0.028);
  box(g, cream, 0, 1.077, 1.068, 3.029, 0.109, 0.927);
  box(g, navy, 0, 1.164, 1.007, 2.746, 0.086, 0.774);
  const flavours = [0xe17a7a, 0xffc056, 0xa7ce73, 0x925144, 0xffe7b5];
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.53;
    box(g, 0xa9babb, x, 1.204, 1.042, 0.508, 0.094, 0.59);
    const height = (u: number, v: number) => {
      const wave = u * 10 + 1.6 * Math.sin(v * 3.7 + i) + i;
      const crest = (0.5 + 0.5 * Math.sin(wave)) ** 2;
      return (
        0.095 +
        0.048 * crest +
        0.031 * Math.cos(v * 4 + u * 3 + i) +
        0.008 * Math.sin(wave * 3) +
        0.024 * Math.cos(u * 4 - v * 6)
      );
    };
    // Spatula folds taper into the pan. Share sample points with embedded toppings.
    function churn(n: number) {
      const surface = new T.PlaneGeometry(0.478, 0.555, n, n);
      surface.rotateX(-Math.PI / 2);
      const a = surface.attributes.position;
      for (let j = 0; j < a.count; j++) {
        const u = a.getX(j) / 0.239,
          v = a.getZ(j) / 0.2775;
        const edge = Math.max(Math.abs(u), Math.abs(v));
        a.setY(j, height(u, v) * (1 - T.MathUtils.smoothstep(edge, 0.81, 1)));
      }
      surface.computeVertexNormals();
      return surface;
    }
    const m = mesh(g, churn(24), flavours[i], x, 1.25, 1.042);
    m.userData.distant = churn(6);
    const rng = randomStream(i + 433);
    const garnish = [0xba253f, 0xff8814, 0x52732b, 0x48251b, 0xb08144][i];
    for (let j = 0; j < 22; j++) {
      const u = (Math.floor(rng() * 19) - 9) / 12,
        v = (Math.floor(rng() * 19) - 9) / 12;
      const chip = mesh(
        g,
        new T.IcosahedronGeometry(1, 0),
        j % 5 ? garnish : 0xffdb94,
        x + 0.239 * u,
        1.251 + height(u, v),
        1.042 + 0.2775 * v,
      );
      chip.scale.set(0.009 + rng() * 0.012, 0.011, 0.012 + rng() * 0.016);
      chip.rotation.set(rng(), rng() * Math.PI, rng());
      chip.userData.nearOnly = true;
    }
    for (const s of [-1, 1]) {
      box(g, 0xe4eff0, x + 0.245 * s, 1.254, 1.042, 0.014, 0.018, 0.582);
      box(g, 0xe4eff0, x, 1.254, 1.042 + 0.284 * s, 0.485, 0.018, 0.014);
    }
    box(g, navy, x, 1.195, 1.35, 0.342, 0.088, 0.026);
    for (let j = 0; j < 3; j++)
      ball(
        g,
        flavours[i],
        x + 0.055 * (j - 1),
        1.195,
        1.371,
        0.017,
        0.017,
        0.012,
      ).userData.nearOnly = true;
  }
  // Sweep one open glass surface along the case with a rolled front edge.
  const rows = [
    [1.426, 1.138],
    [1.426, 1.524],
    [1.408, 1.592],
    [1.362, 1.644],
    [1.3, 1.661],
    [0.688, 1.661],
  ];
  const pos: number[] = [],
    faces: number[] = [];
  rows.forEach(([z, y], i) => {
    pos.push(-1.392, y, z, 1.392, y, z);
    const n = 2 * i;
    if (i) faces.push(n - 2, n - 1, n, n, n - 1, n + 1);
    for (const x of [-1.393, 1.393])
      if (i) beam(brass, [x, rows[i - 1][1], rows[i - 1][0]], [x, y, z], 0.017);
  });
  const glass = new T.BufferGeometry();
  glass.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  glass.setIndex(faces);
  glass.computeVertexNormals();
  const pane = new T.Mesh(glass, clear);
  pane.userData.keep = true;
  g.add(pane);
  for (const z of [0.688, 1.3])
    beam(0xa9babb, [-1.394, 1.664, z], [1.394, 1.664, z], 0.014);
  // Nine stitched gores with curved hems below the enamel fascia.
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.366,
      paint = i % 2 ? 0xe95239 : cream;
    box(g, paint, x, 2.738, 1.447, 0.367, 0.056, 1.016).rotation.x = 0.343;
    const hem = new T.Shape();
    hem.moveTo(-0.183, 0);
    hem.lineTo(0.183, 0);
    hem.lineTo(0.183, -0.089);
    hem.quadraticCurveTo(0, -0.312, -0.183, -0.089);
    hem.closePath();
    mould(hem, paint, x, 2.597, 1.911, 0.024);
  }
  for (const s of [-1, 1])
    beam(brass, [s * 1.54, 2.264, 1.22], [s * 1.54, 2.55, 1.865], 0.025);
  // Waffle relief follows the changing radius of the cone.
  drum(g, 0xd19862, 0, 4.179, -0.06, 0.092, 0.647, 0.425, 28);
  for (const dir of [-1, 1])
    for (let j = 0; j < 10; j++) {
      const pts = Array.from({ length: 8 }, (_, t) => {
        const u = t / 7,
          a = (j * Math.PI) / 5 + dir * Math.log(1 + 3.61 * u) * 1.48,
          r = 0.092 + 0.333 * u;
        return new T.Vector3(
          r * Math.sin(a),
          3.856 + u * 0.647,
          r * Math.cos(a) - 0.06,
        );
      });
      mesh(
        g,
        new T.TubeGeometry(new T.CatmullRomCurve3(pts), 10, 0.012, 4),
        0xf7be68,
      ).userData.nearOnly = true;
    }
  drum(g, brass, 0, 4.496, -0.06, 0.447, 0.054, 0.448, 24);
  const swirl = new T.LatheGeometry(
    [
      [0.1, 0],
      [0.438, 0.015],
      [0.49, 0.091],
      [0.43, 0.14],
      [0.424, 0.229],
      [0.38, 0.324],
      [0.31, 0.407],
      [0.22, 0.454],
      [0.122, 0.491],
      [0.054, 0.557],
      [0, 0.62],
    ].map(([x, y]) => new T.Vector2(x, y)),
    32,
  );
  mesh(g, swirl, 0xff92a1, 0, 4.493, -0.06);
}
