// Piece controls are temporary. Only six-field track points enter history or saves.
export const presets = {
  直行: [10, 0, 0, 0, 0],
  彎道: [16, -90, 0, -16, 0],
  環形: [30, -180, 0, -15, 1],
  螺旋: [44, -360, 10, -18, 1],
  起伏: [24, 0, 4, 0, 1],
  提升: [14, 0, 6, 0, 1],
  推進: [10, 0, 0, 0, 2],
  減速: [10, 0, 0, 0, 3],
};
export type Piece = keyof typeof presets;
export function appendPiece(nodes: number[][], kind: Piece, options: number[]) {
  const [length, degrees, rise, bank, drive] = options;
  const last = nodes.at(-1),
    previous = nodes.at(-2);
  const heading = Math.atan2(last[2] - previous[2], last[0] - previous[0]);
  const turn = (degrees * Math.PI) / 180;
  const steps = Math.max(
    kind === "起伏" ? 6 : 1,
    Math.ceil(Math.abs(degrees) / 30),
    Math.ceil(length / 14),
  );
  const points = nodes.map((p) => [...p]);
  // The station's departure chain is fixed. Begin the selected drive just beyond it.
  if (points.length === 2) points.push([8.5, 2, 16, 0, drive, 0.5]);
  const origin = points.at(-1);
  origin[4] = drive;
  if (drive === 2 && options[5]) origin[6] = options[5];
  for (let i = 1; i <= steps; i++) {
    const u = i / steps,
      a = heading + turn * u;
    const x = turn
      ? (length * (Math.sin(a) - Math.sin(heading))) / turn
      : length * u * Math.cos(a);
    const z = turn
      ? (length * (Math.cos(heading) - Math.cos(a))) / turn
      : length * u * Math.sin(a);
    const wave = kind === "起伏";
    points.push([
      origin[0] + x,
      origin[1] + rise * (wave ? Math.sin(Math.PI * u) ** 2 : u),
      origin[2] + z,
      bank,
      wave && u >= 0.5 ? 0 : drive,
      0.5,
      ...(drive === 2 && options[5] ? [options[5]] : []),
    ]);
  }
  return points;
}
// Approach the fixed return tangent from the left. Never relocate the platform.
export function connect(nodes: number[][]) {
  const out = nodes.map((p) => [...p]),
    last = out.at(-1);
  if (nodes.length === 2) return null;
  const [x, y, z] = last;
  const gap = Math.hypot(x + 7, z - 16, y - 2);
  if (gap < 0.12) out.pop();
  else if (x > -10 || Math.abs(z - 16) > 6 || y > 6 || out.length < 6) {
    // A direct chord from an outbound straight would double back across the platform.
    const prev = out.at(-2);
    if (x > 0 && x - prev[0] > Math.abs(z - prev[2]) && z > 0) {
      const radius = y >= 11 ? 22 : 9;
      for (let i = 1; i <= 6; i++) {
        const a = (i * Math.PI) / 6;
        out.push([
          x + radius * Math.sin(a),
          y,
          z - radius * (1 - Math.cos(a)),
          -12,
          1,
          0.5,
        ]);
      }
      if (x > 8) out.push([0, (y + 2) / 2, z - 2 * radius, 0, 1, 0.5]);
    }
    const approach = [
      [-16, Math.max(2, 2 + (y - 2) * 0.55), 7],
      [-15, 2.5, 13],
      [-11, 2, 16],
    ];
    for (const p of approach) {
      const q = out.at(-1);
      if (Math.hypot(q[0] - p[0], q[2] - p[2]) > 2) out.push([...p, 0, 3, 0.5]);
    }
  }
  return out.length >= 6 && out.length <= 160 ? out : null;
}
export function pieceError(points: number[][]) {
  if (points.length > 160) return "超過 160 點，請縮短或復原";
  if (points.some((p) => p[1] < 1.4 || p[1] > 42))
    return "高度需在 1.4 至 42 公尺";
  if (points.some((p) => Math.abs(p[0]) > 180 || Math.abs(p[2]) > 180))
    return "超出可編輯範圍";
  return "";
}
