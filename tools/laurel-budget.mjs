import { resolve } from "node:path";
for (const [revision, base] of [
  ["baseline", process.argv[2]],
  ["candidate", "."],
]) {
  const { model } = await import(resolve(base, "art.ts"));
  const { make } = await import(resolve(base, "sim.ts"));
  const ride = model(make(3, 0, 0));
  for (const distance of [3, 80]) {
    ride.detail(distance);
    const bank = Array.from({ length: 5 }, (_, i) =>
      ride.root.getObjectByName("carriage-" + i),
    );
    console.log(
      JSON.stringify({
        revision,
        distance,
        calls: bank.length,
        mounts: bank.reduce((sum, m) => sum + m.count, 0),
        triangles: bank.reduce(
          (sum, m) => sum + (m.count * m.geometry.index.count) / 3,
          0,
        ),
        geometryBytes: bank.reduce(
          (sum, m) =>
            sum +
            m.geometry.index.array.byteLength +
            Object.values(m.geometry.attributes).reduce(
              (n, a) => n + a.array.byteLength,
              0,
            ),
          0,
        ),
      }),
    );
  }
}
