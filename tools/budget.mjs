import { model } from "../art.ts";
import { fresh, make, types } from "../sim.ts";
const park = fresh(true);
for (let k = 0; k < types.length; k++) {
  const group = model(make(k, 0, 0)).root;
  let triangles = 0,
    draws = 0,
    far = 0;
  group.traverse((o) => {
    if (!o.isMesh) return;
    triangles +=
      ((o.geometry.index?.count ?? o.geometry.attributes.position.count) *
        (o.count ?? 1)) /
      3;
    far +=
      ((o.geometry.userData.detail ?? o.geometry).index.count *
        (o.count ?? 1)) /
      3;
    draws++;
  });
  const copies = park.items.filter((b) => b.k === k).length;
  console.log(types[k][0], copies, triangles, triangles * copies, far * copies, draws);
}
