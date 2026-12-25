// Model-space upper bounds. The renderer may cull more or submit other passes.
import { model } from "../art.ts";
import { make } from "../sim.ts";
for (let k = 1; k <= 6; k++) {
  const ride = model(make(k, 0, 0));
  ride.tick(0);
  for (const distance of [3, 80]) {
    ride.detail(distance);
    const parts = [];
    ride.root.traverseVisible((mesh) => {
      if (!mesh.isMesh) return;
      const geo = mesh.geometry;
      const count = geo.index?.count ?? geo.attributes.position.count;
      const size = Math.min(count - geo.drawRange.start, geo.drawRange.count);
      const triangles = (size * (mesh.isInstancedMesh ? mesh.count : 1)) / 3;
      if (triangles > 0)
        parts.push({ name: mesh.name, triangles, casts: mesh.castShadow });
    });
    const sum = (list) => list.reduce((n, part) => n + part.triangles, 0);
    console.log(
      JSON.stringify({
        k,
        distance,
        meshes: parts.length,
        triangles: sum(parts),
        casters: sum(parts.filter((p) => p.casts)),
        largest: parts.sort((a, b) => b.triangles - a.triangles).slice(0, 3),
      }),
    );
  }
}
