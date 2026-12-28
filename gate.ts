// Dimensions relative to the front edge of the deck, in metres.
export const stile = {
  inner: 1.36,
  outer: 0.19,
  radius: 0.045,
  height: 1.065,
  foot: 0.085,
  cap: 0.064,
  lower: 0.49,
  lane: 0.308,
  split: 0.75,
  shared: 0.73,
};

// Full-width gates share the deck between the boarding and exit windows.
// Transit vehicles unload at the opposite edge of the footprint.
export const festivalPier = 2.02;
export const remoteStation = (k: number) => k === 20 || k === 30;
export function festivalRails(offset: number, rear: boolean) {
  // The illuminated sign pier separates adjoining lanes. A longitudinal
  // rail here would cut across the turn from the outer carousel aisle.
  if (offset && !rear) {
    const side = Math.sign(offset);
    return [-1.94 * side, offset + side * 1.94];
  }
  return [-1.94, 1.94];
}
export function opening(k: number, offset: number, edge: number, side: number) {
  if (k >= 14 && k <= 30) {
    if (edge === 2 && remoteStation(k)) return 2.34;
    if (edge === 0)
      return (
        2.34 + (side * offset > 0 && !remoteStation(k) ? Math.abs(offset) : 0)
      );
  }
  return edge === 0 && side * offset > 0 ? 5.38 : 2.1;
}
