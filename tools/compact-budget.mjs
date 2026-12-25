// Dry run the existing rigid vertex packer without touching game geometry.
import { model } from "../art.ts";
import { make } from "../sim.ts";
import { compactRigid } from "../compact.ts";
function bytes(g) {
  return Object.values(g.attributes).reduce(
    (s, a) => s + a.array.byteLength,
    g.index?.array.byteLength || 0,
  );
}
for (let k = 1; k <= 6; k++) {
  const view = model(make(k, 0, 0));
  for (const distance of [3, 80]) {
    view.detail(distance);
    let before = 0,
      after = 0,
      changed = 0;
    const seen = new Set();
    view.root.traverseVisible((m) => {
      if (!m.isMesh || seen.has(m.geometry)) return;
      const g = m.geometry;
      seen.add(g);
      const test = g.clone(),
        initial = bytes(test);
      compactRigid(test);
      before += initial;
      after += bytes(test);
      if (bytes(test) < initial) changed++;
      test.dispose();
    });
    console.log(
      JSON.stringify({
        k,
        distance,
        before,
        after,
        changed,
        saving: before - after,
      }),
    );
  }
}
