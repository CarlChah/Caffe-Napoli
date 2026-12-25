/* The man in the suit: black pinstripe suit with wide peak lapels, white shirt, black tie, nearly bald, tanned, about 65.
   An invented man: his pictures and body are put together from Microsoft Rocketbox characters (MIT), see make/ in the hand-over. */
import {person} from '../people.js';
import {THREE,canvas} from '../lib.js';
const s=(t,a,b)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)},g=(d,w)=>Math.exp(-d*d/(w*w));
/* face of the resting body, metres: leaner, longer, with hollow cheeks, a strong nose and heavy brows */
function shape(x,y,z){if(y<1.50)return[0,0,0];const X=Math.abs(x),S=Math.sign(x);let dx=0,dy=0,dz=0;
 const front=s(z,.02,.07);
 const hollow=g(X-.050,.020)*g(y-1.640,.024)*front;dx-=S*.0050*hollow;dz-=.0034*hollow;       /* cheeks */
 const bone=g(X-.052,.014)*g(y-1.672,.011)*front;dx+=S*.0022*bone;dz+=.0016*bone;                /* cheekbones */
 const jaw=s(y,1.545,1.575)*(1-s(y,1.60,1.635));dx-=x*.055*jaw;                                 /* narrower jaw */
 const chin=s(z,.06,.09)*(1-s(y,1.585,1.612))*s(y,1.545,1.57);dy-=.0045*chin;dz+=.0030*chin;
 const nose=g(X,.013)*s(z,.108,.122);dz+=.0050*nose*g(y-1.672,.020);dz+=.0030*nose*g(y-1.652,.010);dy-=.0032*nose*g(y-1.648,.010);
 const wing=g(X-.016,.007)*g(y-1.650,.009)*s(z,.095,.112);dx+=S*.0018*wing;
 const brow=g(X-.030,.024)*g(y-1.709,.009)*s(z,.075,.10);dz+=.0032*brow;dy-=.0022*brow;
 const jowl=g(X-.041,.012)*g(y-1.592,.012)*front;dx+=S*.0016*jowl;dy-=.0030*jowl;
 const mouth=g(X-.026,.009)*g(y-1.622,.009)*s(z,.07,.09);dy-=.0022*mouth;                        /* serious: corners down */
 return[dx,dy,dz]}
const STRIPE=`{float d=abs(fract(vCloth.x)-.5),w=max(fwidth(vCloth.x),1e-4),h=.019;float c=max(0.,min(d+w*.5,h)-max(d-w*.5,-h))/w;
 diffuseColor.rgb+=vec3(.30,.31,.33)*c*step(.5,vCloth.y)*step(vCloth.y,1.5);}`;
function tune(m,part,root){
 if(part==='head'){m.color.setRGB(.86,.80,.75);m.roughness=.50;m.normalScale.set(1.25,1.25);m.sheen=0;m.specularIntensity=.75;
  /* hair and brows do not shine like the skin does */
  m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.33));roughnessFactor=mix(.92,roughnessFactor,smoothstep(.03,.12,l));}')};m.customProgramCacheKey=()=>'suit-head';return}
 m.roughness=.84;m.specularIntensity=.5;
 m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 _cloth;attribute vec3 rest;varying vec2 vCloth;varying vec3 vRest;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCloth=_cloth;vRest=rest;');q.uniforms.uFP=root.fp;
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vCloth;varying vec3 vRest;uniform float uFP;').replace('#include <map_fragment>','if(uFP>.5&&vRest.y>1.34&&abs(vRest.x)<.17)discard;/* collar and shoulders are out of the way of his own eyes; world.js cuts the same piece */\n#include <map_fragment>\n'+STRIPE)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=vCloth.y>2.5?.30:vCloth.y>1.5?.46:roughnessFactor;')};m.customProgramCacheKey=()=>'suit-body'}
/* closes the chest below that cut, painted like the front of the suit: looking down he sees himself, not the floor. Drawn only in his own view */
function chest(p){const N=24,pos=[],uv=[],si=[],sw=[],ix=[],B=p.bones;for(const k of[0,.5,1])for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,c=Math.cos(a),x=-Math.sin(a)*.196*k,z=.012+c*k*(c>0?.128:.120);pos.push(x,1.336-.010*k,z);uv.push(.5+x/.42,.5+(z-.012)/.27);si.push(0,1,0,0);sw.push(.7,.3,0,0)}
 for(let j=0;j<2;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const f=new THREE.BufferGeometry(),F=(n,a,k)=>f.setAttribute(n,new THREE.Float32BufferAttribute(a,k));F('position',pos,3);F('rest',pos,3);F('uv',uv,2);F('skinWeight',sw,4);f.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));f.setIndex(ix);f.computeVertexNormals();
 const map=canvas(256,256,(c,w,h)=>{c.fillStyle='#17181c';c.fillRect(0,0,w,h);c.fillStyle='#7d8086';for(let x=10;x<w;x+=16.5)c.fillRect(x,0,1.3,h);c.fillStyle='#e6e6e4';c.beginPath();c.moveTo(92,0);c.lineTo(164,0);c.lineTo(150,130);c.lineTo(106,130);c.fill();c.fillStyle='#0e0e10';c.fillRect(110,0,36,130)});
 const q=new THREE.SkinnedMesh(f,new THREE.MeshStandardMaterial({name:'chest',map,roughness:.85,side:THREE.DoubleSide}));q.name='chest';q.frustumCulled=false;q.visible=false;p.add(q);q.updateMatrixWorld(true);q.bind(new THREE.Skeleton([B.Spine2,B.Spine1]));
 /* the game switches his own view on with p.fp */let v=p.fp.value;Object.defineProperty(p.fp,'value',{get:()=>v,set:x=>{v=x;q.visible=x>.5},enumerable:true})}
export async function make(){const p=await person('suit',{hi:true,model:'suit_body',shape,tune});p.updateMatrixWorld(true);chest(p);return p}
