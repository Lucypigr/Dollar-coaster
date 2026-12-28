// The route parameter eases into and out of the station. The splash is
// authored in route space, not in seconds or linear cycle progress.
const tau = 2 * Math.PI;
export const driveAngle = (u: number) => tau * u - Math.sin(tau * u);
export const surge = (angle: number) =>
  Math.exp(-(((angle / tau - 0.808) / 0.054) ** 2));
