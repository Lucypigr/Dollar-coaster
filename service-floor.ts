import { MathUtils } from "three";
import { types } from "./facilities.ts";
import { roadLanding } from "./aisle.ts";
import { port, type Building } from "./sim.ts";
const { lerp, smoothstep } = MathUtils;
export const terraceTables = [-3.9, -1.3, 1.3, 3.9];
export function servicePlace(k: number, i: number) {
  if (k === 35)
    return {
      x: terraceTables[Math.floor(i / 2)] + (i % 2 ? 0.53 : -0.53),
      z: 4.57,
    };
  if (k === 37)
    return {
      x: ((i % 5) - 2) * 1.37 + (i < 5 ? -0.31 : 0.31),
      z: i < 5 ? 4.12 : 5.27,
    };
  return { x: (i - (types[k][4] - 1) / 2) * 0.93, z: 2.08 };
}

// Rendering follows the simulation's frozen queue position and final road cell.
// No additional timer, order, navigation state or save data.
export function serviceFrame(
  b: Building,
  i: number,
  p: { x: number; z: number },
  t: number,
) {
  const k = b.k,
    place = servicePlace(k, i),
    show = k === 37,
    meal = k === 35;
  const c = Math.cos(b.a),
    s = Math.sin(b.a);
  const [ex, ez] = port(b, true),
    end = roadLanding(i, b.batch, k);
  const delay = (i % 5) * 0.009 + (show && i >= 5 ? 0.055 : 0);
  const enter = smoothstep(t, delay, 0.24 + delay),
    leave = smoothstep(t, 0.74 + delay * 0.55, 1);
  const weight = enter - leave;
  const seat =
    meal || k === 36
      ? smoothstep(t, 0.22 + delay, 0.34 + delay) - smoothstep(t, 0.65, 0.755)
      : 0;
  const away =
    k <= 34 ? smoothstep(t, 0.29, 0.48) - smoothstep(t, 0.75, 0.96) : 0;
  const x = place.x,
    z = place.z + away * 0.66;
  const floor = show || meal ? 0.56 : 0.11;
  const atDeck = smoothstep(weight, 0.46, 0.82);
  const angle = show ? Math.atan2(x, 4) : 0;
  return {
    x: lerp(
      lerp(p.x, b.x + x * c + z * s, enter),
      ex + end.x * c + end.z * s,
      leave,
    ),
    z: lerp(
      lerp(p.z, b.z + z * c - x * s, enter),
      ez + end.z * c - end.x * s,
      leave,
    ),
    y: lerp(0.11, b.h + floor, atDeck) + 0.59 * seat,
    yaw:
      b.a +
      (Math.PI + angle) * weight * (1 - 0.83 * away) +
      Math.PI * (1 - enter),
    pose:
      weight < 0.985
        ? ("walk" as const)
        : show
          ? ("choose" as const)
          : ("shop" as const),
    blend: seat,
    service: (t - delay - 0.18) / 0.57,
  };
}
