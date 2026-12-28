import { MathUtils, type Object3D } from "three";
import { driveAngle } from "./ride-motion.ts";

const { sin, cos, PI, hypot, atan2 } = Math,
  tau = PI * 2,
  hz = 60;
const { clamp, smoothstep } = MathUtils;
export type Action = "inner" | "outer" | "boost" | "collect";
// View-local challenges never change the park RNG, queue, orders or save.
export const midway = new WeakMap<Object3D, Arena | Lanterns>();
export class Arena {
  readonly cars;
  readonly boat: boolean;
  readonly cycle: number;
  private step = 0;
  private lane = 0;
  private boostUntil = 0;
  private lastHit = -1;
  score = 0;
  constructor(k: number, cycle: number, count: number) {
    this.boat = k === 25;
    this.cycle = cycle;
    this.cars = Array.from({ length: count }, (_, i) => {
      const a = (i * tau) / count;
      return {
        x: 5.22 * sin(a),
        z: 5.22 * cos(a),
        vx: 0,
        vz: 0,
        yaw: a + PI / 2 - 0.54,
        kick: 0,
      };
    });
  }
  get time() {
    return this.step / hz;
  }
  get canBoost() {
    return !this.boostUntil || this.time >= this.boostUntil + 1;
  }
  get active() {
    return this.time > 0 && this.time < this.cycle * 0.76;
  }
  get status() {
    if (!this.active)
      return this.time ? "回站中 · 碰撞 " + this.score : "準備出發";
    return (
      (this.lane < 0 ? "內線" : this.lane > 0 ? "外線" : "自動") +
      " · 碰撞 " +
      this.score +
      (this.time - this.lastHit < 0.44
        ? "！"
        : this.time < this.boostUntil
          ? " · 衝刺中"
          : "")
    );
  }
  act(command: Action) {
    if (!this.active || command === "collect") return false;
    if (command === "boost") {
      if (!this.canBoost) return false;
      this.boostUntil = this.time + 1.2;
    } else this.lane = command === "inner" ? -1 : 1;
    return true;
  }
  release() {
    this.lane = 0;
    this.boostUntil = 0;
  }
  tick(seconds: number) {
    const target = Math.round(seconds * hz);
    if (target < this.step) {
      this.step = this.score = 0;
      this.lastHit = -1;
      this.release();
      this.cars.forEach((p, i) => {
        const a = (i * tau) / this.cars.length;
        p.x = 5.22 * sin(a);
        p.z = 5.22 * cos(a);
        p.vx = p.vz = p.kick = 0;
        p.yaw = a + PI / 2 - 0.54;
      });
    }
    while (this.step < target) {
      this.step++;
      this.integrate();
    }
  }
  private integrate() {
    const n = this.cars.length,
      u = this.time / this.cycle,
      a = driveAngle(u) * (this.boat ? 1 : 2);
    const play = smoothstep(u, 0, 0.12) * (1 - smoothstep(u, 0.76, 0.88));
    const coast = 1 - smoothstep(u, 0.92, 1);
    const response = this.boat ? 3.1 : 5;
    for (let i = 0; i < n; i++) {
      const p = this.cars[i],
        base = a + (i * tau) / n;
      // Alternating pursuit and passing. A player may change the first target.
      const chase =
        (i % 2 ? -1 : 1) * 0.56 * sin(3 * a + Math.floor(i / 2) * 0.47);
      const lead = i === 0 && this.time < this.boostUntil ? 0.53 : 0;
      const steering =
        i === 0 && this.lane ? this.lane * 1.46 : 1.39 * sin(a * 2 + i * 0.91);
      const angle = base + play * (chase + lead),
        r = 5.22 + play * steering;
      const speed = play * (this.boat ? 0.38 : 1.1);
      p.vx +=
        ((r * sin(angle) - p.x) * response ** 2 +
          2 * response * (speed * cos(base) - p.vx)) /
        hz;
      p.vz +=
        ((r * cos(angle) - p.z) * response ** 2 +
          2 * response * (-speed * sin(base) - p.vz)) /
        hz;
      p.x += p.vx / hz;
      p.z += p.vz / hz;
      p.kick *= 0.91;
      const desired = base + PI / 2 - 0.54 + play * 0.43 * sin(3 * a + i);
      // Damp sideways skids instead of snapping the first-person view backwards.
      const forward = p.vx * sin(desired) + p.vz * cos(desired);
      const side = p.vx * cos(desired) - p.vz * sin(desired);
      const steer = atan2(side, 2 + Math.max(0, forward));
      p.yaw +=
        clamp((desired + play * steer - p.yaw) * response, -1.95, 1.95) / hz;
      if (coast < 1) {
        p.x = 5.22 * sin(base) + (p.x - 5.22 * sin(base)) * coast;
        p.z = 5.22 * cos(base) + (p.z - 5.22 * cos(base)) * coast;
        p.yaw = desired + (p.yaw - desired) * coast;
      }
    }
    // Equal masses, collision impulses only while closing. Re-project contacts
    // after wall constraints so a three-way squeeze cannot stack the collars.
    const diameter = this.boat ? 2.62 : 2.68;
    for (let pass = 0; pass < 6; pass++) {
      let overlap = false;
      for (let i = 0; i < n; i++) {
        const p = this.cars[i];
        const radius = hypot(p.x, p.z);
        if (radius > 6.8) {
          const x = p.x / radius,
            z = p.z / radius,
            v = 1.55 * Math.max(0, p.vx * x + p.vz * z);
          p.x = x * 6.8;
          p.z = z * 6.8;
          p.vx -= v * x;
          p.vz -= v * z;
          overlap = true;
        }
        for (let j = i + 1; j < n; j++) {
          const q = this.cars[j],
            dx = q.x - p.x,
            dz = q.z - p.z;
          if (dx * dx + dz * dz >= diameter ** 2) continue;
          const dist = hypot(dx, dz),
            x = dist ? dx / dist : 1,
            z = dist ? dz / dist : 0;
          const push = (diameter - dist) / 2;
          p.x -= push * x;
          p.z -= push * z;
          q.x += push * x;
          q.z += push * z;
          const closing = (p.vx - q.vx) * x + (p.vz - q.vz) * z;
          if (closing > 0) {
            const impulse = closing * (this.boat ? 0.66 : 0.86);
            p.vx -= impulse * x;
            p.vz -= impulse * z;
            q.vx += impulse * x;
            q.vz += impulse * z;
            if (closing > 0.75) {
              p.kick = q.kick = 1;
              if (i === 0 && this.time - this.lastHit > 0.45) {
                this.score++;
                this.lastHit = this.time;
              }
            }
          }
          if (push > 0.0001) overlap = true;
        }
      }
      if (!overlap) break;
    }
  }
}
export class Lanterns {
  readonly stops = [0.105, 0.35, 0.597, 0.829];
  mask = 0;
  target = -1;
  private progress = 0;
  tick(u: number) {
    const v = driveAngle(u) / tau;
    if (v < this.progress) this.mask = 0;
    this.progress = v;
    this.target = this.stops.findIndex(
      (s, i) => !(this.mask & (1 << i)) && s - v >= 0.016 && s - v <= 0.073,
    );
  }
  get score() {
    return this.stops.filter((_, i) => this.mask & (1 << i)).length;
  }
  get status() {
    return (
      "花燈 " +
      this.score +
      "/4 · " +
      (this.score === 4
        ? "全數點亮"
        : this.target >= 0
          ? "現在點燈"
          : "靠近時點燈")
    );
  }
  act(command: Action) {
    if (command !== "collect" || this.target < 0) return false;
    this.mask |= 1 << this.target;
    this.target = -1;
    return true;
  }
}
