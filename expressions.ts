import * as T from "three";
import { tastes } from "./life.ts";
import { types } from "./sim.ts";

export function describe(p: any) {
  const fmt = (x: number) => Math.round(Math.min(100, x || 0));
  const phase =
    p.state === "queue"
      ? "排隊 " + Math.floor(p.wait) + " 秒"
      : p.state === "ride"
        ? "進行中"
        : p.pause
          ? "停留"
          : "步行";
  return [
    phase + " · " + (p.intent || "找方向"),
    "「" + (p.thought || "想先逛逛。") + "」",
    "心情 " +
      fmt(p.happy) +
      "　體力 " +
      fmt(100 - p.tired) +
      "　不適 " +
      fmt(p.sick),
    "飢餓 " +
      fmt(p.hunger) +
      "　口渴 " +
      fmt(p.thirst) +
      "　如廁 " +
      fmt(p.bladder),
    "預算 $" + Math.floor(p.money) + " · " + tastes[p.style ?? 0],
    (p.partyKind && p.friend
      ? p.partyKind + "同行 · 會合 " + (p.reunions || 0)
      : "散客") +
      " · 觀景 " +
      (p.views || 0) +
      (p.waste ? " · 待回收 " + p.waste : ""),
    "偏好 " +
      (types[p.fav]?.[0] ?? "散步") +
      (p.friend ? " · 朋友 #" + p.friend : ""),
  ].join("\n");
}
export function guestView() {
  const bubbles = Array.from({ length: 3 }, () => {
    const el = document.createElement("div");
    el.className = "thought";
    el.hidden = true;
    document.body.append(el);
    return el;
  });
  const hits: { p: any; x: number; y: number; r: number }[] = [];
  const point = new T.Vector3(),
    heard = new WeakMap<object, number>();
  let local = 0,
    nearby = 0,
    used = 0,
    ctx: AudioContext,
    quiet = 0;
  function vocal(p: any, dist: number) {
    if (
      !ctx ||
      ctx.state !== "running" ||
      quiet > ctx.currentTime ||
      (heard.get(p) ?? 0) > ctx.currentTime
    )
      return;
    const sick = p.action === "retch",
      fear = p.action === "fear";
    if (
      !sick &&
      !fear &&
      p.action !== "smile" &&
      p.action !== "cheer" &&
      p.action !== "talk"
    )
      return;
    heard.set(p, ctx.currentTime + 4);
    quiet = ctx.currentTime + Math.max(0.84, 1.6 - local * 0.038);
    for (let i = 0; i < (fear ? 1 : 2); i++) {
      const t = ctx.currentTime + i * 0.18,
        len = sick ? 0.22 : fear ? 0.35 : 0.136;
      const src = ctx.createOscillator(),
        gain = ctx.createGain();
      src.type = sick ? "sawtooth" : "triangle";
      const base = (sick ? 97 : fear ? 530 : 275) + (p.uid % 7) * 9;
      src.frequency.setValueAtTime(base, t);
      src.frequency.exponentialRampToValueAtTime(
        base * (fear ? 1.85 : 1.22),
        t + 0.045,
      );
      src.frequency.exponentialRampToValueAtTime(
        base * (sick ? 0.39 : 0.82),
        t + len,
      );
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.07 / (1 + dist * 0.16), t + 0.024);
      gain.gain.linearRampToValueAtTime(0, t + len);
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(t);
      src.stop(t + len + 0.01);
    }
  }
  return {
    enable() {
      ctx ??= new AudioContext();
      void ctx.resume();
    },
    reset() {
      local = nearby;
      nearby = 0;
      hits.length = 0;
      used = 0;
    },
    hit(x: number, y: number) {
      let selected,
        best = Infinity;
      for (const h of hits) {
        const d = Math.hypot(h.x - x, h.y - y);
        if (d < h.r && d < best) {
          best = d;
          selected = h.p;
        }
      }
      return selected;
    },
    draw(p: any, o: T.Object3D, cam: T.Camera, sound: boolean) {
      const dist = cam.position.distanceTo(o.position);
      if (dist > 64) return;
      point.copy(o.position);
      point.y += p.state === "ride" ? 0.52 : 1.12;
      point.project(cam);
      if (
        Math.abs(point.x) > 1 ||
        Math.abs(point.y) > 1 ||
        Math.abs(point.z) > 1
      )
        return;
      const x = (point.x + 1) * innerWidth * 0.5,
        y = (1 - point.y) * innerHeight * 0.5;
      const r = Math.min(36, Math.max(12, (innerHeight * 0.5) / dist));
      hits.push({ p, x, y, r });
      if (dist <= 22) nearby++;
      if (!p.speech || dist > 22) return;
      if (sound) vocal(p, dist);
      if (used >= bubbles.length || x < 72 || x > innerWidth - 72) return;
      const top = y - (innerHeight * 1.16) / dist - 32;
      if (top < 63 || top > innerHeight - 90) return;
      // Keep the other guests selectable and audible. Deduplicate only
      // this frame's captions, before using a slot for the next speaker.
      if (!p.thought) return;
      for (let i = 0; i < used; i++) {
        const shown = bubbles[i];
        if (shown.textContent === p.thought) return;
        if (
          Math.abs(parseFloat(shown.style.left) - x) < 164 &&
          Math.abs(parseFloat(shown.style.top) - top) < 41
        ) return;
      }
      const el = bubbles[used++];
      el.style.left = x + "px";
      el.style.top = top + "px";
      el.hidden = false;
      if (el.textContent !== p.thought) el.textContent = p.thought;
    },
    finish() {
      for (let i = used; i < bubbles.length; i++) bubbles[i].hidden = true;
    },
  };
}
