import { test } from "node:test";
import assert from "node:assert/strict";
import { MotorBus, motorProfile } from "../motors.ts";
import { driveAngle, surge } from "../ride-motion.ts";

test("drive effects cover all ride cycles, not station dwell or inactive services", () => {
  for (let k = 14; k <= 37; k++) {
    for (const t of [0, 1]) assert.equal(motorProfile(k, t), undefined);
    for (let i = 1; i < 100; i++) {
      const p = motorProfile(k, i / 100);
      if (k > 30 && k !== 37) {
        assert.equal(p, undefined);
        continue;
      }
      assert(
        p.level > 0 &&
          p.level < 0.5 &&
          p.gap >= 0.053 &&
          p.duration > 0 &&
          p.pitch > 0,
      );
    }
  }
});
test("flume and slide surge track the visible splash, not linear time", () => {
  for (const k of [24, 26]) {
    const values = Array.from(
      { length: 999 },
      (_, i) => motorProfile(k, (i + 1) / 1000).level,
    );
    const peak = (values.indexOf(Math.max(...values)) + 1) / 1000;
    assert(surge(driveAngle(peak)) > 0.999);
    assert(Math.max(...values) > 3 * motorProfile(k, 0.5).level);
  }
});
test("busy park chooses nearest eligible voice, releases IDs and never draws simulation RNG", () => {
  let voices = 0;
  const p = {
    setValueAtTime() {},
    linearRampToValueAtTime() {},
    exponentialRampToValueAtTime() {},
    cancelScheduledValues() {},
    setTargetAtTime() {},
  };
  const node = {
    connect() {
      return this;
    },
    start() {
      voices++;
    },
    stop() {},
    gain: p,
    frequency: p,
    Q: {},
  };
  const ctx = {
    sampleRate: 44100,
    currentTime: 0,
    createBuffer: () => ({ getChannelData: () => new Float32Array(44100) }),
    createGain: () => node,
    createBiquadFilter: () => node,
    createBufferSource: () => node,
    createOscillator: () => node,
  };
  const random = Math.random;
  try {
    Math.random = () => assert.fail("shared RNG");
    const bus = new MotorBus(ctx),
      near = { id: 1 },
      far = { id: 2 };
    bus.offer(near, 23, 0.5, 46);
    assert.equal(bus.flush(), undefined);
    bus.offer(far, 14, 0.5, 25);
    bus.offer(near, 24, 0.5, 0);
    assert.equal(bus.flush(), 24);
    bus.offer(far, 14, 0.5, 5, 0.04);
    assert.equal(bus.flush(0.04), undefined);
    bus.offer(near, 24, 0.5, 1, 0.06);
    assert.equal(bus.flush(0.06), undefined);
    bus.offer({ id: 1 }, 21, 0.5, 1, 0.06);
    assert.equal(bus.flush(0.06), 21);
    bus.offer(near, 24, 0.5, 3, 0.2);
    bus.mute(true);
    assert.equal(bus.flush(0.2), undefined);
    assert.equal(voices, 2);
  } finally {
    Math.random = random;
  }
});
