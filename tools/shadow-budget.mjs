// Count index storage reserved by staticCaster in the loaded benchmark scene.
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { readFileSync } from "node:fs";
import * as T from "three";
import { model } from "../art.ts";
import { make, fresh } from "../sim.ts";
import { staticCaster } from "../shadow-faces.ts";

const seen = new Set(),
  sun = new T.DirectionalLight();
function measure(mesh) {
  staticCaster(mesh, sun);
  for (const g of [mesh.geometry, mesh.geometry.userData.detail]) {
    if (g?.index && g.drawRange.count * 2 === g.index.count) seen.add(g);
  }
}
const park = fresh(true);
for (const k of new Set(park.items.map((b) => b.k))) {
  const group = park.items.filter((b) => b.k === k);
  if (k === 0 || k === 11) continue;
  if (k >= 7) {
    for (const src of model(make(k, 0, 0)).root.children[0].children) {
      if (!src.isMesh || src.material.transparent) continue;
      const m = new T.InstancedMesh(src.geometry, src.material, group.length);
      m.castShadow = true;
      measure(m);
    }
  } else {
    for (const b of group)
      for (const m of model(b).root.children[0].children)
        if (m.isMesh && !m.isInstancedMesh) measure(m);
  }
}
const arc = await new GLTFLoader().parseAsync(
  Uint8Array.from(readFileSync("public/arc.glb")).buffer,
  "",
);
arc.scene.traverse((m) => {
  if (!m.isMesh) return;
  m.material = new T.MeshStandardMaterial();
  m.castShadow = true;
  measure(m);
});
console.log(
  JSON.stringify({
    geometries: seen.size,
    reservedBytes: [...seen].reduce(
      (sum, g) => sum + g.index.array.byteLength / 2,
      0,
    ),
  }),
);
