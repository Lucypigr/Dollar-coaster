import * as T from "three";

// [row from top, half width] in pixels of a 512 x 640 atlas quadrant.
// Envelopes cover all four variants, including a margin for texture filtering.
export function outline(
  evergreen: boolean,
): readonly (readonly [number, number])[] {
  return evergreen
    ? [
        [0, 128],
        [640, 256],
      ]
    : [
        [0, 224],
        [352, 240],
        [464, 64],
        [640, 48],
      ];
}
export function woodlandCard(evergreen: boolean) {
  const position: number[] = [],
    uv: number[] = [],
    index: number[] = [];
  for (const [row, half] of outline(evergreen)) {
    const start = position.length / 3;
    for (const side of [-1, 1]) {
      const x = (side * half) / 512,
        y = 1 - row / 640;
      position.push(x, y, 0);
      uv.push(0.5 + x, y);
    }
    if (start)
      index.push(start - 2, start, start - 1, start, start + 1, start - 1);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(position, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}
