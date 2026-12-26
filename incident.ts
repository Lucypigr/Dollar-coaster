import * as T from "three";
import type { Building, Incident } from "./sim.ts";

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
      if (e.hit == null) return;
      const elapsed = e.elapsed + acc - e.hit;
      if (!heard.has(e)) {
        heard.add(e);
        if (audio && elapsed < 0.5) impact(e);
      }
      if (e.kind === "失速" || elapsed > 1.35) return;
      seat.getWorldPosition(anchor);
      anchor.y -= 1.3;
      for (let i = 0; i < 36 && sparks.count < 72; i++) {
        const t = elapsed - (i % 6) * 0.08;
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
