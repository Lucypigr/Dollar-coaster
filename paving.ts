import * as T from "three";
import { key, type Building } from "./sim.ts";
import { noise, phaseIndex } from "./finishes.ts";
import { litByStreet } from "./lantern.ts";

// Supply the renderer with the same four-metre neighbourhood used by roads().
// Diagonals only shape the corner trim. They never create a walkable link.
function writeLinks(geometry: T.BufferGeometry, roads: Building[]) {
  const cells = new Set(roads.map((b) => key(b.x, b.z)));
  // Connect the non-editable approach to the tile beneath the arch.
  cells.add(key(0, 52));
  const side = geometry.getAttribute("neighbours"),
    corner = geometry.getAttribute("diagonals");
  roads.forEach(({ x, z }, i) => {
    const road = (dx: number, dz: number) =>
      Number(cells.has(key(x + dx, z + dz)));
    side.setXYZW(i, road(-4, 0), road(4, 0), road(0, -4), road(0, 4));
    corner.setXYZW(i, road(-4, -4), road(4, -4), road(-4, 4), road(4, 4));
  });
  side.needsUpdate = corner.needsUpdate = true;
}

export function pavementGeometry(
  source: T.BufferGeometry,
  roads: Building[],
  capacity = roads.length,
) {
  const geometry = source.clone();
  for (const name of ["neighbours", "diagonals"])
    geometry.setAttribute(
      name,
      new T.InstancedBufferAttribute(new Uint8Array(capacity * 4), 4).setUsage(
        T.DynamicDrawUsage,
      ),
    );
  writeLinks(geometry, roads);
  return geometry;
}

// Keep only one active road batch. Never shrink on demolition or undo.
export function roadLayer(scene: T.Scene, source: T.BufferGeometry) {
  const material = paving();
  let batch: T.InstancedMesh | undefined;
  const transform = new T.Matrix4();
  return (items: Building[], draft?: Building) => {
    // Preview a move in place of its old tile, without touching simulation data.
    const roads = items.filter(
      (b) => b.k === 0 && (!draft?.id || b.id !== draft.id),
    );
    if (draft) roads.push(draft);
    if (!batch || roads.length > batch.instanceMatrix.count) {
      const capacity = T.MathUtils.ceilPowerOfTwo(Math.max(4, roads.length));
      if (batch) {
        scene.remove(batch);
        batch.geometry.dispose();
        batch.dispose();
      }
      batch = new T.InstancedMesh(
        pavementGeometry(source, roads, capacity),
        material,
        capacity,
      );
      batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
      batch.receiveShadow = true;
      scene.add(batch);
    } else writeLinks(batch.geometry, roads);
    batch.count = roads.length;
    for (let i = 0; i < roads.length; i++) {
      const b = roads[i];
      batch.setMatrixAt(
        i,
        transform.makeRotationY(b.a).setPosition(b.x, b.h, b.z),
      );
    }
    batch.instanceMatrix.needsUpdate = true;
    batch.computeBoundingSphere();
    return batch;
  };
}

// Opaque stone, glazed borders and brass inlays share the road draw.
// No geometry is placed above the walking surface or across an open edge.
export function paving() {
  const material = new T.MeshStandardMaterial();
  material.onBeforeCompile = (s) => {
    s.uniforms.aggregate = { value: noise };
    const vary =
      "varying vec2 blockPos; varying vec4 adjacent; varying vec4 corners;\n";
    s.vertexShader =
      vary +
      "attribute vec4 neighbours; attribute vec4 diagonals;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `
  #include <begin_vertex>
  blockPos=mat3(instanceMatrix)[0].xz*position.x+mat3(instanceMatrix)[2].xz*position.z;
  adjacent=neighbours;corners=diagonals;
  `,
      );
    s.fragmentShader =
      vary +
      "uniform sampler2D aggregate;\n" +
      s.fragmentShader.replace(
        "#include <normal_fragment_maps>",
        `
  #include <normal_fragment_maps>
  vec2 p=lampWorld.xz;
  float aa=max(.0006,.55*max(fwidth(p.x),fwidth(p.y)));
  vec2 d=2.-abs(blockPos);
  vec4 openDist=2.+vec4(blockPos.x,-blockPos.x,blockPos.y,-blockPos.y)+4.*adjacent;
  vec2 along=min(openDist.xz,openDist.yw);
  vec2 posSide=step(vec2(0.),blockPos);
  vec2 diagRow=mix(corners.xy,corners.zw,posSide.y);
  float radial=length(d)+4.*mix(diagRow.x,diagRow.y,posSide.x);
  float edge=min(radial,min(along.x,along.y));
  // Running bond meets the 0.8 x 0.4 m modules at the entrance threshold.
  vec2 cell=(p+vec2(2.,-50.))*vec2(1.25,2.5);
  cell.x+=mod(floor(cell.y),2.)*.5;
  vec2 q=fract(cell)-.5;
  vec2 seams=(.5-abs(q))*vec2(.8,.4);
  float gap=min(seams.x,seams.y);
  vec3 stone=texture2D(aggregate,(floor(cell)+.5)/64.).rgb;
  // Extend the grain down the exposed 94 mm face without dragging a single texel.
  vec2 plane=p+vec2(.7,1.)*(lampWorld.y-.094);
  vec3 vein=texture2D(aggregate,plane*.17).rgb;
  vec3 grain=texture2D(aggregate,plane*.53+vein.rr*.032).rgb;
  vec3 albedo=mix(vec3(.61,.413,.245),vec3(.9,.714,.49),clamp(stone.r*.79+stone.g*.24,0.,1.));
  float brass=0.,glaze=0.;
  vec3 deep=vec3(.009,.058,.099),teal=vec3(.019,.195,.195),cream=vec3(.94,.76,.5),gold=vec3(.79,.419,.084);
  float fade=1.-smoothstep(.03,.16,aa);
  if(edge<.6){
   float coord=along.x<along.y?p.y:p.x;
   float repeatPos=abs(fract(coord*2.5)-.5)*.4;
   float rim=1.-smoothstep(.2-aa,.2+aa,edge);
   float cut=min(.2-repeatPos,abs(edge-.2));
   gap=mix(gap,cut,rim);
   albedo=mix(albedo,vec3(.72,.538,.347),rim);
   float band=1.-smoothstep(.121-aa,.121+aa,abs(edge-.324));
   float fillet=1.-smoothstep(.009-aa,.009+aa,abs(abs(edge-.324)-.092));
   float motif=abs(edge-.324)+repeatPos*.42;
   float dart=(1.-smoothstep(.07-aa,.07+aa,motif))*fade;
   float core=(1.-smoothstep(.035-aa,.035+aa,motif))*fade;
   // Follow the inner curve through a junction without folding the lozenges.
   float plain=smoothstep(.04,.16,abs(along.x-along.y))*step(edge+.001,radial);
   vec3 enamel=mix(deep,mix(teal,cream,core),dart*plain);
   brass=band*fillet*fade;
   albedo=mix(mix(albedo,enamel,band),gold,brass);
   glaze=band;gap=mix(gap,.06,band);
  }
  // A radial stone wind rose marks junctions but leaves wide plazas open.
  if(dot(adjacent,vec4(1.))>2.5&&dot(corners,vec4(1.))<.5){
   float r=length(blockPos);
   if(r<1.25){
    vec2 v=abs(blockPos);
    vec2 fold=vec2(max(v.x,v.y),min(v.x,v.y));
    vec2 rot=abs(vec2(v.x+v.y,v.x-v.y))*.70710678;
    float ray=min(fold.y+.26*fold.x,(rot.y+.32*rot.x))-.197;
    float arrow=1.-smoothstep(-aa,aa,ray);
    float turns=atan(blockPos.y,blockPos.x+.000001)*.159154943;
    float spoke=abs(fract(turns*32.+.5)-.5);
    float fine=1.-smoothstep(.015,.065,aa);
    float courses=abs(fract(r*10.)-.5);
    float seam=1.-smoothstep(.013,.026+aa,min(courses*.1,spoke*.14)*4.);
    float spokeLight=mix(.5,smoothstep(.23,.27,spoke),fine);
    float facet=step(0.,(v.x-v.y)*blockPos.x*blockPos.y);
    vec3 needle=mix(vec3(.54,.26,.054),cream,facet);
    float rim=1.-smoothstep(.081-aa,.081+aa,abs(r-.927));
    float line=min(abs(r-1.016),min(abs(r-.842),abs(r-.146)));
    float goldEdge=1.-smoothstep(.016-aa,.016+aa,line);
    vec3 mosaic=mix(deep,teal,.12+.45*spokeLight)*mix(1.,.69,fine*seam);
    mosaic=mix(mosaic,needle,arrow);
    mosaic=mix(mosaic,mix(teal,cream,spokeLight),rim);
    mosaic=mix(mosaic,teal,1.-smoothstep(.14-aa,.14+aa,r));
    mosaic=mix(mosaic,gold,1.-smoothstep(.071-aa,.071+aa,r));
    float disk=1.-smoothstep(1.05-aa,1.05+aa,r);
    albedo=mix(albedo,mix(mosaic,gold,goldEdge),disk);
    glaze=disk;brass=goldEdge*disk;gap=mix(gap,.05,disk);
   }
  }
  float joint=(1.-smoothstep(.005-aa,.005+aa,gap))*fade;
  albedo=mix(albedo,vec3(.238,.151,.094),joint);
  diffuseColor.rgb=albedo*(.64+.29*vein.g+.22*grain.r+.19*grain.b);
  roughnessFactor=.74-.36*glaze-.14*brass+.13*(grain.g-.5);
  metalnessFactor=.68*brass;
  vec2 bevel=sign(q)*vec2(step(seams.x,seams.y),step(seams.y,seams.x));
  vec2 slope=(grain.rg-.5)*.16+bevel*.27*joint;
  normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.,slope.y));
  `,
      );
  };
  return litByStreet(material, phaseIndex);
}
