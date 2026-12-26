import { timberBatch, treeFade, sampleMask } from "./timber.ts";
import { woodlandCard } from "./outline.ts";
import { ridgeBatch } from "./visibility.ts";
import { canopyDetails } from "./canopy.ts";
import { mapleFork, mapleHeight } from "./maple.ts";
import * as T from "three";
import { randomStream } from "./finishes.ts";
import { relief, woodland, crags, cutaway, cullRange } from "./range.ts";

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
      for (let i = 0; i < 14; i++) {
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
        for (const [x, y] of [
          [-7, -3],
          [-4, -6],
          [-10, -10],
          [-4, -10],
          [-5, -15],
          [-2, -13],
          [0, -19],
          [3, -12],
          [6, -15],
          [4, -9],
          [10, -10],
          [4, -5],
          [7, -3],
        ])
          c.lineTo(x, y);
        c.closePath();
        c.fill();
        c.restore();
      }
    }
  }
  twig(192, 383, -0.03, 65, 4);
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
function ridge(forest, scene, evergreen, coverage: boolean) {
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
    const detail = randomStream(14921 + variant * 391 + (evergreen ? 0 : 23));
    // Root flare, longitudinal ridges and split bark share the trunk axis.
    const radius = (t: number) => 10 - 9 * t + 14 * Math.exp(-t * 23);
    const stem = (t: number, s: number) => axis(t) + radius(t) * s;
    for (let i = 0; i < 17; i++) {
      const u = i / 8 - 1;
      const light = 29 + 9 * Math.cos(u * 2 + 0.7) + detail() * 8;
      for (let j = 0; j < 45; j++) {
        const t = j / 56;
        const x = (v: number) =>
          stem(v, u + 0.053 * Math.sin(v * 38 + i * 0.55));
        line(
          x(t),
          629 - t * 565,
          x(t + 1 / 56),
          629 - (t + 1 / 56) * 565,
          0.17 * radius(t),
          "hsl(30, 20%, " + (light - 14 * t + detail() * 7) + "%)",
        );
      }
    }
    for (let i = 0; i < 210; i++) {
      const t = detail() * 0.66,
        s = detail() * 1.8 - 0.9,
        h = detail() * 0.031;
      line(
        stem(t, s),
        629 - t * 565,
        stem(t + h, s + 0.095 * detail()),
        629 - (t + h) * 565,
        0.5 + detail(),
        detail() < 0.6 ? "#42382a" : "#ad906a",
      );
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const t = 0.04 + detail() * 0.095,
          spread = side * (14 + detail() * (evergreen ? 24 : 19));
        c.fillStyle = ["#524534", "#79664b", "#564931", "#685842", "#887354"][
          i
        ];
        c.beginPath();
        c.moveTo(stem(t, side * 0.5), 629 - t * 565);
        c.quadraticCurveTo(
          256 + side * 14,
          618,
          256 + spread,
          627 + detail() * 5,
        );
        c.lineTo(256 + side * detail() * 11, 631);
        c.fill();
      }
    }
    if (evergreen) {
      // Quantise brush colours before passing them to the canvas CSS parser.
      const pigment = (h: number, s: number, l: number) =>
        `hsl(${Math.round(h)},${s}%,${Math.round(l)}%)`;
      // Project whorls from oblique azimuths. Paint lower limbs first,
      // with shadowed hanging shoots underneath the fresh tips.
      const count = 83 + variant * 6;
      for (let j = 0; j < count; j++) {
        const t = j / count,
          a = j * 2.39996 + variant + detail() * 0.45,
          dx = Math.cos(a),
          z = Math.sin(a),
          y = 513 - 456 * t + detail() * 19,
          x = axis((629 - y) / 565),
          len =
            (177 + variant * 6) *
            Math.pow(1 - t, 0.78) *
            (0.54 + detail() * 0.47),
          droop = len * (0.08 + 0.31 * detail() + 0.14 * z),
          lift = 12 + detail() * 25,
          hue = 104 + variant * 5 + detail() * 9,
          l = 21 + 12 * t + z * 6 + detail() * 7;
        const bx = (u: number) => x + dx * len * u + Math.sin(u * 4) * z * 8;
        const by = (u: number) =>
          y + droop * u * (1.7 - 0.7 * u) - lift * u * u * u;
        const steps = Math.ceil(len / 5) + 4;
        for (let n = 0; n < steps; n++) {
          const u = n / steps;
          line(
            bx(u),
            by(u),
            bx(u + 1 / steps),
            by(u + 1 / steps),
            3.4 - 2 * u,
            "#665236",
          );
          if (u < 0.12 && z < 0) continue;
          const span = (14 + detail() * 24) * (1 - 0.55 * u) * (1 - 0.56 * t);
          for (let k = 0; k < 5; k++) {
            const w = k / 4,
              sx = bx(u),
              sy = by(u);
            const tx =
                sx +
                span *
                  (dx * 0.46 +
                    z * (detail() - 0.5) * 1.5 +
                    detail() * 0.4 -
                    0.2),
              ty = sy + span * (1.09 - 1.47 * w + detail() * 0.38);
            const tone = l + 14 * w + 6 * u - 12 + detail() * 5;
            line(sx, sy, tx, ty, 3.3 - 1.7 * t, pigment(hue, 26, tone));
            for (let b = 1; b <= 4; b++) {
              const p = b * 0.25,
                xx = sx + (tx - sx) * p,
                yy = sy + (ty - sy) * p;
              const light = tone + detail() * 9;
              line(
                xx,
                yy,
                xx + (b % 2 ? 1 : -1) * (2 + detail() * 5) + dx * 3,
                yy + 4 - w * 10 - detail() * 5,
                1.3 + detail() * 1.3,
                pigment(hue - w * 16, 32, light),
              );
            }
          }
        }
      }
      tuft(axis(1), 55, 11, 126, 34);
    } else {
      const canopy = [];
      for (let j = 0; j < 21; j++) {
        const t = j / 21,
          x = axis(0.36 + t * 0.42),
          y = 430 - t * 257;
        const u =
          x + (j % 2 ? 1 : -1) * (35 + rng() * 116) * Math.sqrt(1 - t * 0.8);
        const v = y - 57 - rng() * 72;
        // A split cambium highlight follows each bend into the canopy.
        let px = x,
          py = y;
        const arch = (detail() - 0.5) * 17;
        for (let n = 1; n <= 8; n++) {
          const f = n / 8,
            width = (10 - 6 * t) * (1 - 0.54 * f),
            q = x + (u - x) * f + arch * Math.sin(f * Math.PI),
            r = y + (v - y) * f + 11 * f * (1 - f);
          line(px, py, q, r, width, bark);
          line(
            px,
            py - width * 0.21,
            q,
            r - width * 0.21,
            width * 0.29,
            detail() > 0.36 ? "#927655" : "#7c634b",
          );
          line(
            px,
            py + width * 0.3,
            q,
            r + width * 0.3,
            width * 0.18,
            "#403529",
          );
          px = q;
          py = r;
        }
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
    ...sampleMask(coverage),
    side: T.DoubleSide,
  });
  material.onBeforeCompile = (s) => {
    s.vertexShader =
      cutaway +
      "varying float branchCoverage; attribute vec2 patchOrigin;\n" +
      s.vertexShader.replace(
        "#include <uv_vertex>",
        "#include <uv_vertex>\nvMapUv=patchOrigin+vMapUv*.5;\n vec2 eyeXZ=cameraPosition.xz-instanceMatrix[3].xz;\n float facing=abs(dot(eyeXZ/max(length(eyeXZ),.001),instanceMatrix[2].xz));\n branchCoverage=smoothstep(.1,.59,facing);",
      );
    s.vertexShader = s.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      transformed.y -= coastCut(instanceMatrix[3].xz)*(1.1+max(0.,instanceMatrix[3].y)/length(instanceMatrix[1].xyz));`,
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
    treeFade(s, false, undefined, coverage);
  };
  const geo = woodlandCard(evergreen);
  const uv = new T.InstancedBufferAttribute(
    new Float32Array(forest.length * 4),
    2,
  );
  geo.setAttribute("patchOrigin", uv);
  const m = new T.InstancedMesh(geo, material, forest.length * 2);
  const obj = new T.Object3D();
  // Preserve the 0.4.20 instance sequence independently of needle detail.
  const placement = evergreen ? randomStream(3273353857) : rng;
  const poses: T.Matrix4[] = [],
    tints: T.Color[] = [];
  forest.forEach((b, i) => {
    const wide =
      (evergreen ? 0.77 : 0.89) * b.size * (0.8 + placement() * 0.41);
    const phi = b.a - Math.PI / 4 + (placement() - 0.5) * 0.37,
      tint = 0.83 + placement() * 0.28;
    const paint = new T.Color().setRGB(
      tint * (0.84 + placement() * 0.45),
      tint,
      tint * (0.83 + placement() * 0.37),
    );
    if (b.id < 570) {
      const w = wide / (evergreen ? 0.77 : 0.89);
      obj.position.set(b.x, 0, b.z);
      obj.rotation.set(0, phi, 0);
      obj.scale.set(w, b.size - 0.32, w);
      obj.updateMatrix();
      poses.push(obj.matrix.clone());
      tints.push(paint);
    }
    for (let j = 0; j < 2; j++) {
      const v = (b.id + j) % 4;
      uv.setXY(2 * i + j, (v % 2) * 0.5, Math.floor(v / 2) * 0.5);
      obj.position.set(b.x, b.h, b.z);
      obj.rotation.set(0, phi + (j * Math.PI) / 2, 0);
      obj.scale.set(wide, b.size, 1);
      obj.updateMatrix();
      m.setMatrixAt(i * 2 + j, obj.matrix);
      m.setColorAt(i * 2 + j, paint);
    }
  });
  scene.add(m);
  const update = ridgeBatch(m),
    close = timberBatch(scene, evergreen, poses, tints, coverage);
  return (clip, frustum, eye) => {
    update(clip, frustum, eye);
    close(eye, clip, frustum);
  };
}
export function crowns(scene: T.Scene, trees: any[]) {
  const count = 24;
  if (!trees.length) return null;
  const geo = new T.PlaneGeometry(1, 1, 2, 2);
  geo.translate(0, 0.5, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++)
    pos.setZ(
      i,
      -0.36 * pos.getY(i) ** 2 -
        0.76 * pos.getX(i) ** 2 +
        0.32 * pos.getX(i) * pos.getY(i),
    );
  geo.computeVertexNormals();
  const normal = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const v = new T.Vector3(pos.getX(i) * 0.75, 0.8, 0.5).normalize();
    normal.setXYZ(i, v.x, v.y, v.z);
  }
  const mesh = new T.InstancedMesh(geo, leaves, trees.length * count);
  const fine = canopyDetails(trees);
  mesh.add(fine);
  mesh.userData.update = fine.userData.update;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const dummy = new T.Object3D();
  trees.forEach((b, i) => {
    const rng = randomStream(902 + b.id * 127);
    const autumn = rng() < 0.16;
    const height = 0.76 + rng() * 0.45,
      asym = rng() * Math.PI * 2;
    for (let j = 0; j < count; j++) {
      const fork = mapleFork(j % 9);
      const anchor = j < 9 ? fork.tip : j < 18 ? fork.side : fork.elbow;
      const t = (anchor.y - 2) / 2.61;
      dummy.position.copy(anchor);
      dummy.position.y *= mapleHeight(b.h);
      dummy.position.applyAxisAngle(new T.Vector3(0, 1, 0), b.a);
      dummy.position.x += b.x;
      dummy.position.z += b.z;
      const a =
        Math.atan2(anchor.x, anchor.z) + b.a + Math.sin(asym + j) * 0.82;
      dummy.rotation.set(
        0.39 + 0.43 * (1 - t) + rng() * 0.44,
        a,
        rng() * 1.21 - 0.6,
        "YXZ",
      );
      const sz = 2.26 + rng() * 1.35;
      dummy.scale.set(sz * 0.95, sz * height * (0.91 - 0.21 * t), sz * 0.61);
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
export function coast(scene: T.Scene, coverage: boolean, expanded = false) {
  const mesh = relief();
  if (expanded) mesh.scale(1.43, 1, 1.43);
  const forest = woodland(mesh, expanded);
  const range = new T.Mesh(mesh, crags());
  range.renderOrder = 2;
  cullRange(range);
  scene.add(range);
  const broad = ridge(
    forest.filter((b) => b.id % 3 === 0),
    scene,
    false,
    coverage,
  );
  const fir = ridge(
    forest.filter((b) => b.id % 3 !== 0),
    scene,
    true,
    coverage,
  );
  const clip = new T.Matrix4(),
    frustum = new T.Frustum();
  return (camera: T.Camera) => {
    clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(clip);
    broad(clip, frustum, camera.position);
    fir(clip, frustum, camera.position);
  };
}
