import * as T from "three";
import { soilLevel } from "./ground.ts";
import { litByStreet } from "./lantern.ts";
import { phaseIndex, noise, randomStream } from "./finishes.ts";

// The permanent road at (0,48) terminates at z=50. Cut every kerb
// profile strip at the same diagonal as the editable terrain triangles.
export function causeway() {
  const geometry = new T.BufferGeometry(),
    points: number[] = [],
    uv: number[] = [];
  type P = [number, number, number];
  function triangle(a: P, b: P, c: P) {
    const u = new T.Vector3(...b).sub(new T.Vector3(...a)),
      v = new T.Vector3(...c).sub(new T.Vector3(...a));
    if (u.cross(v).lengthSq() < 1e-14) return;
    for (const p of [a, b, c]) {
      points.push(...p);
      // Unfold vertical returns into the adjacent paving, preserving joint spacing.
      let [x, y, z] = p;
      if (a[0] === b[0] && b[0] === c[0]) x -= Math.sign(x) * (0.096 - y);
      if (a[2] === b[2] && b[2] === c[2]) z -= 0.12 - y;
      uv.push((x + 2) / 4, (z - 50) / 10);
    }
  }
  function quad(a: P, b: P, c: P, d: P) {
    triangle(a, b, d);
    triangle(b, c, d);
  }
  const profile = [
    [0, 0.094],
    [1.786, 0.094],
    [1.812, 0.118],
    [1.978, 0.118],
    [2, 0.096],
    [2, -0.028],
  ];
  for (const sign of [-1, 1]) {
    const strips = profile.map(([x, y]) => [sign * x, y]);
    if (sign < 0) strips.reverse();
    for (let i = 1; i < strips.length; i++) {
      const [l, low] = strips[i - 1],
        [r, high] = strips[i];
      const end = sign > 0 ? 2 : 0;
      for (let z = 50; z < 60; z += 2) {
        const f: P = [l, low, z + end - l],
          g: P = [r, high, z + end - r];
        quad([l, low, z], f, g, [r, high, z]);
        quad(f, [l, low, z + 2], [r, high, z + 2], g);
      }
      // Close the exposed garden end, including the bevel.
      quad([l, low, 60], [l, -0.028, 60], [r, -0.028, 60], [r, high, 60]);
    }
  }
  const pos = new T.Float32BufferAttribute(points, 3);
  geometry.setAttribute("position", pos);
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  function fit(lawn: T.PlaneGeometry) {
    for (let i = 0; i < pos.count; i++)
      pos.setY(
        i,
        points[i * 3 + 1] + soilLevel(lawn, pos.getX(i), pos.getZ(i)),
      );
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
  }
  return { geometry, fit };
}

// Single authored pattern in metres. The light and dark halves of the
// compass needles are different stones. All illumination comes from the scene.
function tesserae() {
  const c = document.createElement("canvas"),
    scale = 192,
    rng = randomStream(452);
  c.width = 4 * scale;
  c.height = 10 * scale;
  const pen = c.getContext("2d")!;
  pen.scale(scale, scale);
  pen.translate(2, 0);
  function rect(color: string, x: number, y: number, w: number, h: number) {
    pen.fillStyle = color;
    pen.fillRect(x, y, w, h);
  }
  const navy = "#184459",
    aqua = "#257c7b",
    gold = "#e4ae52",
    milk = "#fae4b9",
    tau = Math.PI * 2;
  const stone = () =>
    ["#e1c499", "#ebd2ac", "#e8cba5", "#d5b78f", "#f0d9b7", "#e8cfaa"][
      Math.floor(6 * rng())
    ];
  rect("#886c56", -2, 0, 4, 10);
  for (let row = 0; row < 25; row++) {
    let x = -1.6;
    const widths = row % 2 ? [0.4, 0.8, 0.8, 0.8, 0.4] : [0.8, 0.8, 0.8, 0.8];
    for (const w of widths) {
      const y = row * 0.4;
      rect(stone(), x + 0.005, y + 0.005, w - 0.01, 0.39);
      pen.strokeStyle = "#f4ddbb";
      pen.lineWidth = 0.005;
      pen.strokeRect(x + 0.01, y + 0.01, w - 0.02, 0.38);
      x += w;
    }
  }
  function polygon(col: string, ...vertices: [number, number][]) {
    pen.beginPath();
    for (const p of vertices) pen.lineTo(...p);
    pen.closePath();
    pen.fillStyle = col;
    pen.fill();
  }
  for (const side of [-1, 1]) {
    pen.save();
    pen.scale(side, 1);
    rect(navy, 1.553, 0, 0.246, 10);
    rect(gold, 1.57, 0, 0.016, 10);
    rect(gold, 1.756, 0, 0.015, 10);
    for (let i = 0; i < 25; i++) {
      const y = 0.2 + 0.4 * i;
      polygon(
        aqua,
        [1.602, y],
        [1.672, y - 0.168],
        [1.742, y],
        [1.672, y + 0.168],
      );
      polygon(
        milk,
        [1.637, y],
        [1.672, y - 0.084],
        [1.707, y],
        [1.672, y + 0.084],
      );
      rect(stone(), 1.8, y - 0.195, 0.2, 0.39);
    }
    pen.restore();
  }
  pen.translate(0, 4.6);
  function disc(r: number, color: string) {
    pen.fillStyle = color;
    pen.beginPath();
    pen.arc(0, 0, r, 0, tau);
    pen.fill();
  }
  disc(1.33, navy);
  disc(1.299, gold);
  disc(1.271, navy);
  for (let i = 0; i < 64; i++) {
    pen.rotate(tau / 64);
    polygon(
      i % 4 === 0 ? gold : i % 2 ? aqua : milk,
      [-0.054, -1.237],
      [0.054, -1.237],
      [0.048, -1.114],
      [-0.048, -1.114],
    );
  }
  disc(1.082, gold);
  disc(1.06, navy);
  // Hand-set concentric courses, alternating joints and mottled blue glaze.
  for (let row = 0; row < 10; row++) {
    const inner = 0.23 + row * 0.082,
      outer = inner + 0.077;
    const count = 8 * Math.round(((inner + 0.04) * tau) / 0.95);
    pen.save();
    if (row % 2) pen.rotate(Math.PI / count);
    for (let i = 0; i < count; i++) {
      const a = (tau * i) / count + 0.0025 / inner,
        b = (tau * (i + 1)) / count - 0.0025 / inner;
      pen.fillStyle = ["#1e5961", "#256269", "#245264", "#1d656c", "#1e4b60"][
        Math.floor(rng() * 5)
      ];
      pen.beginPath();
      pen.arc(0, 0, inner, a, b);
      pen.arc(0, 0, outer, b, a, true);
      pen.closePath();
      pen.fill();
      pen.strokeStyle = "rgba(217,200,147,.32)";
      pen.lineWidth = 0.004;
      pen.stroke();
    }
    pen.restore();
  }
  for (const axis of [false, true]) {
    pen.save();
    if (!axis) pen.rotate(Math.PI / 4);
    for (let i = 0; i < 4; i++) {
      pen.rotate(Math.PI / 2);
      const length = axis ? 1.03 : 0.79;
      polygon(gold, [0, -length], [0.166, -0.21], [0, 0], [-0.166, -0.21]);
      polygon(
        axis ? milk : "#96c6ad",
        [0, -length + 0.055],
        [-0.139, -0.21],
        [0, 0],
      );
      polygon(
        axis ? "#c48a41" : aqua,
        [0, -length + 0.055],
        [0.139, -0.21],
        [0, 0],
      );
    }
    pen.restore();
  }
  disc(0.2, navy);
  disc(0.171, gold);
  disc(0.144, aqua);
  for (let i = 0; i < 8; i++) {
    pen.rotate(tau / 8);
    polygon(milk, [0, -0.118], [0.03, 0], [-0.03, 0]);
  }
  disc(0.045, gold);
  const tex = new T.CanvasTexture(c);
  tex.flipY = false;
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
export function arrival(scene: T.Scene) {
  const { geometry, fit } = causeway();
  const material = new T.MeshStandardMaterial({
    map: tesserae(),
    roughness: 0.72,
  });
  material.onBeforeCompile = (s) => {
    s.uniforms.field = { value: noise };
    s.fragmentShader =
      "uniform sampler2D field;\n" +
      s.fragmentShader.replace(
        "#include <normal_fragment_maps>",
        `
   #include <normal_fragment_maps>
   vec2 tilePoint=vMapUv*vec2(4.,10.);
   vec3 fleck=texture2D(field,(tilePoint+lampWorld.yy*.53)*.53).rgb;
   vec3 vein=texture2D(field,tilePoint*.16+fleck.rg*.025).rgb;
   float glaze=1.-smoothstep(.10,.41,diffuseColor.r);
   float brass=smoothstep(.38,.63,diffuseColor.r)*(1.-smoothstep(.09,.20,diffuseColor.b));
   roughnessFactor=.74-.37*glaze-.42*brass+.13*(fleck.g-.5);
   metalnessFactor=.67*brass;
   diffuseColor.rgb*=.61+.33*vein.g+.24*fleck.r+.19*fleck.b;
   normal=normalize(normal+mat3(viewMatrix)*vec3(fleck.r-.5,0.,fleck.g-.5)*.18);
   `,
      );
  };
  const mesh = new T.Mesh(geometry, litByStreet(material, phaseIndex));
  mesh.name = "Compass walk";
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh);
  return fit;
}
