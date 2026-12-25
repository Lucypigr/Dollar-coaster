import * as T from "three";
import type { Building } from "./sim.ts";

// Each 2 m tile owns a compact list of nearby direct emitters. Build on edits,
// never per camera frame. One floating-point texture, sampled with texelFetch.
export const cells = 64,
  capacity = 12,
  stride = capacity * 8;
type Source = Pick<Building, "k" | "a" | "x" | "z" | "h">;
export function lampGrid() {
  const values = new Float32Array(cells * cells * stride);
  const texture = new T.DataTexture(
    values,
    cells * capacity * 2,
    cells,
    T.RGBAFormat,
    T.FloatType,
  );
  texture.needsUpdate = true;
  const keys = new Float32Array(cells * cells * capacity);
  let previous: number[] = [];
  function rebuild(items: Source[]) {
    const next: number[] = [];
    for (const b of items)
      if (b.k === 7 || b.k === 8 || b.k === 12)
        next.push(b.k, b.x, b.z, b.a, b.h);
    if (
      next.length === previous.length &&
      next.every((v, i) => v === previous[i])
    )
      return;
    previous = next;
    values.fill(0);
    keys.fill(0);
    for (const b of items) {
      if (b.k !== 7 && b.k !== 8 && b.k !== 12) continue;
      const sx = Math.sin(b.a),
        cz = Math.cos(b.a);
      function emit(
        u: number,
        y: number,
        v: number,
        kind: number,
        r: number,
        power: number,
      ) {
        const x = b.x + cz * u + sx * v,
          z = b.z + cz * v - sx * u;
        const cell = (a: number) =>
          Math.max(0, Math.min(cells - 1, Math.floor(a * 0.5 + 32)));
        for (let j = cell(z - r); j <= cell(z + r); j++)
          for (let i = cell(x - r); i <= cell(x + r); i++) {
            const dx = Math.max(0, Math.abs(i * 2 - 63 - x) - 1),
              dz = Math.max(0, Math.abs(j * 2 - 63 - z) - 1);
            const d2 = dx * dx + dz * dz;
            if (d2 >= r * r) continue;
            const start = (i + j * cells) * capacity;
            const score = (power * (1 - d2 / (r * r)) ** 2) / (d2 + 0.36);
            let index = start;
            for (let k = start; k < start + capacity; k++) {
              if (!keys[k]) {
                index = k;
                break;
              }
              if (keys[k] < keys[index]) index = k;
            }
            if (keys[index] >= score) continue;
            keys[index] = score;
            values.set([x, y + b.h, z, kind, sx, cz, r, power], 8 * index);
          }
      }
      if (b.k === 12) emit(0, 4.21, 0, 1, 8.5, 46);
      else {
        for (const side of [-1, 1])
          emit(side * 1.61, 2.235, 1.316, 2, 3.65, 1.55);
        if (b.k === 7) emit(0, 2.565, 0.821, 3, 2.7, 3.5);
      }
    }
    texture.needsUpdate = true;
  }
  return { texture, rebuild };
}
export const street = lampGrid();
export function litByStreet(
  m: T.MeshStandardMaterial,
  phase: { value: number },
) {
  const original = m.onBeforeCompile;
  m.onBeforeCompile = function (s, renderer) {
    original.call(this, s, renderer);
    s.uniforms.lampCells = { value: street.texture };
    s.uniforms.lampPhase = phase;
    s.vertexShader =
      "varying vec3 lampWorld;\n" +
      s.vertexShader.replace(
        "#include <project_vertex>",
        `#include <project_vertex>
   vec4 placed=vec4(transformed,1.);
   #ifdef USE_INSTANCING
     placed=instanceMatrix*placed;
   #endif
   lampWorld=(modelMatrix*placed).xyz;`,
      );
    s.fragmentShader =
      "varying vec3 lampWorld;uniform highp sampler2D lampCells;uniform float lampPhase;\n" +
      s.fragmentShader.replace(
        "#include <lights_fragment_end>",
        `#include <lights_fragment_end>
   if(lampPhase>.5&&lampWorld.y<6.5&&max(abs(lampWorld.x),abs(lampWorld.z))<64.){
    ivec2 tile=ivec2(lampWorld.xz*.5+32.);
    vec3 illumination=vec3(0.);
    vec3 nLamp=normal*mat3(viewMatrix);
    for(int i=0;i<${capacity};i++){
      ivec2 addr=ivec2(tile.x*${capacity * 2}+i*2,tile.y);
      vec4 lightPos=texelFetch(lampCells,addr,0);
      if(lightPos.w==0.)break;
      vec4 mounting=texelFetch(lampCells,addr+ivec2(1,0),0);
      vec3 delta=lightPos.xyz-lampWorld;
      float distance2=dot(delta,delta);
      float range2=mounting.z*mounting.z;
      if(distance2>=range2)continue;
      vec3 L=delta*inversesqrt(max(distance2,.0001));
      float falloff=1.-distance2/range2;
      float cone=smoothstep(-.02,.53,L.y);
      if(lightPos.w>1.5){
        vec2 f=mounting.xy;
        float front=-dot(delta.xz,f);
        if(lightPos.w<2.5){
          cone=smoothstep(-.36,-.06,front)*(1.-smoothstep(.45,.93,-delta.y));
        }else{
          float lateral=abs(dot(delta.xz,vec2(f.y,-f.x)));
          cone=smoothstep(-.55,-.28,front)*(1.-smoothstep(1.18,1.54,lateral))*smoothstep(.02,.56,L.y);
        }
      }
      float flux=mounting.w*cone*falloff*falloff/(distance2+.24);
      vec3 tint=lightPos.w>2.5?vec3(1.,.83,.62):vec3(1.,.546,.21);
      illumination+=tint*(flux*max(dot(nLamp,L),0.));
    }
    reflectedLight.directDiffuse+=illumination*material.diffuseColor*RECIPROCAL_PI*(lampPhase>1.5?1.:.34);
   }`,
      );
  };
  // The wrapper is shared by materials with different shader extensions.
  m.customProgramCacheKey = () => "street-v1/" + original.toString();
  return m;
}
