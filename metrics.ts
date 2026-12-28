// Local only. Use the real RAF interval instead of the simulation's clamped dt.
export function summarize(
  intervals: number[],
  minimum: number,
  maximum: number,
) {
  if (!intervals.length || intervals.some((x) => !Number.isFinite(x) || x <= 0))
    throw Error("無有效幀間隔");
  const ordered = intervals.slice().sort((a, b) => a - b);
  const elapsed = intervals.reduce((s, t) => s + t, 0);
  const round = (n: number) => Math.round(n * 100) / 100;
  return {
    frames: intervals.length,
    durationMs: round(elapsed),
    fps: round((1000 * intervals.length) / elapsed),
    p95Ms: round(ordered[Math.ceil(0.95 * ordered.length) - 1]),
    worstMs: round(ordered.at(-1)!),
    minGuests: minimum,
    maxGuests: maximum,
  };
}
export function meter() {
  let start = 0,
    last = 0,
    min = Infinity,
    max = 0;
  let state = "idle",
    settings = "",
    intervals: number[] = [];
  let result = null;
  let sim = 0, submit = 0, samples = 0;
  return {
    begin() {
      state = "ready";
      intervals = [];
      sim = submit = samples = 0;
      min = Infinity;
      max = 0;
      result = null;
    },
    get active() {
      return state !== "idle";
    },
    get result() {
      return result;
    },
    get caption() {
      return state === "ready"
        ? "準備量測"
        : state === "running"
          ? "效能量測 · 剩餘 " +
            Math.ceil((15000 - last + start) / 1000) +
            " 秒"
          : "";
    },
    cancel() {
      state = "idle";
    },
    sample(
      time: number,
      guests: number,
      config: Record<string, unknown>,
      details: () => Record<string, unknown>,
      cpu?: [number, number],
    ) {
      if (state === "idle") return "";
      if (state === "ready") {
        state = "running";
        start = last = time;
        settings = JSON.stringify(config);
        min = max = guests;
        return "";
      }
      if (JSON.stringify(config) !== settings) {
        state = "idle";
        return "設定變更，量測已取消";
      }
      if (time <= last) return "";
      if (cpu) {
        sim += cpu[0];
        submit += cpu[1];
        samples++;
      }
      intervals.push(time - last);
      last = time;
      min = Math.min(min, guests);
      max = Math.max(max, guests);
      if (time - start < 15000) return "";
      state = "idle";
      result = {
        ...config,
        ...summarize(intervals, min, max),
        ...details(),
        simMeanMs: samples ? +(sim / samples).toFixed(2) : null,
        submitMeanMs: samples ? +(submit / samples).toFixed(2) : null,
        intervalsMs: intervals.map((x) => Math.round(x * 100) / 100),
      };
      return "量測完成 · 從選單查看結果";
    },
  };
}
