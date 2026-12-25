// First seat, camera-space samples at identical times. Count nearby stays and
// static frame separately. Deck and shell are included when they cross a ray.
import { PerspectiveCamera, Raycaster } from "three";
import { make } from "../sim.ts";
import { model } from "../art.ts";
const ship = model(make(6, 0, 0)),
  eye = ship.seats[0],
  boat = eye.parent.parent;
const hull = boat.children.find((m) => m.isMesh && !m.isInstancedMesh);
const frame = ship.root.children[0].children.find(
  (m) => m.isMesh && m.geometry.attributes.position.count > 1000,
);
const cam = new PerspectiveCamera(49, 844 / 500, 0.06, 560),
  ray = new Raycaster();
const rows = [];
for (const yaw of [
  -0.3, -0.18, 0, 0.15, 0.32, 0.48, 0.63, 0.78, 0.94, 1.1, 1.26, 1.42, 1.57,
]) {
  let nearby = 0,
    fixed = 0,
    centre = 0,
    total = 0;
  for (let i = 0; i <= 12; i++) {
    ship.tick((ship.duration * i) / 12);
    ship.root.updateMatrixWorld(true);
    eye.getWorldPosition(cam.position);
    eye.getWorldQuaternion(cam.quaternion);
    cam.rotateY(yaw);
    if (yaw < 0) cam.rotateX(0.085);
    cam.updateMatrixWorld();
    for (let x = -4; x <= 4; x++)
      for (let y = -2; y <= 2; y++) {
        ray.setFromCamera({ x: x / 5, y: y / 3 }, cam);
        total++;
        ray.far = 4;
        if (ray.intersectObject(hull, false).length) {
          nearby++;
          if (Math.abs(x) <= 1) centre++;
          continue;
        }
        ray.far = 12;
        if (ray.intersectObject(frame, false).length) {
          fixed++;
          if (Math.abs(x) <= 1) centre++;
        }
      }
  }
  rows.push({ yaw, nearby, fixed, centre, total });
}
console.table(rows);
