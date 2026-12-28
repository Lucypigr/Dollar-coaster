import { latch } from "./restraint.ts";
import { servicePose } from "./facilities.ts";
import { crossingLeg } from "./mount.ts";
import { satchel, pocket } from "./satchel.ts";
import { stairSolver, type Flight } from "./stair.ts";
import { crowdView } from "./crowd-view.ts";
import { bill, face, coiffure, knot, capCrown } from "./portrait.ts";
import {
  reach,
  grip,
  hipPivot,
  hipLift,
  shoulder,
  upperAngle,
  lowerAngle,
  upperLength,
} from "./grip.ts";
import * as T from "three";
import { solid, batch, box, ball, drum, mesh } from "./art.ts";

import { loft } from "./loft.ts";

// Five outfits, each with one low-detail mesh and articulated near geometry.
// Both levels use the same origin at the ground between the feet.
const shirts = [0xd04a38, 0x3663b3, 0xffbd25, 0x179789, 0xbc4c84];
const hair = [0x382025, 0x251b1c, 0xab5429, 0x70372b, 0x2a2037];
const jeans = [0x223959, 0x553a31, 0x274361, 0x373755, 0x295678];

function form(scene: T.Scene, g: T.Group, limit = 160) {
  batch(g, true);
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
const skinTones = [0xffc295, 0x985836, 0xea9e6c, 0xd9875a, 0xffceaa].map(
  (hex) => new T.Color(hex),
);
const cloth = (g: T.Group, c: number, rows: number[][], sides = 16) =>
  mesh(
    g,
    loft(
      rows.map(([y, r, d, z = 0]) => [0, y, r, d, Math.PI / 2, z]),
      sides,
    ),
    c,
  );

// TubeGeometry traverses each ring clockwise as seen along its tangent.
// Round the fingertip by shrinking the final ring, then close both ends.
export function fingerTube(path: T.CatmullRomCurve3, radius: number) {
  const sides = 6,
    steps = 8,
    last = steps * (sides + 1);
  const tube = new T.TubeGeometry(path, steps, radius, sides);
  const index = Array.from(tube.index.array as Uint16Array);
  const v = new T.Vector3(),
    end = path.getPointAt(1),
    position = tube.attributes.position;
  for (let j = 0; j <= sides; j++) {
    v.fromBufferAttribute(position, last + j).lerp(end, 0.52);
    position.setXYZ(last + j, v.x, v.y, v.z);
  }
  for (let j = 1; j < sides - 1; j++) {
    index.push(0, j, j + 1, last, last + j + 1, last + j);
  }
  tube.setIndex(index);
  tube.computeVertexNormals();
  return tube;
}

// All forearm surfaces are skin. Keep the tint per passenger, independent
// of clothing, so only two meshes are needed regardless of outfit count.
function hands(scene: T.Scene) {
  const skin = 0xffffff,
    lower = new T.Group();
  cloth(
    lower,
    skin,
    [
      [-0.301, 0.041, 0.034],
      [-0.269, 0.055, 0.045],
      [-0.216, 0.045, 0.043],
      [-0.125, 0.058, 0.056],
      [-0.058, 0.068, 0.064],
      [0, 0.064, 0.062],
      [0.04, 0.027, 0.033],
    ],
    12,
  );
  // The wrist points down local -Y. The curled fingers wrap around +X.
  function hand(side: number) {
    const g = lower.clone();
    const palm = ball(g, skin, 0, -reach + 0.044, 0.046, 0.062, 0.054, 0.031);
    palm.rotation.x = -0.54;
    const curl = (points: T.Vector3[], radius: number) => {
      const path = new T.CatmullRomCurve3(points);
      const tube = fingerTube(path, radius);
      mesh(g, tube, skin);
    };
    for (let j = 0; j < 4; j++) {
      const arc = Array.from({ length: 8 }, (_, i) => {
        const a = -0.7 + i * [0.411, 0.445, 0.433, 0.375][j],
          r = grip.radius + 0.013;
        return new T.Vector3(
          side * (j - 1.5) * 0.027,
          -reach - r * Math.sin(a),
          r * Math.cos(a),
        );
      });
      curl(arc, j === 3 ? 0.013 : 0.0156);
    }
    curl(
      [
        new T.Vector3(-side * 0.021, -reach + 0.086, 0.014),
        new T.Vector3(-side * 0.046, -reach + 0.067, 0.002),
        new T.Vector3(-side * 0.054, -reach + 0.051, -0.042),
        new T.Vector3(-side * 0.037, -reach + 0.013, -0.066),
      ],
      0.019,
    );
    const held=form(scene,g);
    // Fit both rendered meshes to the padded sleeve in the wrist frame.
    // Preserve the forearm length, knuckles and the closed grasp target.
    for (const geo of [held.geometry,held.geometry.userData.detail]) {
      if(!geo)continue;
      const pos=geo.attributes.position;
      for(let i=0;i<pos.count;i++){
        const y=pos.getY(i)+reach,z=pos.getZ(i),r=Math.hypot(y,z);
        if(r>=grip.radius+.002 || !r)continue;
        const scale=(grip.radius+.002)/r;
        pos.setY(i,y*scale-reach);
        pos.setZ(i,z*scale);
      }
      geo.computeVertexNormals();
    }
    return held;
  }

  // Straight index and three flexed fingers for choosing a flavour.
  // Reuse the rider elbow profile, but keep the grasping hand exclusive to rides.
  const order = lower.clone();
  cloth(
    order,
    skin,
    [
      [-0.365, 0.05, 0.021, 0.028],
      [-0.329, 0.061, 0.03, 0.022],
      [-0.281, 0.047, 0.032, 0.012],
      [-0.253, 0.043, 0.035, 0],
    ],
    12,
  );
  const digit = (points: number[][], r: number) => {
    const path = new T.CatmullRomCurve3(
      points.map(([x, y, z]) => new T.Vector3(-x, y, z)),
    );
    const tube = fingerTube(path, r);
    mesh(order, tube, skin).userData.distant = tube;
  };
  digit(
    [
      [-0.037, -0.34, 0.025],
      [-0.04, -0.395, 0.021],
      [-0.043, -0.432, 0.01],
      [-0.043, -0.457, -0.002],
    ],
    0.014,
  );
  for (let i = 0; i < 3; i++) {
    const x = i * 0.026 - 0.01;
    digit(
      [
        [x, -0.346, 0.026],
        [x, -0.381 + i * 0.006, 0.014],
        [x, -0.376 + i * 0.006, -0.019],
        [x, -0.351, -0.034],
      ],
      0.014 - i * 0.001,
    );
  }
  digit(
    [
      [-0.035, -0.292, 0.011],
      [-0.058, -0.314, -0.005],
      [-0.043, -0.345, -0.024],
      [-0.02, -0.361, -0.029],
    ],
    0.018,
  );
  const point = form(scene, order);
  point.name = "order-hand";
  const left = hand(-1),
    right = hand(1);
  left.name = "rider-left";
  right.name = "rider-right";
  for (const m of [left, right, point]) {
    m.setColorAt(0, skinTones[0]);
    m.instanceColor!.setUsage(T.DynamicDrawUsage);
  }
  return { left, right, point };
}
function outfit(scene: T.Scene, i: number) {
  const skin = skinTones[i].getHex();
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
  // Preserve the hip height at distance. A standing proxy translated to
  // a seat anchor puts both lower legs through the carriage floor.
  const resting = far.clone(),
    mounted = far.clone();
  for (const side of [-1, 1]) {
    box(far, pants, 0.109 * side, 0.38, 0, 0.16, 0.76, 0.22);
    box(resting, pants, 0.109 * side, 0.743, 0.166, 0.16, 0.165, 0.46);
    box(resting, pants, 0.109 * side, 0.571, 0.35, 0.15, 0.314, 0.16);
    box(
      mounted,
      pants,
      0.244 * side,
      0.681,
      0.087,
      0.17,
      0.391,
      0.16,
    ).rotation.z = 0.52 * side;
    box(mounted, pants, 0.332 * side, 0.374, 0.159, 0.148, 0.37, 0.16);
  }
  // Cut the shirt and sleeves as one surface per joint. Sleeve hems
  // terminate on a planar ring rather than intersecting a round cap.
  cloth(
    body,
    shirt,
    [
      [0.785, 0.213, 0.148],
      [0.802, 0.231, 0.16],
      [0.844, 0.236, 0.161],
      [0.896, 0.229, 0.153],
      [0.948, 0.235, 0.157],
      [1.18, 0.251, 0.168],
      [1.252, 0.262, 0.171],
      [1.296, 0.255, 0.16],
      [1.329, 0.215, 0.144],
      [1.35, 0.158, 0.119],
      [1.359, 0.103, 0.094],
    ],
    20,
  ).userData.woven = true;
  drum(body, skin, 0, 1.37, 0, 0.092, 0.16, 0.092, 10);
  mesh(body, face(), skin).userData.distant = face(true);
  mesh(body, coiffure(i), cut).userData.distant = coiffure(i, true);
  ball(body, pants, 0, 0.774, 0, 0.224, 0.12, 0.143);
  for (const side of [-1, 1]) {
    ball(body, skin, 0.181 * side, 1.538, 0.013, 0.035, 0.049, 0.033);
    ball(body, 0x32202a, 0.062 * side, 1.551, 0.185, 0.016, 0.025, 0.012);
    mesh(
      body,
      new T.SphereGeometry(0.005, 6, 4),
      0xfff7eb,
      0.062 * side - 0.004,
      1.56,
      0.196,
    );
    const brow = new T.QuadraticBezierCurve3(
      new T.Vector3(0.03 * side, 1.599, 0.19),
      new T.Vector3(0.064 * side, 1.62, 0.18),
      new T.Vector3(0.096 * side, 1.598, 0.165),
    );
    mesh(body, new T.TubeGeometry(brow, 5, 0.007, 5), cut);
  }
  // Knit collar, contrast hem and stitched pocket distinguish guest silhouettes.
  const lining = shirts[(i + 2) % 5];
  cloth(body, lining, [
    [1.348, 0.147, 0.123],
    [1.363, 0.128, 0.113],
    [1.377, 0.102, 0.099],
  ]);
  cloth(
    body,
    lining,
    [
      [0.802, 0.233, 0.162],
      [0.839, 0.238, 0.163],
    ],
    20,
  );
  if (i % 2 === 0) {
    pocket(body, lining);
  } else {
    for (const h of [0.98, 1.056, 1.132]) {
      const w = 0.24 + (h - 1) * 0.069;
      cloth(
        body,
        0xffeccc,
        [
          [h, w, w * 0.67],
          [h + 0.024, w + 0.00165, w * 0.67 + 0.0011],
        ],
        20,
      );
    }
  }
  ball(body, skin, 0, 1.509, 0.194, 0.021, 0.024, 0.019);
  const smile = new T.QuadraticBezierCurve3(
    new T.Vector3(-0.041, 1.474, 0.187),
    new T.Vector3(0, 1.439, 0.184),
    new T.Vector3(0.041, 1.474, 0.187),
  );
  mesh(body, new T.TubeGeometry(smile, 7, 0.006, 5), 0x713733);
  if (i === 0 || i === 3) satchel(body, i === 3);
  if (i === 1 || i === 4) {
    mesh(body, capCrown(), shirts[(i + 1) % 5]).userData.distant =
      capCrown(true);
    ball(body, lining, 0, 1.849, 0, 0.025, 0.013, 0.025).userData.nearOnly =
      true;
    mesh(body, bill(), shirts[(i + 1) % 5]).userData.distant = bill(true);
    const badge = mesh(
      body,
      new T.CircleGeometry(0.041, 20),
      0xfff1c9,
      0,
      1.745,
      0.216,
    );
    badge.rotation.x = -0.44;
    badge.userData.nearOnly = true;
    const star = new T.Shape();
    for (let j = 0; j < 10; j++) {
      const r = j % 2 ? 0.014 : 0.032,
        a = (j * Math.PI) / 5;
      if (!j) star.moveTo(0, r);
      else star.lineTo(-r * Math.sin(a), r * Math.cos(a));
    }
    star.closePath();
    const patch = mesh(
      body,
      new T.ShapeGeometry(star),
      lining,
      0,
      1.745,
      0.218,
    );
    patch.rotation.x = -0.44;
    patch.userData.nearOnly = true;
  } else if (i === 2) {
    mesh(body, knot(), cut).userData.distant = knot(true);
    const band = mesh(
      body,
      new T.TorusGeometry(0.107, 0.012, 6, 32),
      lining,
      0,
      1.733,
      -0.13,
    );
    band.rotation.x = 0.91;
    band.userData.nearOnly = true;
  }
  cloth(
    arm,
    shirt,
    [
      [-0.176, 0.087, 0.091],
      [-0.13, 0.09, 0.096],
      [-0.058, 0.093, 0.101],
      [0.005, 0.088, 0.095],
      [0.042, 0.072, 0.074],
      [0.061, 0.048, 0.046],
      [0.068, 0.013, 0.014],
    ],
    14,
  ).userData.woven = true;
  cloth(
    arm,
    lining,
    [
      [-0.185, 0.088, 0.092],
      [-0.161, 0.091, 0.096],
    ],
    14,
  );
  const upper = arm.clone();
  cloth(
    upper,
    skin,
    [
      [-0.346, 0.029, 0.032],
      [-0.318, 0.063, 0.065],
      [-0.284, 0.069, 0.071],
      [-0.218, 0.072, 0.073],
      [-0.15, 0.071, 0.076],
    ],
    12,
  );
  cloth(
    arm,
    skin,
    [
      [-0.695, 0.022, 0.024, 0.092],
      [-0.678, 0.05, 0.058, 0.092],
      [-0.622, 0.063, 0.068, 0.092],
      [-0.566, 0.051, 0.053, 0.083],
      [-0.533, 0.046, 0.049, 0.076],
      [-0.425, 0.061, 0.061, 0.046],
      [-0.373, 0.066, 0.068, 0.019],
      [-0.326, 0.064, 0.069, 0.005],
      [-0.22, 0.072, 0.073],
      [-0.151, 0.071, 0.076],
    ],
    12,
  );
  drum(thigh, pants, 0, -0.175, 0, 0.083, 0.365, 0.1, 10);
  ball(thigh, pants, 0, -0.35, 0, 0.086, 0.089, 0.086);
  cloth(
    shin,
    pants,
    [
      [-0.287, 0.068, 0.068],
      [-0.261, 0.071, 0.069],
      [-0.196, 0.075, 0.078],
      [-0.111, 0.087, 0.086],
      [-0.04, 0.081, 0.081],
      [0.008, 0.076, 0.078],
    ],
    10,
  );
  cloth(
    shin,
    0x344c66,
    [
      [-0.279, 0.073, 0.075],
      [-0.257, 0.075, 0.075],
    ],
    10,
  ).userData.nearOnly = true;
  const calf = shin.clone(),
    shoe = new T.Group();
  // Woven tongue and crossing laces sit on top of the inclined instep.
  const tongue = box(shoe, lining, 0, -0.307, 0.112, 0.072, 0.009, 0.065);
  tongue.rotation.x = 0.248;
  tongue.userData.nearOnly = true;
  for (let j = 0; j < 3; j++) {
    const lace = box(
      shoe,
      0xfff7e6,
      0,
      -0.296 - j * 0.0045,
      0.097 + j * 0.017,
      0.087,
      0.006,
      0.008,
    );
    lace.rotation.set(0.25, j % 2 ? 0.11 : -0.11, 0);
    lace.userData.nearOnly = true;
  }
  // Sole, welt and upper are separate profiles. Flat bottom is 393 mm
  // below the knee at rest, with a narrowed heel and raised toe box.
  cloth(
    shoe,
    0x25363e,
    [
      [-0.393, 0.078, 0.129, 0.051],
      [-0.385, 0.086, 0.14, 0.052],
      [-0.37, 0.088, 0.141, 0.052],
    ],
    12,
  );
  cloth(
    shoe,
    0xfff5d6,
    [
      [-0.37, 0.088, 0.141, 0.052],
      [-0.345, 0.086, 0.138, 0.052],
      [-0.32, 0.079, 0.127, 0.046],
      [-0.302, 0.076, 0.089, 0.008],
      [-0.277, 0.072, 0.078, 0.002],
    ],
    12,
  );
  cloth(
    shoe,
    lining,
    [
      [-0.293, 0.075, 0.083, 0.002],
      [-0.275, 0.076, 0.08, 0.002],
    ],
    12,
  );
  shin.add(...shoe.children.map((m) => m.clone()));
  return {
    far: form(scene, far),
    resting: form(scene, resting),
    mounted: form(scene, mounted),
    body: form(scene, body),
    arm: form(scene, arm, 320),
    upper: form(scene, upper, 320),

    thigh: form(scene, thigh, 320),
    shin: form(scene, shin, 320),
    calf: form(scene, calf, 320),
    shoe: form(scene, shoe, 320),
  };
}

export function createCrowd(scene: T.Scene) {
  const solveStairs = stairSolver();
  const rest = new T.Quaternion(),
    end = new T.Quaternion(),
    a = new T.Vector3(),
    b = new T.Vector3(),
    blended = new T.Matrix4(),
    unit = new T.Vector3(1, 1, 1);
  function blendLast(
    m: T.InstancedMesh,
    base: T.Matrix4,
    goal: T.Matrix4,
    w: number,
  ) {
    if (w >= 1) {
      m.setMatrixAt(m.count - 1, goal);
      return;
    }
    a.setFromMatrixPosition(base).lerp(b.setFromMatrixPosition(goal), w);
    rest.setFromRotationMatrix(base).slerp(end.setFromRotationMatrix(goal), w);
    m.setMatrixAt(m.count - 1, blended.compose(a, rest, unit));
  }
  // Two-link reach toward the moving sleeve. Reuse scratch space for both arms.
  const delta = new T.Vector3(), pole = new T.Vector3(), elbow = new T.Vector3();
  const xAxis = new T.Vector3(), yAxis = new T.Vector3(), zAxis = new T.Vector3();
  const arm = new T.Matrix4(), rotation = new T.Quaternion();
  function pull(upper:T.InstancedMesh, lower:T.InstancedMesh, d:number, angle:number, w:number) {
    const c=Math.cos(angle), s=Math.sin(angle), radius=latch.pivot-grip.side;
    delta.set(d*radius*(1-c), hipPivot+grip.y-hipLift-shoulder+radius*s, grip.z);
    const l2=delta.lengthSq(), projection=(upperLength**2+l2-reach**2)/(2*l2);
    pole.set(d*.6*s,-1,0);
    pole.addScaledVector(delta,-pole.dot(delta)/l2).normalize();
    elbow.copy(delta).multiplyScalar(projection)
      .addScaledVector(pole,Math.sqrt(Math.max(0,upperLength**2-projection**2*l2)));
    rotation.setFromUnitVectors(yAxis.set(0,-1,0),xAxis.copy(elbow).normalize());
    arm.makeRotationFromQuaternion(rotation).setPosition(d*grip.side,shoulder,0);
    blendLast(upper,knee,arm.premultiply(upright),w);
    yAxis.subVectors(elbow,delta).normalize();
    zAxis.crossVectors(xAxis.set(c,-d*s,0),yAxis).normalize();
    xAxis.crossVectors(yAxis,zAxis);
    arm.makeBasis(xAxis,yAxis,zAxis).setPosition(d*grip.side+elbow.x,shoulder+elbow.y,elbow.z);
    blendLast(lower,world,arm.premultiply(upright),w);
  }
  const outfits = shirts.map((_, i) => outfit(scene, i));
  for (const o of outfits) {
    o.upper.name = "rider-upper";
    o.shin.name = "lower-leg";
    o.calf.name = "stair-calf";
    o.shoe.name = "stair-shoe";
  }
  const { left, right, point } = hands(scene);
  const meshes = [
    ...outfits.flatMap((o) => Object.values(o)),
    left,
    right,
    point,
  ];
  // Use the same skeleton at street distance. Only split detailed meshes,
  // avoiding a duplicate draw for components that have no cheaper profile.
  const previousBand = new WeakMap<object, boolean>();
  const intermediate = new Map<T.InstancedMesh, T.InstancedMesh>();
  for (const m of meshes.slice()) {
    const detail = m.geometry.userData.detail;
    if (!detail || detail.index.count >= m.geometry.index.count) continue;
    const proxy = new T.InstancedMesh(detail, solid, m.instanceMatrix.count);
    proxy.castShadow = true;
    proxy.frustumCulled = false;
    proxy.name = m.name;
    proxy.instanceMatrix.setUsage(T.DynamicDrawUsage);
    if (m.instanceColor) {
      proxy.setColorAt(0, skinTones[0]);
      proxy.instanceColor!.setUsage(T.DynamicDrawUsage);
    }
    proxy.count = 0;
    scene.add(proxy);
    meshes.push(proxy);
    intermediate.set(m, proxy);
  }
  const prop = (build: (g: T.Group) => void, count = 160) => {
    const g = new T.Group();
    build(g);
    const m = form(scene, g, count);
    meshes.push(m);
    return m;
  };
  const phone = prop((g) => {
    box(g, 0x193643, 0, 0, 0, 0.183, 0.102, 0.022);
    box(g, 0x89d9cd, 0, 0, -0.012, 0.162, 0.083, 0.004);
    ball(g, 0xeabe67, 0.057, 0.017, 0.012, 0.024, 0.024, 0.009);
    ball(g, 0x113344, 0.057, 0.017, 0.02, 0.016, 0.016, 0.008);
  });
  const parcel = prop((g) => {
    box(g, 0x179b9b, 0, 0, 0, 0.23, 0.19, 0.18);
    box(g, 0xffd368, 0, 0, 0, 0.043, 0.205, 0.19);
    box(g, 0xffd368, 0, 0.04, 0, 0.24, 0.038, 0.19);
    for (const d of [-1, 1])
      ball(g, 0xffce4b, d * 0.044, 0.124, 0, 0.048, 0.033, 0.03);
  });
  const snack = prop((g) => {
    drum(g, 0xa05423, 0, 0, 0, 0.099, 0.097);
    drum(g, 0x8eb84b, 0, 0.037, 0, 0.11, 0.021);
    ball(g, 0xfeb349, 0, 0.078, 0, 0.106, 0.053, 0.106);
  });
  const cake = prop((g) => {
    drum(g, 0xffecdf, 0, 0, 0, 0.092, 0.12);
    drum(g, 0xf98b89, 0, 0.05, 0, 0.094, 0.03);
    ball(g, 0xda333e, 0, 0.09, 0, 0.032);
  });
  const cone = prop((g) => {
    drum(g, 0xc17b39, 0, 0, 0, 0.014, 0.18, 0.063, 14);
    for (let i = 1; i <= 4; i++)
      drum(g, 0xffca71, 0, -0.09 + i * 0.036, 0, 0.018 + i * 0.01, 0.009);
    ball(g, 0xff87a1, 0, 0.118, 0, 0.085, 0.081, 0.084);
    ball(g, 0xc72d44, 0.026, 0.196, 0, 0.023, 0.022, 0.023);
  });
  const cup = prop((g) => {
    drum(g, 0x21bbaa, 0, 0, 0, 0.052, 0.19, 0.069, 16);
    drum(g, 0xffeed8, 0, 0.098, 0, 0.074, 0.018);
    drum(g, 0xee583a, 0, 0.16, 0, 0.009, 0.12);
    drum(g, 0xf7bf44, 0, -0.03, 0, 0.062, 0.026);
  });
  const mouth = prop((g) =>
    ball(g, 0x652b33, 0, 1.46, 0.189, 0.049, 0.032, 0.012),
  );
  const flecks = prop(
    (g) => ball(g, 0x95b457, 0, 0, 0, 0.029, 0.048, 0.027),
    160 * 7,
  );
  const partition = crowdView(meshes);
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
    spread = 0,
  ) {
    joint.position.set(x, y, z);
    joint.rotation.set(angle, 0, spread);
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
      horse = false,
      hasGrip = false,
      rideKind = 0,
      identity?: object,
      service = 0,
      stairs?: Flight,
      stepScale = 1,
      fraction = 1,
      bin?: { x: number; z: number },
      opening = 0,
    ) {
      const o = outfits[index % 5],
        sitting = blend;
      let walk =
        state === "walk"
          ? Math.sin(time * 8.9 + index * 1.73) * (1 - blend)
          : 0;
      const guest = identity as any;
      if (
        guest?.flow &&
        !rideKind &&
        (state === "walk" || state === "queue") &&
        guest.odometer != null
      ) {
        const distance = guest.odometer - (guest.stride || 0) * (1 - fraction);
        walk =
          Math.sin(
            distance * (4.25 + 0.08 * (guest.uid % 5)) + guest.uid * 2.4,
          ) * (guest.motion || 0);
      }
      walk *= stepScale;
      if (stairs)
        walk = T.MathUtils.lerp(
          walk,
          (stairs.up ? 1 : -1) *
            Math.sin(Math.PI * stairs.q) *
            (1 - (stairs.towerRest ?? 0)),
          stairs.weight,
        );
      const distance = actor.position.distanceToSquared(camera);
      const near = distance < (low ? 26 : 35) ** 2;
      const middle =
        near &&
        distance >
          ((low ? 11 : 15) +
            (identity && previousBand.get(identity) ? 0 : 2)) **
            2;
      if (identity) previousBand.set(identity, middle);
      const part = (m: T.InstancedMesh) =>
        middle ? (intermediate.get(m) ?? m) : m;
      const seatedPitch =
        Math.PI / 2 + (rideKind === 6 ? Math.asin(0.03 / 0.35) : 0);
      // Compensate for the non-linear projection of a rotating thigh.
      if (hasGrip && !horse && blend > 0 && blend < 1) {
        actor.position.y +=
          0.35 *
          (Math.cos(seatedPitch * blend) -
            T.MathUtils.lerp(1, Math.cos(seatedPitch), blend));
      }
      actor.position.y += 0.035 * Math.abs(walk);
      const legs = stairs && near ? solveStairs(stairs, actor) : null;
      actor.updateMatrix();
      upright.copy(actor.matrix);
      if (sitting)
        upright.multiply(joint.matrix.makeTranslation(0, -hipPivot * blend, 0));
      if (!near) {
        const proxy = blend < 0.5 ? o.far : horse ? o.mounted : o.resting;
        proxy.setMatrixAt(proxy.count++, upright);
        return;
      }

      const act =
          servicePose(rideKind) === "watch" && state === "choose"
            ? "watch"
            : guest?.action,
        phase = time * 5 + (guest?.uid ?? 0),
        wave = Math.sin(phase);
      const upperBody = upright.clone();
      const heave = act === "retch" && !sitting;
      const lean = heave
        ? 0.88 + 0.11 * Math.sin(phase * 1.8)
        : act === "dizzy"
          ? 0.38
          : act === "sigh"
            ? 0.17
            : act === "talk"
              ? 0.055 + 0.055 * wave
              : act === "smile"
                ? 0.036 * wave
                : 0;
      if (lean || act === "look" || act === "watch" || act === "eager") {
        upperBody.multiply(joint.matrix.makeTranslation(0, hipPivot, 0));
        upperBody.multiply(
          joint.matrix.makeRotationX(
            act === "watch"
              ? -0.11
              : act === "eager"
                ? -0.05 + 0.04 * wave
                : lean,
          ),
        );
        if (act === "look" || act === "watch")
          upperBody.multiply(
            joint.matrix.makeRotationY(0.57 * Math.sin(phase * 0.4)),
          );
        upperBody.multiply(joint.matrix.makeTranslation(0, -hipPivot, 0));
      }
      if (
        heave ||
        act === "fear" ||
        act === "cheer" ||
        (act === "talk" && wave > 0)
      )
        add(mouth, upperBody, 0, 0, 0, 0);
      if (heave && guest.speech > 1 && guest.speech < 3) {
        for (let k = 0; k < 7; k++) {
          const t = (time * 2.3 + k / 7) % 1;
          add(
            flecks,
            upright,
            0.052 * Math.sin(phase + k),
            1.025 - 0.96 * t * t,
            0.68 + 0.32 * t,
            0.45,
          );
        }
      }
      const torso = part(o.body);
      torso.setMatrixAt(torso.count++, upperBody);
      for (const d of [-1, 1]) {
        if (
          !hasGrip &&
          (act === "photo" || (d === 1 && (act === "watch" || act === "toss")))
        ) {
          const photo = act === "photo",
            toss = act === "toss";
          const u = T.MathUtils.clamp((1.6 - guest.pause - 0.45) / 1.11, 0, 1);
          add(
            part(o.upper),
            upperBody,
            grip.side * d,
            shoulder,
            0,
            photo ? -1.15 : toss ? -0.38 - u : -1.69 + 0.09 * wave,
            -0.18 * d,
          );
          knee.copy(world);
          const hand = part(d < 0 ? left : right);
          hand.setColorAt(hand.count, skinTones[index % 5]);
          add(
            hand,
            knee,
            0,
            -upperLength,
            0,
            photo ? -1.29 : toss ? -0.85 : -0.2,
            -0.22 * d,
          );
          if (photo && d === 1) add(phone, upperBody, 0, 1.41, 0.439, 0);
          if (toss && bin && u < 1) {
            // The release point is actor-local. Land above the actual 1.34 m rim,
            // even when the guest stopped short of the reserved edge.
            const dx = bin.x - actor.position.x,
              dz = bin.z - actor.position.z;
            const cos = Math.cos(actor.rotation.y),
              sin = Math.sin(actor.rotation.y);
            add(
              cup,
              upperBody,
              0.16 * (1 - u) + (dx * cos - dz * sin) * u,
              0.91 + 0.41 * u + 3.38 * u * (1 - u),
              0.39 * (1 - u) + (dx * sin + dz * cos) * u,
              u * 2 * Math.PI,
            );
          }
        } else if (
          state === "shop" &&
          d === 1 &&
          guest?.uid &&
          (servicePose(rideKind) === "eat" || rideKind === 34) &&
          service > 0.28
        ) {
          // Bring the held cone or straw to the mouth with a bent elbow.
          const lift =
            rideKind === 34
              ? 0.19
              : T.MathUtils.smoothstep(service, 0.3, 0.52) *
                (1 - T.MathUtils.smoothstep(service, 0.76, 0.92));
          const pitch = -0.45 - lift * 0.68;
          add(part(o.upper), upperBody, grip.side, shoulder, 0, pitch, -0.12);
          knee.copy(world);
          const hand = part(right);
          hand.setColorAt(hand.count, skinTones[index % 5]);
          add(
            hand,
            knee,
            0,
            -upperLength,
            0,
            -1.02 - lift * 0.79,
            -lift * 0.44,
          );
          const drink = guest.intent === "買飲料" || rideKind === 33;
          add(
            rideKind === 34
              ? parcel
              : drink
                ? cup
                : rideKind === 32
                  ? cake
                  : rideKind >= 31
                    ? snack
                    : cone,
            upperBody,
            0.24 - lift * 0.16,
            1.0 + lift * 0.29,
            0.41 - lift * 0.125,
            -0.34 * lift,
          );
        } else if (
          !hasGrip &&
          (((act === "talk" || act === "wave") && d === 1) ||
            act === "cheer" ||
            act === "dizzy" ||
            heave)
        ) {
          const up = act === "wave" || act === "talk" || act === "cheer";
          add(
            part(o.upper),
            upperBody,
            grip.side * d,
            shoulder,
            0,
            up ? -1.45 : 0.54,
            up ? 0.53 * d : 0.16 * d,
          );
          knee.copy(world);
          const hand = part(d < 0 ? left : right);
          hand.setColorAt(hand.count, skinTones[index % 5]);
          add(
            hand,
            knee,
            0,
            -upperLength,
            0,
            up ? -1.51 + 0.2 * wave : -0.65,
            up ? 0.48 * d * wave : 0,
          );
        } else if (state === "shop" && d === -1) {
          // Pull the elbow back before lifting the fingertip past the counter lip.
          const smooth = T.MathUtils.smoothstep;
          const raised =
            smooth(service, 0.03, 0.35) * (1 - smooth(service, 0.61, 0.95));
          const select =
            smooth(service, 0.34, 0.49) * (1 - smooth(service, 0.51, 0.62));
          const elbow =
            0.53 * (smooth(service, 0, 0.23) * (1 - smooth(service, 0.77, 1))) -
            0.23 * select;
          add(part(o.upper), upright, -grip.side, shoulder, 0, elbow);
          knee.copy(world);
          const forearm = part(point);
          forearm.setColorAt(forearm.count, skinTones[index % 5]);
          add(
            forearm,
            knee,
            0,
            -upperLength,
            0,
            -0.11 - 1.92 * raised + 0.23 * select - elbow,
          );
        } else if (hasGrip && blend > 0) {
          const swing = d * walk * 0.44;
          add(
            part(o.upper),
            upright,
            grip.side * d,
            shoulder,
            0,
            swing + upperAngle * blend,
          );
          knee.copy(world);
          const forearm = part(d < 0 ? left : right);
          forearm.setColorAt(forearm.count, skinTones[index % 5]);
          add(
            forearm,
            knee,
            0,
            -upperLength,
            0,
            -0.22 * (1 - blend) +
              (lowerAngle - upperAngle) * blend -
              (horse && d > 0
                ? 1.06 *
                  Math.min(1, blend / 0.19) *
                  (1 - T.MathUtils.smoothstep(blend, 0.62, 0.91))
                : 0),
          );
          if (opening && blend > .55)
            pull(part(o.upper),forearm,d,opening,T.MathUtils.smoothstep(blend,.55,1));
        } else
          add(
            part(o.arm),
            upperBody,
            0.258 * d,
            1.264,
            0,
            (horse ? -0.56 : -0.94) * blend + d * walk * 0.44,
          );
        const crossing =
          horse && blend > 0 && blend < 1 ? crossingLeg(blend, d) : null;
        const swing =
          crossing?.pitch ??
          (horse ? -0.66 : -seatedPitch) * blend - d * walk * 0.52;
        const thigh = part(o.thigh),
          shin = part(legs ? o.calf : o.shin);
        const pose = legs?.[d < 0 ? 0 : 1];
        add(
          thigh,
          upright,
          (0.108 + (horse ? 0.044 * blend : 0)) * d,
          0.773,
          0,
          swing,
          crossing?.spread ?? (horse ? 0.62 * d * blend : 0),
        );
        knee.copy(world);
        if (pose) blendLast(thigh, world, pose.thigh, stairs!.weight);
        add(
          shin,
          knee,
          0,
          -0.35,
          0,
          crossing?.bend ??
            (horse ? 0.74 : seatedPitch) * blend +
              Math.max(0, -d * walk) * 0.52,
          crossing?.roll ?? (horse ? -0.62 * d * blend : 0),
        );
        if (pose) {
          blendLast(shin, world, pose.calf, stairs!.weight);
          const shoe = part(o.shoe);
          shoe.count++;
          blendLast(shoe, world, pose.shoe, stairs!.weight);
        }
      }
    },
    finish(camera?: T.Camera) {
      partition(camera);
      for (const m of meshes) {
        m.visible = m.count > 0;
        if (m.visible) {
          m.instanceMatrix.needsUpdate = true;
          if (m.instanceColor) m.instanceColor.needsUpdate = true;
        }
      }
    },
  };
}
