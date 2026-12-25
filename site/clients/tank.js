/* The man in the white tank top: dark jeans, belt, brown shoes, silver chain. An invented face, no real person.
   Body and pictures are made by make/body.py and make/skin.py out of Microsoft Rocketbox figures (MIT). */
import {person} from '../people.js';
import {THREE,canvas} from '../lib.js';
const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),ss=THREE.MathUtils.smoothstep;
const HAIRLINE=[[0,-20],[0,248],[83,254],[171,283],[250,329],[296,417],[329,546],[333,671],[348,742],[383,746],[404,700],[425,638],[450,604],[546,590],[600,656],[629,775],[667,829],[729,858],[833,833],[1004,808],[1004,-20]];

/* cropped dark hair, a little longer on top, grey at the temples: thin ribbons of strands that grow from the scalp */
function crop(p,count=1500){
 let sd=23;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const inside=(x,y)=>{let k=false;for(let i=0,j=HAIRLINE.length-1;i<HAIRLINE.length;j=i++){const[a,b]=HAIRLINE[i],[c,d]=HAIRLINE[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k};
 const tri=[],A=v3(),B=v3();let sum=0;
 for(const n of p.heads){const r=n.geometry.attributes.rest,u=n.geometry.attributes.uv,ix=n.geometry.index;for(let i=0;i<ix.count;i+=3){const t=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)],m=t.map(k=>[Math.abs(u.getX(k)*2000-1000),(1-u.getY(k))*2000]);if(!m.some(q=>inside(...q)))continue;const v=t.map(k=>v3().fromBufferAttribute(r,k)),s=A.subVectors(v[1],v[0]).cross(B.subVectors(v[2],v[0])).length();sum+=s;tri.push([sum,v,m])}}
 const pos=[],nor=[],uv=[],col=[],idx=[],mid=v3(0,1.700,.010),T=v3(),N=v3(),W=v3(),P=v3(),D=v3(),K=3;
 for(let q=0,tries=0;q<count&&tries<count*8;tries++){const h=R()*sum;let lo=0,hi=tri.length-1;while(lo<hi){const m=lo+hi>>1;tri[m][0]<h?lo=m+1:hi=m}const[,v,m]=tri[lo];let a=R(),b=R();if(a+b>1){a=1-a;b=1-b}const c=1-a-b;
  if(!inside(m[0][0]*c+m[1][0]*a+m[2][0]*b,m[0][1]*c+m[1][1]*a+m[2][1]*b))continue;
  P.set(0,0,0).addScaledVector(v[0],c).addScaledVector(v[1],a).addScaledVector(v[2],b);const top=ss(P.y,1.735,1.785),front=ss(P.z,.045,.10)*ss(P.y,1.72,1.76);if(top<.1&&R()<.45)continue;q++;
  N.subVectors(P,mid);N.y*=.8;N.normalize();
  /* combed forward and to one side, short fringe; down at the sides and the nape */
  T.set(.55+.3*Math.sin(P.x*50),0,.75).multiplyScalar(top);T.addScaledVector(W.set(0,-1,P.z>-.04?-.55:-.1),1-top);T.x+=(R()-.5)*.6;T.z+=(R()-.5)*.4;T.addScaledVector(N,-T.dot(N)).normalize();
  const len=(.0085+.0135*top+.002*front)*(.7+.55*R()),lift=.06+.13*top+.10*front+.10*R(),wd=(.0032+.0032*top)*(.75+.5*R()),grey=R()<.03+.30*(1-top)*ss(P.z,-.03,.03)?1.8:1,tone=(.50+.40*R())*grey;
  D.copy(T).addScaledVector(N,lift).normalize();W.crossVectors(N,T).normalize();const s0=pos.length/3,u0=(R()*4|0)/4;P.addScaledVector(N,-.001);
  for(let j=0;j<=K;j++){const e=j/K,w=wd*(1-.45*e*e);for(const g of[-1,1]){pos.push(P.x+W.x*w*g,P.y+W.y*w*g,P.z+W.z*w*g);A.copy(N).addScaledVector(W,g*.35).addScaledVector(D,-.15).normalize();nor.push(A.x,A.y,A.z);uv.push(u0+(g>0?.245:.005),e);const k=tone*(.55+.55*e);col.push(k,k,k)}
   P.addScaledVector(D,len/K);N.subVectors(P,mid);N.y*=.8;N.normalize();D.lerp(T.addScaledVector(N,-T.dot(N)).normalize(),.4).normalize();if(j<K){const o=s0+j*2;idx.push(o,o+1,o+2,o+1,o+3,o+2)}}}
 const g=new THREE.BufferGeometry(),F=(n,a,c)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,c));F('position',pos,3);F('normal',nor,3);F('uv',uv,2);F('color',col,3);g.setIndex(idx);
 const map=canvas(512,128,(c,w,h)=>{c.fillStyle='rgba(24,22,21,.004)';c.clearRect(0,0,w,h);c.fillRect(0,0,w,h);for(let k=0;k<4;k++)for(let i=0;i<26;i++){const x=k*128+8+R()*112,t=R(),dx=(R()-.5)*18;c.strokeStyle=`rgb(${28+30*t|0},${25+28*t|0},${23+26*t|0})`;c.lineWidth=2.2+2.4*R();c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x+dx,h*.5,Math.min(k*128+124,Math.max(k*128+4,x+dx*.4+(R()-.5)*18)),h*(.02+.42*R()*R()));c.stroke()}});
 const mt=new THREE.MeshPhysicalMaterial({map,vertexColors:true,alphaTest:.42,alphaToCoverage:true,side:THREE.DoubleSide,roughness:.62,specularIntensity:.3});
 mt.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')};mt.customProgramCacheKey=()=>'tankhair';
 const o=new THREE.Mesh(g,mt),G=new THREE.Group();o.name='hair';o.castShadow=o.receiveShadow=true;o.frustumCulled=false;G.add(o);p.add(G);p.pin('Head',G);p.heads.push(G)}

/* flat silver links round the neck, lying on the skin and over the edge of the tank top. One mesh, tied to the chest */
function chain(p){
 const pts=[],tris=[];p.traverse(n=>{if(!n.isSkinnedMesh||!/head|chest|cloth/.test(n.userData.part??''))return;const r=n.geometry.attributes.rest,ix=n.geometry.index;for(let i=0;i<ix.count;i+=3){const t=[0,1,2].map(k=>v3().fromBufferAttribute(r,ix.getX(i+k)));if(t.every(q=>q.y>1.30&&q.y<1.56&&Math.abs(q.x)<.16))tris.push(t)}});
 const ray=new THREE.Ray(),hit=v3(),e1=v3(),e2=v3();
 /* half the loop, from the nape over the side of the neck to the breastbone: a point, and the way the skin faces there */
 const half=[[0,1.520,-.085,0,.35,-1],[.045,1.517,-.070,.5,.5,-1],[.080,1.508,-.025,.8,1,-.2],[.081,1.490,.030,.6,.8,.9],[.071,1.460,.070,.25,.3,1],[.052,1.425,.095,.1,.1,1],[.027,1.396,.115,0,0,1],[0,1.384,.122,0,0,1]];
 const loop=[...half,...half.slice(1,-1).reverse().map(([x,y,z,a,b,c])=>[-x,y,z,-a,b,c])],at=new THREE.CatmullRomCurve3(loop.map(q=>v3(q[0],q[1],q[2])),true),way=new THREE.CatmullRomCurve3(loop.map(q=>v3(q[3],q[4],q[5])),true),n=140;
 for(let i=0;i<n;i++){const o=at.getPoint(i/n),dir=way.getPoint(i/n).normalize();ray.set(o.clone().addScaledVector(dir,.12),dir.clone().negate());let best=.2,bn=null;for(const t of tris){if(ray.intersectTriangle(t[0],t[1],t[2],false,hit)){const d=hit.distanceTo(ray.origin);if(d<best){best=d;bn=e1.subVectors(t[1],t[0]).clone().cross(e2.subVectors(t[2],t[0])).normalize()}}}
  if(bn){if(bn.dot(dir)<0)bn.negate();pts.push([ray.at(best,v3()),bn])}}
 for(let q=0;q<6;q++){const c=pts.map(t=>[t[0].clone(),t[1].clone()]);const L=pts.length;pts.forEach((t,i)=>{t[0].copy(c[(i+1)%L][0]).add(c[(i+L-1)%L][0]).add(c[i][0]).add(c[i][0]).multiplyScalar(.25);t[1].copy(c[(i+1)%L][1]).add(c[(i+L-1)%L][1]).add(c[i][1]).add(c[i][1]).normalize()})}
 const path=new THREE.CatmullRomCurve3(pts.map(t=>t[0].clone().addScaledVector(t[1],.0036)),true),len=path.getLength(),count=Math.round(len/.0098);path.arcLengthDivisions=800;path.updateArcLengths();
 const link=new THREE.TorusGeometry(1,.27,5,12),lp=link.attributes.position,ln=link.attributes.normal,pos=[],nor=[],idx=[],M=new THREE.Matrix4(),x=v3(),y=v3(),z=v3(),t=v3();
 for(let i=0;i<count;i++){const u=i/count,c=path.getPointAt(u);x.copy(path.getTangentAt(u));let bi=0,bd=9;pts.forEach((q,k)=>{const d=q[0].distanceTo(c);if(d<bd){bd=d;bi=k}});z.copy(pts[bi][1]).addScaledVector(x,-z.dot(x)).normalize();y.crossVectors(z,x);const tilt=(i%2?1:-1)*.42;t.copy(y);y.multiplyScalar(Math.cos(tilt)).addScaledVector(z,Math.sin(tilt));z.multiplyScalar(Math.cos(tilt)).addScaledVector(t,-Math.sin(tilt));const o=pos.length/3;
  for(let k=0;k<lp.count;k++){t.set(0,0,0).addScaledVector(x,lp.getX(k)*.0058).addScaledVector(y,lp.getY(k)*.0036).addScaledVector(z,lp.getZ(k)*.0036);pos.push(c.x+t.x,c.y+t.y,c.z+t.z);t.set(0,0,0).addScaledVector(x,ln.getX(k)*.7).addScaledVector(y,ln.getY(k)).addScaledVector(z,ln.getZ(k)).normalize();nor.push(t.x,t.y,t.z)}for(let k=0;k<link.index.count;k++)idx.push(o+link.index.getX(k))}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(idx);
 const o=new THREE.Mesh(g,new THREE.MeshStandardMaterial({name:'chain',color:0xd4d8dc,metalness:1,roughness:.24}));o.name='chain';o.castShadow=o.receiveShadow=true;o.frustumCulled=false;p.add(o);p.pin('Spine2',o)}
const lerp=THREE.MathUtils.lerp;

export async function make(){
 let faceMap,faceN;
 const p=await person('tank',{hi:true,model:'tank',shape:null,tune:(m,part)=>{
  if(part==='head'){m.name='tank_head';m.roughness=.62;m.normalScale.set(1.1,1.1);m.customProgramCacheKey=()=>'tankhead';m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.33));roughnessFactor=mix(.95,roughnessFactor,smoothstep(.03,.11,l));}')};m.sheen=0;m.specularIntensity=.42;faceMap=m.map;faceN=m.normalMap;return}
  if(m.name==='tank_cloth'){m.roughness=.84;m.specularIntensity=.4;m.normalScale.set(1,1)}else{m.roughness=.62;m.specularIntensity=.42}}});
 /* neck and chest wear the picture of the head, but belong to the body: they stay when he looks down at himself */
 p.traverse(n=>{if(!n.isSkinnedMesh)return;const k=n.material.name;n.userData.part=k.replace('tank_','');if(k==='tank_chest'){n.material.map=faceMap;n.material.normalMap=faceN;n.material.roughness=.62;n.material.specularIntensity=.42}/* the café lights a surface with 'head' in its name as skin: neck, chest and arms must match the face */n.material.name={tank_head:'tank_head',tank_chest:'tank_head_chest',tank_body:'tank_head_arms',tank_cloth:'tank_body'}[k]});
 crop(p);chain(p);
 /* nothing of his body has to be cut away in his own eyes (only p.heads go), so the café's contact shadows must not cut it either */
 p.fp={get value(){return 0},set value(v){}};return p}
export const moves={idle:'m_idle_neutral_02',walk:['m_walk_cool_01',1.05],barefoot:false};
