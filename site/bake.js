/* Light worked out in advance. Everything in the café that never moves gets its light from two pictures (tex/cafe/light.webp for the
   large surfaces, light-points.png for the small things), made by changes/cafe/make/light.cpp: lamps in the ceiling, the sky through the
   door, and light bouncing from wall to wall. While playing, a still surface then only adds the sun, its reflections and the shadows of people.
   If the number of corner points no longer fits the pictures (somebody added a thing), the café falls back to one even light and says so in the console. */
import {THREE,V,mergeGeometries} from './lib.js';
export const SIZE=2048;
const load=(u,o)=>new Promise(r=>new THREE.TextureLoader().load(u,t=>{Object.assign(t,o);r(t)},undefined,()=>r(null)));
const q=new URLSearchParams(location.search);export const dumping=q.has('dump');
/* which corner of the world is it in: behind the bar, in the room, or on the square. Each has its own reflections */
export const ZONES={bar:{at:V(.1,1.45,1.18),lo:V(-3.35,0,0),hi:V(3.35,3.06,6.25)},hall:{at:V(.1,1.35,3.7),lo:V(-3.35,0,0),hi:V(3.35,3.06,6.25)},out:{at:V(0,1.6,8.2),lo:V(-60,-.03,-60),hi:V(60,60,60)}};
const zoneOf=b=>{const z=(b.min.z+b.max.z)/2;return z>6.55||b.max.z>9?'out':z>2.06||b.max.z>3.5?'hall':'bar'};
const zu=Object.fromEntries(Object.entries(ZONES).map(([k,z])=>[k,{uProbe:{value:z.at},uLo:{value:z.lo},uHi:{value:z.hi}}]));
const once=(s,a,b)=>{if(!s.includes(a))console.warn('light: shader text not found',a.slice(0,40));return s.replace(a,b)};
const C=THREE.ShaderChunk;
/* no lamps on still things, only the sun */
const BEGIN=once(once(once(once(C.lights_fragment_begin,'#if ( NUM_POINT_LIGHTS > 0 )','#if 0'),'#if ( NUM_SPOT_LIGHTS > 0 )','#if 0'),'#if ( NUM_RECT_AREA_LIGHTS > 0 )','#if 0'),'#if ( NUM_HEMI_LIGHTS > 0 )','#if 0');
const MAPS=`
#ifdef USE_LIGHTMAP
 vec3 lit=texture2D(lightMap,vLightMapUv).rgb*lightMapIntensity;
#else
 vec3 lit=vLit;
#endif
lit*=vec3(1.32,1.35,1.40);
/* out on the street the houses round about take most of the blue out of the shade */
#ifdef STREET
lit=mix(vec3(dot(lit,vec3(.34,.50,.16))),lit,.30);
#endif
float litAll=dot(lit,vec3(.3,.55,.15));
/* somebody walks through the light of a lamp: take that lamp away here */
#if defined(USE_SHADOWMAP) && NUM_SPOT_LIGHT_SHADOWS > 0
 float lost=0.;
 #pragma unroll_loop_start
 for(int i=0;i<NUM_SPOT_LIGHT_SHADOWS;i++){
  getSpotLightInfo(spotLights[i],geometryPosition,directLight);
  if(directLight.visible&&receiveShadow)lost+=(1.-getShadow(spotShadowMap[i],spotLightShadows[i].shadowMapSize,spotLightShadows[i].shadowIntensity,spotLightShadows[i].shadowBias,spotLightShadows[i].shadowRadius,vSpotLightCoord[i]))*directLight.color.r*saturate(dot(geometryNormal,directLight.direction));
 }
 #pragma unroll_loop_end
 lit*=max(.34,1.-lost*.62/max(litAll,.05));
#endif
iblIrradiance+=lit;
float seen=mix(.34,1.,smoothstep(0.,1.5,litAll));
#ifdef USE_ENVMAP
 #ifdef DULL
  radiance+=lit*RECIPROCAL_PI;
 #else
  radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*seen;
 #endif
 #ifdef USE_CLEARCOAT
  clearcoatRadiance+=getIBLRadiance(geometryViewDir,geometryClearcoatNormal,material.clearcoatRoughness)*seen;
 #endif
#endif
`;
/* reflections are looked up where the reflected ray meets the walls, not at the horizon: the floor mirrors the door in the right place */
const ENV=once(C.envmap_physical_pars_fragment,'reflectVec = inverseTransformDirection( reflectVec, viewMatrix );',`reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
 {vec3 rr=reflectVec+vec3(1e-5),k1=(uHi-vWP)/rr,k2=(uLo-vWP)/rr,k3=max(k1,k2);float k=max(min(min(k3.x,k3.y),k3.z),0.);reflectVec=vWP+rr*k-uProbe;}`);
function still(m,zone,big){const c=m.clone();c.userData.still=true;c.userData.zone=zone;if(zone==='out'||m.userData.facade||m.userData.street)c.defines={...c.defines,STREET:''};const own=Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')?m.onBeforeCompile:null;
 c.onBeforeCompile=(s,r)=>{own?.(s,r);Object.assign(s.uniforms,zu[zone]);
  s.vertexShader='varying vec3 vWP;\n'+(big?'':'attribute vec3 lit;varying vec3 vLit;\n')+once(s.vertexShader,'#include <fog_vertex>','#include <fog_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;'+(big?'':'vLit=lit*lit*LITMAX;'.replace('LITMAX',LITMAX.toFixed(2))));
  s.fragmentShader='varying vec3 vWP;uniform vec3 uProbe,uLo,uHi;\n'+(big?'':'varying vec3 vLit;\n')+once(once(once(s.fragmentShader,'#include <lights_fragment_begin>',BEGIN),'#include <lights_fragment_maps>',MAPS),'#include <envmap_physical_pars_fragment>',ENV)};
 const key=own?m.customProgramCacheKey():'';c.customProgramCacheKey=()=>'still'+big+key;return c}
/* light setting: plaster, stone and other dull things mirror nothing that can be recognised, so they skip the look-up. In the hall so do the painted chairs, frames and lamps, and the walls and tiles leave out their finest grain */
export function dull(list,on){for(const{material:m}of list){if(!m.userData.still||m.roughnessMap||m.metalness>=.1||(m.defines.DULL!==undefined)===on)continue;const hall=m.userData.zone==='hall'&&!m.transparent;if(m.roughness<(hall?.3:.5))continue;
 if(on)m.defines.DULL='';else delete m.defines.DULL;if(hall&&m.roughness>=.8){if(on){m.userData.grain=m.normalMap;m.normalMap=null}else m.normalMap=m.userData.grain??null}m.needsUpdate=true}}
let LITMAX=8;
/* ---- unfolding: every face of a large thing gets its own rectangle in the big picture ---- */
const v=V(0,0,0),e1=V(0,0,0),e2=V(0,0,0);
function longest(g){const p=g.attributes.position,ix=g.index;let m=0;const n=ix.count;for(let i=0;i<n;i+=3){for(let k=0;k<3;k++){v.fromBufferAttribute(p,ix.getX(i+k));e1.fromBufferAttribute(p,ix.getX(i+(k+1)%3));m=Math.max(m,v.distanceToSquared(e1))}}return Math.sqrt(m)}
function unfold(g,charts,dens){g=g.toNonIndexed();const p=g.attributes.position,n=p.count/3,ax=new Uint8Array(n),up=[...Array(n).keys()],find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},at=new Map();
 for(let t=0;t<n;t++){v.fromBufferAttribute(p,t*3);e1.fromBufferAttribute(p,t*3+1).sub(v);e2.fromBufferAttribute(p,t*3+2).sub(v);e1.cross(e2);const a=[Math.abs(e1.x),Math.abs(e1.y),Math.abs(e1.z)],k=a[1]>=a[0]*.999&&a[1]>=a[2]*.999?1:a[0]>a[2]?0:2;ax[t]=k*2+(e1.getComponent(k)<0?1:0);
  for(let c=0;c<3;c++){const id=ax[t]+'|'+[p.getX(t*3+c),p.getY(t*3+c),p.getZ(t*3+c)].map(x=>Math.round(x*2e4)).join();const o=at.get(id);if(o===undefined)at.set(id,t);else up[find(t)]=find(o)}}
 const uv=new Float32Array(p.count*2);g.setAttribute('uv1',new THREE.BufferAttribute(uv,2));const by=new Map();for(let t=0;t<n;t++){const r=find(t);(by.get(r)??by.set(r,[]).get(r)).push(t)}
 for(const l of by.values()){const k=ax[l[0]]>>1,[a,b]=k===0?[2,1]:k===1?[0,2]:[0,1];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const t of l)for(let c=0;c<3;c++){v.fromBufferAttribute(p,t*3+c);const x=v.getComponent(a),y=v.getComponent(b);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const w=Math.max(1,Math.ceil((x1-x0)*dens)),h=Math.max(1,Math.ceil((y1-y0)*dens));charts.push({w:w+4,h:h+4,put:(X,Y)=>{for(const t of l)for(let c=0;c<3;c++){v.fromBufferAttribute(p,t*3+c);uv[(t*3+c)*2]=(X+2+(v.getComponent(a)-x0)/Math.max(1e-6,x1-x0)*w)/SIZE;uv[(t*3+c)*2+1]=(Y+2+(v.getComponent(b)-y0)/Math.max(1e-6,y1-y0)*h)/SIZE}}})}
 g.setIndex([...Array(p.count).keys()]);return g}
function pack(charts){const l=charts.map((c,i)=>[c,i]).sort((a,b)=>b[0].h-a[0].h||b[0].w-a[0].w||a[1]-b[1]).map(a=>a[0]);let x=0,y=0,h=0;for(const c of l){if(x+c.w>SIZE){y+=h;x=0;h=0}h=Math.max(h,c.h);c.put(x,y);x+=c.w}return y+h}
/* textures that are measured in metres: the same grain on a small lid and on a long worktop */
const metres=(g,k)=>{const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i)),x=p.getX(i),y=p.getY(i),z=p.getZ(i);b>=a&&b>=c?u.setXY(i,x/k,z/k):a>c?u.setXY(i,z/k,y/k):u.setXY(i,x/k,y/k)}};
/* ---- the still parts are merged by material and by corner of the room, so a laptop draws a hundred things and not five thousand ---- */
export async function settle(root,scene){root.updateMatrixWorld(true);const B=new Map(),loose=[],charts=[],bb=new THREE.Box3();
 const go=n=>{if(n.userData.live){loose.push(n);return}for(const c of[...n.children])go(c);if(n.isInstancedMesh||n.isSkinnedMesh||Array.isArray(n.material)){loose.push(n);return}if(!n.isMesh)return;
  let g=n.geometry.clone().applyMatrix4(n.matrixWorld);const m=n.material,vc=m.vertexColors;for(const a of Object.keys(g.attributes))if(!['position','normal','uv'].includes(a)&&!(vc&&a==='color'))g.deleteAttribute(a);const c=g.attributes.position.count;if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(c*2),2));if(!g.index)g.setIndex([...Array(c).keys()]);g.clearGroups();g.morphAttributes={};
  if(m.userData.metres)metres(g,m.userData.metres);g.computeBoundingBox();bb.copy(g.boundingBox);const zone=zoneOf(bb),lit=!m.isMeshBasicMaterial;let big=false;
  if(lit&&m.metalness<.99&&(n.userData.fine||longest(g)>(zone==='out'?.6:.11))){big=true;const s=bb.getSize(v),mn=Math.min(Math.max(s.x,s.y),Math.max(s.y,s.z),Math.max(s.x,s.z));const d=n.userData.fine??n.userData.dens??(zone==='out'?(s.x>20?10:20):s.x>5.5||s.z>4||s.y>2.2?38:mn>.9?54:80);g=unfold(g,charts,d)}
  const k=[m.uuid,n.castShadow,n.receiveShadow,zone,big].join();(B.get(k)??B.set(k,{m,c:n.castShadow,r:n.receiveShadow,zone,big,lit,g:[]}).get(k)).g.push(g)};
 go(root);for(const n of loose)scene.attach(n);const high=pack(charts);if(high>SIZE)console.warn('light: the big picture is full',high);
 const out=[];for(const b of B.values()){const g=b.g.length>1?mergeGeometries(b.g):b.g[0];const m=new THREE.Mesh(g,b.lit?still(b.m,b.zone,b.big):b.m);m.castShadow=b.c;m.receiveShadow=b.r;m.userData.still=true;m.userData.big=b.big;m.userData.lit=b.lit;scene.add(m);out.push(m)}
 /* the light itself */
 const small=out.filter(m=>m.userData.lit&&!m.userData.big),count=small.reduce((a,m)=>a+m.geometry.attributes.position.count,0);
 const [info,map,pts]=dumping?[]:await Promise.all([fetch('tex/cafe/light.json').then(r=>r.json()).catch(()=>null),load('tex/cafe/light.webp',{colorSpace:THREE.SRGBColorSpace,flipY:false,channel:1,anisotropy:4}),fetch('tex/cafe/light-points.png').then(r=>r.blob()).then(b=>createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'})).catch(()=>null)]);
 const fits=info&&map&&pts&&info.points===count&&info.charts===charts.length;if(!fits&&!dumping)console.warn('light: the pictures do not fit the café any more, make them again',count,info?.points,charts.length,info?.charts);
 let px=null;if(fits){const c=document.createElement('canvas');c.width=pts.width;c.height=pts.height;const x=c.getContext('2d',{willReadFrequently:true,colorSpace:'srgb'});x.drawImage(pts,0,0);px=x.getImageData(0,0,c.width,c.height).data}
 const plain=new THREE.DataTexture(new Uint8Array([150,148,144,255]),1,1);plain.colorSpace=THREE.SRGBColorSpace;plain.channel=1;plain.needsUpdate=true;let at=0;
 for(const m of out){if(!m.userData.lit)continue;if(m.userData.big){m.material.lightMap=fits?map:plain;m.material.lightMapIntensity=fits?info.max:5;continue}
  const n=m.geometry.attributes.position.count,a=new Uint8Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)a[i*3+k]=px?px[(at+i)*4+k]:120;at+=n;m.geometry.setAttribute('lit',new THREE.BufferAttribute(a,3,true))}
 return{list:out,loose,count,charts:charts.length,high}}
/* ---- for the light maker: node changes/cafe/make/dump.cjs ---- */
export function dump(set,others,lamps){const mean=new Map(),avg=t=>{if(!t?.image)return[1,1,1];if(mean.has(t))return mean.get(t);const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(t.image,0,0,16,16);const d=x.getImageData(0,0,16,16).data,s=[0,0,0,0];for(let i=0;i<d.length;i+=4){const a=d[i+3]/255;s[3]+=a;for(let k=0;k<3;k++)s[k]+=a*Math.pow(d[i+k]/255,2.2)}const r=s.slice(0,3).map(a=>a/Math.max(s[3],.01));mean.set(t,r);return r};
 const parts=[],head=[];let off=0;const push=a=>{const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);parts.push(b);const o=off;off+=b.length;return o};
 const add=(m,kind)=>{const g=m.geometry,mt=m.material;if(Array.isArray(mt)||!g.attributes.position||!g.attributes.normal)return;const c=mt.color??{r:1,g:1,b:1},a=avg(mt.map);let vc=[1,1,1];if(mt.vertexColors&&g.attributes.color){const k=g.attributes.color;vc=[0,0,0];for(let i=0;i<k.count;i++){vc[0]+=k.getX(i);vc[1]+=k.getY(i);vc[2]+=k.getZ(i)}vc=vc.map(x=>x/k.count)}
  const metal=mt.metalness??0,al=[c.r*a[0]*vc[0],c.g*a[1]*vc[1],c.b*a[2]*vc[2]].map(x=>Math.min(.86,x*(1-metal*.35)));const P=new Float32Array(g.attributes.position.array),N=new Float32Array(g.attributes.normal.array);
  if(kind===3){m.updateWorldMatrix(true,false);const w=m.matrixWorld,nm=new THREE.Matrix3().getNormalMatrix(w);for(let i=0;i<P.length;i+=3){v.set(P[i],P[i+1],P[i+2]).applyMatrix4(w).toArray(P,i);v.set(N[i],N[i+1],N[i+2]).applyMatrix3(nm).normalize().toArray(N,i)}}
  const ix=g.index?Uint32Array.from(g.index.array):Uint32Array.from({length:P.length/3},(_,i)=>i),solid=!mt.transparent&&!(mt.alphaTest>0&&mt.map&&!mt.userData.leafy)&&!mt.isMeshBasicMaterial;
  head.push({kind,n:P.length/3,t:ix.length/3,al,solid:solid?(mt.userData.leafy?2:1):0,two:mt.side===THREE.DoubleSide?1:0,p:push(P),nn:push(N),i:push(ix),uv:kind===1?push(new Float32Array(g.attributes.uv1.array)):0,tri:g.index?1:0})};
 for(const m of set.list)add(m,m.userData.lit?(m.userData.big?1:0):2);
 for(const o of others)o.traverse(n=>{if(n.isMesh&&!n.isInstancedMesh)add(n,3)});
 const all=new Uint8Array(off);let o=0;for(const p of parts){all.set(p,o);o+=p.length}return{head:{size:SIZE,max:LITMAX,charts:set.charts,points:set.count,lamps,parts:head},all}}
