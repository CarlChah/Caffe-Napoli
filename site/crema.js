/* the crema on an espresso: a skin of fine foam with its own thickness, that climbs a little up the wall of the cup.
   uGrow 0..1: dark coffee first, then the foam opens from where the two streams land until it closes over the cup */
import {THREE,M,tex} from './lib.js';
const load=(n,srgb)=>tex('../crema/'+n,srgb);
const map=load('monk.jpg'),data=load('data.jpg',false),film=load('film.webp');map.anisotropy=data.anisotropy=film.anisotropy=4;
const RINGS=30,SEG=96;
/* a flat pool with a soft raised edge; z is up and in metres, x and y are parts of the radius */
export const pool=(()=>{const p=[0,0,0],u=[.5,.5],ix=[];for(let i=1;i<=RINGS;i++){const t=1-Math.pow(1-i/RINGS,1.6),k=THREE.MathUtils.smoothstep(t,.80,1);for(let j=0;j<=SEG;j++){const a=j/SEG*Math.PI*2,w=1+.12*Math.sin(a*3+1)+.08*Math.sin(a*7);p.push(Math.cos(a)*t,Math.sin(a)*t,.0013*k*k*w);u.push(.5+Math.cos(a)*t*.5,.5+Math.sin(a)*t*.5)}}
 const at=(i,j)=>1+(i-1)*(SEG+1)+j%SEG;for(let j=0;j<SEG;j++)ix.push(0,at(1,j),at(1,j+1));for(let i=1;i<RINGS;i++)for(let j=0;j<SEG;j++)ix.push(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j),at(i+1,j+1),at(i,j+1));
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g})();
/* one for each cup, because each cup is at its own point of the pour; they share one compiled shader. grow: {value:0..1} */
export function crema(grow,burnt=false){const color=burnt?0x5a4640:0xffffff,m=M({map,color,roughness:.27,bumpMap:data,bumpScale:.28,clearcoat:.35,clearcoatRoughness:.22,envMapIntensity:.8});
 m.onBeforeCompile=s=>{s.uniforms.uGrow=grow;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uGrow;float vFoam=1.;').replace('#include <map_fragment>',`#include <map_fragment>
  {vec2 q=(vMapUv-.5)*2.;float n=texture2D(bumpMap,vMapUv).g-.5;float d=min(length(q-vec2(.42,0.)),length(q+vec2(.42,0.)));float rim=smoothstep(.78,1.,length(q));
   float k=uGrow*2.5-.35-d*1.05+n*1.5+rim*.75*smoothstep(.02,.25,uGrow);vFoam=smoothstep(-.05,.55,k);
   vec3 dark=vec3(.0105,.0034,.0012);diffuseColor.rgb=mix(mix(dark,diffuseColor.rgb*vec3(.62,.50,.40),smoothstep(-.35,.15,k)),diffuseColor.rgb,vFoam);}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.07,roughnessFactor,vFoam);')};
 m.customProgramCacheKey=()=>'crema';return m}
/* the golden foam left on the wall of the cup */
export const foamRing=M({map:film,transparent:true,depthWrite:false,roughness:.42,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-60,side:THREE.DoubleSide});
