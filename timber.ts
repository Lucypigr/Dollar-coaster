import * as T from "three";
import { randomStream } from "./finishes.ts";

// One quadrant each for fissured bark, needle sprays, leaves and ground ferns.
function paint() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const c = canvas.getContext("2d")!,
    rand = randomStream(5174);
  c.fillStyle = "#8b735a";
  c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2700; i++) {
    const x = 6 + rand() * 500,
      y = rand() * 512;
    c.fillStyle = ["#594531", "#b29776", "#6a553d", "#958065"][i % 4];
    c.fillRect(x, y, 1 + rand() * 6, rand() * Math.min(87, 512 - y));
  }
  for (let row = 1; row < 4; row++) {
    c.save();
    c.translate((row % 2) * 512, row > 1 ? 512 : 0);
    c.beginPath();
    c.rect(4, 4, 504, 504);
    c.clip();
    const stroke = (x, y, u, v, w, color) => {
      c.strokeStyle = color;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(u, v);
      c.stroke();
    };
    const fir = row === 1,
      fern = row === 3;
    // Separate needles into irregular lateral sprays. Keep gaps between
    // shoots wide enough to survive the first few mip levels.
    stroke(256, 509, 256, 19, fir ? 8 : 5, fern ? "#64863b" : "#7b6841");
    const pairs = fir ? 8 : fern ? 12 : 8;
    for (let j = 0; j < pairs; j++)
      for (let side of [-1, 1]) {
        const t = (j + 0.45 * rand()) / pairs;
        const y = 473 - t * 399,
          span =
            (0.66 + rand() * 0.33) *
            (fir
              ? 207 * (1 - 0.74 * t)
              : fern
                ? 143 * Math.sin(0.7 + t * 2.26)
                : 171 * Math.sin(0.94 + t * 1.99));
        const x = 256 + side * span,
          v = y - span * (0.31 + rand() * 0.42) - 24;
        stroke(256, y, x, v, fir ? 5 : 4, fern ? "#679448" : "#6a7034");
        const leaves = fir ? 19 : fern ? 9 : 5;
        for (let i = 0; i < leaves; i++) {
          const q = (i + rand() * 0.6) / leaves,
            u = 256 + (x - 256) * q,
            b = y + (v - y) * q;
          const light = 30 + t * 10 + q * 9 + rand() * 16;
          const hue = (fir ? 126 : fern ? 106 : 103) - q * 13 - rand() * 13;
          const ink =
            "hsl(" + Math.round(hue) + ",37%," + Math.round(light) + "%)";
          if (fir) {
            for (let k = 0; k < 3; k++) {
              const dx = side * (8 + rand() * 29),
                dy = rand() * 46 - 29;
              stroke(u, b, u + dx, b + dy, 4 + rand() * 3, ink);
              stroke(
                u + dx,
                b + dy,
                u + dx + side * 6,
                b + dy - 5,
                2,
                "#91ae61",
              );
            }
          } else {
            const rad = fern ? 8 + rand() * 5 : 13 + rand() * 10;
            const sign = i % 2 ? 1 : -1;
            c.save();
            c.translate(u, b);
            c.rotate(side * (1.22 + sign * (0.41 + rand() * 0.53)));
            c.fillStyle = ink;
            c.beginPath();
            c.moveTo(0, 0);
            c.bezierCurveTo(
              -rad,
              -rad * 0.34,
              -rad,
              -rad * 1.6,
              0,
              -rad * 2.46,
            );
            c.bezierCurveTo(rad, -rad * 1.6, rad, -rad * 0.4, 0, 0);
            c.fill();
            stroke(0, 0, 0, -rad * 1.86, 1.6, "#a2b970");
            c.restore();
          }
        }
      }
    c.restore();
  }
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

export function timberModel(fir: boolean) {
  const pos: number[] = [],
    uv: number[] = [],
    faces: number[] = [],
    colors: number[] = [];
  const rng = randomStream(fir ? 647 : 401),
    tau = Math.PI * 2;
  const V = T.Vector3;
  const radial = (a: number, r: number, h: number) =>
    new V(Math.sin(a) * r, h, Math.cos(a) * r);
  function point(
    p: T.Vector3,
    tile: number,
    x: number,
    y: number,
    value: number,
  ) {
    pos.push(...p.toArray());
    uv.push(
      ((tile % 2) + 0.012 + 0.976 * x) / 2,
      ((tile < 2 ? 1 : 0) + 0.012 + 0.976 * y) / 2,
    );
    colors.push(value, value, value);
  }
  // Orthonormal rings give each fork a tapered, continuous bark surface.
  function limb(path: T.Vector3[], radii: number[], steps: number) {
    const start = pos.length / 3;
    const direction = path.at(-1)!.clone().sub(path[0]).normalize();
    const tangent = direction
      .clone()
      .cross(Math.abs(direction.x) > 0.93 ? new V(0, 1, 0) : new V(1, 0, 0))
      .normalize();
    const bitangent = direction.clone().cross(tangent);
    for (let j = 0; j < path.length; j++) {
      for (let k = 0; k <= steps; k++) {
        const angle = (k * tau) / steps,
          r = radii[j] * (1 + 0.108 * Math.sin(angle * 3 + j * 0.33));
        point(
          path[j]
            .clone()
            .addScaledVector(tangent, r * Math.cos(angle))
            .addScaledVector(bitangent, r * Math.sin(angle)),
          0,
          k / steps,
          j / (path.length - 1),
          0.96 + 0.44 * Math.sin(angle * 2 + 0.3) ** 2,
        );
        if (j && k) {
          const d = start + j * (steps + 1) + k,
            a = d - steps - 2;
          faces.push(a, a + 1, d, a, d, d - 1);
        }
      }
    }
  }
  function fan(
    base: T.Vector3,
    tip: T.Vector3,
    span: T.Vector3,
    tile: number,
    value: number,
  ) {
    const i = pos.length / 3;
    for (const [p, y] of [
      [base, 0],
      [tip, 1],
    ] as const)
      for (const s of [-1, 1])
        point(
          p.clone().addScaledVector(span, s),
          tile,
          (s + 1) / 2,
          y,
          value * (0.66 + 0.34 * y),
        );
    faces.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
  }
  const axis = (t: number) => new V(0.012 * Math.sin(t * 7), t, 0.018 * t * t);
  const top = fir ? 0.97 : 0.71;
  limb(
    [axis(-0.009), axis(0.031), axis(0.13), axis(0.32), axis(0.54), axis(top)],
    [0.038, 0.026, 0.019, 0.016, 0.014, 0.004],
    10,
  );
  for (let j = 0; j < 8; j++) {
    const a = (tau * j) / 8 + rng() * 0.3;
    limb(
      [
        axis(0.036 + rng() * 0.051),
        radial(a, 0.038, 0.016),
        radial(a + 0.23, 0.053 + rng() * 0.029, -0.009),
      ],
      [0.012, 0.008, 0.003],
      5,
    );
    for (let k = 0; k < 4; k++) {
      const base = radial(a + 0.46, 0.068 + 0.018 * Math.sin(j * 5), -0.002);
      const b = a + k * 2.4 + rng() * 0.36,
        height = 0.023 + rng() * 0.025;
      const reach = 0.018 + rng() * 0.019;
      fan(
        base,
        base.clone().add(radial(b, reach, height * (0.7 + rng() * 0.38))),
        radial(b + Math.PI / 2, 0.028, 0.004),
        3,
        1.18 + rng() * 0.61,
      );
    }
  }
  const count = fir ? 56 : 19;
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996 + rng() * 0.35,
      t = i / count;
    const h = fir ? 0.166 + t * 0.79 : 0.31 + 0.36 * t;
    const len =
      (fir ? 0.317 * (1 - t) ** 0.74 : 0.275 * (1 - 0.38 * t)) *
      (0.71 + 0.31 * rng());
    const cross = radial(a + Math.PI / 2, 1, 0);
    const start = axis(h);
    const rise = fir ? -0.24 * len : 0.24 + 0.067 * rng();
    const joint = start.clone().add(radial(a, len * 0.47, rise * 0.61));
    const tip = start.clone().add(radial(a, len, rise));
    limb(
      [start, joint, tip],
      fir ? [0.006, 0.004, 0.001] : [0.012, 0.007, 0.002],
      4,
    );
    if (fir) {
      for (let j = 0; j < 7; j++) {
        const f = 0.21 + j * 0.127;
        const root = start.clone().lerp(tip, f);
        const extent = (0.053 + 0.051 * (1 - t)) * (1 - 0.48 * f);
        const end = root
          .clone()
          .add(
            radial(
              a + (j % 2 ? 1 : -1) * (0.41 + rng() * 0.88),
              extent,
              0.014 - rng() * extent * 0.58,
            ),
          );
        fan(
          root,
          end,
          cross
            .clone()
            .multiplyScalar(extent * 0.55)
            .setY((rng() - 0.4) * extent),
          1,
          0.84 + 0.47 * t + rng() * 0.31,
        );
      }
    } else {
      for (let j = 0; j < 3; j++) {
        const b = a + j * 2.4,
          anchor = j === 0 ? joint : tip;
        const shoot = anchor.clone().add(radial(b, 0.054, 0.062));
        limb([anchor, shoot], [0.005, 0.001], 3);
        for (let k = 0; k < 6; k++) {
          const theta = b + k * 2.4;
          const end = shoot
            .clone()
            .add(radial(theta, 0.111, 0.028 + rng() * 0.109));
          fan(
            shoot.clone().lerp(anchor, 0.5),
            end,
            radial(theta + Math.PI / 2, 0.085, rng() * 0.073 - 0.037),
            2,
            0.91 + 0.33 * t + rng() * 0.32,
          );
        }
      }
    }
  }
  const g = new T.BufferGeometry();
  for (const [key, a, n] of [
    ["position", pos, 3],
    ["color", colors, 3],
    ["uv", uv, 2],
  ] as const)
    g.setAttribute(key, new T.Float32BufferAttribute(a, n));
  g.setIndex(faces);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

export function detailWeight(dist: number, eyeY: number) {
  return (
    (1 - T.MathUtils.smoothstep(dist, 14, 22)) *
    (1 - T.MathUtils.smoothstep(eyeY, 3, 7))
  );
}
// Share the same screen-door threshold between the near and distant passes.
export function treeFade(
  shader: any,
  near: boolean,
  eye?: T.Vector3,
  coverage = false,
) {
  if (near) shader.uniforms.timberEye = { value: eye };
  shader.vertexShader =
    (near ? "uniform vec3 timberEye;\n" : "") +
    "varying float woodWeight;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
 vec3 groveEye=${near ? "timberEye" : "cameraPosition"};
 float rangeXZ=length(groveEye.xz-instanceMatrix[3].xz);
 woodWeight=(1.-smoothstep(14.,22.,rangeXZ))*(1.-smoothstep(3.,7.,groveEye.y));
 ${near ? "" : "if(abs(instanceMatrix[3].y+.32)>.000001)woodWeight=0.;"}`,
    );
  // Fully replaced silhouettes have no visible fragments. Clip them before
  // the atlas lookup and discard stage on tile-based renderers.
  if (!near)
    shader.vertexShader = shader.vertexShader.replace(
      "#include <project_vertex>",
      `#include <project_vertex>
   if(woodWeight>=1.)gl_Position=vec4(2.,2.,2.,1.);`,
    );
  if (coverage) {
    // Stagger the two masks. At least one representation always covers
    // every sample where its atlas is opaque. Shadow maps use the old gate.
    shader.fragmentShader =
      "varying float woodWeight;\n" +
      shader.fragmentShader.replace(
        "#include <alphatest_fragment>",
        `
    if(diffuseColor.a<alphaTest) discard;
    diffuseColor.a=${near ? "smoothstep(0.,.65,woodWeight)" : "1.-smoothstep(.65,1.,woodWeight)"};
    if(diffuseColor.a<=0.)discard;`,
      );
    return;
  }
  shader.fragmentShader =
    "varying float woodWeight;\n" +
    shader.fragmentShader.replace(
      "#include <alphatest_fragment>",
      `#include <alphatest_fragment>
 float woodGate=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
 if(woodWeight ${near ? "<=" : ">"} woodGate)discard;`,
    );
}
// Alpha selects the covered MSAA samples. Preserve the opaque canvas alpha
// separately, otherwise a browser may composite pale silhouettes over the page.
export function sampleMask(coverage: boolean): T.MaterialParameters {
  return coverage
    ? {
        alphaToCoverage: true,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.ZeroFactor,
        blendSrcAlpha: T.ZeroFactor,
        blendDstAlpha: T.OneFactor,
      }
    : {};
}
let atlas: T.Texture;
export function timberBatch(
  scene: T.Scene,
  fir: boolean,
  poses: T.Matrix4[],
  tints: T.Color[],
  coverage: boolean,
) {
  const eye = new T.Vector3();
  atlas ??= paint();
  const material = new T.MeshLambertMaterial({
    vertexColors: true,
    ...sampleMask(coverage),
    map: atlas,
    alphaTest: 0.43,
    side: T.DoubleSide,
  });
  const depth = new T.MeshDepthMaterial({
    map: atlas,
    alphaTest: 0.43,
    depthPacking: T.RGBADepthPacking,
    side: T.DoubleSide,
  });
  depth.onBeforeCompile = (s) => treeFade(s, true, eye);
  material.onBeforeCompile = (s) => {
    treeFade(s, true, eye, coverage);
    // The frond planes represent many individual needles. Bias their
    // normals toward the sky while retaining bark normals and sun shadows.
    s.fragmentShader = s.fragmentShader.replace(
      "#include <normal_fragment_begin>",
      `#include <normal_fragment_begin>
    if(vMapUv.x>.5 || vMapUv.y<.5) normal=normalize(normal*.42+mat3(viewMatrix)*vec3(0.,1.,0.));`,
    );
  };
  const m = new T.InstancedMesh(timberModel(fir), material, poses.length);
  m.customDepthMaterial = depth;
  m.name = "Coastal timber";
  m.renderOrder = -1;
  m.frustumCulled = false;
  m.castShadow = true;
  m.receiveShadow = true;
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(m);
  const select = timberSelection(m, poses, tints);
  return (camera: T.Vector3, clip: T.Matrix4, frustum: T.Frustum) => {
    // Fade in both passes follows the eye even when the instance list is unchanged.
    eye.copy(camera);
    select(camera, clip, frustum);
  };
}

// Fixed, rigid coastal trees only. Wind-deformed editable trees use screenBatch.
export function timberSelection(
  mesh: T.InstancedMesh,
  poses: T.Matrix4[],
  tints: T.Color[],
) {
  const box = mesh.geometry;
  if (!box.boundingBox) box.computeBoundingBox();
  const half = box.boundingBox!.getSize(new T.Vector3()).multiplyScalar(0.5);
  const centers = poses.map((m) =>
    box.boundingBox!.getCenter(new T.Vector3()).applyMatrix4(m),
  );
  const previous = new T.Matrix4().multiplyScalar(0);
  const order = new Int32Array(poses.length).fill(-1);
  const visible = new Int32Array(poses.length),
    hidden = new Int32Array(poses.length);
  let shown = 0,
    total = 0;
  mesh.onBeforeRender = () => {
    mesh.count = shown;
  };
  mesh.onAfterRender = () => {
    mesh.count = total;
  };
  function intersects(i: number, frustum: T.Frustum) {
    // Project all three transformed half-axes onto each plane normal.
    const e = poses[i].elements;
    for (const p of frustum.planes) {
      const { x, y, z } = p.normal;
      const reach =
        half.x * Math.abs(x * e[0] + y * e[1] + z * e[2]) +
        half.y * Math.abs(x * e[4] + y * e[5] + z * e[6]) +
        half.z * Math.abs(x * e[8] + y * e[9] + z * e[10]);
      if (p.distanceToPoint(centers[i]) + reach < -0.002) return false;
    }
    return true;
  }
  return (eye: T.Vector3, clip: T.Matrix4, frustum: T.Frustum) => {
    if (clip.equals(previous)) return;
    previous.copy(clip);
    shown = 0;
    let outside = 0;
    if (eye.y < 7)
      for (let i = 0; i < poses.length; i++) {
        const e = poses[i].elements;
        if ((e[12] - eye.x) ** 2 + (e[14] - eye.z) ** 2 >= 22 ** 2) continue;
        if (intersects(i, frustum)) visible[shown++] = i;
        else hidden[outside++] = i;
      }
    mesh.count = total = shown + outside;
    mesh.visible = total > 0;
    // Keep offscreen casters after the color pass prefix. Slots beyond total
    // still contain valid immutable poses when the camera returns.
    let start = total,
      end = -1;
    for (let dst = 0; dst < total; dst++) {
      const id = dst < shown ? visible[dst] : hidden[dst - shown];
      if (order[dst] === id) continue;
      order[dst] = id;
      start = Math.min(start, dst);
      end = dst;
      mesh.setMatrixAt(dst, poses[id]);
      mesh.setColorAt(dst, tints[id]);
    }
    if (end < start) return;
    for (const a of [mesh.instanceMatrix, mesh.instanceColor!]) {
      a.clearUpdateRanges();
      a.addUpdateRange(start * a.itemSize, (end - start + 1) * a.itemSize);
      a.needsUpdate = true;
    }
  };
}
