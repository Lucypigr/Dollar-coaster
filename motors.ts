// Short mechanical transients. Limit overlapping voices across a busy park.
let audio: AudioContext;
const last = new Map<number, number>();
let next = 0;
export function enableMotors() {
  audio ??= new AudioContext();
  void audio.resume();
}
export function motorSound(k: number, t: number, d: number, id: number) {
  if (!audio || d > 46 || t <= 0 || t >= 1 || (k > 30 && k !== 37)) return;
  const now = audio.currentTime;
  if (now < next || now < (last.get(id) ?? 0)) return;
  const water = k >= 23 && k <= 26,
    rate = Math.sin(Math.PI * t);
  next = now + 0.053;
  last.set(id, now + (water ? 0.13 : k === 20 ? 0.24 : 0.46) - rate * 0.08);
  const g = audio.createGain(),
    f = audio.createBiquadFilter(),
    duration = k === 20 ? 0.12 : 0.46;
  f.frequency.value = water ? 940 : 410;
  const src = audio.createOscillator();
  src.type = water ? "sawtooth" : k === 20 ? "square" : "triangle";
  const hz = water ? 100 + Math.random() * 290 : 46 + 3 * (k - 14) + 47 * rate;
  src.frequency.setValueAtTime(hz, now);
  src.frequency.exponentialRampToValueAtTime(
    hz * (water ? 0.36 : 0.78),
    now + duration,
  );
  g.gain.setValueAtTime(0.00001, now);
  g.gain.linearRampToValueAtTime(0.038 * (1 - d / 46), now + 0.021);
  g.gain.exponentialRampToValueAtTime(0.00001, now + duration);
  src.connect(f).connect(g).connect(audio.destination);
  src.start(now);
  src.stop(now + duration);
}
