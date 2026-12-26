import * as T from "three";
import type { Building } from "./sim.ts";

// Each 2 m tile owns a compact list of nearby direct emitters. Build on edits,
// never per camera frame. Use texelFetch for exact IDs and coordinates.
export const cells = 96,
  capacity = 12,
  stride = capacity * 8;
type Source = Pick<Building, "k" | "a" | "x" | "z" | "h">;
// The game limits the map to 180 m square and each module occupies at
// least 4 m square. Two texels per shop store an oriented wall and eave.
export const slots = 2048;
export function enclosures() {
  const data = new Float32Array(slots * 8);
  const texture = new T.DataTexture(data, slots, 2, T.RGBAFormat, T.FloatType);
  texture.needsUpdate = true;
  let buildings: Source[] = [];
  const codes = new Float32Array(4);
  function update(items: Source[]) {
    const shops = items.filter((b) => b.k === 7 || b.k === 8);
    if (!shops.length && !buildings.length) return;
    buildings = shops;
    data.fill(0);
    shops.forEach((b, i) => {
      if (i >= slots - 1)
        throw new Error("Shop count exceeds the park footprint");
      data.set([b.x, b.h, b.z, b.k], 4 * (i + 1));
      data.set(
        [
          Math.sin(b.a),
          Math.cos(b.a),
          b.k === 7 ? -0.69 : -0.3,
          b.k === 7 ? 1.01 : 1.4,
        ],
        4 * (slots + i + 1),
      );
    });
    texture.needsUpdate = true;
  }
  function nearby(x: number, z: number) {
    const list: { id: number; x: number; z: number; d2: number }[] = [];
    buildings.forEach((b, i) => {
      const dx = b.x - x,
        dz = b.z - z,
        d2 = dx * dx + dz * dz;
      if (d2 < 11.4 ** 2) list.push({ id: i + 1, x: dx, z: dz, d2 });
    });
    return list.sort((a, b) => a.d2 - b.d2);
  }
  // Reject buildings outside the ray bundle to a 2 m tile. The combined
  // eave radius and tile half-diagonal bound every receiver in the tile.
  function tile(list: ReturnType<typeof nearby>, x: number, z: number) {
    codes.fill(0);
    const l2 = x * x + z * z;
    let n = 0;
    for (const b of list) {
      const t = l2 ? Math.max(0, Math.min(1, (b.x * x + b.z * z) / l2)) : 0;
      if ((b.x - t * x) ** 2 + (b.z - t * z) ** 2 > (2.78 + 1.415 * t) ** 2)
        continue;
      codes[n >> 1] += b.id * (n % 2 ? slots : 1);
      if (++n === 8) break;
    }
    return codes;
  }
  return { texture, update, nearby, tile };
}

export function lampGrid() {
  const blockers = enclosures();
  const values = new Float32Array(cells * cells * stride);
  const texture = new T.DataTexture(
    values,
    // Fold rows to stay below the WebGL2 minimum texture size of 2048.
    cells * capacity,
    cells * 2,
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
    blockers.update(items);
    values.fill(0);
    keys.fill(0);
    for (const b of items) {
      if (b.k !== 7 && b.k !== 8 && b.k !== 12) continue;
      const sx = Math.sin(b.a),
        cz = Math.cos(b.a);
      const candidates = b.k === 12 ? blockers.nearby(b.x, b.z) : [];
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
          Math.max(0, Math.min(cells - 1, Math.floor(a * 0.5 + cells / 2)));
        for (let j = cell(z - r); j <= cell(z + r); j++)
          for (let i = cell(x - r); i <= cell(x + r); i++) {
            const dx = Math.max(0, Math.abs(i * 2 - (cells - 1) - x) - 1),
              dz = Math.max(0, Math.abs(j * 2 - (cells - 1) - z) - 1);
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
            const ids = candidates.length
              ? blockers.tile(
                  candidates,
                  2 * i - (cells - 1) - x,
                  2 * j - (cells - 1) - z,
                )
              : null;
            if (ids && ids[0]) {
              values.set([x, y + b.h, z, 4], 8 * index);
              values.set(ids, 8 * index + 4);
            } else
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
  return { texture, rebuild, blockers };
}
export const street = lampGrid();
export function litByStreet(
  m: T.MeshStandardMaterial,
  phase: { value: number },
) {
  const original = m.onBeforeCompile;
  m.onBeforeCompile = function (s, renderer) {
    original.call(this, s, renderer);
    s.uniforms.shopBounds = { value: street.blockers.texture };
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
      `varying vec3 lampWorld;uniform highp sampler2D lampCells;uniform float lampPhase;
uniform highp sampler2D shopBounds;
// Intersect only the segment between the lamp and the receiver.
// A short smooth transition at grazing angles reduces distant stair steps.
float overlapBox(vec3 origin,vec3 invRay,vec3 extent,float len){
 vec3 a=(-extent-origin)*invRay,b=(extent-origin)*invRay;
 vec3 lo=min(a,b),hi=max(a,b);
 float enter=max(0.,max(max(lo.x,lo.y),lo.z));
 float leave=min(1.,min(min(hi.x,hi.y),hi.z));
 return smoothstep(.01,.11,(leave-enter)*len);
}
float transmission(vec4 packedIds, vec3 source,vec3 ray,float len){
 float blocked=0.;
 for(int j=0;j<8;j++){
   int pairCode=int(packedIds[j/2]);
   int id=(j%2==0)?(pairCode&2047):(pairCode>>11);
   if(id==0)break;
   vec3 center=texelFetch(shopBounds,ivec2(id,0),0).xyz;
   vec4 axis=texelFetch(shopBounds,ivec2(id,1),0);
   vec3 p=source-center;
   mat2 rot=mat2(axis.y,axis.x,-axis.x,axis.y);
   p.xz=rot*p.xz;
   vec3 d=ray;
   d.xz=rot*d.xz;
   vec3 invRay=mix(vec3(-1.),vec3(1.),greaterThanEqual(d,vec3(0.)))/max(abs(d),vec3(.00001));
   float wall=overlapBox(p-vec3(0.,1.71,axis.z),invRay,vec3(1.64,1.46,axis.w),len);
   float roof=overlapBox(p-vec3(0.,3.235,-.06),invRay,vec3(1.895,.087,1.825),len);
   blocked=max(blocked,max(wall,roof));
   if(blocked>=1.)break;
 }
 return 1.-blocked;
}
` +
      s.fragmentShader.replace(
        "#include <lights_fragment_end>",
        `#include <lights_fragment_end>
   if(lampPhase>.5&&lampWorld.y<6.5&&max(abs(lampWorld.x),abs(lampWorld.z))<96.){
    ivec2 tile=ivec2(lampWorld.xz*.5+48.);
    vec3 illumination=vec3(0.);
    vec3 nLamp=normal*mat3(viewMatrix);
    for(int i=0;i<${capacity};i++){
      ivec2 addr=ivec2((tile.x%48)*${capacity * 2}+i*2,tile.y*2+tile.x/48);
      vec4 lightPos=texelFetch(lampCells,addr,0);
      if(lightPos.w==0.)break;
      bool streetLamp=lightPos.w==1.||lightPos.w==4.;
      vec4 mounting=vec4(0.,0.,8.5,46.);
      if(!streetLamp) mounting=texelFetch(lampCells,addr+ivec2(1,0),0);
      vec3 delta=lightPos.xyz-lampWorld;
      float distance2=dot(delta,delta);
      float range2=mounting.z*mounting.z;
      if(distance2>=range2)continue;
      vec3 L=delta*inversesqrt(max(distance2,.0001));
      float falloff=1.-distance2/range2;
      float cone=smoothstep(-.02,.53,L.y);
      float incidence=dot(nLamp,L);
      if(incidence<=0.)continue;
      if(!streetLamp){
        vec2 f=mounting.xy;
        float front=-dot(delta.xz,f);
        if(lightPos.w<2.5){
          cone=smoothstep(-.36,-.06,front)*(1.-smoothstep(.45,.93,-delta.y));
        }else{
          float lateral=abs(dot(delta.xz,vec2(f.y,-f.x)));
          cone=smoothstep(-.55,-.28,front)*(1.-smoothstep(1.18,1.54,lateral))*smoothstep(.02,.56,L.y);
        }
      }
      if(cone<=0.)continue;
      if(lightPos.w==4.)cone*=transmission(texelFetch(lampCells,addr+ivec2(1,0),0),lightPos.xyz,-delta,sqrt(distance2));
      float flux=mounting.w*cone*falloff*falloff/(distance2+.24);
      vec3 tint=lightPos.w==3.?vec3(1.,.83,.62):vec3(1.,.546,.21);
      illumination+=tint*(flux*incidence);
    }
    reflectedLight.directDiffuse+=illumination*material.diffuseColor*RECIPROCAL_PI*(lampPhase>1.5?1.:.34);
   }`,
      );
  };
  // The wrapper is shared by materials with different shader extensions.
  m.customProgramCacheKey = () => "street-v2/" + original.toString();
  return m;
}
