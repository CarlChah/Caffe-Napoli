/* A finer head for a person: real eyelids, lips, nostrils and ears, eyes that catch the light, eyelashes.
   Call right after person(), while he still stands in the pose he was modelled in:  await fineHead(p,'barista',{iris:'#4a2c17'})
   It takes the place of his old head and keeps his head material and pictures (same layout), his bones and his blinking.
   The shape is in models/<id>_face.bin, made by make/build.py from the ICT face model (MIT); every face is an invented one. */
import {THREE,canvas} from './lib.js';
const clampT=t=>{t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t};
let sd=3;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
/* seen from the front: the middle is the pupil, the distance from it is the angle, 1.6 rad at the edge */
const eyePicture=iris=>clampT(canvas(512,512,(g,w)=>{const c=w/2,r=a=>a/1.6*c,I=r(.375),P=r(.145);
 const k=g.createRadialGradient(c,c,I*.8,c,c,c);k.addColorStop(0,'#e9e3dc');k.addColorStop(.35,'#e2d6cd');k.addColorStop(.62,'#cfaea2');k.addColorStop(1,'#a8685c');g.fillStyle=k;g.fillRect(0,0,w,w);
 g.lineCap='round';for(let i=0;i<46;i++){let a=R()*6.283,d=c*(.70+R()*.25);g.strokeStyle=`rgba(168,52,44,${.08+R()*.14})`;g.lineWidth=.5+R()*.9;g.beginPath();g.moveTo(c+Math.cos(a)*d,c+Math.sin(a)*d);while(d>I*1.45){a+=(R()-.5)*.12;d-=7+R()*7;g.lineTo(c+Math.cos(a)*d,c+Math.sin(a)*d);if(R()<.1)break}g.stroke()}
 g.save();g.filter='blur(3px)';g.fillStyle='#2a1c14';g.beginPath();g.arc(c,c,I,0,7);g.fill();g.restore();
 g.save();g.beginPath();g.arc(c,c,I*.95,0,7);g.clip();g.fillStyle=iris;g.fillRect(0,0,w,w);for(let i=0;i<420;i++){const a=R()*6.283,a2=a+(R()-.5)*.10,d=I*(.62+R()*.38);g.strokeStyle=R()<.55?`rgba(20,10,4,${.10+R()*.25})`:`rgba(214,160,98,${.06+R()*.20})`;g.lineWidth=.5+R()*1.1;g.beginPath();g.moveTo(c+Math.cos(a)*P*.9,c+Math.sin(a)*P*.9);g.lineTo(c+Math.cos(a2)*d,c+Math.sin(a2)*d);g.stroke()}
 const e=g.createRadialGradient(c,c,I*.55,c,c,I);e.addColorStop(0,'rgba(12,6,3,0)');e.addColorStop(1,'rgba(12,6,3,.72)');g.fillStyle=e;g.fillRect(0,0,w,w);g.restore();
 g.save();g.filter='blur(1.4px)';g.fillStyle='#050303';g.beginPath();g.arc(c,c,P,0,7);g.fill();g.restore()}));
let lashT;const lashPicture=()=>lashT??=clampT(canvas(1024,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='rgba(20,13,9,.004)';g.fillRect(0,0,w,h);g.strokeStyle='#140d09';g.lineCap='round';for(let i=0;i<62;i++){const x=(i+R()*.9)/62*w,l=h*(.45+.5*R()),b=(R()-.5)*26;for(let j=0;j<8;j++){g.lineWidth=4.4*(1-j/8)+.6;g.beginPath();const y=q=>h-q*l,X=q=>x+b*q*q;g.moveTo(X(j/8),y(j/8));g.lineTo(X((j+1)/8),y((j+1)/8));g.stroke()}}}));
export async function fineHead(p,id,{iris='#4a2c17',lashes=true}={}){
 const b=await fetch(`models/${id}_face.bin`).then(r=>{if(!r.ok)throw Error(id+'_face.bin '+r.status);return r.arrayBuffer()}),n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),O=4+n;
 p.updateMatrixWorld(true);const old=[];let bones,skin;p.model.traverse(o=>{if(o.isSkinnedMesh&&/head/.test(o.material.name)){old.push(o);skin=o.material}});const inv=p.matrixWorld.clone().invert();
 const at={};p.model.traverse(o=>{if(o.isBone)at[o.name]=o});bones=H.bones.map(k=>at[k]);
 const sk=new THREE.Skeleton(bones,bones.map(k=>k.matrixWorld.clone().premultiply(inv).invert()));
 const mk=(P,m)=>{const g=new THREE.BufferGeometry(),A=(C,i,k)=>new C(b,O+P.at[i],P.n*k),q=A(Uint16Array,0,3),f=new Float32Array(P.n*3),nr=A(Int8Array,1,4),ao=new Float32Array(P.n);for(let i=0;i<P.n;i++){for(let k=0;k<3;k++)f[i*3+k]=P.lo[k]+q[i*3+k]/65535*(P.hi[k]-P.lo[k]);ao[i]=nr[i*4+3]/127}
  g.setAttribute('position',new THREE.BufferAttribute(f,3));g.setAttribute('rest',new THREE.BufferAttribute(f.slice(),3));const N=new Float32Array(P.n*3);for(let i=0;i<P.n;i++)for(let k=0;k<3;k++)N[i*3+k]=nr[i*4+k]/127;g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('sky',new THREE.BufferAttribute(ao,1));
  g.setAttribute('uv',new THREE.BufferAttribute(A(Uint16Array,2,2),2,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(A(Uint8Array,3,4),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(A(Uint8Array,4,4),4,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(b,O+P.at[5],P.t*3),1));
  const s=new THREE.SkinnedMesh(g,m);s.frustumCulled=false;s.castShadow=s.receiveShadow=true;p.add(s);s.updateMatrixWorld(true);s.bind(sk,new THREE.Matrix4());p.heads.push(s);return s};
 /* soft shadow in lids, nostrils, ears and under the chin; light that goes a little way through the skin, so shadows on it end soft and warm */
 const shade=(m,name,skinny)=>{const prev=m.onBeforeCompile,key=m.customProgramCacheKey?.call(m)??'';m.customProgramCacheKey=()=>key+'fine'+name;m.onBeforeCompile=(s,r)=>{prev?.call(m,s,r);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float sky;varying float vSky;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSky=sky;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vSky;').replace('#include <aomap_fragment>',skinny?'{vec3 o=pow(vec3(clamp(vSky,0.,1.)),vec3(.9,1.05,1.12));reflectedLight.indirectDiffuse*=o;reflectedLight.indirectSpecular*=o*o;reflectedLight.directDiffuse*=mix(vec3(1.),o,.55);reflectedLight.directSpecular*=mix(1.,vSky,.8);}':'{float o=clamp(vSky*1.15,0.,1.);reflectedLight.indirectDiffuse*=o;reflectedLight.directDiffuse*=mix(.35,1.,o);reflectedLight.indirectSpecular*=o;}');
   if(skinny)s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;','vec3 irradiance = dotNL * directLight.color;\nvec3 soft = max( vec3( 0. ), ( dot( geometryNormal, directLight.direction ) + vec3( .20, .09, .06 ) ) / vec3( 1.20, 1.09, 1.06 ) ) * directLight.color;').replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );','reflectedLight.directDiffuse += soft * BRDF_Lambert( material.diffuseColor );'))}};
 shade(skin,'skin',true);const part=k=>H.parts.find(q=>q.name===k);
 for(const o of old){o.removeFromParent();p.heads=p.heads.filter(h=>h!==o)}
 mk(part('head'),skin).name='face';
 const em=new THREE.MeshPhysicalMaterial({name:'eyes',map:eyePicture(iris),roughness:.06,specularIntensity:1,envMapIntensity:1.1});shade(em,'eyes',false);mk(part('eyes'),em).castShadow=false;
 if(lashes){const lm=new THREE.MeshPhysicalMaterial({name:'lashes',map:lashPicture(),alphaTest:.35,alphaToCoverage:true,side:THREE.DoubleSide,roughness:.8,specularIntensity:.2});const l=mk(part('lashes'),lm);l.name='hair';l.castShadow=false}
 return p}
