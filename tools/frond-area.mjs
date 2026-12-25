// Compare model-space triangle areas. This is not a measure of shaded pixels.
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { Triangle } from "three";
import { timberModel } from "../timber.ts";
const baseline = await import(
  pathToFileURL(resolve(process.argv[2], "timber.ts"))
);
function analyse(g) {
  const { position: p, uv } = g.attributes,
    t = new Triangle(),
    ids = g.index.array;
  const groups = Array.from({ length: 4 }, () => ({ count: 0, area: 0 })),
    wood = [];
  for (let i = 0; i < ids.length; i += 3) {
    const k = (uv.getX(ids[i]) > 0.5 ? 1 : 0) + (uv.getY(ids[i]) < 0.5 ? 2 : 0);
    t.setFromAttributeAndIndices(p, ids[i], ids[i + 1], ids[i + 2]);
    if (k === 0)
      wood.push(...t.a.toArray(), ...t.b.toArray(), ...t.c.toArray());
    groups[k].count++;
    groups[k].area += t.getArea();
  }
  return { groups, wood };
}
const result = {};
for (const fir of [false, true]) {
  const a = analyse(baseline.timberModel(fir)),
    b = analyse(timberModel(fir));
  assert.deepEqual(a.wood, b.wood);
  assert.deepEqual(
    a.groups.map((g) => g.count),
    b.groups.map((g) => g.count),
  );
  const k = fir ? 1 : 2;
  result[fir ? "fir" : "broadleaf"] = {
    before: a.groups,
    after: b.groups,
    reduction: 1 - b.groups[k].area / a.groups[k].area,
  };
}
writeFileSync(process.argv[3], JSON.stringify(result, null, 2) + "\n");
