import * as T from "three";
import { clock, randomStream } from "./finishes.ts";
import { mapleFork, mapleHeight } from "./maple.ts";
import type { Building } from "./sim.ts";

const V = T.Vector3,
  up = new V(0, 1, 0);
export function branchlets() {
  const rng = randomStream(806),
    p: number[] = [],
    c: number[] = [],
    uv: number[] = [],
    idx: number[] = [],
    flex: number[] = [];
  const stem = new T.Color(0x614733);
  function vertex(pt: T.Vector3, color: T.Color, f: number, x = 0, z = -1) {
    p.push(...pt.toArray());
    c.push(...color.toArray());
    flex.push(f);
    uv.push(x, z);
    return flex.length - 1;
  }
  function tip(a: T.Vector3, b: T.Vector3, r: number) {
    const dir = b.clone().sub(a).normalize(),
      side = dir.clone().cross(up).normalize(),
      axis = dir.clone().cross(side);
    const first = flex.length;
    for (const [j, pt] of [a, b].entries()) {
      for (let k = 0; k < 3; k++) {
        const angle = (k * Math.PI * 2) / 3,
          w = r * (j ? 0.63 : 1);
        vertex(
          pt
            .clone()
            .addScaledVector(side, w * Math.cos(angle))
            .addScaledVector(axis, w * Math.sin(angle)),
          stem,
          pt.lengthSq(),
        );
        if (j) {
          const u = first + k,
            v = first + ((k + 1) % 3);
          idx.push(u, v, v + 3, u, v + 3, u + 3);
        }
      }
    }
  }
  // Lobes fold along a raised midrib. Each leaf sprouts directly from a twig.
  function leaf(
    origin: T.Vector3,
    az: number,
    lift: number,
    size: number,
    weight: number,
  ) {
    const along = new V(Math.sin(az), lift, Math.cos(az)).normalize(),
      across = new V(
        Math.cos(az),
        rng() * 0.93 - 0.46,
        -Math.sin(az),
      ).normalize();
    const shade = new T.Color().setHSL(
      0.204 + rng() * 0.063,
      0.43 + rng() * 0.29,
      0.28 + 0.23 * rng(),
    );
    function point(x: number, z: number, y: number, value: number) {
      const v = origin
        .clone()
        .addScaledVector(along, size * z)
        .addScaledVector(across, size * x);
      v.y += size * y;
      return vertex(
        v,
        shade.clone().multiplyScalar(value),
        weight + z * 0.5,
        x,
        z,
      );
    }
    const mid = point(0, 0.41, 0.095, 1.17);
    const edge = [
      [0, 0],
      [-0.38, 0.16],
      [-0.24, 0.32],
      [-0.51, 0.6],
      [-0.21, 0.56],
      [-0.22, 0.8],
      [-0.104, 0.73],
      [0, 1],
      [0.104, 0.73],
      [0.22, 0.8],
      [0.21, 0.56],
      [0.51, 0.6],
      [0.24, 0.32],
      [0.38, 0.16],
    ];
    edge.forEach(([x, z], j) => {
      point(
        x,
        z,
        -z * z * 0.14 + 0.033 * Math.sin(j * 2.2),
        0.69 + z * 0.44 + x * 0.29,
      );
      idx.push(mid, mid + j + 1, mid + 1 + ((j + 1) % edge.length));
    });
  }
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4,
      len = 0.62 + rng() * 0.28,
      lift = i === 0 ? 0.67 : rng() * 1.24 - 0.57;
    const A = new V(),
      B = new V(
        Math.sin(a) * 0.4,
        len * lift * 0.57 + 0.11,
        0.24 + 0.31 * Math.cos(a),
      ),
      C = new V(
        Math.sin(a + 0.21) * len,
        len * lift,
        0.37 + len * Math.cos(a + 0.21),
      );
    tip(A, B, 0.019);
    tip(B, C, 0.012);
    for (let j = 0; j < 10; j++) {
      const t = (j + 0.65) / 10;
      const v =
        t < 0.5 ? A.clone().lerp(B, t * 2) : B.clone().lerp(C, t * 2 - 1);
      leaf(
        v,
        a + (j % 2 ? 1 : -1) * (0.44 + rng() * 0.95),
        rng() * 0.86 - 0.51,
        0.16 + rng() * 0.11,
        t < 0.5
          ? 2 * t * B.lengthSq()
          : T.MathUtils.lerp(B.lengthSq(), C.lengthSq(), 2 * t - 1),
      );
    }
  }
  const g = new T.BufferGeometry();
  g.setIndex(idx);
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
  g.setAttribute("flex", new T.Float32BufferAttribute(flex, 1));
  g.computeVertexNormals();
  g.computeBoundingSphere();
  g.boundingSphere!.radius += 0.18;
  return g;
}

const eye = { value: new V() };
const motion = `
  vec3 branch=instanceMatrix[3].xyz;
  float gust=windTime*1.56+dot(branch.xz,vec2(.77,.42));
  float bend=sin(gust)+.28*sin(2.74*gust+branch.y);
  transformed.xz+=flex*.026*bend*normalize(vec2(dot(instanceMatrix[0].xz,vec2(1.,.34)),dot(instanceMatrix[2].xz,vec2(1.,.34))));
  transformed.y+=flex*.013*sin(4.*windTime+branch.z*2.+branch.x);
  transformed*=1.-smoothstep(6.5,11.,distance(branch,eyePosition));
`;
function deform(material: T.Material) {
  material.onBeforeCompile = (s) => {
    if (material === leafMaterial) {
      s.vertexShader =
        "varying vec2 leafCoord;\n" +
        s.vertexShader.replace(
          "#include <uv_vertex>",
          "#include <uv_vertex>\nleafCoord=uv;",
        );
      s.fragmentShader =
        "varying vec2 leafCoord;\n" +
        s.fragmentShader
          .replace(
            "#include <color_fragment>",
            `#include <color_fragment>
      vec2 q=vec2(abs(leafCoord.x),leafCoord.y);
      float w=max(.004,fwidth(q.y));
      float d=min(q.x, min(abs(q.x*.89+.17-q.y),abs(q.x*1.66+.22-q.y)));
      float veins=(1.-smoothstep(.006,.013+w,d))*.022/(.022+w);
      if(q.y>=0.)diffuseColor.rgb*=vec3(1.+veins*.98,.94+veins*.69,.82+veins*.46);
      `,
          )
          .replace(
            "#include <opaque_fragment>",
            `
      #if NUM_DIR_LIGHTS > 0
        // A small transmitted component filtered by the leaf pigment.
        float skyLight=max(dot(-normal,directionalLights[0].direction),0.);
        if(leafCoord.y>=0.)outgoingLight+=diffuseColor.rgb*directionalLights[0].color*vec3(.11,.14,.052)*(.14+.86*skyLight);
      #endif
      #include <opaque_fragment>`,
          );
    }
    s.uniforms.windTime = clock;
    s.uniforms.eyePosition = eye;
    s.vertexShader =
      "uniform float windTime;uniform vec3 eyePosition;attribute float flex;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n" + motion,
      );
  };
}
const leafMaterial = new T.MeshLambertMaterial({
  side: T.DoubleSide,
  vertexColors: true,
});
const depth = new T.MeshDepthMaterial({
  depthPacking: T.RGBADepthPacking,
  side: T.DoubleSide,
});
deform(leafMaterial);
deform(depth);

export function canopyDetails(trees: Building[]) {
  const rows: { m: T.Matrix4; color: T.Color; origin: T.Vector3 }[] = [];
  const mesh = new T.InstancedMesh(
    branchlets(),
    leafMaterial,
    18 * trees.length,
  );
  mesh.name = "Maple branchlets";
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.customDepthMaterial = depth;
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  for (const b of trees) {
    const rng = randomStream(902 + b.id * 127),
      autumn = rng() < 0.16;
    for (let i = 0; i < 9; i++) {
      const { tip, side } = mapleFork(i);
      for (const anchor of [tip, side]) {
        const o = new T.Object3D();
        o.position.copy(anchor);
        o.position.y *= mapleHeight(b.h);
        o.position.applyAxisAngle(up, b.a).add(new V(b.x, 0, b.z));
        o.rotation.y =
          b.a + Math.atan2(anchor.x, anchor.z) + rng() * 0.63 - 0.315;
        o.scale.setScalar(0.89 + rng() * 0.19);
        o.updateMatrix();
        rows.push({
          m: o.matrix,
          color: autumn
            ? new T.Color(2.4, 0.53, 0.21)
            : new T.Color(0.81 + 0.032 * i, 0.88 + 0.024 * i, 0.82),
          origin: o.position,
        });
      }
    }
  }
  const previous = new Set<number>();
  function update(camera: T.Vector3) {
    eye.value.copy(camera);
    const visible: number[] = [];
    if (camera.y < 20)
      rows.forEach((r, i) => {
        if (camera.distanceToSquared(r.origin) < 121) visible.push(i);
      });
    mesh.visible = visible.length > 0;
    mesh.count = visible.length;
    if (
      previous.size === visible.length &&
      visible.every((i) => previous.has(i))
    )
      return;
    previous.clear();
    visible.forEach((i, n) => {
      previous.add(i);
      mesh.setMatrixAt(n, rows[i].m);
      mesh.setColorAt(n, rows[i].color);
    });
    if (mesh.count)
      for (const a of [mesh.instanceMatrix, mesh.instanceColor!]) {
        a.clearUpdateRanges();
        a.addUpdateRange(0, a.itemSize * mesh.count);
        a.needsUpdate = true;
      }
  }
  mesh.userData.update = update;
  update(eye.value);
  return mesh;
}
