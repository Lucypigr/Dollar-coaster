import { appendPiece, presets, type Piece } from "./pieces.ts";
import * as T from "three";
import { Route, profile, station, validNodes, design } from "./flight.ts";
import type { Building } from "./sim.ts";
const up = new T.Vector3(0, 1, 0);
export class Sketch {
  simple = true;
  manual = false;
  handles = false;
  edit = false;
  top = false;
  samples: { segment: number; p: T.Vector3 }[] = [];

  kind: Piece = "環形";
  options = [...presets.環形];
  anchor = -1;
  heat = false;
  plan() {
    return appendPiece(this.nodes, this.kind, this.options);
  }
  index = 2;
  closed = true;
  advanced = false;
  vertical = false;
  past: string[] = [];
  future: string[] = [];
  layer = document.createElement("canvas");
  drag: null | { id: number; start: number[]; y: number; original: string } =
    null;
  bad = -1;
  note = "";
  b: Building;
  cam: T.Camera;
  constructor(b: Building, cam: T.Camera, canvas: HTMLCanvasElement) {
    this.b = b;
    this.simple = !b.id;
    this.cam = cam;
    this.layer.style.pointerEvents = "none";
    canvas.after(this.layer);
    if (b.points[0].length === 3)
      b.points = b.id
        ? [
            ...structuredClone(station),
            ...b.points.slice(2).map((p) => [...p, 0, 1, b.bend]),
          ]
        : design(0);
  }
  get nodes() {
    return this.b.points;
  }
  get selected() {
    return this.nodes[this.index];
  }
  snapshot() {
    return JSON.stringify([this.nodes, this.index, this.closed]);
  }
  restore(s: string) {
    [this.b.points, this.index, this.closed] = JSON.parse(s);
  }
  record(s: string) {
    if (s !== this.snapshot()) {
      this.past.push(s);
      if (this.past.length > 80) this.past.shift();
      this.future = [];
    }
  }
  change(fn: () => void) {
    const s = this.snapshot();
    this.note = "";
    fn();
    this.record(s);
  }
  undo(forward = false) {
    const stack = forward ? this.future : this.past;
    if (stack.length) {
      this.note = "";
      this.anchor = -1;
      (forward ? this.past : this.future).push(this.snapshot());
      this.restore(stack.pop()!);
    }
  }
  load(points: number[][]) {
    this.anchor = -1;
    if (!validNodes(points)) throw Error("Invalid blueprint");
    this.change(() => {
      this.b.points = structuredClone(points);
      this.closed = true;
      this.index = 2;
    });
  }
  world(p: number[]) {
    return new T.Vector3(p[0], p[1], p[2])
      .applyAxisAngle(up, this.b.a)
      .add(new T.Vector3(this.b.x, this.b.h, this.b.z));
  }
  screen(p: number[]) {
    const v = this.world(p).project(this.cam);
    return [((v.x + 1) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2];
  }
  nearest(x: number, y: number) {
    let best = 21,
      j = -1;
    this.nodes.forEach((p, i) => {
      const [a, b] = this.screen(p),
        d = Math.hypot(x - a, y - b);
      if (d < best) {
        best = d;
        j = i;
      }
    });
    return j;
  }
  down(e: PointerEvent) {
    if (this.simple) return;
    const i = this.nearest(e.clientX, e.clientY);
    if (i < 2) return;
    this.index = i;
    this.drag = {
      id: e.pointerId,
      start: [...this.selected],
      y: e.clientY,
      original: this.snapshot(),
    };
  }
  release(cancel = false) {
    if (!this.drag) return;
    if (cancel) this.restore(this.drag.original);
    else this.record(this.drag.original);
    this.drag = null;
  }
  local(x: number, y: number, h: number) {
    const ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2((x / innerWidth) * 2 - 1, 1 - (2 * y) / innerHeight),
      this.cam,
    );
    const hit = ray.ray.intersectPlane(
      new T.Plane(up, -h - this.b.h),
      new T.Vector3(),
    );
    if (!hit) return;
    hit
      .sub(new T.Vector3(this.b.x, this.b.h, this.b.z))
      .applyAxisAngle(up, -this.b.a);
    return [Math.round(hit.x * 2) / 2, h, Math.round(hit.z * 2) / 2];
  }
  move(x: number, y: number) {
    const d = this.drag;
    if (!d) return;
    if (this.vertical)
      this.selected[1] = T.MathUtils.clamp(
        Math.round((d.start[1] + (d.y - y) / 6) * 2) / 2,
        1.5,
        42,
      );
    else {
      const p = this.local(x, y, d.start[1]);
      if (p) this.selected.splice(0, 3, ...p);
    }
    this.draw();
  }
  tap(x: number, y: number) {
    if (this.simple) return;
    const i = this.nearest(x, y);
    if (!this.manual) {
      let best = 18,
        hit = -1;
      for (const sample of this.samples) {
        if (sample.segment < 1) continue;
        const [a, b] = this.screen(sample.p.toArray()),
          d = Math.hypot(x - a, y - b);
        if (d < best) {
          hit = Math.min(this.nodes.length - 1, sample.segment + 1);
          best = d;
        }
      }
      if (hit >= 2) {
        this.index = hit;
        this.edit = true;
        this.top = true;
      }
      return;
    }
    if (!this.closed) {
      if (i === 0 && this.nodes.length >= 6) {
        this.change(() => (this.closed = true));
        return;
      }
      if (this.nodes.length >= 160) return;
      const p = this.local(x, y, this.nodes.at(-1)[1]);
      if (p)
        this.change(() => {
          this.nodes.push([...p, 0, 1, 0.5]);
          this.index = this.nodes.length - 1;
        });
    } else if (i >= 2) this.index = i;
    else {
      let best = 18;
      for (const s of profile(this.nodes).samples) {
        const [a, b] = this.screen(s.p.toArray()),
          d = Math.hypot(x - a, y - b);
        if (s.segment >= 2 && d < best) {
          this.index = s.segment;
          best = d;
        }
      }
    }
  }
  extend(turn: number, rise: number, bank = 0) {
    if (this.nodes.length >= 160) return;
    const i = this.closed ? this.index : this.nodes.length - 1,
      a = this.nodes[i - 1],
      b = this.nodes[i];
    const yaw = Math.atan2(b[2] - a[2], b[0] - a[0]) + (turn * Math.PI) / 180;
    this.change(() => {
      this.nodes.splice(i + 1, 0, [
        b[0] + 10 * Math.cos(yaw),
        T.MathUtils.clamp(b[1] + rise, 1.5, 42),
        b[2] + 10 * Math.sin(yaw),
        bank,
        rise > 0 ? 1 : 0,
        0.5,
      ]);
      this.index = i + 1;
    });
  }
  private rendered = "";
  draw() {
    const c = this.layer,
      w = innerWidth,
      h = innerHeight,
      dpr = Math.min(2, devicePixelRatio);
    if (c.width !== Math.floor(w * dpr) || c.height !== Math.floor(h * dpr)) {
      c.width = w * dpr;
      c.height = h * dpr;
    }
    // Skip repainting the overlay between camera or track edits.
    const key = JSON.stringify([
      w,
      h,
      dpr,
      this.cam.matrixWorld.elements,
      this.cam.projectionMatrix.elements,
      this.nodes,
      this.simple,
      this.manual,
      this.handles,
      this.edit,
      this.kind,
      this.options,
      this.index,
      this.anchor,
      this.closed,
      this.heat,
      this.bad,
      !!this.drag,
    ]);
    if (this.rendered === key) return;
    this.rendered = key;
    const g = c.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const line = (a: number[], b: number[], color: string, width: number) => {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.stroke();
    };
    g.lineCap = "round";
    const pts = this.nodes.map((p) => this.screen(p));
    if (!this.simple) {
      if (this.heat && this.closed) {
        for (const s of profile(this.nodes).samples) {
          const [x, y] = this.screen(s.p.toArray());
          g.fillStyle =
            s.g > 2 ? "#ff493f" : s.g > 1.25 ? "#ffde64" : "#59dbff";
          g.fillRect(x - 2, y - 2, 4, 4);
        }
      }
      pts.forEach(([x, y], i) => {
        if (
          i !== this.index &&
          !this.manual &&
          !this.handles &&
          !(
            this.anchor >= 2 &&
            i >= Math.min(this.index, this.anchor) &&
            i <= Math.max(this.index, this.anchor)
          )
        )
          return;
        const active = i === this.index;
        g.beginPath();
        g.arc(x, y, active ? 9 : 6, 0, Math.PI * 2);
        g.strokeStyle = "#153744";
        g.lineWidth = 4;
        g.stroke();
        g.strokeStyle = active ? "#ffcf43" : "#fbfffa";
        g.lineWidth = 2.5;
        g.stroke();
        if (i < 2 && this.manual) {
          g.fillStyle = "#fff";
          g.fillText(i ? "發" : "回", x - 4, y + 3);
        }
      });
      return;
    }
    if (this.simple && !this.closed) {
      const planned = this.plan(),
        curve = new Route(planned);
      let prev = pts[0];
      for (let j = 1; j < planned.length; j++) {
        const color = j >= pts.length ? "#ffcb38" : "#62ffe5";
        g.beginPath();
        g.moveTo(prev[0], prev[1]);
        for (let k = 1; k <= 10; k++) {
          const v = curve.getPoint((j - 1 + k / 10) / planned.length),
            q = this.screen(v.toArray());
          g.lineTo(q[0], q[1]);
          prev = q;
        }
        g.strokeStyle = "#0e3949";
        g.lineWidth = 8;
        g.stroke();
        g.strokeStyle = color;
        g.lineWidth = 4;
        g.stroke();
        const a = planned[j],
          end = this.screen(a);
        line(end, this.screen([a[0], 0, a[2]]), "#143747aa", 2);
        if (j >= pts.length) {
          const angle = (a[3] * Math.PI) / 180,
            dir = curve.getTangent(j / planned.length);
          const side = new T.Vector3(dir.z, 0, -dir.x)
            .normalize()
            .applyAxisAngle(dir, angle)
            .multiplyScalar(1.5);
          const v = new T.Vector3(...a.slice(0, 3));
          line(
            this.screen(v.clone().add(side).toArray()),
            this.screen(v.sub(side).toArray()),
            color,
            3,
          );
        }
      }
    } else if (!this.closed || this.drag) {
      for (let i = 1; i < pts.length; i++)
        line(pts[i - 1], pts[i], "#ffd878", 5);
      if (this.closed) line(pts.at(-1), pts[0], "#ffd878", 5);
    } else {
      const f = profile(this.nodes),
        danger = new Set(
          f.dangers
            .filter((h) => h.severity >= 30)
            .map((h) => f.samples[h.index].segment),
        ),
        path = f.samples.map((s) => this.screen(s.p.toArray()));
      for (const width of [8, 4])
        path.forEach((p, i) => {
          const s = f.samples[i];
          if (s.gap || f.samples[(i + 1) % path.length].gap) return;
          line(
            p,
            path[(i + 1) % path.length],
            width === 8
              ? "#143747"
              : !this.simple && this.heat
                ? s.g > 2
                  ? "#ff493f"
                  : s.g > 1.25
                    ? "#ffde64"
                    : "#59dbff"
                : danger.has(s.segment) ||
                    (this.bad >= 0 &&
                      s.segment === f.samples[this.bad]?.segment)
                  ? "#ff413a"
                  : s.warning.startsWith("慢")
                    ? "#7acaff"
                    : s.warning
                      ? "#ff9933"
                      : s.segment === this.index
                        ? "#ffeb73"
                        : "#63ffe3",
            width,
          );
        });
    }
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "bold 12px system-ui";
    pts.forEach(([x, y], i) => {
      const p = this.nodes[i];
      line([x, y], this.screen([p[0], 0, p[2]]), "#123a4588", 1.5);
      g.fillStyle =
        i === this.index ||
        (!this.simple &&
          this.anchor >= 2 &&
          i >= Math.min(this.index, this.anchor) &&
          i <= Math.max(this.index, this.anchor))
          ? "#ffdb66"
          : i < 2
            ? "#ba4733"
            : "#104854";
      g.beginPath();
      g.arc(x, y, i === this.index ? 14 : 11, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#fff";
      g.stroke();
      g.fillStyle = i === this.index ? "#163a42" : "white";
      g.fillText(i === 0 ? "回" : i === 1 ? "發" : String(i + 1), x, y);
    });
  }
}
