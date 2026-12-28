import { theatreCue } from "./theatre.ts";
import { driveAngle, surge } from "./ride-motion.ts";

export function motorProfile(k: number, t: number) {
  if (t <= 0 || t >= 1 || k < 14 || (k > 30 && k !== 37)) return;
  const speed = Math.sin(Math.PI * t) ** 2;
  const angle = driveAngle(t);
  if (k >= 23 && k <= 26) {
    const impact = k === 24 || k === 26 ? surge(angle) : 0;
    const chop = k === 23 ? Math.abs(Math.sin(17 * angle)) : 0;
    return {
      type: "wash",
      pitch: 540 + 810 * speed + 2300 * impact + 420 * chop,
      level: 0.057 + 0.053 * speed + 0.29 * impact + 0.042 * chop,
      duration: 0.32,
      gap: 0.128 - 0.058 * speed,
    };
  }
  // Wheel joints, spinning propellers, audience claps and pneumatic brakes.
  if (k === 20)
    return {
      type: "rail",
      pitch: 760 + 340 * speed,
      level: 0.18,
      duration: 0.105,
      gap: 0.32 - 0.21 * speed,
    };
  if (k === 37)
    return {
      type: "clap",
      pitch: 1750,
      level: 0.19,
      duration: 0.095,
      gap: 0.24 - 0.13 * speed,
    };
  const swing = k === 14 ? Math.abs(Math.cos(10 * Math.PI * t)) : 1;
  const intensity = speed * swing;
  if (k === 22) {
    const lift = Math.max(0, Math.sin(2 * Math.PI * t));
    return {
      type: "wind",
      pitch: 480 + 610 * lift + 200 * speed,
      level: 0.034 + 0.044 * speed + 0.065 * lift,
      duration: 0.56,
      gap: 0.38 - 0.15 * speed,
    };
  }
  const prop = k === 21;
  if (k === 27 || k === 29) {
    const { light, rise } = theatreCue(k === 27, t);
    // Shape the existing filtered noise voice, with no extra audio sources.
    return k === 27
      ? {
          type: "breath",
          pitch: 240 + 1080 * light,
          level: 0.06 + 0.19 * light,
          duration: 0.52,
          gap: 0.39 - 0.18 * light,
        }
      : {
          type: "wind",
          pitch: 510 + 910 * rise,
          level: 0.037 + 0.065 * light,
          duration: 0.48,
          gap: 0.31,
        };
  }
  return {
    type: prop ? "prop" : "motor",
    pitch: 57 + 3 * (k - 14) + 74 * intensity,
    level: 0.052 * (0.5 + 0.5 * intensity),
    duration: prop ? 0.26 : 0.46,
    gap: prop ? 0.17 - 0.09 * speed : 0.46 - 0.12 * intensity,
  };
}

// One shared noise buffer per context. Neither its contents nor the offset
// of each shot consume any random numbers from the park simulation.
export class MotorBus {
  private readonly noise: AudioBuffer;
  private readonly output: GainNode;
  private offset = 0;
  private next = 0;
  private last = new WeakMap<object, number>();
  private best?: { ride: object; k: number; t: number; d: number };
  private readonly ctx: BaseAudioContext;
  constructor(ctx: BaseAudioContext) {
    this.ctx = ctx;
    this.output = ctx.createGain();
    this.output.connect(ctx.destination);
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    let seed = 6117;
    for (let i = 0; i < data.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      data[i] = seed / 2147483648 - 1;
    }
  }
  mute(value: boolean) {
    const g = this.output.gain,
      now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setTargetAtTime(value ? 0 : 1, now, 0.006);
    this.best = undefined;
  }
  offer(
    ride: object,
    k: number,
    t: number,
    d: number,
    now = this.ctx.currentTime,
  ) {
    if (!(d >= 0 && d < 46 && t > 0 && t < 1) || k < 14 || (k > 30 && k !== 37))
      return;
    if (now < this.next || now < (this.last.get(ride) ?? 0)) return;
    if (!this.best || d < this.best.d) this.best = { ride, k, t, d };
  }
  flush(now = this.ctx.currentTime) {
    const best = this.best;
    this.best = undefined;
    if (!best || now < this.next) return;
    const { ride, k, t, d } = best;
    const p = motorProfile(k, t);
    if (!p) return;
    this.next = now + 0.053;
    this.last.set(ride, now + p.gap);
    const ctx = this.ctx,
      gain = ctx.createGain(),
      filter = ctx.createBiquadFilter();
    const end = now + p.duration;
    const noisy = p.type !== "motor" && p.type !== "prop";
    filter.type =
      p.type === "clap" || p.type === "rail" ? "bandpass" : "lowpass";
    filter.frequency.value = noisy ? p.pitch : Math.min(1100, p.pitch * 5);
    filter.Q.value = 0.72;
    gain.gain.setValueAtTime(0.00001, now);
    gain.gain.linearRampToValueAtTime(
      p.level * (1 - d / 46),
      now + Math.min(0.021, p.duration * 0.1),
    );
    gain.gain.exponentialRampToValueAtTime(0.00001, end);
    filter.connect(gain).connect(this.output);
    if (noisy) {
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      this.offset = (this.offset + 0.137) % 0.5;
      src.connect(filter);
      src.start(now, this.offset, p.duration);
    } else {
      const src = ctx.createOscillator();
      src.type = p.type === "prop" ? "sawtooth" : "triangle";
      src.frequency.setValueAtTime(p.pitch, now);
      src.frequency.exponentialRampToValueAtTime(p.pitch * 0.78, end);
      src.connect(filter);
      src.start(now);
      src.stop(end);
    }
    return k;
  }
}

let audio: AudioContext;
export let motors: MotorBus;
export function enableMotors() {
  audio ??= new AudioContext();
  motors ??= new MotorBus(audio);
  motors.mute(false);
  void audio.resume();
}
