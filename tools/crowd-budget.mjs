// Geometry submitted by the crowd alone. Excludes shadow passes and park assets.
import { Scene, Object3D, Vector3 } from "three";
import { createCrowd } from "../crowd.ts";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const { createCrowd: prior } = await import(
  pathToFileURL(resolve(process.argv[2], "crowd.ts")).href
);
const rows = [];
for (const pose of ["walk", "ride"])
  for (const distance of [3, 18, 80])
    for (const [version, create] of [
      ["0.4.5", prior],
      ["0.4.6", createCrowd],
    ]) {
      const scene = new Scene(),
        c = create(scene),
        camera = new Vector3(0, 1, distance);
      c.reset();
      for (let i = 0; i < 5; i++)
        c.draw(
          new Object3D(),
          i,
          pose,
          0,
          camera,
          true,
          pose === "ride" ? 1 : 0,
          false,
          pose === "ride",
        );
      c.finish();
      const visible = scene.children.filter((m) => m.visible);
      rows.push({
        version,
        pose,
        distance,
        draws: visible.length,
        triangles: visible.reduce(
          (n, m) => n + (m.count * m.geometry.index.count) / 3,
          0,
        ),
      });
    }
console.log(JSON.stringify(rows, null, 2));
