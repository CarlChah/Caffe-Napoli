import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const M=(o)=>new THREE.MeshPhysicalMaterial(o);
let sd=7;/* the still things are always built from the same dice, or the light made in advance would not fit them */export const reseed=()=>{sd=7};export const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
export const canvas=(w,h,f,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
export const noise=(w,h,base,amp,sx=1,sy=1)=>{const t=canvas(w,h,(g)=>{const d=g.createImageData(w,h);const row=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=((y/sy)|0)*w+((x/sx)|0);const v=base+(row[k]??=(R()-.5)*amp);const i=(y*w+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0)},false);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
/* surfaces painted in advance (tex/cafe, made by changes/cafe/make/tex.py) */
const waits=[];export const tex=(n,srgb=true,rx=1,ry=rx)=>{let ok;waits.push(new Promise(r=>ok=r));const t=new THREE.TextureLoader().load('tex/cafe/'+n,ok,undefined,ok);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=/^(floor|paving)/.test(n)?4:2;return t};
export const surfacesReady=()=>Promise.race([Promise.all(waits),new Promise(r=>setTimeout(r,9000))]);
export const brushed=tex('steel.jpg',false),smudge=tex('smudge.jpg',false);
/* userData.metres: how many metres one picture covers on still things */
const inMetres=(m,k)=>(m.userData.metres=k,m);
export const mat={
 chrome:inMetres(M({color:0xe4e7ea,metalness:.99,roughness:.24,roughnessMap:smudge}),.34),
 steel:inMetres(M({color:0xbdbfc0,metalness:.98,roughness:.58,roughnessMap:brushed}),.62),
 dsteel:inMetres(M({color:0x55585b,metalness:.98,roughness:.52,roughnessMap:brushed}),.62),
 black:M({color:0x0d0d0e,roughness:.27,clearcoat:.6,clearcoatRoughness:.15}),
 rubber:M({color:0x111112,roughness:.6}),
 porcelain:M({color:0xf4f3ef,roughness:.16,clearcoat:1,clearcoatRoughness:.04}),
 glass:M({color:0xffffff,roughness:.03,transparent:true,opacity:.16,metalness:0,envMapIntensity:2.2,side:THREE.DoubleSide,depthWrite:false}),
 plastic:M({color:0xf5f9ff,roughness:.16,transparent:true,opacity:.24,envMapIntensity:1.6,side:THREE.DoubleSide,depthWrite:false}),
 water:M({color:0xcfe6ee,roughness:.02,transparent:true,opacity:.3,envMapIntensity:2}),
 paper:M({color:0xf1efe9,roughness:.8}),
 coffee:M({color:0x2a0f04,roughness:.12,clearcoat:1,clearcoatRoughness:.05})};
export const mesh=(g,m,p,parent,o={})=>{const q=new THREE.Mesh(g,m);if(p)q.position.set(...p);if(o.r)q.rotation.set(...o.r);if(o.s)q.scale.set(...[].concat(o.s,o.s,o.s).slice(0,3));q.castShadow=o.cast??!m.transparent;q.receiveShadow=true;parent?.add(q);return q};
export const box=(w,h,d,m,p,parent,r=.004,o)=>mesh(r<.003?new THREE.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,r>.007?3:1,Math.min(r,w/2.01,h/2.01,d/2.01)),m,p,parent,o); /* an edge finer than 3 mm is not worth 600 triangles */
export const cyl=(r1,r2,h,m,p,parent,o,seg=40)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m,p,parent,o);
export const lathe=(pts,seg=64,q=7)=>{const c=new THREE.SplineCurve(pts.map(p=>new THREE.Vector2(...p)));return new THREE.LatheGeometry(pts.smooth===false?pts.map(p=>new THREE.Vector2(...p)):c.getPoints(pts.length*q),seg)};
export const latheHard=(pts,seg=48)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),seg);
export const tube=(pts,r,m,parent,seg=40,rs=12)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),seg,r,rs),m,null,parent);
export const extrude=(pts,w,bevel=.006)=>{const s=new THREE.Shape();s.moveTo(...pts[0]);for(const p of pts.slice(1))p.length===4?s.quadraticCurveTo(...p):s.lineTo(...p);const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:16});g.rotateY(-Math.PI/2);return g}; /* profile given as (z,y), extruded to -x */
export {THREE,mergeGeometries,RoundedBoxGeometry};

/* glass is clear face-on and gathers a darker, brighter line at the edges */
export const rimGlass=(m,a=.05,b=.75)=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float nv=abs(dot(normalize(normal),normalize(vViewPosition)));diffuseColor.a=clamp(mix(${b.toFixed(2)},${a.toFixed(2)},smoothstep(0.,.62,nv))+dot(outgoingLight,vec3(.33))*.10,0.,.95);\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'rg'+a+b;return m};
mat.glass.color.set(0x7f8f8c);mat.plastic.color.set(0xaab4bd);mat.pane=M({color:0xdfeeee,roughness:.02,transparent:true,opacity:.035,envMapIntensity:.55,side:THREE.DoubleSide,depthWrite:false});rimGlass(mat.plastic,.10,.6);
