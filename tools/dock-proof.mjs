import assert from "node:assert/strict";
import {
  PerspectiveCamera,
  Raycaster,
  Vector3,
  Scene,
  Matrix4,
  Object3D,
} from "three";
import { model } from "../art.ts";
import { make } from "../sim.ts";
import { createCrowd } from "../crowd.ts";
import { riderDrop } from "../grip.ts";
import { treadRadius, treadHeight } from "../dock.ts";

const ray = new Raycaster(),
  origin = new Vector3(),
  up = new Vector3(0, 1, 0),
  down = new Vector3(0, -1, 0);
function fixed(ride) {
  return ride.root.children[0].children.find(
    (o) => o.isMesh && o.geometry.attributes.position.count > 1000,
  );
}
function walkway(factory, lod) {
  const ride = factory(make(6, 0, 0));
  ride.detail(lod);
  ride.tick(0);
  ride.root.updateMatrixWorld(true);
  const frame = fixed(ride);
  let blocked = 0,
    total = 0;
  ray.far = 1.95;
  for (const z of [3, 3.32, 3.5])
    for (let i = -91; i <= 91; i++) {
      ray.set(origin.set(i / 20, 4.13, z), up);
      total++;
      if (ray.intersectObject(frame, false).length) blocked++;
    }
  const cam = new PerspectiveCamera(49, 844 / 500, 0.06, 560);
  let staticHits = 0,
    rays = 0;
  ray.far = 12;
  for (let i = 0; i <= 30; i++) {
    ride.tick((ride.duration * i) / 30);
    ride.root.updateMatrixWorld(true);
    const eye = ride.seats[0];
    eye.getWorldPosition(cam.position);
    eye.getWorldQuaternion(cam.quaternion);
    cam.rotateY(0.78);
    cam.updateMatrixWorld();
    for (let x = -6; x <= 6; x++)
      for (let y = -3; y <= 3; y++) {
        ray.setFromCamera({ x: x / 8, y: y / 5 }, cam);
        rays++;
        if (ray.intersectObject(frame, false).length) staticHits++;
      }
  }
  return { lod, total, blocked, rays, staticHits };
}
function stairs(lod) {
  const ride = model(make(5, 0, 0));
  ride.detail(lod);
  ride.tick(0);
  ride.root.updateMatrixWorld(true);
  const frame = fixed(ride);
  const errors = [];
  ray.far = 2;
  for (let i = 1; i <= 10; i++)
    for (let j = 0; j < 24; j++) {
      const r = i === 10 ? 3.5 : treadRadius(i) - 0.16,
        a = ((j + 0.07) * Math.PI) / 12;
      ray.set(origin.set(r * Math.sin(a), 2.05, r * Math.cos(a)), down);
      const [hit] = ray.intersectObject(frame, false);
      assert(hit);
      errors.push(Math.abs(hit.point.y - treadHeight(i)));
    }
  const scene = new Scene(),
    crowd = createCrowd(scene),
    actor = new Object3D(),
    m = new Matrix4();
  actor.rotateY(Math.PI);
  actor.translateY(-riderDrop(5));
  crowd.reset();
  crowd.draw(
    actor,
    0,
    "ride",
    0,
    actor.position.clone().add(new Vector3(0, 0, lod)),
    true,
    1,
    false,
    true,
    5,
  );
  crowd.finish();
  const shin = scene.children.find((o) => o.visible && o.name === "lower-leg");
  assert.equal(shin.count, 2);
  const points = [],
    pos = shin.geometry.attributes.position;
  for (let foot = 0; foot < 2; foot++) {
    shin.getMatrixAt(foot, m);
    for (let i = 0; i < pos.count; i++)
      points.push(new Vector3().fromBufferAttribute(pos, i).applyMatrix4(m));
  }
  let gap = Infinity;
  for (let i = 0; i <= 120; i++) {
    ride.tick((ride.duration * i) / 120);
    ride.root.updateMatrixWorld(true);
    for (const seat of ride.seats)
      for (const v of points)
        gap = Math.min(
          gap,
          origin.copy(v).applyMatrix4(seat.matrixWorld).y - 1.914,
        );
  }
  return {
    lod,
    checks: errors.length,
    maxError: Math.max(...errors),
    poses: 121 * ride.seats.length,
    gap,
  };
}
const old = (await import(process.argv[2] + "/art.ts")).model;
const rows = [3, 18].map((l) => ({
  before: walkway(old, l),
  after: walkway(model, l),
  stairs: stairs(l),
}));
console.log(JSON.stringify(rows, null, 2));
for (const r of rows) {
  assert(r.before.blocked > 0 && r.after.blocked === 0);
  assert(r.stairs.maxError < 0.02 && r.stairs.gap > 0);
}
