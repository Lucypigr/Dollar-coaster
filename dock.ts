import { MathUtils } from "three";

// The ten concentric steps connect the paved apron to the fixed landing.
// Radii and elevations are shared by the mesh and boarding animation.
export const landing = {
  base: 0.3,
  inner: 4.85,
  run: 0.32,
  rise: 0.16,
  steps: 10,
};
export const treadRadius = (step: number) =>
  landing.inner + (landing.steps - step) * landing.run;
export const treadHeight = (step: number) => landing.base + step * landing.rise;
export function apronHeight(radius: number) {
  let h = landing.base;
  for (let step = 1; step <= landing.steps; step++) {
    const r = treadRadius(step);
    h += landing.rise * (1 - MathUtils.smoothstep(radius, r - 0.14, r + 0.14));
  }
  return h;
}

// Keep the stairs and the standing headroom clear between the two knees.
export const trestle = {
  base: 8.15,
  knee: 6.24,
  height: 6.48,
  axle: 11,
  width: 3.32,
};
