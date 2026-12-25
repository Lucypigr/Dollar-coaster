import * as T from "three";
import type { Building, Incident } from "./sim.ts";

// A constrained skid in the train's local frame. The axle mounts and shells share it.
export function upset(e: Incident, car: number, height: number, acc = 0) {
  const t = Math.max(0, e.elapsed + acc - car * 0.095);
  const pulse = Math.sin(Math.min(Math.PI, t * 6)) * Math.exp(-2 * t);
  const skid = e.kind === "脫軌",
    impact = skid || e.kind === "撞擊";
  const force = Math.min(1, 0.24 + e.speed / 24) * (1 - 0.18 * car);
  const slide = 1 - Math.exp(-t * 3.7);
  const bounce = Math.max(0, t * (3.7 - 5.5 * t));
  return {
    x: skid ? force * slide * 2.25 : impact ? 0.42 * slide * force : 0,
    y: skid
      ? bounce * force -
        Math.min(1.15, Math.max(0, height - 1.25)) *
          T.MathUtils.smoothstep(t, 0.42, 1.1)
      : 0,
    z: impact
      ? force * (slide * 0.9 + pulse * 0.32)
      : e.kind === "失速"
        ? -0.05 * pulse
        : 0.14 * pulse,
    roll: force * (skid ? -0.96 * slide : impact ? 0.28 * slide : 0.06 * pulse),
    pitch: force * pulse * (impact ? 0.43 : 0.13),
    yaw: force * slide * (skid ? 0.52 : impact ? -0.2 : 0),
  };
}
export function alarmFX(scene: T.Scene) {
  const sparks = new T.InstancedMesh(
    new T.OctahedronGeometry(0.075),
    new T.MeshBasicMaterial({ color: 0xffda66 }),
    72,
  );
  sparks.frustumCulled = false;
  sparks.visible = false;
  scene.add(sparks);
  const pivot = new T.Object3D(),
    anchor = new T.Vector3();
  let ctx: AudioContext;
  const heard = new WeakSet<Incident>();
  function impact(e: Incident) {
    if (!ctx || ctx.state !== "running") return;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.75, ctx.sampleRate),
      a = buffer.getChannelData(0);
    let y = 0;
    for (let i = 0; i < a.length; i++) {
      y = 0.75 * y + 0.25 * (Math.random() * 2 - 1);
      a[i] = y * Math.exp((-i / a.length) * 6);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.playbackRate.value = e.kind === "失速" ? 0.62 : 1.15;
    noise.connect(ctx.destination);
    noise.start();
  }
  return {
    enable() {
      ctx ??= new AudioContext();
      void ctx.resume();
    },
    begin() {
      sparks.count = 0;
      sparks.visible = false;
    },
    show(b: Building, seat: T.Object3D, acc: number, audio: boolean) {
      const e = b.incident;
      if (!heard.has(e)) {
        heard.add(e);
        if (audio && e.elapsed < 0.5) impact(e);
      }
      if (e.kind === "失速" || e.elapsed > 1.35) return;
      seat.getWorldPosition(anchor);
      anchor.y -= 1.3;
      for (let i = 0; i < 36 && sparks.count < 72; i++) {
        const t = e.elapsed + acc - (i % 6) * 0.08;
        if (t < 0 || t > 0.82) continue;
        const r = t * (1.4 + e.speed * 0.12) * (1 + (i % 3) * 0.23);
        pivot.position.copy(anchor);
        pivot.position.x += r * Math.sin(i * 2.4);
        pivot.position.z += r * Math.cos(i * 2.4);
        pivot.position.y += t * (2 + (i % 5) - 7 * t);
        pivot.scale.set(1, 1, 3).multiplyScalar(1 - t / 0.85);
        pivot.rotation.set(i, t * 8, i * 1.2);
        pivot.updateMatrix();
        sparks.setMatrixAt(sparks.count++, pivot.matrix);
      }
      sparks.visible = sparks.count > 0;
      sparks.instanceMatrix.needsUpdate = true;
    },
  };
}
