// Shared dimensions in metres. The actor faces local +Z after the seat camera's
// half turn. Keep the seat and hand targets independent of the camera lens.
export const grip = { z: 0.34, y: 0.4, radius: 0.05, side: 0.258 };
export const saddleHeight = 0.28;
export const shoulder = 1.264,
  upperLength = 0.306,
  reach = 0.344;
export const hipLift = 0.19,
  hipPivot = 0.78;
// Camera height above each seat's modelling origin (horse uses the mount origin).
export const seatLens = [0, 1.07, 0.91, 1.39, 1.08, 1.04, 1];
export function riderDrop(k: number) {
  return seatLens[k] - hipLift - (k === 3 ? saddleHeight : 0);
}
// Two-link inverse kinematics in the rider's sagittal plane. Both the bridle
// grip and lap bar use the same offset from the hip. Select elbow down.
const fall = shoulder - (hipPivot + grip.y - hipLift);
const distance = Math.hypot(grip.z, fall);
const pitch = Math.atan2(grip.z, fall);
const bend = Math.acos(
  (upperLength ** 2 + distance ** 2 - reach ** 2) /
    (2 * upperLength * distance),
);
export const upperAngle = bend - pitch;
export const lowerAngle = -Math.atan2(
  grip.z + upperLength * Math.sin(upperAngle),
  fall - upperLength * Math.cos(upperAngle),
);
