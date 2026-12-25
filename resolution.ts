// Only opt-in, wide management views may spend more pixels than Power Saver.
// Hysteresis keeps a small pinch near the threshold from reallocating buffers.
export function wideView(
  enabled: boolean,
  management: boolean,
  distance: number,
  active: boolean,
) {
  return enabled && management && distance >= (active ? 65 : 75);
}

export function pixelRatio(
  low: boolean,
  wide: boolean,
  dpr: number,
  area: number,
) {
  if (!low) return Math.min(1.65, dpr);
  if (!wide) return Math.min(1, dpr);
  // Bound extra raster work on tablets. Never reduce the original resolution.
  return Math.min(
    dpr,
    1.25,
    Math.max(1, Math.sqrt(600000 / Math.max(1, area))),
  );
}
