import { station, design, profile } from "../flight.ts";
import { presets, appendPiece, connect } from "../pieces.ts";
import { fresh, make, configure } from "../sim.ts";
export const cases = {};
for (const k of ["wave", "stall", "cross", "fast", "release", "rough"]) {
  let points = design(3);
  if (k === "cross" || k === "fast") {
    points.slice(2).forEach((p) => (p[1] = 3));
    if (k === "fast") points[4][4] = 2;
  } else if (k === "release") {
    points = design(1);
    points[5][4] = 0;
  } else if (k === "rough") {
    points = design(0);
    points[4][1] = 13;
  } else
    points = connect(
      appendPiece(
        appendPiece(
          station,
          "起伏",
          k === "wave" ? presets.起伏 : [24, 0, 5, 0, 0],
        ),
        "環形",
        presets.環形,
      ),
    );
  const s = fresh(),
    b = make(1, 0, 20),
    d = make(0, 0, 44);
  s.items.push(d, b);
  d.id = s.next++;
  b.id = s.next++;
  b.points = points;
  b.cycle = profile(points).time;
  configure(s, b);
  cases[k] = s;
}
if (process.argv[1]?.endsWith("trial-fixtures.mjs"))
  console.log(JSON.stringify(cases));
