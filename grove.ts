import * as T from "three";
import { randomStream } from "./finishes.ts";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// A cutout cluster is drawn once. Separate angled branches share it rather
// than making a transparent material and sorting each leaf in the park.
function spray() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 384;
  const c = canvas.getContext("2d"),
    rng = randomStream(47);
  function twig(x, y, angle, len, order) {
    const u = x + Math.sin(angle) * len,
      v = y - Math.cos(angle) * len;
    c.strokeStyle = "#665536";
    c.lineWidth = order * 1.2 + 1;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.stroke();
    if (order > 0) {
      for (let i = -1; i <= 1; i++)
        twig(
          u,
          v,
          angle + i * 0.72 + rng() * 0.58 - 0.29,
          len * (0.58 + 0.26 * rng()),
          order - 1,
        );
    } else {
      for (let i = 0; i < 23; i++) {
        const a = rng() * Math.PI * 2,
          rad = Math.sqrt(rng()) * 32;
        const X = u + Math.sin(a) * rad,
          Y = v + Math.cos(a) * rad;
        c.save();
        c.translate(X, Y);
        c.rotate(a);
        const t = 44 + Math.floor(rng() * 34 - Y * 0.095);
        c.fillStyle = "hsl(76,26%," + t + "%)";
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(-11, -10, 0, -23);
        c.quadraticCurveTo(10, -10, 0, 0);
        c.fill();
        c.restore();
      }
    }
  }
  twig(192, 375, -0.03, 86, 4);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const mat = new T.MeshStandardMaterial({
    map,
    alphaTest: 0.38,
    side: T.DoubleSide,
    roughness: 0.97,
  });
  mat.shadowSide = T.DoubleSide;
  return mat;
}
const leaves = spray();
// The outer ridge is outside the build and walk bounds. Paint two distinct
// tree profiles at load time and face their primary axes towards the midway.
function ridge(forest, scene, evergreen) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const c = canvas.getContext("2d"),
    rng = randomStream(evergreen ? 881 : 702);
  c.strokeStyle = "#452f23";
  c.lineCap = "round";
  function stroke(x, y, dx, dy, r) {
    c.lineWidth = r;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(dx, dy);
    c.stroke();
  }
  for (let i = 0; i < 8; i++)
    stroke(256, 632 - 71 * i, 256, 561 - 71 * i, 21 - i * 2);
  for (let i = 0; i < 115; i++) {
    const t = i / 115,
      a = i * 2.4;
    const rad = evergreen
      ? (215 - 177 * t) * (0.62 + 0.38 * rng())
      : (124 + 70 * Math.sin(Math.PI * t) - 91 * t ** 6) *
        (0.55 + 0.45 * rng());
    const start = evergreen ? 510 - 445 * t : 441 - t * 302;
    const bx = 256 + Math.cos(a) * rad,
      by = start + (evergreen ? 24 : -73) + rng() * 24;
    stroke(256, start, bx, by, Math.max(1, 6 - 4 * t));
    for (let j = 0; j < 8; j++) {
      const px = evergreen ? bx + ((256 - bx) * j) / 9 : bx + rng() * 65 - 33;
      const py = evergreen ? by - (24 * j) / 8 : by + rng() * 74 - 37;
      const hue = (evergreen ? 149 : 108) - t * 22 + rng() * 16;
      const light = 23 + 19 * t + rng() * 6 - 4 * Math.sin(a);
      for (let k = 0; k < 17; k++) {
        const dx = rng() * 54 - 27,
          dy = rng() * 52 - 26;
        c.fillStyle =
          "hsl(" + hue + ",39%," + (light - dy * 0.24 + rng() * 8) + "%)";
        c.beginPath();
        c.ellipse(
          px + dx,
          py + dy,
          evergreen ? 5 : 10,
          evergreen ? 17 : 12,
          Math.cos(a) * 0.85,
          0,
          Math.PI * 2,
        );
        c.fill();
      }
    }
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const material = new T.MeshLambertMaterial({
    map,
    alphaTest: 0.42,
    side: T.DoubleSide,
  });
  material.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <normal_fragment_begin>",
      "#include <normal_fragment_begin>\n normal=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));",
    );
  };
  const geo = new T.PlaneGeometry(1, 1).translate(0, 0.5, 0);
  const m = new T.InstancedMesh(geo, material, forest.length * 2);
  const obj = new T.Object3D();
  forest.forEach((b, i) => {
    const wide = (evergreen ? 0.49 : 0.78) * b.size;
    for (let j = 0; j < 2; j++) {
      obj.position.set(b.x, -0.34, b.z);
      obj.rotation.set(0.02, b.a + Math.PI + (j ? -0.84 : 0.62), 0, "YXZ");
      obj.scale.set(wide, b.size, 1);
      obj.updateMatrix();
      m.setMatrixAt(i * 2 + j, obj.matrix);
      m.setColorAt(
        i * 2 + j,
        new T.Color().setRGB(
          0.7 + rng() * 0.4,
          0.78 + rng() * 0.32,
          0.74 + rng() * 0.38,
        ),
      );
    }
  });
  scene.add(m);
}
export function crowns(scene: T.Scene, trees: any[]) {
  const count = 24;
  if (!trees.length) return null;
  const geo = new T.PlaneGeometry(1, 1, 2, 2);
  geo.translate(0, 0.47, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++)
    pos.setZ(i, -0.64 * pos.getY(i) ** 2 - 0.46 * pos.getX(i) ** 2);
  geo.computeVertexNormals();
  const normal = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const v = new T.Vector3(pos.getX(i) * 0.75, 0.8, 0.5).normalize();
    normal.setXYZ(i, v.x, v.y, v.z);
  }
  const mesh = new T.InstancedMesh(geo, leaves, trees.length * count);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const dummy = new T.Object3D();
  trees.forEach((b, i) => {
    const rng = randomStream(902 + b.id * 127);
    const autumn = rng() < 0.16;
    const height = 0.76 + rng() * 0.45,
      asym = rng() * Math.PI * 2;
    for (let j = 0; j < count; j++) {
      const a = j * 2.4 + b.a + asym,
        t = j / count,
        spread = (0.55 + rng() * 0.92) * (1 - t);
      dummy.position.set(
        b.x + Math.sin(a) * spread,
        b.h + (2.09 + t * 2.4 * height),
        b.z + Math.cos(a) * spread,
      );
      dummy.rotation.set(0.78 * (1 - t) + 0.07 + rng() * 0.34, a, 0, "YXZ");
      const sz = 2.35 + rng() * 1.72;
      dummy.scale.set(sz * 1.03, sz * height, sz * 0.46);
      dummy.updateMatrix();
      mesh.setMatrixAt(i * count + j, dummy.matrix);
      const color = new T.Color().setHSL(
        autumn ? 0.085 + t * 0.032 : 0.31 - 0.072 * t + rng() * 0.034,
        0.52,
        0.305 + t * 0.3 + rng() * 0.055,
      );
      mesh.setColorAt(i * count + j, color);
    }
  });
  scene.add(mesh);
  return mesh;
}
export function coast(scene: T.Scene) {
  const rng = randomStream(53),
    forest = [];
  const hills = [];
  for (let j = 0; j < 2; j++) {
    const m = new T.PlaneGeometry(1, 1, 176, 14),
      p = m.attributes.position,
      cols = [];
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i) * Math.PI * 2,
        t = p.getY(i) + 0.5,
        r = 77 + j * 61 + t * 100;
      const h =
        (16 +
          j * 30 +
          9 * Math.sin(6 * a) +
          7 * Math.sin(11 * a + 2) +
          4 * Math.sin(a * 32)) *
        (1 - Math.cos(t * Math.PI * 2)) *
        0.5;
      p.setXYZ(
        i,
        Math.sin(a) * r,
        h - 3 + Math.min(1, h * 0.4) * rng() * 4,
        Math.cos(a) * r,
      );
      new T.Color(j ? 0x466c75 : 0x34664a)
        .multiplyScalar(0.63 + rng() * 0.45 + h * 0.012)
        .toArray(cols, 3 * i);
    }
    m.setAttribute("color", new T.Float32BufferAttribute(cols, 3));
    m.computeVertexNormals();
    hills.push(m);
  }
  scene.add(
    new T.Mesh(
      mergeGeometries(hills),
      new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }),
    ),
  );
  for (let i = 0; i < 570; i++) {
    const a = i * 2.4,
      r =
        68 / Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))) +
        rng() * 29;
    forest.push({
      id: i,
      a,
      x: Math.sin(a) * r,
      z: Math.cos(a) * r,
      h: -0.4,
      size: 7 + rng() * 12,
    });
  }
  ridge(
    forest.filter((b) => b.id % 3 === 0),
    scene,
    false,
  );
  ridge(
    forest.filter((b) => b.id % 3 !== 0),
    scene,
    true,
  );
}
