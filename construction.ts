import * as T from "three";
import { batch, model, trackAssembly } from "./art.ts";
import { bankAt, profile, radius, Route, survey } from "./flight.ts";
import { types, type Building, type Park } from "./sim.ts";
import { releaseModel } from "./lod.ts";
import { pieceError } from "./pieces.ts";

// Parameterise a bounded Hermite interval by its own arc length. No last-to-first span.
class Interval extends T.Curve<T.Vector3> {
  route: Route;
  index: number;
  constructor(route: Route, index: number) {
    super();
    this.route = route;
    this.index = index;
    this.arcLengthDivisions = 100;
  }
  getPoint(t: number, out = new T.Vector3()) {
    return this.route.getPoint((this.index + t) / this.route.spans, out);
  }
}
export function openSurvey(park: Park, b: Building) {
  const points = b.points,
    curve = new Route(points, true),
    length = curve.getLength(),
    count = Math.max(2, Math.ceil(length / 0.52));
  const samples = Array.from({ length: count + 1 }, (_, i) => {
    const u = Math.min(1, (i * 0.52) / length);
    return {
      u,
      p: curve.getPointAt(u),
      segment: Math.min(
        curve.spans - 1,
        Math.floor(curve.getUtoTmapping(u, 0) * curve.spans),
      ),
    };
  });
  const layout = survey(park, b, types, { length, samples });
  let warning = layout.risk?.message || "";
  let issue = pieceError(points) || layout.error;
  for (let j = 1; j < points.length; j++)
    if (curve.pts[j].distanceTo(curve.pts[j - 1]) < 0.12)
      issue = "相鄰接點重疊，請拉開";
  if (length > 1100) issue = "路線超過 1100 公尺";
  for (let i = 1; i < count && !warning; i++) {
    const { p, segment } = samples[i],
      q = samples[i + 1].p;
    const prefix = "第 " + (segment + 1) + " 段 · ";
    if (radius(samples[i - 1].p, p, q) < 1.95)
      warning = prefix + "轉彎過急，請加長";
    else if (Math.abs(p.y - q.y) > 0.78 * p.distanceTo(q))
      warning = prefix + "坡度太陡";
    else
      for (let j = i - 1; j >= 0; j--) {
        if ((samples[i].u - samples[j].u) * length <= 4.6) continue;
        const a = samples[j].p;
        if (
          Math.abs(a.y - p.y) < 4.2 &&
          (a.x - p.x) ** 2 + (a.z - p.z) ** 2 < 3.3 ** 2
        ) {
          warning = prefix + "軌道交錯，請調整高度";
          break;
        }
      }
  }
  return { curve, samples, layout, issue, warning };
}
type Part = { key: string; group: T.Group };
export class Construction {
  root: T.Group;
  deck: T.Object3D;
  parts = new Map<number, Part>();
  material = new T.MeshStandardMaterial({
    transparent: true,
    opacity: 0.57,
    depthWrite: false,
    roughness: 0.38,
  });
  key = "";
  rebuilt = 0;
  issue = "";
  warning = "";
  samples: { p: T.Vector3; segment: number }[] = [];
  constructor(b: Building) {
    this.root = model(b, true).root;
    this.root.name = "construction";
    this.deck = this.root.children[0];
  }
  remove(index: number) {
    const part = this.parts.get(index);
    if (part) {
      this.deck.remove(part.group);
      releaseModel(part.group);
      this.parts.delete(index);
    }
  }
  dispose() {
    this.root.removeFromParent();
    releaseModel(this.root);
    this.material.dispose();
    this.parts.clear();
  }
  update(park: Park, b: Building, plan: number[][] | null) {
    const n = b.points,
      points = plan ?? n;
    const key = JSON.stringify([n.length, points, !!plan]);
    if (key === this.key) return;
    this.key = key;
    this.rebuilt = 0;
    const used = new Set<number>();
    const install = (
      i: number,
      id: string,
      ghost: boolean,
      build: (group: T.Group) => void,
    ) => {
      used.add(i);
      if (this.parts.get(i)?.key === id) return;
      this.remove(i);
      const group = new T.Group();
      group.name = ghost ? "next" : "placed";
      build(group);
      batch(group);
      for (const m of group.children)
        if (m instanceof T.Mesh && ghost) {
          m.material = this.material;
          m.castShadow = false;
          m.renderOrder = 3;
        }
      this.deck.add(group);
      this.parts.set(i, { key: id, group });
      this.rebuilt++;
    };
    if (!plan) {
      const run = profile(n),
        layout = survey(park, b, types);
      this.samples = run.samples;
      this.issue = run.error || layout.error;
      this.warning = (layout.risk || run.risk)?.message || "";
      install(-1, key, false, (g) =>
        trackAssembly(g, { ...b, piers: layout.piers }, run),
      );
    } else {
      const draft = { ...b, points },
        open = openSurvey(park, draft);
      this.samples = open.samples.filter((s) => s.segment < n.length - 1);
      this.issue = open.issue;
      this.warning = open.warning;
      const color = this.issue ? 0xff4334 : this.warning ? 0xffaa27 : 0x21fbea;
      this.material.color.setHex(color);
      this.material.emissive.setHex(color).multiplyScalar(0.32);
      const curve = open.curve,
        spans = curve.spans;
      const posts = Array.from(
        { length: spans },
        () => [] as { u: number; base: number }[],
      );
      const lengths = curve.getLengths();
      for (const post of open.layout.piers) {
        const i = Math.min(
          spans - 1,
          Math.floor(curve.getUtoTmapping(post.u, 0) * spans),
        );
        const lo = lengths[i * 100],
          hi = lengths[(i + 1) * 100];
        if (hi > lo)
          posts[i].push({
            u: T.MathUtils.clamp(
              (post.u * curve.getLength() - lo) / (hi - lo),
              0,
              1,
            ),
            base: post.base,
          });
      }
      for (let i = 0; i < spans; i++) {
        const ghost = i >= n.length - 1;
        if (curve.pts[i].distanceTo(curve.pts[i + 1]) < 0.12) continue;
        const id = JSON.stringify([
          ghost,
          points.slice(Math.max(0, i - 1), i + 3),
          posts[i].map((p) => [Math.round(p.u * 10000), p.base]),
        ]);
        install(i, id, ghost, (g) => {
          const arc = new Interval(curve, i);
          trackAssembly(
            g,
            { ...draft, piers: posts[i] },
            {
              curve: arc,
              length: arc.getLength(),
              segment: () => i,
              roll: (u) => bankAt(points, i + arc.getUtoTmapping(u, 0)),
            },
            false,
          );
        });
      }
    }
    for (const i of this.parts.keys()) if (!used.has(i)) this.remove(i);
  }
}
