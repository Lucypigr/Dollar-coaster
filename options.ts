export const gates = [
  { name: "前左", x: -4, z: 24, a: 0 },
  { name: "前中", x: 0, z: 24, a: 0 },
  { name: "前右", x: 4, z: 24, a: 0 },
  { name: "朝左", x: -12, z: 20, a: -Math.PI / 2 },
  { name: "朝右", x: 12, z: 20, a: Math.PI / 2 },
];
export const paints = [
  [
    0xe95239, 0x174658, 0x22aa9d, 0x174658, 0xe95239, 0x174658, 0x22aa9d,
    0xc99643,
  ],
  [
    0x00c4ed, 0x1d4059, 0x546696, 0x72ffcf, 0x237cc9, 0xffdb72, 0x327fcb,
    0xffce57,
  ],
  [
    0xf54a78, 0x543252, 0x83497b, 0xffcb63, 0xfeb331, 0x982d58, 0xc0336c,
    0xffb232,
  ],
];
export function validOptions(b: { paint?: number[]; gates?: number[] }) {
  return (
    (b.paint == null ||
      (Array.isArray(b.paint) &&
        b.paint.length === 8 &&
        b.paint.every(
          (n) => Number.isInteger(n) && n >= 0 && n <= 0xffffff,
        ))) &&
    (b.gates == null ||
      (Array.isArray(b.gates) &&
        b.gates.length === 2 &&
        b.gates[0] !== b.gates[1] &&
        b.gates.every((n) => Number.isInteger(n) && !!gates[n])))
  );
}
