/* The man from the beach: about seventy, barefoot, burnt dark by the sun, long white hair combed back, TUTTO PASSA across his chest. An invented man.
   Skin, wrinkles and tattoo are in his pictures, the trunks are part of models/beach_man.glb; only hair, bracelet and the cloth's weave are made here, once. */
import {THREE,canvas,mergeGeometries} from '../lib.js';
import {person} from '../people.js';
/* half of his hairline on the picture of his head: distance from the middle, height (0 to 2000) */
const LINE=[[0,-20],[0,256],[70,266],[170,286],[240,330],[286,380],[304,430],[336,486],[384,550],[398,620],[402,684],[438,684],[452,624],[478,590],[540,582],[602,604],[642,660],[654,740],[682,796],[770,842],[880,880],[1060,892],[1060,-20]];
function hair(p,count=1650){const ss=THREE.MathUtils.smoothstep,v3=()=>new THREE.Vector3(),inside=(x,y)=>{let k=false;for(let i=0,j=LINE.length-1;i<LINE.length;j=i++){const[a,b]=LINE[i],[c,d]=LINE[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k};
 let sd=23;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;const tri=[];let sum=0;const A=v3(),B=v3();
 p.model.traverse(n=>{if(!n.isMesh||!/head/.test(n.material.name))return;const r=n.geometry.attributes.rest,u=n.geometry.attributes.uv,ix=n.geometry.index;for(let i=0;i<ix.count;i+=3){const t=[0,1,2].map(k=>ix.getX(i+k)),m=t.map(k=>[Math.abs(u.getX(k)*2000-1000),(1-u.getY(k))*2000]);if(!m.some(([x,y])=>inside(x,y)))continue;const v=t.map(k=>v3().fromBufferAttribute(r,k));sum+=A.subVectors(v[1],v[0]).cross(B.subVectors(v[2],v[0])).length();tri.push([sum,v,m])}});
 /* how far the head reaches in every direction from its middle, ears included, so that long hair lies on it and falls over the ears */
 const mid=new THREE.Vector3(0,1.700,.005),TU=48,TV=32,far=new Float32Array(TU*TV),q0=v3();p.model.traverse(n=>{if(!n.isMesh||!/head/.test(n.material.name))return;const e=n.geometry.attributes.rest;for(let i=0;i<e.count;i++){q0.fromBufferAttribute(e,i).sub(mid);if(q0.y<-.125)continue;const l=q0.length(),u=Math.round((Math.atan2(q0.x,q0.z)/6.28319+1)*TU)%TU,w=Math.min(TV-1,Math.acos(q0.y/l)/Math.PI*TV|0);far[w*TU+u]=Math.max(far[w*TU+u],l)}});
 for(let k=0;k<6;k++){const o=far.slice();for(let w=0;w<TV;w++)for(let u=0;u<TU;u++){let a=0,n=0;for(const[du,dw]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const t=o[Math.min(TV-1,Math.max(0,w+dw))*TU+(u+du+TU)%TU];if(t){a+=t;n++}}const c=o[w*TU+u];if(!c&&n)far[w*TU+u]=a/n;else if(k>3&&n)far[w*TU+u]=Math.max(c*.6+a/n*.4,a/n)}}
 const reach=d=>{const u=(Math.atan2(d.x,d.z)/6.28319+1)*TU,w=Math.min(TV-1.001,Math.max(0,Math.acos(Math.min(1,Math.max(-1,d.y)))/Math.PI*TV-.5)),a=u|0,b=w|0,x=u-a,y=w-b,t=(i,k)=>far[k*TU+i%TU];return(t(a,b)*(1-x)+t(a+1,b)*x)*(1-y)+(t(a,b+1)*(1-x)+t(a+1,b+1)*x)*y};
 /* long, loose and thick: parted a little to his left, falling to both sides over the ears and down to the nape, tousled by salt and wind */
 const pos=[],nor=[],uv=[],col=[],idx=[],N=v3(),W=v3(),P=v3(),D=v3(),F=v3(),K=6;
 const flow=(P,N,w,stray)=>{const side=Math.tanh((P.x-.020)/.014),down=Math.max(1-ss(P.y,1.735,1.785),ss(Math.abs(P.x),.040,.072)),back=ss(-P.z,.02,.07);
  F.set(side*(1-.55*back),-.10,-.42-.5*back).multiplyScalar(1-down);F.x+=.30*w*(1-down);F.z+=.28*w;F.y-=down;F.z-=down*(.34-.30*back);if(stray)F.y-=.8,F.z+=.5;return F.addScaledVector(N,-F.dot(N)).normalize()};
 for(let q=0,tries=0;q<count&&tries<count*6;tries++){const h=R()*sum;let lo=0,hi=tri.length-1;while(lo<hi){const m=lo+hi>>1;tri[m][0]<h?lo=m+1:hi=m}const[,v,m]=tri[lo];let a=R(),b=R();if(a+b>1){a=1-a;b=1-b}const c=1-a-b;if(!inside(m[0][0]*c+m[1][0]*a+m[2][0]*b,m[0][1]*c+m[1][1]*a+m[2][1]*b))continue;q++;
  P.set(0,0,0).addScaledVector(v[0],c).addScaledVector(v[1],a).addScaledVector(v[2],b);N.subVectors(P,mid).normalize();
  const top=ss(P.y,1.725,1.775),front=ss(P.z,.03,.085)*top,low=1-ss(P.y,1.60,1.67),lock=Math.sin(P.x*61+P.z*37+P.y*20)+.7*Math.sin(P.z*83-P.x*47+2),stray=front>.4&&R()<.05,lay=R();
  const len=(.056+.040*top-.018*low)*(.62+.55*R())*(stray?.62:1),puff=.003+(.011+.008*top+.006*front)*lay,wd=(.0062+.0016*top)*(.65+.6*R())*(stray?.4:1),tone=.62+.38*R();
  D.copy(flow(P,N,lock,stray)).addScaledVector(N,.35+.9*front+.35*top).normalize();const s0=pos.length/3,u0=(R()*4|0)/4,bend=(R()-.5)*.5;P.addScaledVector(N,-.001);
  for(let j=0;j<=K;j++){const e=j/K,w=wd*(1-.5*e*e);W.crossVectors(N,D).normalize();for(const g of[-1,1]){pos.push(P.x+W.x*w*g,P.y+W.y*w*g,P.z+W.z*w*g);const nx=N.x+W.x*g*.4,ny=N.y+W.y*g*.4+.1,nz=N.z+W.z*g*.4,l=Math.hypot(nx,ny,nz);nor.push(nx/l,ny/l,nz/l);uv.push(u0+(g>0?.245:.005),e);const k=tone*(.66+.42*e)*(.72+.34*lay);col.push(k,k*.985,k*.94)}
   P.addScaledVector(D,len/K);N.subVectors(P,mid);const d=N.length();N.divideScalar(d);const rm=reach(N)+puff*Math.min(1,(j+1)/2.5)*(1-.25*e);P.copy(mid).addScaledVector(N,d<rm?rm:d+(rm-d)*.45);
   D.lerp(flow(P,N,lock+bend+.5*Math.sin(e*5+lay*20),stray),.55).normalize();if(j<K){const o=s0+j*2;idx.push(o,o+1,o+2,o+1,o+3,o+2)}}}
 const g=new THREE.BufferGeometry();for(const[n,a,s]of[['position',pos,3],['normal',nor,3],['uv',uv,2],['color',col,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));g.setIndex(idx);
 const map=canvas(512,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='rgba(205,196,172,.004)';c.fillRect(0,0,w,h);for(let k=0;k<4;k++)for(let i=0;i<26;i++){const x=k*128+8+R()*112,y1=h*(.02+.45*R()*R()),t=R(),dx=(R()-.5)*20;c.strokeStyle=`rgb(${178+58*t|0},${168+60*t|0},${142+68*t|0})`;c.lineWidth=1.8+2.2*R();c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x+dx,h*.5,Math.min(k*128+124,Math.max(k*128+4,x+dx*.4+(R()-.5)*22)),y1);c.stroke()}});
 const mt=new THREE.MeshPhysicalMaterial({name:'beach_hair',map,vertexColors:true,alphaTest:.42,alphaToCoverage:true,side:THREE.DoubleSide,roughness:.70,specularIntensity:.25});mt.customProgramCacheKey=()=>'beach-hair';mt.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=max(diffuseColor.rgb,vec3(.50,.465,.36));')};
 const o=new THREE.Mesh(g,mt),G=new THREE.Group();o.name='hair';o.castShadow=o.receiveShadow=true;o.frustumCulled=false;G.add(o);p.add(G);p.pin('Head',G);p.heads.push(G)}
/* short navy swim trunks with a white stripe down each side: elastic waist, seams, a stitched hem, a few creases. Across: right round one leg, twice; up: hem to waist */
function cloth(){const w=1024,h=512,H=new Float32Array(w*h),L=new Float32Array(w*h).fill(1);let sd=5;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,ss=THREE.MathUtils.smoothstep;
 for(let i=0;i<70;i++){const x=R()*w,y=h*(.16+.8*R()),a=(R()-.5)*1.5+(R()<.6?1.57:0),l=30+R()*100,r=3.5+R()*7,k=.5+R()*1.5,n=l|0,dx=Math.cos(a),dy=Math.sin(a),q=Math.ceil(r*2.3);for(let t=0;t<n;t++){const f=Math.sin(Math.PI*t/n)*k;for(let s=-q;s<=q;s++){const X=((Math.round(x+dx*t-dy*s)%w)+w)%w,Y=Math.round(y+dy*t+dx*s);if(Y>=0&&Y<h)H[Y*w+X]-=f*Math.exp(-s*s/r/r)*.5}}}
 for(let y=0;y<h;y++){const v=(1-y/h-.05)/.95;for(let x=0;x<w;x++){const i=y*w+x,u=(x%512)/512;H[i]+=((x+y)%3?.05:-.10);
  if(v>.905){H[i]+=1.5*Math.sin(x*.42+Math.sin(x*.05)*2)*ss(v,.905,.93);L[i]*=.93}                       /* gathered elastic */
  for(const[d,k]of[[Math.abs(v-.900)*h,1],[Math.abs(v-.052)*h,1],[Math.abs(u-.25)*512,v<.9?1:0]])if(k){if(d<1.3){L[i]*=.72;H[i]-=1.6}else if(d>3&&d<4.2&&((x+y)>>2)%3)L[i]*=1.10}}}
 const nm=canvas(w,h,g=>{const d=g.createImageData(w,h),p=d.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=y*w,dx=(H[c+(x+1)%w]-H[c+(x+w-1)%w])*.42,dy=(H[Math.min(h-1,y+1)*w+x]-H[Math.max(0,y-1)*w+x])*.42,l=1/Math.hypot(dx,dy,1),i=(c+x)*4;p[i]=127.5-dx*l*127.5;p[i+1]=127.5+dy*l*127.5;p[i+2]=127.5+l*127.5;p[i+3]=255}g.putImageData(d,0,0)},false);
 const map=canvas(w,h,g=>{const d=g.createImageData(w,h),p=d.data;for(let i=0;i<w*h;i++){const x=i%w,y=i/w|0,side=Math.abs((x%512)/512-.25)<.072&&y<h*.955,f=L[i]*Math.min(1.12,Math.max(.72,1+H[i]*.045)),c=side?[214*f,212*f,204*f]:[21*f,28*f,48*f];p[i*4]=c[0];p[i*4+1]=c[1];p[i*4+2]=c[2];p[i*4+3]=255}g.putImageData(d,0,0)});
 return{map,nm}}
/* the café gives faces extra light from the room; it fades out down his neck, so that neck and chest are one skin */
const FACE='smoothstep(1.495,1.585,rest.y)';
/* a silver bracelet on his left wrist, laid round the arm as it is */
function bracelet(p){const at=b=>p.worldToLocal(p.bones[b].getWorldPosition(new THREE.Vector3())),w=at('L_Hand'),d=at('L_Forearm').sub(w).normalize(),c=w.clone().addScaledVector(d,.024),u=new THREE.Vector3(0,0,1).addScaledVector(d,-d.z).normalize(),v=new THREE.Vector3().crossVectors(d,u),q=new THREE.Vector3(),N=30,pts=[];
 p.model.traverse(n=>{if(!n.isMesh||!/body/.test(n.material.name))return;const r=n.geometry.attributes.rest;for(let i=0;i<r.count;i++){q.fromBufferAttribute(r,i).sub(c);const h=q.dot(d);if(Math.abs(h)<.016&&q.length()<.06)pts.push([q.dot(u),q.dot(v)])}});
 if(pts.length<4)return;const mu=pts.reduce((s,a)=>s+a[0],0)/pts.length,mv=pts.reduce((s,a)=>s+a[1],0)/pts.length,l=[];
 for(let i=0;i<N;i++){const a=i/N*6.2832,x=Math.cos(a),y=Math.sin(a);let ex=0,ey=0;for(const[g,h]of pts){ex=Math.max(ex,Math.abs(g-mu));ey=Math.max(ey,Math.abs(h-mv))}const b=new THREE.BoxGeometry(.0042,.0074,.0062);b.translate(0,0,0);const o=new THREE.Vector3().copy(c).addScaledVector(u,mu+x*(ex+.0026)).addScaledVector(v,mv+y*(ey+.0026)).addScaledVector(d,.0016*Math.sin(a+1)),nn=u.clone().multiplyScalar(x/ex).addScaledVector(v,y/ey).normalize();b.applyMatrix4(new THREE.Matrix4().makeBasis(nn,d,new THREE.Vector3().crossVectors(nn,d)).setPosition(o));l.push(b)}
 const m=new THREE.Mesh(mergeGeometries(l),new THREE.MeshPhysicalMaterial({color:0xc9ccd0,metalness:1,roughness:.24}));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;const G=new THREE.Group();G.add(m);p.add(G);p.pin('L_Forearm',G)}
export async function make(){let face;
 const p=await person('beach',{hi:true,model:'beach_man',tune:(m,part)=>{
  if(/shorts/.test(m.name)){const c=cloth();m.map=c.map;m.normalMap=c.nm;m.side=THREE.DoubleSide;m.roughness=.85;m.specularIntensity=.35;return}
  /* sun oil and salt on dark skin: a wet shine; the white hair does not shine */
  if(/chest/.test(m.name)){m.map=face.map;m.normalMap=face.normalMap}
  if(part==='head'){face=m;m.roughness=.42;m.specularIntensity=1;m.sheen=.05;m.customProgramCacheKey=()=>'beach-head';m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 rest;varying float vFace;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFace=mix(.48,1.,'+FACE+');');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vFace;').replace('#include <envmap_physical_pars_fragment>',THREE.ShaderChunk.envmap_physical_pars_fragment.replaceAll('envMapIntensity','(envMapIntensity*vFace)')).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n{float d=diffuseColor.r-diffuseColor.b;roughnessFactor=mix(.92,roughnessFactor,smoothstep(.05,.12,d));}')}}
  else{m.roughness=.40;m.sheen=.05;m.sheenColor=new THREE.Color(.6,.22,.14);m.sheenRoughness=.5;m.specularIntensity=1}}});
 hair(p);bracelet(p);
 /* in his own eye view the contact-shadow pass leaves out everything resting above 1.34 m (made for a collar). His chest is bare and stays in view, so it says it is lower */
 p.model.traverse(n=>{if(!n.isSkinnedMesh||!n.geometry.attributes.rest||/head/.test(n.material.name))return;const r=n.geometry.attributes.rest.clone();for(let i=0;i<r.count;i++)r.setY(i,Math.min(r.getY(i),1.33));n.geometry.setAttribute('rest',r)});
 return p}
export const moves={idle:'m_idle_neutral_02',walk:['m_walk_cool_01',1.05],barefoot:true,dog:false};
