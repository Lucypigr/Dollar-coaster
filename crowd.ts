import * as T from "three";
import { solid, batch, box, ball, drum } from "./art.ts";

// Five outfits, each with one low-detail mesh and articulated near geometry.
// Both levels use the same origin at the ground between the feet.
const shirts = [0xd04a38, 0x3663b3, 0xffbd25, 0x179789, 0xbc4c84];
const hair = [0x382025, 0x251b1c, 0xab5429, 0x70372b, 0x2a2037];
const jeans = [0x223959, 0x553a31, 0x274361, 0x373755, 0x295678];

function form(scene: T.Scene, g: T.Group, limit = 160) {
  batch(g);
  const m = new T.InstancedMesh(
    (g.children[0] as T.Mesh).geometry,
    solid,
    limit,
  );
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  m.count = 0;
  m.castShadow = true;
  m.frustumCulled = false;
  scene.add(m);
  return m;
}
function outfit(scene: T.Scene, i: number) {
  const skin = [0xffc295, 0x985836, 0xea9e6c, 0xd9875a, 0xffceaa][i];
  const shirt = shirts[i],
    pants = jeans[i],
    cut = hair[i];
  const far = new T.Group(),
    body = new T.Group(),
    arm = new T.Group(),
    thigh = new T.Group(),
    shin = new T.Group();
  drum(far, shirt, 0, 1.02, 0, 0.24, 0.65, 0.275, 7).scale.z = 0.68;
  drum(far, skin, 0, 1.52, 0, 0.18, 0.32, 0.19, 7);
  drum(far, cut, 0, 1.72, 0, 0.21, 0.14, 0.145, 7);
  for (let side of [-1, 1])
    box(far, pants, 0.109 * side, 0.38, 0, 0.16, 0.76, 0.22);
  drum(body, shirt, 0, 1.045, 0, 0.228, 0.53, 0.26, 14).scale.z = 0.67;
  ball(body, shirt, 0, 1.285, 0, 0.26, 0.096, 0.169);
  drum(body, skin, 0, 1.37, 0, 0.092, 0.16, 0.092, 10);
  ball(body, skin, 0, 1.558, 0.015, 0.181, 0.212, 0.184);
  ball(body, cut, 0, 1.674, -0.025, 0.201, 0.143, 0.202);
  ball(body, cut, 0, 1.586, -0.084, 0.19, 0.182, 0.134);
  ball(body, pants, 0, 0.774, 0, 0.224, 0.12, 0.143);
  for (const side of [-1, 1]) {
    ball(body, skin, 0.17 * side, 1.546, 0.01, 0.035, 0.058, 0.036);
    ball(body, 0x32202a, 0.062 * side, 1.551, 0.185, 0.016, 0.025, 0.012);
    ball(body, cut, 0.06 * side, 1.605, 0.18, 0.036, 0.008, 0.012);
    if (i === 0 || i === 3)
      box(body, 0x664337, 0.131 * side, 1.137, -0.123, 0.052, 0.38, 0.08);
  }
  // Knit collar, contrast hem and stitched pocket distinguish guest silhouettes.
  const lining = shirts[(i + 2) % 5];
  drum(body, lining, 0, 1.353, 0, 0.131, 0.038, 0.117, 12).scale.z = 0.91;
  drum(body, lining, 0, 0.834, 0, 0.239, 0.044, 0.237, 12).scale.z = 0.69;
  if (i % 2 === 0) {
    box(body, lining, 0.087, 1.16, 0.155, 0.096, 0.106, 0.017).rotation.y =
      0.22;
    box(body, 0xf9edd0, 0.087, 1.208, 0.165, 0.096, 0.014, 0.013).rotation.y =
      0.22;
  } else {
    for (let h of [0.98, 1.056, 1.132])
      drum(
        body,
        0xffeccc,
        0,
        h,
        0,
        0.248 + (h - 1) * 0.06,
        0.025,
        0.249 + (h - 1) * 0.06,
        14,
      ).scale.z = 0.67;
  }
  ball(body, skin, 0, 1.505, 0.194, 0.026, 0.032, 0.023);
  ball(body, 0xb76049, 0, 1.465, 0.179, 0.041, 0.008, 0.01);
  if (i === 0 || i === 3)
    ball(body, 0x9c5227, 0, 1.075, -0.193, 0.193, 0.235, 0.104);
  if (i === 1 || i === 4) {
    ball(body, shirts[(i + 1) % 5], 0, 1.747, 0, 0.218, 0.124, 0.225);
    ball(body, shirts[(i + 1) % 5], 0, 1.689, 0.156, 0.216, 0.022, 0.184);
  } else if (i === 2) ball(body, cut, 0, 1.782, -0.14, 0.113, 0.112, 0.123);
  ball(arm, shirt, 0, -0.074, 0, 0.102, 0.161, 0.098);
  drum(arm, skin, 0, -0.242, 0, 0.061, 0.207, 0.076, 9);
  ball(arm, skin, 0, -0.444, 0.047, 0.062, 0.182, 0.062).rotation.x = -0.27;
  ball(arm, skin, 0, -0.607, 0.092, 0.068, 0.091, 0.07);
  drum(thigh, pants, 0, -0.175, 0, 0.083, 0.365, 0.1, 10);
  ball(thigh, pants, 0, -0.35, 0, 0.086, 0.089, 0.086);
  drum(shin, pants, 0, -0.15, 0, 0.071, 0.305, 0.086, 10);
  ball(shin, 0xfff5d6, 0, -0.327, 0.05, 0.091, 0.084, 0.153);
  return {
    far: form(scene, far),
    body: form(scene, body),
    arm: form(scene, arm, 320),
    thigh: form(scene, thigh, 320),
    shin: form(scene, shin, 320),
  };
}

export function createCrowd(scene: T.Scene) {
  const outfits = shirts.map((_, i) => outfit(scene, i));
  const meshes = outfits.flatMap((o) => Object.values(o));
  const joint = new T.Object3D(),
    world = new T.Matrix4(),
    knee = new T.Matrix4(),
    upright = new T.Matrix4();
  function add(
    m: T.InstancedMesh,
    base: T.Matrix4,
    x: number,
    y: number,
    z: number,
    angle: number,
  ) {
    joint.position.set(x, y, z);
    joint.rotation.set(angle, 0, 0);
    joint.updateMatrix();
    world.multiplyMatrices(base, joint.matrix);
    m.setMatrixAt(m.count++, world);
  }
  return {
    reset() {
      for (const m of meshes) m.count = 0;
    },
    draw(
      actor: T.Object3D,
      index: number,
      state: string,
      time: number,
      camera: T.Vector3,
      low: boolean,
      blend = state === "ride" ? 1 : 0,
    ) {
      const o = outfits[index % 5],
        sitting = blend;
      const walk =
        state === "walk"
          ? Math.sin(time * 8.9 + index * 1.73) * (1 - blend)
          : 0;
      const near =
        actor.position.distanceToSquared(camera) < (low ? 26 : 35) ** 2;
      actor.position.y += 0.035 * Math.abs(walk);
      actor.updateMatrix();
      upright.copy(actor.matrix);
      if (sitting)
        upright.multiply(joint.matrix.makeTranslation(0, -0.78 * blend, 0));
      if (!near) {
        o.far.setMatrixAt(o.far.count++, upright);
        return;
      }
      o.body.setMatrixAt(o.body.count++, upright);
      for (const d of [-1, 1]) {
        add(
          o.arm,
          upright,
          0.276 * d,
          1.264,
          0,
          -0.94 * blend + d * walk * 0.44,
        );
        const swing = (-Math.PI / 2) * blend - d * walk * 0.52;
        add(o.thigh, upright, 0.108 * d, 0.773, 0, swing);
        knee.copy(world);
        add(
          o.shin,
          knee,
          0,
          -0.35,
          0,
          1.5 * blend + Math.max(0, -d * walk) * 0.52,
        );
      }
    },
    finish() {
      for (const m of meshes) {
        m.visible = m.count > 0;
        if (m.visible) m.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
