/* the fifth client: about 40, short brown hair, round glasses, navy Stone Island puffer, wide black cargo trousers, boots, and the dog */
import {THREE,M,mergeGeometries} from '../lib.js';
import {person} from '../people.js';
import {hair} from './stone-hair.js';
import {dress} from './stone-outfit.js';
const s=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
/* the face at 40. The jaw is an even, rounded curve from ear to chin: fuller at the corners, a softer and slightly shorter chin */
const shape=(x,y,z)=>{let dx=0,dy=0,dz=0;if(y>1.5&&y<1.72){const X=Math.abs(x),g=(a,b,c)=>((a-b)/c)**2;
 const jowl=s((y-1.545)/.03)*s((1.635-y)/.035)*s((X-.02)/.02)*s(z/.03);dx-=x*.030*jowl;dy+=.0025*jowl;
 const corner=Math.exp(-g(y,1.600,.024)-g(z,.030,.034))*s((X-.03)/.025);dx+=Math.sign(x)*.0022*corner;
 const under=s((1.590-y)/.02)*s((y-1.525)/.03)*s((z-.02)/.03);dy+=.005*under;dz-=.005*under;
 const chin=Math.exp(-g(y,1.572,.020)-g(X,0,.030))*s((z-.06)/.03);dy+=.0030*chin;dz-=.0035*chin;
 const mouth=Math.exp(-g(X,.027,.010)-g(y,1.622,.010))*s((z-.07)/.02);dy+=.0030*mouth}return[dx,dy,dz]};
const tune=(m,part)=>{if(part!=='head')return;m.sheen=.08;m.customProgramCacheKey=()=>'stone-head';m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader
 .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.33));roughnessFactor=mix(.95,roughnessFactor,smoothstep(.03,.12,l));}')
 .replace('#include <map_fragment>','#include <map_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.4,.45,.15));diffuseColor.rgb=mix(vec3(l)*vec3(1.08,.99,.90),diffuseColor.rgb,.84)*.90;}')}};
/* round wire glasses in two pieces: frame and lenses */
function glasses(p,y=1.683,z=.121){const G=new THREE.Group(),f=[],l=[];const wire=(pts,r,n)=>f.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q=>new THREE.Vector3(...q))),n,r,8));
 for(const k of[-1,1]){f.push(new THREE.TorusGeometry(.019,.0009,8,40).scale(1.12,.82,1).translate(k*.0315,y,z));l.push(new THREE.CircleGeometry(.0186,32).scale(1.12,.82,1).translate(k*.0315,y,z));wire([[k*.053,y+.004,z-.001],[k*.068,y+.004,z-.03],[k*.074,y+.002,z-.10],[k*.074,y-.016,z-.122]],.0011,16)}
 wire([[-.011,y+.003,z],[0,y+.006,z+.002],[.011,y+.003,z]],.0010,8);
 const a=new THREE.Mesh(mergeGeometries(f),M({color:0x3a3632,metalness:.9,roughness:.3})),b=new THREE.Mesh(mergeGeometries(l),M({color:0xffffff,transparent:true,opacity:.10,roughness:.02,envMapIntensity:1.6}));a.castShadow=true;G.add(a,b);p.add(G);p.pin('Head',G);p.heads.push(G)}
export async function make(){const p=await person('stone',{hi:true,opacity:true,model:'customer',shape,tune});glasses(p);hair(p);dress(p,{collar:1.602,skin:[.88,.88,.88]});return p}
export const moves={idle:'m_idle_neutral_02',walk:['m_walk_cool_01',1.05],barefoot:false,dog:true};
