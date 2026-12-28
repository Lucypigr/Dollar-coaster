import * as T from "three";
const signs = new Map<string, T.MeshStandardMaterial>();
export function enamel(
  parent: T.Object3D,
  title: string,
  x: number,
  y: number,
  z: number,
  width: number,
) {
  if (typeof document !== "undefined" && !signs.has(title)) {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 176;
    const c = canvas.getContext("2d");
    c.fillStyle = "#072d39";
    c.fillRect(0, 0, 1024, 176);
    c.strokeStyle = "#efb655";
    c.lineWidth = 5;
    for (const inset of [7, 18]) {
      c.beginPath();
      c.roundRect(inset, inset, 1024 - inset * 2, 176 - inset * 2, 36 - inset);
      c.stroke();
      c.lineWidth = 2;
    }
    c.fillStyle = "#ffe5a7";
    c.font = "bold 90px Georgia,serif";
    c.textAlign = "center";
    c.fillText(title, 512, 119, 754);
    for (const x of [83, 941]) {
      c.save();
      c.translate(x, 88);
      for (let i = 0; i < 8; i++) {
        c.rotate(Math.PI / 4);
        c.beginPath();
        c.moveTo(0, -(i % 2 ? 48 : 30));
        c.lineTo(8, 0);
        c.lineTo(-8, 0);
        c.fill();
      }
      c.fillStyle = "#f7a942";
      c.beginPath();
      c.arc(0, 0, 12, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    signs.set(
      title,
      new T.MeshStandardMaterial({
        map,
        roughness: 0.36,
        metalness: 0.18,
        emissiveMap: map,
        emissive: 0xffffff,
        emissiveIntensity: 0.31,
      }),
    );
  }
  const plane = new T.Mesh(
    new T.PlaneGeometry(width, (width * 176) / 1024),
    signs.get(title),
  );
  plane.userData.keep = true;
  plane.position.set(x, y, z);
  parent.add(plane);
}

// Shared by the facade geometry, window lamps and clearance tests.
export const storyFront = { towerX: 3.91, frontZ: 4.12, windowDepth: 1.55 };
