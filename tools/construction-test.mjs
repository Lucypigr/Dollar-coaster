import { test } from "node:test";
import assert from "node:assert/strict";
import { Construction, openSurvey } from "../construction.ts";
import { design, station, survey, profile } from "../flight.ts";
import { appendPiece, presets } from "../pieces.ts";
import { make, fresh, types } from "../sim.ts";
import { trackAssembly, batch } from "../art.ts";
import { Group } from "three";
function setup() {
  const b = make(1, 0, 20);
  b.points = structuredClone(station);
  return { b, s: fresh(), v: new Construction(b) };
}
test("All eight open previews end at the proposed tip without a closing span", () => {
  const { b, s, v } = setup();
  const saved = JSON.stringify(b);
  for (const [name, options] of Object.entries(presets)) {
    const points = appendPiece(b.points, name, options);
    const { curve } = openSurvey(s, { ...b, points });
    assert.equal(curve.spans, points.length - 1);
    assert.ok(curve.getPoint(1).distanceTo(curve.pts.at(-1)) < 1e-6);
    v.update(s, b, points);
    assert.equal(v.parts.size, curve.spans);
    for (const [i, { group }] of v.parts) {
      const next = i >= b.points.length - 1;
      assert.equal(group.name, next ? "next" : "placed");
      assert.ok(
        group.children.some((m) => m.geometry.attributes.position.count > 100),
      );
      assert.ok(group.children.every((m) => m.material.transparent === next));
    }
  }
  assert.equal(JSON.stringify(b), saved);
  v.dispose();
});
test("Changing a tip reuses distant geometry and releases the replaced mesh", () => {
  const { b, s, v } = setup();
  b.points = appendPiece(b.points, "彎道", presets.彎道);
  v.update(s, b, appendPiece(b.points, "直行", presets.直行));
  const first = v.parts.get(0);
  let released = 0;
  v.parts
    .get(b.points.length - 1)
    .group.children[0].geometry.addEventListener("dispose", () => released++);
  v.update(s, b, appendPiece(b.points, "直行", [11, 0, -12, 0, 0]));
  assert.ok(v.issue);
  assert.equal(v.parts.get(0), first);
  assert.equal(released, 1);
  v.dispose();
  assert.equal(v.parts.size, 0);
});
test("Closed construction matches production rail, hardware and support vertices", () => {
  const { b, s, v } = setup();
  v.update(s, b, appendPiece(b.points, "提升", presets.提升));
  b.points = design(3);
  v.update(s, b, null);
  const g = new Group();
  trackAssembly(
    g,
    { ...b, piers: survey(s, b, types).piers },
    profile(b.points),
  );
  batch(g);
  assert.equal(v.parts.size, 1);
  const shown = v.parts.get(-1).group.children;
  assert.equal(shown.length, g.children.length);
  assert.equal(shown.length, 1); // batch merges all static components
  assert.ok(shown[0].geometry.attributes.position.count > 10000);
  for (const [i, m] of shown.entries()) {
    const expected = g.children[i].geometry.attributes.position.array;
    const actual = m.geometry.attributes.position.array;
    assert.equal(actual.length, expected.length);
    assert.ok(actual.every((x, j) => x === expected[j]));
  }
  v.dispose();
});
