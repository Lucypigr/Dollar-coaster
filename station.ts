import { facility } from "./facilities.ts";
// Timing is shared by simulation, save validation and the renderer. A missing
// batch size denotes an old save, a test run or an empty player departure.
type Service = {
  k: number;
  cycle: number;
  clock: number;
  batch?: number;
  aisle?: boolean;
};
export function dwell(b: Service) {
  const f = facility(b.k);
  return b.batch && f?.kind === "ride" ? f.dwell : 0;
}
export function rotations(b: Service) {
  return b.k === 2 && (b.batch ?? 0) > 1 ? 2 : 1;
}
export function span(b: Service) {
  return dwell(b) * 2 + rotations(b) * b.cycle;
}
export function runningTime(b: Service, acc = 0) {
  return Math.max(
    0,
    Math.min(rotations(b) * b.cycle, span(b) - b.clock + acc - dwell(b)),
  );
}
export function stage(b: Service) {
  if (!b.clock) return "候客";
  if (b.clock <= dwell(b)) return "下車中";
  if (span(b) - b.clock < dwell(b)) return "上車中";
  if (rotations(b) === 2)
    return runningTime(b) < b.cycle ? "逐艙上車" : "逐艙下車";
  return "運轉中";
}
export function passenger(b: Service, index: number, acc = 0) {
  const seconds = span(b) - b.clock + acc,
    d = dwell(b);
  const lag = b.k === 2 ? (index * b.cycle) / 16 : Math.min(index * 0.08, 0.9);
  const boardEnd = d + (b.k === 2 ? lag : 0);
  const leave = boardEnd + b.cycle;
  // Keep equal travel time on exit. Nearest bays reach their landing first.
  // The original boarding window and simulation release time stay fixed.
  const delay = b.aisle
    ? seconds < leave
      ? index * 0.24
      : (b.batch - 1 - index) * 0.16
    : b.k === 2
      ? 0
      : lag;
  if (!d) return { phase: "seated", progress: 1 };
  if (seconds < boardEnd)
    return {
      phase: "enter",
      progress: Math.max(0, (seconds - boardEnd + d - delay) / (d - delay)),
    };
  if (seconds < leave + delay) return { phase: "seated", progress: 1 };
  return {
    phase: "exit",
    progress: Math.min(
      1,
      (seconds - leave - delay) / (d - delay - (b.aisle ? index * 0.16 : 0)),
    ),
  };
}
