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
// Four profiles per species share an atlas and one instanced draw. The
// background cards never enter the buildable park or replace walkable trees.
function ridge(forest, scene, evergreen) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1280;
  const c = canvas.getContext("2d", { willReadFrequently: true }),
    rng = randomStream(evergreen ? 881 : 702);
  for (let variant = 0; variant < 4; variant++) {
    c.save();
    c.translate((variant % 2) * 512, Math.floor(variant / 2) * 640);
    c.beginPath();
    c.rect(5, 4, 502, 631);
    c.clip();
    c.lineCap = "round";
    function line(x, y, u, v, w, color) {
      c.strokeStyle = color;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(u, v);
      c.stroke();
    }
    function tuft(x, y, scale, hue, brightness) {
      // Broken silhouette, dark undersides and small sunlit leaf edges.
      for (let layer = 0; layer < 3; layer++) {
        for (let i = 0; i < 32; i++) {
          const a = rng() * Math.PI * 2,
            r = Math.sqrt(rng()) * scale * (1 - layer * 0.16);
          const dx = r * Math.sin(a),
            dy = r * Math.cos(a) * 0.74;
          const l = brightness + layer * 6 - dy * 0.13 + rng() * 7;
          c.fillStyle =
            "hsl(" +
            (hue - layer * 4 + rng() * 6) +
            ", " +
            (30 + layer * 5) +
            "%, " +
            l +
            "%)";
          c.beginPath();
          c.ellipse(
            x + dx,
            y + dy - layer * scale * 0.17,
            0.07 * scale + 1,
            scale * (0.13 + rng() * 0.2),
            evergreen ? dx * 0.047 : rng() * 3,
            0,
            2 * Math.PI,
          );
          c.fill();
        }
      }
    }
    const lean = variant % 2 ? 22 : -18;
    const axis = (t) => 256 + lean * t + Math.sin(t * 6 + variant) * t * 9;
    const bark = "#594838";
    for (let j = 0; j < (evergreen ? 20 : 16); j++) {
      const t = j / 20;
      line(
        axis(t),
        629 - t * 565,
        axis(t + 0.05),
        629 - (t + 0.05) * 565,
        20 - 18 * t,
        bark,
      );
    }
    if (evergreen) {
      for (let j = 0; j < 29; j++) {
        const t = j / 29,
          y = 530 - 459 * t,
          x = axis((629 - y) / 565);
        for (const d of [-1, 1]) {
          const length =
            (165 + variant * 9) * (1 - t * 0.94) * (0.63 + rng() * 0.4);
          const rise = length * (0.11 + rng() * 0.48);
          line(x, y, x + d * length, y + rise, 5 - t * 4, bark);
          for (let k = 5; k >= 0; k--) {
            const u = k / 5;
            tuft(
              x + u * d * length,
              y + u * rise + (rng() - 0.5) * 23,
              15 + (1 - t) * 24,
              147 - variant * 6,
              17 + t * 12 - u * 2,
            );
          }
        }
      }
      tuft(axis(1), 55, 21, 119, 32);
    } else {
      const canopy = [];
      for (let j = 0; j < 21; j++) {
        const t = j / 21,
          x = axis(0.36 + t * 0.42),
          y = 430 - t * 257;
        const u =
          x + (j % 2 ? 1 : -1) * (35 + rng() * 116) * Math.sqrt(1 - t * 0.8);
        const v = y - 57 - rng() * 72;
        line(x, y, u, v, 9 - 6 * t, bark);
        for (let k = 0; k < 4; k++) {
          const bx = u + rng() * 54 - 27,
            by = Math.max(80, v - rng() * 40);
          line(u, v, bx, by, 3, bark);
          canopy.push({ bx, by, t });
        }
      }
      for (const { bx, by, t } of canopy)
        tuft(
          bx,
          by,
          33 + rng() * 26,
          104 - variant * 6,
          21 + t * 19 + rng() * 6,
        );
    }
    c.restore();
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const material = new T.MeshLambertMaterial({
    map,
    alphaTest: 0.42,
    side: T.DoubleSide,
  });
  material.onBeforeCompile = (s) => {
    s.vertexShader =
      "varying float branchCoverage; attribute vec2 patchOrigin;\n" +
      s.vertexShader.replace(
        "#include <uv_vertex>",
        "#include <uv_vertex>\nvMapUv=patchOrigin+vMapUv*.5;\n vec2 eyeXZ=cameraPosition.xz-instanceMatrix[3].xz;\n float facing=abs(dot(normalize(eyeXZ),instanceMatrix[2].xz));\n branchCoverage=smoothstep(.1,.59,facing);",
      );
    s.fragmentShader =
      "varying float branchCoverage;\n" +
      s.fragmentShader
        .replace(
          "#include <alphatest_fragment>",
          "diffuseColor.a *= branchCoverage;\n#include <alphatest_fragment>",
        )
        .replace(
          "#include <normal_fragment_begin>",
          "#include <normal_fragment_begin>\n normal=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));",
        );
  };
  const geo = new T.PlaneGeometry(1, 1).translate(0, 0.5, 0);
  const uv = new T.InstancedBufferAttribute(
    new Float32Array(forest.length * 4),
    2,
  );
  geo.setAttribute("patchOrigin", uv);
  const m = new T.InstancedMesh(geo, material, forest.length * 2);
  const obj = new T.Object3D();
  forest.forEach((b, i) => {
    const wide = (evergreen ? 0.55 : 0.86) * b.size * (0.8 + rng() * 0.41);
    const phi = b.a - Math.PI / 4 + (rng() - 0.5) * 0.37,
      tint = 0.83 + rng() * 0.28;
    const paint = new T.Color().setRGB(
      tint * (0.84 + rng() * 0.45),
      tint,
      tint * (0.83 + rng() * 0.37),
    );
    for (let j = 0; j < 2; j++) {
      const v = (b.id + j) % 4;
      uv.setXY(2 * i + j, (v % 2) * 0.5, Math.floor(v / 2) * 0.5);
      obj.position.set(b.x, -0.45, b.z);
      obj.rotation.set(0, phi + (j * Math.PI) / 2, 0);
      obj.scale.set(wide, b.size, 1);
      obj.updateMatrix();
      m.setMatrixAt(i * 2 + j, obj.matrix);
      m.setColorAt(i * 2 + j, paint);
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
