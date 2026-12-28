// The route parameter eases into and out of the station. The splash is
// authored in route space, not in seconds or linear cycle progress.
const tau = 2 * Math.PI;
export const driveAngle = (u: number) => tau * u - Math.sin(tau * u);
export const surge = (angle: number) =>
  Math.exp(-(((angle / tau - 0.808) / 0.054) ** 2));

// Keep the cabin's forward view between its corner posts. These angles
// are relative to the actual seat, before the player's drag input.
export function seatView(k: number) {
  return {
    yaw: 0,
    pitch: k === 28 ? 0.08 : k === 27 || k === 29 ? 0.14 : k === 21 ? 0.03 : -0.18,
  };
}
export const pendulumSpan = 5.85;
