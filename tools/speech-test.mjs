// Render projections with Three.js and inspect the caption slots without WebGL.
import { test } from "node:test";
import assert from "node:assert/strict";
import { OrthographicCamera, Object3D } from "three";
import { guestView } from "../expressions.ts";

test("equal captions share a slot without disabling selection or other speakers", () => {
  const elements = [];
  globalThis.document = {
    createElement: () => ({ style: {} }),
    body: {
      append(el) {
        elements.push(el);
      },
    },
  };
  globalThis.innerWidth = 844;
  globalThis.innerHeight = 390;
  const view = guestView();
  const cam = new OrthographicCamera(-10, 10, 5, -5, 0.1, 40);
  cam.position.z = 10;
  cam.updateMatrixWorld(true);
  const actor = new Object3D();
  const line = [
    "頭有點暈，先坐一下。",
    "頭有點暈，先坐一下。",
    "想喝水。",
    "去玩！",
  ].map((thought) => Object.freeze({ state: "walk", speech: 1, thought }));
  function draw(entries) {
    view.reset();
    for (const i of entries) {
      actor.position.set(-7.5 + 5 * i, -1.12, 0);
      view.draw(line[i], actor, cam, false);
    }
    view.finish();
    return elements.filter((el) => !el.hidden).map((el) => el.textContent);
  }
  assert.deepEqual(draw([0, 1, 2, 3]), [
    line[0].thought,
    line[2].thought,
    line[3].thought,
  ]);
  assert.equal(view.hit(844 * 0.375, 195), line[1]);
  assert.deepEqual(draw([1]), [line[1].thought]);
  assert.equal(view.hit(844 * 0.125, 195), undefined);
  assert.deepEqual(draw([]), []);
});
