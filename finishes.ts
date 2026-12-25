import { litByStreet } from "./lantern.ts";
import * as T from "three";

// Two packs of periodic value noise and a fine grain channel. The same source
// supplies wind-blown clouds, turf, the basin and grain in milled timber.
export function randomStream(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const rand = randomStream(1729),
  size = 512;
const grain = new Uint8Array(size * size * 4);
for (let i = 0; i < grain.length; i += 4) {
  grain[i + 2] = rand() * 256;
  grain[i + 3] = 255;
}
for (let n = 4; n <= 256; n *= 2) {
  const knots = Float32Array.from({ length: n * n }, rand);
  const at = (x, y) => knots[(x % n) + (y % n) * n];
  const ease = (t) => t * t * (3 - 2 * t);
  for (let j = 0; j < size; j++) {
    const y = Math.floor((j * n) / size),
      b = ease((j * n) / size - y);
    for (let i = 0; i < size; i++) {
      const x = Math.floor((i * n) / size),
        a = ease((i * n) / size - x);
      const f =
        (1 - b) * ((1 - a) * at(x, y) + a * at(x + 1, y)) +
        b * ((1 - a) * at(x, y + 1) + a * at(x + 1, y + 1));
      grain[4 * (j * size + i) + (n > 16 ? 1 : 0)] +=
        f *
        (n <= 16
          ? [120, 80, 55][Math.log2(n) - 2]
          : [99, 71, 50, 35][Math.log2(n) - 5]);
    }
  }
}
export const noise = new T.DataTexture(grain, size, size);
noise.wrapS = noise.wrapT = T.RepeatWrapping;
noise.generateMipmaps = true;
noise.magFilter = T.LinearFilter;
noise.minFilter = T.LinearMipmapLinearFilter;
noise.needsUpdate = true;
export const clock = { value: 0 };
export const phaseIndex = { value: 0 };
export function turf(borders: T.Texture, grass: T.Texture) {
  const m = new T.MeshStandardMaterial({ roughness: 0.95 });
  m.onBeforeCompile = (s) => {
    s.uniforms.field = { value: noise };
    s.uniforms.swardMap = { value: grass };
    s.uniforms.border = { value: borders };
    s.vertexShader =
      "varying vec2 land;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nland=position.xz;",
      );
    s.fragmentShader =
      "uniform sampler2D field,border,swardMap; varying vec2 land;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `
 #include <color_fragment>
 vec3 a=texture2D(field,land/93.).rgb;
 vec3 b=texture2D(field,mat2(.78,.62,-.62,.78)*land/24.+.13*a.rr).rgb;
 vec3 c=texture2D(field,land/5.+.03*b.rr).rgb;
 float v=.5+1.24*(a.r-.5)+.58*(b.r-.5)+.38*(a.g-.5);
 vec3 meadow=mix(vec3(.028,.115,.052),vec3(.25,.405,.076),smoothstep(-.05,1.07,v));
 meadow=mix(meadow,vec3(.47,.47,.15),smoothstep(.82,1.24,v+.21*b.g));
 vec2 useMask=texture2D(border,.5+land/144.).rg;
 float soil=smoothstep(.05,.68,useMask.x+useMask.y*.93+(c.g-.5)*.39);
 meadow=mix(meadow,vec3(.215,.137,.065)+.25*vec3(.6,.47,.28)*b.g,soil);
 vec2 warp=land+vec2(b.r,c.r)*.22;
 float fibre=texture2D(swardMap,warp*.37).r;
 float grain=texture2D(swardMap,mat2(.63,.79,-.79,.63)*land*.163+.23*a.rg).r;
 float weave=mix(fibre,grain,.31+.41*b.r);
 float lane=land.x+.26*land.y+1.85*sin(.12*land.y)+.62*a.g;
 float mow=sin(lane*1.63+.28*b.g)*.052;
 float cut=(.5+.5*sin(.07*land.x+.13*land.y))*.38+.62;
 float fringe=smoothstep(49.,78.,max(abs(land.x),abs(land.y)));
 meadow=mix(meadow,vec3(.057,.135,.044)+vec3(.185,.159,.033)*b.r,fringe*.69);
 float detail=(weave-.49)*.79+(grain-.49)*.35+mow*cut;
 float dye=1.+.02*cos(land.x*.43)*sin(land.y*.51);
 diffuseColor.rgb*=meadow*(.61+.38*b.g+.29*c.g+.19*c.b+detail*(1.-soil*.81))*dye;
 `,
      );
  };
  return litByStreet(m, phaseIndex);
}
const timber = new Set([
  0x944c24, 0xb45b30, 0x874332, 0x9b6036, 0xd19862, 0xc8824a, 0xc58652,
  0xdc9d61, 0x653422, 0xca7951, 0x814729,
]);
// Matte woven garments use the upper roughness band, with local coordinates
// kept in the garment frame so the weave moves with each instance.
const textiles = new Set([0xc36636, 0x245667, 0xe6994c, 0x358394]);
export function finish(hex: number) {
  if (textiles.has(hex)) return [0, 0.97, 0];
  if (hex === 0x653c31) return [0, 0.51, 0];
  if (hex === 0xffedc9) return [0, 0.23, 0]; // Opal glass
  if (hex === 0x68a853) return [0, 0.91, 1];
  if (hex === 0xe5b58d || hex === 0xffd6a2) return [0, 0.88, 2];
  if (hex === 0x15a7b0 || hex === 0x319799) return [0.21, 0.15, 3];
  if (timber.has(hex)) return [0, 0.64, 1];
  if (hex === 0xffb232 || hex === 0xc99643) return [0.77, 0.26, 0];
  if (hex === 0x174658 || hex === 0x22aa9d || hex === 0xe95239)
    return [0.32, 0.34, 0];
  if (hex === 0xa9babb) return [0.86, 0.22, 0];
  return [0, 0.72, 0];
}
export function surfaces() {
  const m = new T.MeshStandardMaterial({ vertexColors: true });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      field: { value: noise },
      seconds: clock,
      phase: phaseIndex,
    });
    s.vertexShader =
      `attribute vec3 finish; varying vec3 coat; varying vec3 localPos;
#ifdef TIDE_PAINT
attribute float shell;
attribute vec3 chairColor;
attribute vec3 chairFinish;
#endif
` +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
 coat=vec3(finish.xy,finish.z*3.);
 #ifdef TIDE_PAINT
 if(shell>.5){
   vColor.rgb=chairColor;
   coat=vec3(chairFinish.xy,chairFinish.z*3.);
 }
 #endif
 localPos=position;
 #ifdef USE_INSTANCING
 if(coat.z>1.5) localPos=(instanceMatrix*vec4(position,1.)).xyz;
 #endif
 `,
      );
    s.fragmentShader =
      "uniform sampler2D field; uniform float seconds; uniform float phase; varying vec3 coat; varying vec3 localPos;\n" +
      s.fragmentShader.replace(
        "#include <normal_fragment_maps>",
        `
 #include <normal_fragment_maps>
 roughnessFactor=coat.y;
 metalnessFactor=coat.x;
 if(phase>.5){
   float power=phase>1.5?.48:.1;
   if(coat.x<.01 && coat.y<.25){
     float band=.76+.24*cos((localPos.y-4.21)*6.);
     totalEmissiveRadiance+=power*band*vec3(5.8,3.25,1.16);
   }
   if(coat.z>2.5)totalEmissiveRadiance+=power*vec3(.014,.32,.43);
 }
 vec2 uvp=localPos.xz;
 if(coat.z>2.5){
 vec2 q=texture2D(field,uvp*.15+seconds*vec2(.035,.018)).rg+texture2D(field,uvp.yx*.085-seconds*.029).gr-1.;
 normal=normalize(normal+mat3(viewMatrix)*vec3(q.x,0.,q.y)*.34);
 float crest=smoothstep(.25,.5,abs(q.x+q.y));
 diffuseColor.rgb=mix(vec3(.009,.18,.24),vec3(.04,.59,.49),.5+q.x)+crest*.23;
 }else if(coat.z>1.5){
 vec2 p=uvp*vec2(1.33,2.66);
 p.x+=mod(floor(p.y),2.)*.5;
 vec2 f=fract(p);
 vec2 edge=min(f,1.-f)*vec2(.75,.375);
 float w=min(.05,max(.001,fwidth(uvp.x)+fwidth(uvp.y)));
 float joint=1.-smoothstep(.008-w,.012+w,min(edge.x,edge.y));
 float tile=texture2D(field,floor(p)*.043).r;
 vec3 pores=texture2D(field,uvp/2.).rgb;
 diffuseColor.rgb=mix(vec3(.41,.254,.16),vec3(.89,.74,.54),tile)*(.83+.12*pores.g+.22*pores.b);
 diffuseColor.rgb*=1.-joint*.39;
 normal=normalize(normal+mat3(viewMatrix)*vec3((.5-f.x)*step(edge.x,edge.y),0.,(.5-f.y)*step(edge.y,edge.x))*joint*.45);
 }else if(coat.y>.95){
   vec2 cloth=vec2(localPos.x+.53*localPos.z,localPos.y);
   float twill=dot(cloth,vec2(1.,.64))*260.;
   float weight=1.-smoothstep(.18,.5,fwidth(twill));
   float weave=weight*sin(twill*6.283185);
   float dye=texture2D(field,cloth*.95).g-.5;
   diffuseColor.rgb*=1.+dye*.21+weave*.055;
   roughnessFactor=.89+.05*weave;
 }else if(coat.z>.5){
 vec2 board=vec2(localPos.x,localPos.y+localPos.z);
 vec3 grain=texture2D(field,board*vec2(.16,1.4)).rgb;
 diffuseColor.rgb*=.55+grain.r*.4+grain.g*.52;
 roughnessFactor+=.15*(grain.g-.5);
 }
 `,
      );
  };
  return litByStreet(m, phaseIndex);
}
export function horizon(scene: T.Scene) {
  const sky = new T.Mesh(
    new T.SphereGeometry(390, 40, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { field: { value: noise }, seconds: clock, phase: phaseIndex },
      vertexShader: `varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
      fragmentShader: `varying vec3 ray;uniform float phase,seconds;uniform sampler2D field;
 void main(){
 vec3 d=normalize(ray);
 float y=max(0.,d.y);
 vec3 top=phase<.5?vec3(.065,.34,.77):phase<1.5?vec3(.16,.18,.45):vec3(.006,.012,.058);
 vec3 haze=phase<.5?vec3(.88,1.,1.12):phase<1.5?vec3(1.6,.47,.175):vec3(.035,.078,.16);
 vec3 col=mix(haze,top,smoothstep(-.08,.7,y));
 // Project two wind layers through a curved horizon. The two field bands
 // share the prevailing wind but shear at different elevations.
 vec2 uv=d.xz*(.345/sqrt(.025+y*y))+seconds*vec2(.00083,.00031);
 vec2 puff=texture2D(field,uv).rg;
 vec2 tuft=texture2D(field,mat2(1.49,1.12,-1.12,1.49)*uv+.105*puff.gr+vec2(.37,.18)).rg;
 float density=dot(puff,vec2(.62,.16))+dot(tuft,vec2(.16,.06));
 float altitude=smoothstep(.015,.22,y);
 float cover=smoothstep(.524,.586,density)*altitude;
 vec3 lightDir=normalize(vec3(.96,phase<.5?1.4:phase<1.5?.54:1.1,1.));
 float sun=max(0.,dot(lightDir,d));
 // Sample the adjacent column towards the sun for self-shading and
 // attenuate transmitted light in the thicker parts of the bank.
 vec2 adjacent=texture2D(field,uv+.043*lightDir.xz).rg;
 float lit=smoothstep(-.105,.14,dot(puff-adjacent,vec2(.76,.24)));
 float depth=smoothstep(.515,.696,density);
 float fringe=(1.-depth)*(.18+1.16*pow(sun,7.));
 vec3 core=phase<.5?vec3(.36,.49,.72):phase<1.5?vec3(.19,.095,.19):vec3(.012,.022,.058);
 vec3 edge=phase<.5?vec3(1.65,1.69,1.76):phase<1.5?vec3(1.66,.65,.29):vec3(.086,.131,.24);
 vec3 cloud=mix(core,edge,lit*(.97-.37*depth))+edge*fringe;
 vec2 veil=texture2D(field,d.xz*vec2(.28,.82)/(.25+y)+seconds*vec2(.00054,.00019)).rg;
 float cirrus=smoothstep(.55,.76,veil.r*.68+veil.g*.32)*altitude;
 col=mix(mix(col,haze,.19*cirrus),cloud,cover);
 if(phase>1.5){
   vec3 east=normalize(cross(lightDir,vec3(0.,1.,0.)));
   vec2 lunar=vec2(dot(east,d),dot(cross(east,lightDir),d))/.029;
   float radius=length(lunar);
   float aa=max(.012,fwidth(radius));
   float disc=(1.-smoothstep(1.-aa,1.+aa,radius))*step(.99,sun);
   float rim=sqrt(max(0.,1.-dot(lunar,lunar)));
   float light=max(0.,dot(vec3(lunar,rim),normalize(vec3(.8,.4,.64))));
   float seas=texture2D(field,lunar*.24+.34).r;
   vec3 moon=vec3(.72,.84,1.)*(.13+light*(.82+1.25*seas));
   col+=vec3(.13,.21,.42)*pow(sun,330.)*(1.-.5*cover);
   col=mix(col,moon,disc*(1.-.75*cover));
 }else col+=(haze*pow(sun,24.)*.63+vec3(4.)*smoothstep(.99954,.99972,sun))*(1.-.83*cover);
 if(phase>1.5)col+=vec3(.95)*(1.-cover)*step(.997,texture2D(field,(floor(d.xz/(y+.01)*450.)+.5)/512.).b)*smoothstep(.03,.24,y);
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = 50;
  scene.add(sky);
}

export function limestone(m: T.MeshStandardMaterial) {
  m.roughness = 0.8;
  m.onBeforeCompile = (s) => {
    s.uniforms.field = { value: noise };
    s.vertexShader =
      "varying vec3 wall;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nwall=position;",
      );
    s.fragmentShader =
      "uniform sampler2D field;varying vec3 wall;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `
     #include <color_fragment>
     vec2 plane=vec2(wall.x+wall.z,wall.y+wall.z*.32);
     vec3 buff=texture2D(field,plane/3.).rgb;
     vec3 fleck=texture2D(field,plane*.84).rgb;
     diffuseColor.rgb*=.71+.19*buff.r+.22*buff.g+.16*fleck.g;
     diffuseColor.rgb-=.08*smoothstep(.88,1.,fleck.b);
   `,
      );
  };
}
