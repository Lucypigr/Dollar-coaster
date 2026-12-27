import { isProp } from "./facilities.ts";
import * as T from "three";
import { clock, randomStream } from "./finishes.ts";
import { soilLevel } from "./ground.ts";
import { types, type Building } from "./sim.ts";

// A periodic, hand-shaped sward. Wrap blade tips at all four edges before
// mipmapping so the close texture can turn and blend across larger patches.
export function sward() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const pen = canvas.getContext("2d")!;
  const rng = randomStream(639);
  pen.fillStyle = "#747474";
  pen.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4500; i++) {
    const x = rng() * 512,
      y = rng() * 512;
    const angle = Math.sin(y / 67) * 1.7 + Math.cos(x / 41) * 1.6 + rng();
    for (let j = 0; j < 6; j++) {
      const phi = angle + rng() * 1.9 - 0.95,
        length = 4 + 9 * rng();
      const dx = Math.cos(phi),
        dy = Math.sin(phi);
      const col = Math.floor(48 + 162 * rng());
      pen.fillStyle = "rgb(" + col + "," + col + "," + col + ")";
      const u = (x + 8 * rng()) % 512,
        v = (y + 8 * rng()) % 512;
      for (const sx of [u, u < 16 ? u + 512 : u - 512]) {
        if (sx < -16) continue;
        for (const sy of [v, v < 16 ? v + 512 : v - 512]) {
          if (sy < -16) continue;
          pen.beginPath();
          pen.moveTo(sx, sy);
          pen.quadraticCurveTo(
            sx + dx * length * 0.6 - dy * 2,
            sy + dy * length * 0.6 + dx * 2,
            sx + dx * length,
            sy + dy * length,
          );
          pen.lineTo(sx + dy * 1.4, sy - dx * 1.4);
          pen.fill();
        }
      }
    }
  }
  const map = new T.CanvasTexture(canvas);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 2;
  return map;
}

export function blades() {
  const pos: number[] = [],
    colour: number[] = [],
    indices: number[] = [];
  for (let j = 0; j < 9; j++) {
    const phi = j * 2.39996,
      dx = Math.cos(phi),
      dz = Math.sin(phi);
    // The sheaths converge at a crown. Narrow leaves stand taller,
    // while broad outer blades arch past the highest point.
    const broad = j % 3 === 2,
      r = 0.002 * j,
      h = 0.183 - 0.01 * j,
      reach = 0.044 + 0.016 * j,
      w = broad ? 0.012 : 0.0065,
      twist = 0.016 * Math.sin(j * 5.3);
    const k = pos.length / 3;
    function pair(
      radius: number,
      y: number,
      width: number,
      bend: number,
      tint: number[],
    ) {
      for (const d of [-1, 1]) {
        const u = d * width + twist * bend;
        pos.push(
          dx * radius - dz * u,
          y + d * width * 0.32,
          dz * radius + dx * u,
        );
        const light = d < 0 ? 0.84 : 1.12;
        colour.push(...tint.map((c) => c * light));
      }
    }
    pair(r, -0.013, w * 0.32, 0, [0.041, 0.102, 0.022]);
    pair(r + reach * 0.16, h * 0.59, w, 0.12, [0.117, 0.255, 0.041]);
    pair(
      r + reach * 0.54,
      h * 0.95,
      w * (broad ? 0.78 : 0.49),
      0.58,
      [0.248, 0.412, 0.069],
    );
    pos.push(
      dx * (r + reach) - dz * twist,
      h * (1.08 - j * 0.043),
      dz * (r + reach) + dx * twist,
    );
    colour.push(0.42, 0.57, 0.142);
    for (const l of [k, k + 2])
      indices.push(l, l + 1, l + 2, l + 1, l + 3, l + 2);
    indices.push(k + 4, k + 5, k + 6);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colour, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

type Sprig = {
  x: number;
  z: number;
  y: number;
  size: number;
  angle: number;
  tint: number;
  slopeX: number;
  slopeZ: number;
};
function seed(x: number, z: number) {
  const m = Math.imul(x, 0x1f1f1f1f) ^ Math.imul(z, 0x7f4a7c15);
  return (Math.imul(m ^ (m >>> 13), 0x45d9f3b) >>> 0) / 4294967296;
}

export function scatter(
  grid: T.PlaneGeometry,
  items: Building[],
  cx: number,
  cz: number,
) {
  const candidates: Sprig[] = [];
  const local = items.filter(
    (b) =>
      Math.max(Math.abs(cx - b.x), Math.abs(cz - b.z)) < types[b.k][1] * 2 + 16,
  );
  for (let j = -44; j <= 44; j++)
    for (let i = -44; i <= 44; i++) {
      const a = Math.floor(cx / 0.26) + i,
        b = Math.floor(cz / 0.26) + j;
      const x = (a + seed(a, b) * 0.93) * 0.26,
        z = (b + seed(a + 932, b + 51) * 0.93) * 0.26;
      if (
        Math.hypot(x - cx, z - cz) > 11 ||
        Math.max(Math.abs(x), Math.abs(z)) > 93
      )
        continue;
      const patch =
        0.5 +
        0.22 * Math.sin(x * 1.34 + Math.cos(z * 2.17)) +
        0.18 * Math.sin(0.92 * z + 0.45 * x);
      if (seed(a - 51, b + 81) > patch + 0.35) continue;
      if (
        local.some(
          (o) =>
            Math.max(Math.abs(o.x - x), Math.abs(o.z - z)) <
            (isProp(o.k) ? (o.k === 13 ? 1.62 : 0.64) : types[o.k][1] * 2) +
              0.34,
        )
      )
        continue;
      if (Math.abs(z - 51) < 0.48 || (Math.abs(x) < 2.6 && z > 48)) continue;
      const y = soilLevel(grid, x, z);
      candidates.push({
        slopeX:
          (soilLevel(grid, x + 0.12, z) - soilLevel(grid, x - 0.12, z)) / 0.24,
        slopeZ:
          (soilLevel(grid, x, z + 0.12) - soilLevel(grid, x, z - 0.12)) / 0.24,
        x,
        z,
        y,
        size: (0.36 + 0.76 * seed(a, b - 714)) * (0.44 + patch * 0.77),
        angle: seed(b - 89, a) * Math.PI * 2,
        tint: seed(a - 12, b + 51),
      });
    }
  return candidates;
}

export function pasture(scene: T.Scene, grid: T.PlaneGeometry) {
  const material = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  });
  material.onBeforeCompile = (s) => {
    s.uniforms.meadowTime = clock;
    s.vertexShader =
      "uniform float meadowTime;\n" +
      s.vertexShader
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
    vec2 root=instanceMatrix[3].xz;
    float t=max(0.,position.y);
    float breeze=sin(meadowTime*1.72+dot(root,vec2(.77,.42)));
    // Low broad leaves interspersed with narrow, upright shoots.
    float rosette=smoothstep(.63,.96,fract(sin(dot(root,vec2(14.7,35.1)))*523.74));
    transformed.y*=1.-.55*rosette;
    transformed.xz*=1.+.22*rosette;
    // Project the prevailing wind into each tuft's rotated frame.
    vec2 wind=normalize(vec2(dot(instanceMatrix[0].xz,vec2(1.,.34)),dot(instanceMatrix[2].xz,vec2(1.,.34))));
    transformed.xz+=wind*t*t*.89*breeze;
    transformed*=1.-smoothstep(6.,9.,distance(cameraPosition,instanceMatrix[3].xyz));`,
        )
        .replace(
          "#include <beginnormal_vertex>",
          "#include <beginnormal_vertex>\nobjectNormal=vec3(0.,1.,0.);",
        );
    s.fragmentShader = s.fragmentShader.replace(
      "#include <normal_fragment_begin>",
      "#include <normal_fragment_begin>\n normal=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));",
    );
  };
  const mesh = new T.InstancedMesh(blades(), material, 4500);
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.count = 0;
  scene.add(mesh);
  const point = new T.Object3D(),
    color = new T.Color(),
    sphere = new T.Sphere(new T.Vector3(), 0.34);
  const frustum = new T.Frustum(),
    projection = new T.Matrix4();
  let cx = Infinity,
    cz = Infinity,
    tufts: Sprig[] = [];
  const previous = new T.Matrix4();
  let valid = false;
  function invalidate() {
    valid = false;
    cx = Infinity;
  }
  function draw(camera: T.Camera, items: Building[]) {
    const p = camera.position;
    mesh.visible = p.y < 14 && Math.max(Math.abs(p.x), Math.abs(p.z)) < 102;
    if (!mesh.visible) return;
    if (Math.hypot(cx - p.x, cz - p.z) > 1.45) {
      cx = p.x;
      cz = p.z;
      tufts = scatter(grid, items, cx, cz);
    }
    camera.updateMatrixWorld();
    projection.multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    if (valid && projection.equals(previous)) return;
    previous.copy(projection);
    valid = true;
    frustum.setFromProjectionMatrix(projection);
    mesh.count = 0;
    for (const t of tufts) {
      sphere.center.set(t.x, t.y, t.z);
      if (
        sphere.center.distanceToSquared(p) > 81 ||
        !frustum.intersectsSphere(sphere)
      )
        continue;
      point.position.copy(sphere.center);
      point.rotation.y = t.angle;
      point.scale.setScalar(t.size);
      point.updateMatrix();
      // Shear only the horizontal axes, keeping the blades upright.
      const m = point.matrix.elements;
      m[1] = m[0] * t.slopeX + m[2] * t.slopeZ;
      m[9] = m[8] * t.slopeX + m[10] * t.slopeZ;
      mesh.setMatrixAt(mesh.count, point.matrix);
      mesh.setColorAt(
        mesh.count++,
        color.setRGB(
          0.65 + t.tint * 0.77,
          0.82 + t.tint * 0.37,
          1.12 - t.tint * 0.36,
        ),
      );
    }
    if (!mesh.count) return;
    for (const attr of [mesh.instanceMatrix, mesh.instanceColor!]) {
      attr.clearUpdateRanges();
      attr.addUpdateRange(0, mesh.count * attr.itemSize);
      attr.needsUpdate = true;
    }
  }
  return { draw, invalidate };
}
