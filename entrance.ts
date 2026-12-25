import * as T from "three";
import { box, mesh, batch, drum } from "./art.ts";
import { surfaces } from "./finishes.ts";
import { fixtureLOD } from "./lod.ts";

const pitch = 3.1,
  half = pitch / 2,
  stone = 0xeed6a8,
  brass = 0xc99643,
  iron = 0x174658,
  tile = 0x137477;

// Recessed diamond earthenware. Derivative widths fade the grout and bevel
// before the lattice becomes smaller than a pixel in the aerial view.
function ceramic() {
  const m = surfaces(),
    base = m.onBeforeCompile;
  m.onBeforeCompile = function (s, r) {
    base.call(this, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      "roughnessFactor=coat.y;",
      `
 roughnessFactor=coat.y;
 if(coat.y>.70 && coat.y<.74){
   vec2 p=vec2(localPos.x*sign(lampWorld.z-51.),localPos.y);
   vec2 uv=vec2(p.x+p.y-.24,p.x-p.y+.24)*3.5;
   vec2 cell=floor(uv),q=fract(uv)-.5;
   float w=max(.002,max(fwidth(uv.x),fwidth(uv.y)));
   float fade=1.-smoothstep(.12,.6,w);
   float a=max(abs(q.x),abs(q.y));
   float joint=smoothstep(.467-w,.49+w,a)*fade;
   vec2 grit=texture2D(field,vec2(p.x+.31*p.y,p.y)*.88).rg;
   if(vColor.g>vColor.r){
     float tone=texture2D(field,(cell+.5)*.071).r;
     float flower=abs(q.x)*abs(q.y)+.035*length(q);
     float star=(1.-smoothstep(.012,.012+.22*w,flower))*(1.-smoothstep(.29,.33,a))*fade*mix(.18,.89,mod(cell.x+cell.y,2.));
     vec3 glaze=mix(vec3(.008,.091,.111),vec3(.022,.302,.288),tone);
     diffuseColor.rgb=mix(glaze,vec3(.79,.49,.142),star);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.19,.128),joint)*(.87+.27*grit.r);
     roughnessFactor=.26+.12*grit.g+.41*joint;
     vec2 slope=sign(q)*smoothstep(vec2(.36),vec2(.48),abs(q))*fade;
     normal=normalize(normal+mat3(viewMatrix)*vec3((slope.x+slope.y)*sign(lampWorld.z-51.),slope.x-slope.y,0.)*.21);
   }else{
     diffuseColor.rgb*=.78+.26*grit.r+.14*grit.g;
   }
 }
 `,
    );
    // Local direct light on the capital and rail from its own opal lens.
    s.fragmentShader = s.fragmentShader.replace(
      "#include <lights_fragment_end>",
      `
    #include <lights_fragment_end>
    if(phase>.5 && localPos.y>1.){
      vec3 ray=vec3(1.55,2.197,0.)-localPos;
      ray.xz*=sign(lampWorld.x);
      float d2=dot(ray,ray);
      float lambert=max(dot(normal,mat3(viewMatrix)*normalize(ray)),0.);
      reflectedLight.directDiffuse+=material.diffuseColor*vec3(1.,.54,.19)*lambert*
        (phase>1.5?.21:.045)*(1.-smoothstep(.32,2.3,d2))/(.14+d2);
    }`,
    );
  };
  m.customProgramCacheKey = () => "sunline-glazed-entry";
  return m;
}

// A single pierced fanlight in local XY, with a round-section curved rail.
function fan(g: T.Group) {
  const R = 0.547;
  const curve = new T.CatmullRomCurve3(
    Array.from(
      { length: 17 },
      (_, i) =>
        new T.Vector3(
          R * Math.cos((i * Math.PI) / 16),
          1.02 + R * Math.sin((i * Math.PI) / 16),
          0,
        ),
    ),
  );
  const arch = mesh(g, new T.TubeGeometry(curve, 24, 0.031, 6, false), brass);
  arch.userData.distant = new T.TubeGeometry(curve, 8, 0.03, 3, false);
  for (let i = -3; i <= 3; i++) {
    const a = (i * Math.PI) / 8;
    const ray = box(
      g,
      brass,
      0.31 * Math.sin(a),
      1.02 + 0.31 * Math.cos(a),
      0,
      0.026,
      0.465,
      0.038,
    );
    ray.rotation.z = -a;
    if (i % 2) ray.userData.nearOnly = true;
    else
      ray.userData.distant = new T.BoxGeometry(1, 1.55, 1).translate(
        0,
        -0.275,
        0,
      );
  }
  const hub = drum(g, brass, 0, 1.024, 0, 0.135, 0.082, 0.135, 16);
  hub.rotation.x = Math.PI / 2;
  hub.userData.nearOnly = true;
  for (const s of [-1, 1]) {
    const boss = mesh(
      g,
      new T.SphereGeometry(0.09, 12, 6),
      iron,
      0,
      1.03,
      s * 0.04,
    );
    boss.scale.z = 0.32;
    boss.userData.nearOnly = true;
  }
}

function bay() {
  const g = new T.Group();
  const block = (
    c: number,
    x: number,
    y: number,
    w: number,
    h: number,
    d: number,
    z = 0,
  ) => box(g, c, x, y, z, w, h, d);
  const trim = (...args: Parameters<typeof block>) => {
    const part = block(...args);
    part.userData.nearOnly = true;
    return part;
  };
  block(stone, 0, 0.12, pitch, 0.24, 0.42);
  block(tile, 0, 0.575, pitch, 0.67, 0.305);
  block(stone, 0, 0.952, pitch, 0.084, 0.402);
  trim(iron, 0, 0.247, pitch, 0.05, 0.36);
  trim(brass, 0, 0.89, pitch, 0.035, 0.34);
  trim(iron, 0, 1.012, pitch, 0.043, 0.31);
  block(iron, 0, 1.61, pitch, 0.075, 0.1);
  trim(brass, 0, 1.658, pitch, 0.025, 0.115);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = s * (0.622 + i * 0.204);
      const bar = block(iron, x, 1.3, 0.036, 0.64, 0.048);
      if (i === 1 || i === 3) bar.userData.nearOnly = true;
      trim(brass, x, 1.446, 0.076, 0.076, 0.056).rotation.z = Math.PI / 4;
    }
    // Diagonal stays terminate on the fan rim and underside of the rail.
    for (const angle of [0.7, 1.03]) {
      const x = 0.547 * Math.sin(angle),
        y = 1.02 + 0.547 * Math.cos(angle);
      const dx = 0.61 - x,
        dy = 1.598 - y;
      const stay = trim(
        iron,
        s * (x + dx / 2),
        y + dy / 2,
        0.032,
        Math.hypot(dx, dy),
        0.04,
      );
      stay.rotation.z = -s * Math.atan2(dx, dy);
    }
  }
  fan(g);
  // The outer pier belongs to this bay. The inner end keys into the next
  // pier, or into the existing limestone arch on the first bay.
  block(stone, half, 0.934, 0.356, 1.868, 0.448);
  block(stone, half, 0.183, 0.478, 0.366, 0.546);
  trim(brass, half, 0.375, 0.431, 0.046, 0.51);
  block(iron, half, 1.723, 0.412, 0.083, 0.496);
  block(stone, half, 1.828, 0.49, 0.13, 0.558);
  trim(brass, half, 1.912, 0.425, 0.043, 0.475);
  for (const s of [-1, 1]) {
    block(iron, half, 1.037, 0.193, 1.177, 0.018, s * 0.227);
    block(brass, half, 1.037, 0.038, 1.014, 0.016, s * 0.24);
    for (const h of [0.6, 1.48])
      trim(brass, half, h, 0.09, 0.09, 0.025, s * 0.246).rotation.z =
        Math.PI / 4;
  }
  // Octagonal opal lantern with a flared metal hood and cast corner ribs.
  const lantern = (c: number, y: number, b: number, h: number, t: number) =>
    drum(g, c, half, y, 0, b, h, t, 8);
  const foot = lantern(iron, 1.978, 0.192, 0.184, 0.123);
  foot.userData.distant = new T.CylinderGeometry(
    0.122,
    0.192,
    0.184,
    5,
    1,
    true,
  );
  lantern(0xffedc9, 2.197, 0.121, 0.328, 0.164);
  lantern(iron, 2.421, 0.227, 0.151, 0.066);
  lantern(brass, 2.504, 0.063, 0.064, 0.023).userData.nearOnly = true;
  lantern(brass, 2.346, 0.19, 0.036, 0.19).userData.nearOnly = true;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rib = trim(
      iron,
      half + 0.143 * Math.sin(a),
      2.194,
      0.019,
      0.335,
      0.019,
      0.143 * Math.cos(a),
    );
    rib.rotation.order = "YXZ";
    rib.rotation.y = a;
    rib.rotation.x = 0.132;
  }
  // Extend the feet of the arc into the coping on the distant mesh.
  const sill = block(iron, 0, 1.01, pitch, 0.046, 0.26);
  sill.userData.farOnly = true;
  batch(g, true);
  return (g.children[0] as T.Mesh).geometry;
}
export function entrance(scene: T.Scene) {
  const near = new T.InstancedMesh(bay(), ceramic(), 38);
  near.castShadow = near.receiveShadow = true;
  let i = 0;
  for (const side of [-1, 1])
    for (let j = 0; j < 19; j++) {
      const x = side * (3.29 + (j + 0.5) * pitch);
      near.setMatrixAt(
        i++,
        new T.Matrix4()
          .makeRotationY(side < 0 ? Math.PI : 0)
          .setPosition(x, 0, 51),
      );
    }
  const { far, refresh } = fixtureLOD(near, 17);
  near.name = "Promenade close";
  far.name = "Promenade distant";
  scene.add(near, far);
  return { near, far, refresh };
}
