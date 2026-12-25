// Compare expanded PBR inputs with the five original paint batches at 897365e.
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { model } from "../art.ts";
import { make } from "../sim.ts";
import { Vector3 } from "three";
const { model: old } = await import(resolve(process.argv[2], "art.ts"));
const b = make(5, 0, 0),
  a = old(b),
  v = model(b),
  x = new Vector3(),
  y = new Vector3();
for (const distance of [3, 80]) {
  a.detail(distance);
  v.detail(distance);
  const bank = v.root.getObjectByName("tide-chairs");
  const geo = bank.geometry;
  let vertices = 0,
    paint = 0,
    trim = 0;
  assert.equal(bank.count, 12);
  for (let i = 0; i < 12; i++) {
    const src = a.root.getObjectByName("carriage-" + (i % 5)).geometry;
    assert.equal(src.index.count, geo.index.count);
    for (let j = 0; j < src.index.count; j++) {
      const u = src.index.getX(j),
        w = geo.index.getX(j);
      const shell = geo.attributes.shell.getX(w);
      if (shell) paint++;
      else trim++;
      for (const key of ["position", "normal", "color", "finish"]) {
        x.fromBufferAttribute(src.attributes[key], u);
        if (shell && (key === "color" || key === "finish"))
          y.fromBufferAttribute(
            geo.attributes[key === "color" ? "chairColor" : "chairFinish"],
            i,
          );
        else y.fromBufferAttribute(geo.attributes[key], w);
        assert(x.equals(y), [i, j, key, x.toArray(), y.toArray()].join(" "));
      }
      vertices++;
    }
  }
  console.log(JSON.stringify({ distance, vertices, paint, trim }));
}
