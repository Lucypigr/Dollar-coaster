import { MathUtils } from "three";
const smooth = MathUtils.smoothstep;
export const stopHeight = 1.64,
  liftRadius = 4.31,
  deck = 0.761,
  rise = 0.746;
// Normalised approach time runs backwards on departure. The footboard
// retracts only after the outside boot has cleared its inner edge.
export const elevation = (t: number) =>
  (t < 0.8 ? rise * smooth(t, 0.68, 0.8) : pelvis(t) - 0.75 - deck) *
  (1 - smooth(t, 0.89, 1));
export const astride = (t: number) => smooth(t, 0.8, 1);
export const approach = (t: number) => 1 - smooth(t, 0.809, 0.957);
export function pelvis(t: number) {
  const shift = smooth(t, 0.8, 0.86);
  const crest = smooth(t, 0.83, 0.91) * (1 - smooth(t, 0.91, 1));
  return (
    deck +
    rise +
    0.75 +
    0.105 * shift +
    0.105 * crest -
    0.252 * smooth(t, 0.91, 0.993)
  );
}
// Riding pose is expressed in the local forward frame. The inside leg
// passes over the cantle first, then folds down beside the barrel.
export function crossingLeg(blend: number, d: number) {
  const rise = smooth(blend, 0.11, 0.37);
  const settle = smooth(blend, 0.53, 0.88);
  const arc = rise * (1 - settle);
  const tuck = 0.39 * smooth(blend, 0.6, 0.87) * (1 - smooth(blend, 0.915, 1));
  const fold = smooth(blend, 0, 0.106) * (1 - smooth(blend, 0.16, 0.36));
  const s = d > 0 ? settle : smooth(blend, 0.425, 0.875);
  return {
    pitch: (d > 0 ? 0.52 * arc + 0.78 * fold : 0) - 0.66 * s,
    spread: (d > 0 ? arc * 1.46 : 0) + d * 0.62 * s,
    bend: (d > 0 ? 0.46 * arc + 1.31 * fold : 0) + 0.74 * s + tuck,
    roll: -d * (0.62 * s - 0.84 * tuck),
  };
}
