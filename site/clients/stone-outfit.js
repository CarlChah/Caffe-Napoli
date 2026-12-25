/* What the customer wears: navy down jacket worn open with the hood lying on his back, black crew neck T-shirt, wide black
   cargo trousers and chunky boots. Every piece is one light skinned mesh with textures drawn once at the start, so
   there is no noise to work out per pixel. dress(person) must run while he still stands in the pose he was modelled in. */
import {THREE,canvas,mergeGeometries} from '../lib.js';
const {clamp,lerp}=THREE.MathUtils,ss=(x,a,b)=>THREE.MathUtils.smoothstep(x,Math.min(a,b),Math.max(a,b))*(a<b?1:-1)+(a<b?0:1),TAU=Math.PI*2;
const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
/* a value read off a list of [position, value] points, eased between them */
const curve=pts=>x=>{if(x<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(x<=pts[i][0]){const[a,p]=pts[i-1],[b,q]=pts[i];const t=(x-a)/(b-a);const m=(i>1?(q-pts[i-2][1])/(b-pts[i-2][0]):(q-p)/(b-a))*(b-a),n=(i<pts.length-1?(pts[i+1][1]-p)/(pts[i+1][0]-a):(q-p)/(b-a))*(b-a);const t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*p+(t3-2*t2+t)*m+(3*t2-2*t3)*q+(t3-t2)*n}return pts.at(-1)[1]};
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* ---- textures ---- */
/* turns a height field into a normal map, wrapping sideways */
function normalMap(w,h,H,k){const t=canvas(w,h,g=>{const d=g.createImageData(w,h),p=d.data;for(let y=0;y<h;y++){const a=(y+h-1)%h*w,b=(y+1)%h*w,c=y*w;for(let x=0;x<w;x++){const dx=(H[c+(x+1)%w]-H[c+(x+w-1)%w])*k,dy=(H[b+x]-H[a+x])*k,l=1/Math.hypot(dx,dy,1),i=(c+x)*4;p[i]=127.5-dx*l*127.5;p[i+1]=127.5+dy*l*127.5;p[i+2]=127.5+l*127.5;p[i+3]=255}}g.putImageData(d,0,0)},false);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const shade=(w,h,f)=>{const t=canvas(w,h,g=>{const d=g.createImageData(w,h),p=d.data;for(let i=0;i<w*h;i++){const c=clamp(f(i),0,1)*255;p[i*4]=p[i*4+1]=p[i*4+2]=c;p[i*4+3]=255}g.putImageData(d,0,0)});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
/* a soft crease: from (x,y) along (dx,dy), fading out at its far end; pixels, wraps both ways */
function crease(H,w,h,x,y,dx,dy,r,amp,soft=0){const n=Math.max(1,Math.round(Math.max(Math.abs(dx),Math.abs(dy)))),R=Math.ceil(r*2.4),up=Math.abs(dy)>Math.abs(dx);for(let i=0;i<=n;i++){const t=i/n,cx=x+dx*t,cy=y+dy*t,a=amp*(1-t)*(1-t*.3)*Math.min(1,i/(n*soft+3));for(let q=-R;q<=R;q++){const X=up?Math.round(cx)+q:Math.round(cx),Y=up?Math.round(cy):Math.round(cy)+q,e=(up?X-cx:Y-cy)/r;H[((Y%h+h)%h)*w+(X%w+w)%w]-=a*Math.exp(-e*e)}}}
/* four quilted sections of nylon, gathered along the stitching */
function nylon(){const w=1024,h=2048,B=h/4,H=new Float32Array(w*h);
 for(let b=0;b<4;b++)for(const s of[1,-1])for(let i=0;i<64;i++){const len=B*(.08+.34*rnd()*rnd()+.05*rnd());crease(H,w,h,rnd()*w,b*B+s*4,(rnd()-.5)*len*.7,s*len,6+rnd()*11,1.6+rnd()*4.2)}
 for(let i=0;i<34;i++){const a=(rnd()-.5)*1.3,l=90+rnd()*150;crease(H,w,h,rnd()*w,rnd()*h,Math.cos(a)*l,Math.sin(a)*l,16+rnd()*22,1.6+rnd()*3,.5)}
 const seam=i=>{const y=((i/w|0)%B)/B;return Math.min(y,1-y)};
 return{normalMap:normalMap(w,h,H,.52),map:shade(w,h,i=>(.55+.45*ss(seam(i),.003,.06))*clamp(1+H[i]*.022,.7,1.04)*(seam(i)<.005?.55:1))}}
/* one trouser leg laid flat: across = round the leg (0 front, .25 outer side), up = hem to waist */
function cotton(){const w=512,h=1024,H=new Float32Array(w*h),L=new Float32Array(w*h).fill(1);
 const X=u=>((u%1+1)%1)*w,Y=y=>(1-y/1.012)*h;
 for(let i=0;i<34;i++){const s=rnd()<.5?1:-1;crease(H,w,h,rnd()*w,Y(.04+.20*rnd()*rnd()),s*(40+rnd()*90),(rnd()-.5)*36,5+rnd()*7,.9+rnd()*1.3)}      /* stacking over the boot */
 for(let i=0;i<20;i++){const s=rnd()<.5?1:-1;crease(H,w,h,X(.5+(rnd()-.5)*.6),Y(.50+(rnd()-.5)*.16),s*(40+rnd()*70),(rnd()-.3)*50,5+rnd()*6,.7+rnd()*.9)}  /* behind the knee */
 for(let i=0;i<18;i++){const s=rnd()<.5?1:-1;crease(H,w,h,X((rnd()-.5)*.16),Y(.80+(rnd()-.5)*.10),s*(40+rnd()*60),(25+rnd()*60),5+rnd()*6,.7+rnd()*.9)}     /* from the crotch */
 for(let i=0;i<14;i++)crease(H,w,h,rnd()*w,Y(.25+rnd()*.6),(rnd()-.5)*50,(rnd()-.5)*300,8+rnd()*9,.6+rnd()*.8);
 const line=(u0,y0,u1,y1)=>{const x0=u0*w,a=Y(y0),x1=u1*w,b=Y(y1),n=Math.ceil(Math.hypot(x1-x0,b-a));const nx=-(b-a)/n,ny=(x1-x0)/n;for(let i=0;i<=n;i++)for(let q=-5;q<=5;q++){const x=((Math.round(x0+(x1-x0)*i/n+nx*q)%w)+w)%w,y=clamp(Math.round(a+(b-a)*i/n+ny*q),0,h-1),k=y*w+x;if(Math.abs(q)<=1){L[k]=.45;H[k]=-2.2}else if(q===4)L[k]=(i>>2)%3?1.35:.85}};
 line(.25,.02,.25,1);line(.75,.02,.75,.80);                               /* side and inside seams */
 line(-.25,.655,.25,.690);line(-.25,.375,.25,.345);line(.25,.45,.75,.45); /* sewn-on knee panels */
 line(0,.972,.999,.972);line(0,.052,.999,.052);                           /* waistband and hem */
 for(let i=0;i<w*h;i++)H[i]+=(((i%w)+(i/w|0))%4<2?.10:-.10);              /* twill */
 return{normalMap:normalMap(w,h,H,.36),map:shade(w,h,i=>.72*L[i]*clamp(1+H[i]*.055,.7,1.1))}}
/* badge, zip, button and pocket on one small sheet */
const AT={tape:[.01,.77,.24,.99],plain:[.27,.80,.30,.90],badge:[0,0,.5,.75],zip:[.52,0,.58,1],button:[.60,0,.72,.24],pocket:[.75,0,.98,1],tag:[.60,.30,.70,.60]};
function sheet(){return canvas(2048,1024,g=>{g.scale(2,2);g.fillStyle='#0d0d10';g.fillRect(0,0,1024,512);
 {/* badge: 512 x 384 */g.fillStyle='#0b0c10';g.fillRect(0,0,512,384);g.strokeStyle='#23252c';g.lineWidth=3;g.setLineDash([7,5]);g.strokeRect(10,10,492,364);g.setLineDash([]);
  const cx=256,cy=192,Yl='#d5e052',Gr='#2f7a4c',Pa='#b9d6b4';g.lineWidth=11;g.strokeStyle=Yl;g.beginPath();g.arc(cx,cy,150,0,TAU);g.stroke();g.lineWidth=8;g.beginPath();g.arc(cx,cy,80,0,TAU);g.stroke();
  g.save();g.translate(cx,cy);g.font='800 46px Montserrat, Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';
  const arc=(s,m,flip)=>{const st=.36;[...s].forEach((c,i)=>{const a=(i-(s.length-1)/2)*st*(flip?-1:1);g.save();g.rotate(m+a);g.translate(0,-115);if(flip)g.rotate(Math.PI);g.lineWidth=9;g.strokeStyle=Gr;g.strokeText(c,0,1);g.fillStyle=Pa;g.fillText(c,0,1);g.restore()})};arc('STONE',0,false);arc('ISLAND',Math.PI,true);
  for(let i=0;i<4;i++){g.save();g.rotate(i*TAU/4);const l=148,b=17;g.lineWidth=6;g.strokeStyle='#0b0c10';g.beginPath();g.moveTo(0,-l);g.lineTo(b,-b);g.lineTo(0,0);g.lineTo(-b,-b);g.closePath();g.stroke();g.fillStyle=Yl;g.beginPath();g.moveTo(0,-l);g.lineTo(b,-b);g.lineTo(0,0);g.fill();g.fillStyle=Gr;g.beginPath();g.moveTo(0,-l);g.lineTo(-b,-b);g.lineTo(0,0);g.fill();g.restore()}g.restore();
  for(const x of[48,464]){g.fillStyle=Yl;g.fillRect(x-36,180,72,24);g.fillStyle='#0b0c10';g.fillRect(x-29,187,58,10)}}
 {/* tape along the front edges, and a plain corner */g.fillStyle='#14151b';g.fillRect(0,388,512,124);g.fillStyle='rgba(0,0,0,.55)';for(const x of[16,236])g.fillRect(x,388,2.5,124)}
 const zip=(x,w,y0,y1,p)=>{g.fillStyle='#101116';g.fillRect(x,y0,w,y1-y0);for(let y=y0;y<y1;y+=p){g.fillStyle='#696b71';g.fillRect(x+w*.24,y,w*.52,p*.52)}};
 zip(532,62,0,512,1.8);
 {const x=676,y=61;g.fillStyle='#141418';g.fillRect(614,0,124,123);const k=g.createRadialGradient(x-16,y-18,4,x,y,54);k.addColorStop(0,'#77797f');k.addColorStop(.45,'#26272b');k.addColorStop(1,'#060607');g.fillStyle=k;g.beginPath();g.arc(x,y,50,0,TAU);g.fill()}
 {g.fillStyle='#75777d';g.fillRect(614,153,104,64);g.fillStyle='#17181c';g.fillRect(614,217,104,92)}
 {const x=768,w=236;g.fillStyle='#19191c';g.fillRect(x,0,w,512);g.strokeStyle='#050506';g.lineWidth=8;g.strokeRect(x+5,5,w-10,502);g.strokeStyle='#38383e';g.lineWidth=2.5;g.setLineDash([9,6]);g.strokeRect(x+16,16,w-32,480);g.beginPath();g.moveTo(x+122,20);g.lineTo(x+122,492);g.stroke();g.setLineDash([]);zip(x+44,44,40,470,11);g.fillStyle='#c3c5ca';g.fillRect(x+56,40,20,34);g.fillStyle='#0a0a0c';g.fillRect(x+60,70,12,58);
  g.fillStyle='#0a0a0c';g.fillRect(x+138,196,80,104);g.strokeStyle='#33343a';g.lineWidth=3;g.strokeRect(x+142,200,72,96);g.beginPath();g.arc(x+178,248,24,0,TAU);g.moveTo(x+178,222);g.lineTo(x+178,274);g.moveTo(x+152,248);g.lineTo(x+204,248);g.stroke()}})}

/* ---- cloth as a grid of points: f(u,v) gives the place, w(point,u,v) the bones that carry it ---- */
function grid(us,vs,f,{puff=null,weights,uv=(u,v)=>[u,v],loop=false,color=null}){const N=us.length,P=[],I=[];for(const v of vs)for(const u of us)P.push(f(u,v));
 for(let j=0;j<vs.length-1;j++)for(let i=0;i<N-1;i++){const a=j*N+i,b=a+N;I.push(a,a+1,b,b,a+1,b+1)}
 const normals=()=>{const n=P.map(()=>v3()),e=v3(),d=v3();for(let k=0;k<I.length;k+=3){const[a,b,c]=[I[k],I[k+1],I[k+2]];e.subVectors(P[b],P[a]).cross(d.subVectors(P[c],P[a]));n[a].add(e);n[b].add(e);n[c].add(e)}if(loop)for(let j=0;j<vs.length;j++){const a=j*N,b=a+N-1;n[a].add(n[b]);n[b].copy(n[a])}n.forEach(q=>q.normalize());return n};
 let n=normals();if(puff){const rest=P.map(p=>p.clone());vs.forEach((v,j)=>us.forEach((u,i)=>{const k=j*N+i;P[k].addScaledVector(n[k],puff(u,v,rest[k]))}));n=normals()}
 const W=[],UV=[],C=[];vs.forEach((v,j)=>us.forEach((u,i)=>{const k=j*N+i;W.push(weights(P[k],u,v));UV.push(...uv(u,v,P[k]));if(color)C.push(...color(u,v,P[k]))}));
 return{us,vs,N,P,n,W,UV,I,C}}
let ID;/* bone name to its number */
function build(g){const e=new THREE.BufferGeometry(),pos=[],nor=[],si=[],sw=[];g.P.forEach((p,k)=>{pos.push(p.x,p.y,p.z);nor.push(g.n[k].x,g.n[k].y,g.n[k].z);const w=Object.entries(g.W[k]).filter(q=>q[1]>.002).sort((a,b)=>b[1]-a[1]).slice(0,4);const s=w.reduce((a,b)=>a+b[1],0);for(let i=0;i<4;i++){si.push(w[i]?ID[w[i][0]]:0);sw.push(w[i]?w[i][1]/s:0)}});
 const F=(n,a,c)=>e.setAttribute(n,new THREE.Float32BufferAttribute(a,c));F('position',pos,3);F('rest',pos,3);F('normal',nor,3);F('uv',g.UV,2);if(g.C.length)F('color',g.C,3);e.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));F('skinWeight',sw,4);e.setIndex(g.I);return e}
/* the same piece on the other side of the body */
const other=n=>n.replace(/^[LR]_/,s=>s==='L_'?'R_':'L_');
function mirror(g){const m={...g,P:g.P.map(p=>v3(-p.x,p.y,p.z)),n:g.n.map(p=>v3(-p.x,p.y,p.z)),W:g.W.map(w=>Object.fromEntries(Object.entries(w).map(([k,x])=>[other(k),x]))),I:g.I.slice()};for(let i=0;i<m.I.length;i+=3)[m.I[i+1],m.I[i+2]]=[m.I[i+2],m.I[i+1]];return m}
/* a small flat piece sewn onto a grid */
function sewn(g,u0,u1,v0,v1,nx,ny,off,box){const find=(a,x)=>{let i=0;while(i<a.length-2&&a[i+1]<x)i++;return[i,clamp((x-a[i])/(a[i+1]-a[i]),0,1)]};
 const at=(u,v)=>{const[i,s]=find(g.us,u),[j,t]=find(g.vs,v),k=j*g.N+i,q=[[k,(1-s)*(1-t)],[k+1,s*(1-t)],[k+g.N,(1-s)*t],[k+g.N+1,s*t]],p=v3(),n=v3(),w={};for(const[a,b]of q){p.addScaledVector(g.P[a],b);n.addScaledVector(g.n[a],b);for(const[x,y]of Object.entries(g.W[a]))w[x]=(w[x]??0)+y*b}return{p:p.addScaledVector(n.normalize(),off),w}};
 const L=n=>Array.from({length:n+1},(_,i)=>i/n);return grid(L(nx),L(ny),(u,v)=>at(lerp(u0,u1,u),lerp(v0,v1,v)).p,{weights:(p,u,v)=>at(lerp(u0,u1,u),lerp(v0,v1,v)).w,uv:(u,v)=>[lerp(box[0],box[2],u),1-lerp(box[3],box[1],v)]})}
/* the point, outward direction and bones at (u,v) of a grid */
const onto=g=>{const find=(a,x)=>{let i=0;while(i<a.length-2&&a[i+1]<x)i++;return[i,clamp((x-a[i])/(a[i+1]-a[i]),0,1)]};return(u,v,off=0)=>{const[i,s]=find(g.us,u),[j,t]=find(g.vs,v),k=j*g.N+i,p=v3(),n=v3(),w={};for(const[a,b]of[[k,(1-s)*(1-t)],[k+1,s*(1-t)],[k+g.N,(1-s)*t],[k+g.N+1,s*t]]){p.addScaledVector(g.P[a],b);n.addScaledVector(g.n[a],b);for(const[x,y]of Object.entries(g.W[a]))w[x]=(w[x]??0)+y*b}n.normalize();return{p:p.addScaledVector(n,off),n,w}}};
/* a ready-made shape set down at p with its y axis along n */
function solid(geo,p,n,w,c,x=null){const y=n.clone().normalize(),X=(x??v3(1,0,0)).clone();X.addScaledVector(y,-X.dot(y)).normalize();const m=new THREE.Matrix4().makeBasis(X,y,v3().crossVectors(X,y)).setPosition(p),q=geo.clone().applyMatrix4(m),P=[],N=[],A=q.attributes;for(let i=0;i<A.position.count;i++){P.push(v3().fromBufferAttribute(A.position,i));N.push(v3().fromBufferAttribute(A.normal,i))}return{P,n:N,W:P.map(()=>w),UV:[...A.uv.array],I:[...q.index.array],C:P.flatMap(()=>c)}}
const dome=(r,h,k=14)=>new THREE.SphereGeometry(r,k,6,0,TAU,0,Math.PI/2).scale(1,h/r,1);
const steps=[0,.05,.15,.32,.5,.68,.85,.95],rows=n=>[...Array.from({length:n},(_,b)=>steps.map(s=>b+s)).flat(),n];
const pillow=v=>{const t=v-Math.floor(v);return Math.pow(Math.max(0,Math.sin(Math.PI*t)),.52)};
const chain=y=>{const L=[['Pelvis',.93],['Spine',1.06],['Spine1',1.21],['Spine2',1.36]];for(let i=0;i<3;i++)if(y<L[i+1][1]){const t=ss(y,L[i][1],L[i+1][1]);return{[L[i][0]]:1-t,[L[i+1][0]]:t}}return{Spine2:1}};

/* collar: height of its top edge in metres (1.57 low, 1.602 tall). skin: red, green, blue factors on the throat, if his head is tinted by its material */
export function dress(p,{collar=1.602,skin=[1,1,1]}={}){
 p.updateMatrixWorld(true);const B=p.bones,names=Object.keys(B).filter(n=>/^(Pelvis|Spine\d?|Neck|[LR]_(Clavicle|UpperArm|Forearm|Thigh|Calf|Foot|Toe0))$/.test(n));ID=Object.fromEntries(names.map((n,i)=>[n,i]));const skeleton=new THREE.Skeleton(names.map(n=>B[n]));
 const J=Object.fromEntries(names.map(n=>[n,B[n].getWorldPosition(v3())])),HAND=B.L_Hand.getWorldPosition(v3());
 /* seen through his own eyes, the collar and chest under the camera are left out, like the rest of him */
 const own=m=>{m.customProgramCacheKey=()=>'outfit'+m.name;m.onBeforeCompile=s=>{s.uniforms.uFP=p.fp;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 rest;varying vec3 vRest;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=rest;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRest;uniform float uFP;').replace('#include <map_fragment>','if(uFP>.5&&vRest.y>1.34&&abs(vRest.x)<.17)discard;\n#include <map_fragment>\n'+(m.userData.paint??''))};return m};
 const wear=(name,parts,o)=>{const m=own(new THREE.MeshStandardMaterial({name,...o}));const q=new THREE.SkinnedMesh(mergeGeometries(parts.map(build)),m);q.name=name;q.frustumCulled=false;q.castShadow=q.receiveShadow=true;p.add(q);q.updateMatrixWorld(true);q.bind(skeleton);return q};

 /* the man himself: keep the hands, and the chest as a black overshirt; what the clothes cover is not drawn at all */
 const along=(x,y)=>(Math.abs(x)-HAND.x)*.73-(y-HAND.y)*.68,key=q=>q.toArray().map(x=>Math.round(x*2e4)).join(),neck=new Map(),neckAt=new Map(),gone=[];let face=null;
 p.traverse(n=>{if(!n.isSkinnedMesh)return;const r=n.geometry.attributes.rest,ix=n.geometry.index,tri=f=>{for(let i=0;i<ix.count;i+=3)f([0,1,2].map(k=>ix.getX(i+k)))};
  if(/head/.test(n.material.name)){face??=n.material;tri(t=>{const K=t.map(k=>key(v3().fromBufferAttribute(r,k)));t.forEach((k,j)=>{neckAt.set(K[j],[n,k]);const e=[K[j],K[(j+1)%3]].sort().join('|');neck.set(e,(neck.get(e)??0)+1)})});return}
  if(!/body/.test(n.material.name))return;const out=[];tri(t=>{if(t.every(i=>Math.abs(r.getX(i))>.40&&along(r.getX(i),r.getY(i))>-.045))out.push(...t)});if(out.length)n.geometry.setIndex(out);else gone.push(n)});gone.forEach(n=>n.removeFromParent());
 const teeW=curve([[.93,.172],[1.05,.168],[1.20,.172],[1.33,.184],[1.40,.188],[1.455,.178],[1.485,.150],[1.505,.114],[1.525,.090],[1.541,.0775]]),teeF=curve([[.93,.146],[1.05,.143],[1.20,.146],[1.32,.144],[1.40,.127],[1.45,.105],[1.49,.089],[1.541,.0715]]),teeB=curve([[.93,.125],[1.05,.118],[1.20,.118],[1.32,.122],[1.40,.122],[1.46,.110],[1.50,.094],[1.541,.0715]]);
 const teeAt=(u,y,k=1)=>{const a=(u-.5)*TAU,s=Math.sin(a),c=Math.cos(a);return v3(Math.sign(s)*Math.pow(Math.abs(s),.86)*teeW(y)*k,y-ss(y,1.38,1.541)*(.058*Math.max(0,c)-.010*Math.max(0,-c)),Math.sign(c)*Math.pow(Math.abs(c),.86)*(c>0?teeF(y):teeB(y))*k-.006)};
 const teeBones=q=>{const X=Math.abs(q.x),w=chain(q.y),c=ss(X,.08,.19)*ss(q.y,1.34,1.45)*.65*ss(X,.09,.13);for(const k in w)w[k]*=1-c;w[(q.x>0?'L':'R')+'_Clavicle']=c;return w};
 const tys=[.93,.96,.985,1.01,1.03,1.05,1.07,1.09,1.115,1.14,1.17,1.20,1.23,1.26,1.29,1.32,1.35,1.38,1.405,1.43,1.45,1.468,1.484,1.499,1.512,1.520,1.5215,1.527,1.534,1.540,1.541];
 const tee=grid(Array.from({length:73},(_,i)=>i/72),tys,(u,y)=>teeAt(u,y),{loop:true,puff:(u,y)=>ss(y,1.40,1.20)*(.0030*Math.sin(u*TAU*5+y*11)+.0022*Math.sin(u*TAU*9-y*17+1))+ss(y,1.16,1.02)*.0036*Math.sin(y*78+Math.sin(u*TAU*3)*2)+(y>1.521&&y<1.541?.0030:0),weights:teeBones,color:(u,y)=>y>1.5205&&y<1.5225?[.35,.35,.35]:y>1.522?(Math.round(u*72)%2?[1.25,1.25,1.25]:[.95,.95,.95]):[1,1,1]});
 /* closes the chest below the cut, so looking down through his own eyes he sees his shirt and not the floor */
 const chest=grid(Array.from({length:25},(_,i)=>i/24),[0,.5,1],(u,v)=>{const q=teeAt(1-u,1.324,.985*v);return v3(q.x,1.334-.010*v,q.z)},{loop:true,weights:teeBones,color:()=>[1,1,1]});
 wear('tee',[tee,chest],{color:0x131315,roughness:.93,vertexColors:true,side:THREE.DoubleSide,envMapIntensity:.7});
 /* skin from the edge of the neck down under the T-shirt, in the colours of that edge */
 {const E=new Map();for(const[e,c]of neck)if(c===1)for(const k of e.split('|')){const[n,i]=neckAt.get(k),P=q=>n.applyBoneTransform(i,q).applyMatrix4(n.matrixWorld),o=v3().fromBufferAttribute(n.geometry.attributes.position,i),q=P(o.clone());if(q.y<1.60&&Math.abs(q.x)<.09)E.set(k,{q,n:P(o.add(v3().fromBufferAttribute(n.geometry.attributes.normal,i))).sub(q).normalize(),m:n,i,a:Math.atan2(q.x,q.z)})}
  const im=face.map.image,cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,256,256);const px=g.getImageData(0,0,256,256).data,C=new THREE.Color();
  const R=[...E.values()].sort((a,b)=>a.a-b.a);for(const e of R){const U=e.m.geometry.attributes.uv,fl=face.map.flipY,x=clamp(U.getX(e.i)*256|0,0,255),y=clamp((fl?1-U.getY(e.i):U.getY(e.i))*256|0,0,255),k=(y*256+x)*4;C.setRGB(px[k]/255,px[k+1]/255,px[k+2]/255,THREE.SRGBColorSpace);e.c=C.toArray();const G=e.m.geometry.attributes,w={};for(let j=0;j<4;j++){const x=G.skinWeight.getComponent(e.i,j);if(x>0){const b=e.m.skeleton.bones[G.skinIndex.getComponent(e.i,j)].name.replace('Bip01_',''),m=ID[b]!==undefined?b:/Head|M|Eye/.test(b)?'Neck':'Spine2';w[m]=(w[m]??0)+x}}e.w=w}
  const mid=[0,1,2].map(k=>R.reduce((s,e)=>s+e.c[k],0)/R.length*skin[k]);const ring=[...R,R[0]],N=ring.length;
  const throat=grid(ring.map((_,i)=>i),[0,.12,.3,.6,1],(i,t)=>{const{q,a}=ring[i],s=Math.sin(a),c=Math.cos(a),o=q.clone().lerp(v3(s*.112,1.448-.035*Math.max(0,c),c*(c>0?.088:.100)-.012),t);o.y+=(q.y-1.448+.035*Math.max(0,c))*lerp(-.02,-.20,Math.max(0,c))*Math.sin(Math.PI*t)*(1-.3*Math.abs(s));return o},{loop:true,weights:(q,i,t)=>{const o={Spine2:t};for(const k in ring[i].w)o[k]=(o[k]??0)+ring[i].w[k]*(1-t);return o},color:(i,t)=>ring[i].c.map((x,k)=>lerp(x*skin[k],mid[k],ss(t,0,.5)))});
  throat.I=throat.I.flatMap((_,i,I)=>i%3?[]:[I[i],I[i+2],I[i+1]]);throat.n.forEach(n=>n.negate());for(let i=0;i<N;i++)throat.n[i].copy(ring[i].n);
  wear('throat',[throat],{vertexColors:true,roughness:.55,side:THREE.DoubleSide})}

 /* ---- jacket ---- */
 const QY=[.905,1.060,1.222,1.384,1.522,collar],yAt=v=>{const i=Math.min(QY.length-2,Math.floor(v)),t=v-i;return lerp(QY[i],QY[i+1],t)};
 const hw=curve([[.90,.216],[.95,.215],[1.05,.211],[1.20,.210],[1.32,.214],[1.40,.217],[1.45,.212],[1.49,.184],[1.515,.130],[1.535,.106],[1.555,.103],[collar,.116]]);
 const zf=curve([[.90,.194],[1.0,.189],[1.15,.182],[1.30,.172],[1.40,.150],[1.46,.122],[1.50,.094],[1.535,.080],[collar,.096]]);
 const zb=curve([[.90,.174],[1.0,.160],[1.15,.136],[1.30,.142],[1.40,.148],[1.46,.140],[1.50,.122],[1.535,.104],[collar,.116]]);
 const gap=curve([[.90,.098],[1.05,.088],[1.20,.076],[1.35,.066],[1.45,.062],[1.525,.066],[collar,.090]]);
 const EX=.80,sec=(a,y,inn=0)=>{const s=Math.sin(a),c=Math.cos(a),x=Math.sign(s)*Math.pow(Math.abs(s),EX)*(hw(y)-inn),z=Math.sign(c)*Math.pow(Math.abs(c),EX)*((c>0?zf(y):zb(y))-inn);return[x,z]};
 const open=y=>Math.asin(Math.min(.95,Math.pow(gap(y)/hw(y),1/EX)));
 /* round the body: lining at one front edge, round the back, lining at the other; |u|>1 is folded inside */
 const jus=[];{const S=76;for(const k of[1.10,1.05,1.012])jus.push(-k);for(let i=0;i<=S;i++){const t=i/S*2-1;jus.push(Math.sign(t)*Math.pow(Math.abs(t),.92))}for(const k of[1.012,1.05,1.10])jus.push(k)}
 const jw=(q,y)=>{const x=q.x,X=Math.abs(x),s=x>0?'L':'R',w=chain(y);let c=ss(X,.08,.19)*ss(y,1.36,1.46)*.65,a=ss(X,.165,.235)*ss(y,1.24,1.40)*.45;{const n=ss(y,1.54,1.50);c*=n;a*=n};const t=ss(y,1.02,.90)*.34*ss(X,.0,.09)*ss(q.z,-.05,.08);for(const k in w)w[k]*=1-c-a-t;w[s+'_Clavicle']=c;w[s+'_UpperArm']=a;w[s+'_Thigh']=t;return w};
 const jacket=grid(jus,rows(5),(u,v)=>{const y=yAt(v),a0=open(y),U=Math.abs(u),inn=U>1;const a=Math.PI+Math.sign(u)*(Math.PI-a0)*(inn?1-(U-1)*1.6:U);const[x,z]=sec(a,y,inn?.006+.10*(U-1):0);const front=ss(z,-.09,.05);return v3(x,y-front*(ss(y,1.42,1.60)*.040)-(inn?.002:0)+(z<0?-.008*ss(y,1.0,.90):0),z+.012*ss(y,1.36,1.0))},
  {puff:(u,v,q)=>{const U=Math.abs(u);if(U>1)return .0;const hem=v<.05?0:1;return hem*pillow(v)*(v>4?.008:v>3?.016:.021)*ss(1-U,.052,.15)*(1+.18*Math.sin(u*17+Math.floor(v)*2.1)+.15*Math.sin(u*31+Math.floor(v)*4))+(U>.94?.0015:0)},weights:q=>jw(q,q.y),uv:(u,v)=>[u*1.02+.13*Math.floor(v%4),v/4]});
 /* sleeves, from the shoulder to a gathered cuff */
 const metal=[];const arm=new THREE.CatmullRomCurve3([v3(.150,1.440,-.022),J.L_UpperArm.clone().add(v3(.008,-.008,.002)),J.L_UpperArm.clone().lerp(J.L_Forearm,.55),J.L_Forearm.clone(),J.L_Forearm.clone().lerp(HAND,.5).add(v3(0,0,-.004)),HAND.clone().lerp(J.L_Forearm,-.16)]);
 const sr=curve([[0,.058],[.35,.065],[.9,.076],[1.6,.076],[2.6,.073],[3.6,.069],[4.5,.064],[4.82,.050],[5,.036]]),SV=[...rows(4).slice(0,-1),3.985,4],svs=[...new Set(SV)];
 const sleeve=grid(Array.from({length:33},(_,i)=>i/32),svs,(u,v)=>{const s=v/4,c=arm.getPointAt(s),t=arm.getTangentAt(s),out=v3(.72,.69,0).addScaledVector(t,-(t.x*.72+t.y*.69)).normalize(),fr=v3().crossVectors(out,t).normalize();if(fr.z<0)fr.negate();const a=u*TAU,r=sr(v*1.25);return c.addScaledVector(out,Math.cos(a)*r).addScaledVector(fr,Math.sin(a)*r*1.06)},
  {loop:true,puff:(u,v)=>pillow(v)*(v>3?.012:.014)*(1+.22*Math.sin(u*TAU*3+Math.floor(v)*1.9)+.16*Math.sin(u*TAU*5+Math.floor(v)*2.3)+.10*Math.sin(u*TAU*8+v*3))*ss(v,0,.5),
   weights:q=>{const T=v3().subVectors(J.L_Forearm,J.L_UpperArm),l=T.length();T.divideScalar(l);const d=v3().subVectors(q,J.L_UpperArm).dot(T),f=ss(d,l-.075,l+.075),c=.6*ss(d,.05,-.06);return{L_Clavicle:c,L_UpperArm:(1-c)*(1-f),L_Forearm:f}},uv:(u,v)=>[u+.21*Math.floor(v%4),v/4]});
 /* hood, pushed back: a deep soft roll behind the neck, thinning out towards the front */
 const hood=grid(Array.from({length:49},(_,i)=>1-i/48*2),Array.from({length:27},(_,i)=>i/26*2),(u,v)=>{const t=u*2.25,k=Math.pow(Math.max(0,Math.cos(t*.5)),1.5),e=Math.pow(Math.max(0,1-Math.pow(Math.abs(u),8)),.5),a=v/2*TAU;const S=Math.sin(a),C=Math.cos(a);
   const h=(S>0?.040+.024*k:.036+.122*k)*S*e*(1+.05*Math.sin(t*5+a)),mouth=Math.exp(-Math.pow((a-1.95)/.42,2))*k*.040;const r=(.026+.030*k)*C*(1+.07*Math.sin(t*4.3))*e+Math.max(0,-h)*(.46+.06*k)+.010*k;const R=.126+.009*k+r-mouth*.15,y=1.524+h-mouth-.040*ss(Math.abs(t),.9,2.1);return v3(Math.sin(t)*R*.98,y,-.012-Math.cos(t)*(R+.004))},
  {loop:false,puff:(u,v)=>.011*pillow(v*2)*(1+.25*Math.sin(u*19))*Math.pow(Math.max(0,1-Math.abs(u)),.4),weights:()=>({Spine2:1}),uv:(u,v)=>[u*.62+.4,v/2]});
 const cloth=nylon();for(const t of Object.values(cloth))t.anisotropy=2;
 wear('jacket',[jacket,sleeve,mirror(sleeve),hood],{...cloth,color:0x24252f,roughness:.70,envMapIntensity:.8,side:THREE.DoubleSide,userData:{paint:'if(!gl_FrontFacing)diffuseColor.rgb*=.35;'}});

 /* ---- trousers ---- */
 const LX=curve([[.04,.134],[.25,.130],[.50,.121],[.72,.106],[.80,.103]]),LZ=curve([[.04,-.008],[.12,-.008],[.50,.012],[.80,.012]]);
 const RX=curve([[.04,.083],[.10,.088],[.30,.092],[.50,.095],[.70,.101],[.80,.102]]),RZ=curve([[.04,.100],[.10,.101],[.30,.101],[.50,.110],[.70,.128],[.80,.140]]);
 const PW=curve([[.70,.205],[.80,.212],[.88,.210],[.95,.198],[1.012,.181]]),PF=curve([[.70,.150],[.80,.172],[.90,.176],[.96,.166],[1.012,.153]]),PB=curve([[.70,.140],[.80,.162],[.90,.160],[1.012,.146]]);
 const pys=[.040,.052,.066,.080,.094,.108,.122,.136,.150,.166,.184,.205,.23,.26,.30,.35,.40,.44,.47,.50,.53,.56,.60,.65,.70,.74,.77,.80,.83,.87,.92,.965,.975,.995,1.012];
 const leg=grid(Array.from({length:33},(_,i)=>i/32),pys,(u,y)=>{const a=u*TAU,s=Math.sin(a),c=Math.cos(a),k=ss(y,.735,.865);
   const drape=(.0065*Math.cos(a*3+.6+y*3)+.004*Math.cos(a*5+2+y*5))*ss(y,.80,.45),stack=ss(y,.27,.06)*(.0065*Math.sin(y*84+Math.sin(a)*1.3+Math.cos(a)*.9+1))+ss(Math.abs(y-.5),.09,.0)*.0045*Math.sin(y*105+c*2.5)*(.5-.5*c);
   const lx=LX(y)+s*(RX(y)+drape+stack),lz=LZ(y)+c*(RZ(y)+drape+stack);const px=s>0?s*PW(y):.0008,pz=c*(c>0?PF(y):PB(y))+.002;return v3(lerp(lx,px,k),y+(.5+.5*c)*.086*ss(y,.26,.04),lerp(lz,pz,k))},
  {loop:true,weights:(q,u,y)=>{const f=ss(y,.575,.42),h=ss(y,.97,.80),o=.5+.5*ss(q.x,0,.06)*1,side=lerp(1,o,ss(y,.80,.86));return{L_Calf:f,L_Thigh:(1-f)*h*side,R_Thigh:(1-f)*h*(1-side),Pelvis:(1-f)*(1-h)}},uv:(u,y)=>[u,y/1.012]});
 /* no crease where the two halves meet in the middle */
 leg.P.forEach((q,k)=>{if(Math.abs(q.x)<.0012&&(k%leg.N===0||k%leg.N===leg.N-1||k%leg.N===16)){leg.n[k].x=0;leg.n[k].normalize()}});
 wear('trousers',[leg,mirror(leg)],{...cotton(),color:0x26262b,roughness:.88});

 /* ---- Diemme boots, built along the foot: x across, y up, z from heel to toe. Smooth black leather, a matt rubber rand that
    rises into a toe cap, padded top, four pairs of D-rings on rivets, brown wedge with a stitched welt, black lugs ---- */
 const foot=J.L_Foot,dir=Math.atan2(J.L_Toe0.x-foot.x,J.L_Toe0.z-foot.z)*.75,cs=Math.cos(dir),sn=Math.sin(dir),place=(x,y,z)=>v3(foot.x+x*cs+z*sn,y,foot.z-x*sn+z*cs);
 const Y0=.044,Z0=-.092,Z1=.224,half=curve([[Z0,.0],[-.0905,.012],[-.086,.024],[-.072,.036],[-.03,.043],[.05,.045],[.12,.054],[.16,.0565],[.19,.050],[.207,.038],[.218,.022],[.2225,.011],[Z1,0]]),top=curve([[Z0,.02],[-.085,.085],[-.05,.110],[.02,.108],[.06,.096],[.11,.078],[.15,.064],[.185,.058],[.205,.049],[.218,.033],[.2225,.020],[Z1,.004]]);
 const fw=(q,u,v)=>{const z=(q.x-foot.x)*sn+(q.z-foot.z)*cs,t=ss(z,.095,.155);return{L_Foot:1-t,L_Toe0:t}},col=(...c)=>()=>c;
 const rand=curve([[Z0,.050],[-.06,.044],[-.02,.026],[.05,.021],[.10,.026],[.135,.035],[.155,.040],[.176,.049],[.190,.063],[.196,.080],[Z1,.09]]);
 const EXP=.70,lift=a=>Math.pow(Math.sin(a),EXP),side=c=>Math.sign(c)*Math.pow(Math.abs(c),.66);
 const low=(u,z)=>ss(lift(u*Math.PI)*top(z),rand(z)+.0012,rand(z)-.0012);
 const stay=(u,z)=>{const x=Math.abs(Math.cos(u*Math.PI));return ss(z,.048,.052)*ss(z,.176,.169)*ss(x,.20,.235)*ss(x,.62,.585)};
 const bz=[];for(let i=0;i<=44;i++){const t=i/44;bz.push(lerp(Z0,Z1,lerp(t,.5-.5*Math.cos(t*Math.PI),.75)))}
 const uz=z=>(z-Z0)/(Z1-Z0);
 const upper=grid(Array.from({length:41},(_,i)=>i/40),bz,(u,z)=>{const a=u*Math.PI,c=Math.cos(a),k=(low(u,z)*.0024+stay(u,z)*.0018)*Math.min(1,half(z)/.02);return place(side(c)*(half(z)+k),Y0+lift(a)*(top(z)+k),z)},{weights:fw,uv:(u,z)=>[u,uz(z)]});
 const shaft=grid(Array.from({length:25},(_,i)=>i/24),[0,1,2,3,4,5,6],()=>v3(),{weights:fw,uv:()=>[.5,.30]});
 {const hs=[.09,.12,.142,.160,.174,.178,.166],rs=[.044,.046,.050,.053,.050,.044,.036];shaft.P.forEach((q,k)=>{const j=k/shaft.N|0,a=(k%shaft.N)/24*TAU;q.copy(place(Math.sin(a)*rs[j],Y0-.036+hs[j],-.012+Math.cos(a)*rs[j]*1.25+.02*(1-j/6)))});shaft.W=shaft.P.map((q,k)=>{const t=.4*((k/shaft.N|0)/6);return{L_Foot:1-t,L_Calf:t}});const f=build(shaft);f.computeVertexNormals();const n=f.attributes.normal;shaft.n=shaft.P.map((_,k)=>v3().fromBufferAttribute(n,k))}
 const sheetOf=(paint,srgb)=>canvas(512,1024,(g,w,h)=>paint(g,w,h),srgb);
 const edgeLine=(g,w,h,d=0)=>{for(const s of[0,1]){let pen=false;g.beginPath();for(let i=0;i<=200;i++){const z=lerp(Z0,Z1,i/200),f=clamp((rand(z)+d)/top(z),0,1),a=f>=1?.5:Math.asin(Math.pow(f,1/EXP))/Math.PI;if(d&&f>=1){pen=false;continue}g[pen?'lineTo':'moveTo']((s?1-a:a)*w,(1-i/200)*h);pen=true}if(d)g.stroke();else{g.lineTo(s?w:0,0);g.lineTo(s?w:0,h);g.closePath();g.fill()}}};
 const stays=(g,w,h)=>{for(const s of[1,-1]){const X=x=>(.5-s*(.5-Math.acos(x)/Math.PI))*w,Y=z=>(1-uz(z))*h;g.beginPath();g.moveTo(X(.21),Y(.046));g.lineTo(X(.21),Y(.166));g.quadraticCurveTo(X(.22),Y(.173),X(.30),Y(.173));g.lineTo(X(.52),Y(.173));g.quadraticCurveTo(X(.61),Y(.170),X(.61),Y(.155));g.lineTo(X(.61),Y(.046));g.stroke()}};
 const bootMap=sheetOf((g,w,h)=>{g.fillStyle='#0d0d0f';g.fillRect(0,0,w,h);g.fillStyle='#1d1d20';edgeLine(g,w,h);g.lineWidth=5;g.strokeStyle='#050506';edgeLine(g,w,h,.0006);g.lineWidth=4;stays(g,w,h);g.lineWidth=1.6;g.strokeStyle='#3c3c40';g.setLineDash([5,4]);edgeLine(g,w,h,.0034)},true);
 const bootRough=sheetOf((g,w,h)=>{g.fillStyle='rgb(0,122,0)';g.fillRect(0,0,w,h);g.fillStyle='rgb(0,215,0)';edgeLine(g,w,h)},false);
 wear('boots',[upper,shaft,mirror(upper),mirror(shaft)],{map:bootMap,roughnessMap:bootRough,roughness:1,envMapIntensity:.38});
 /* sole */
 const BR=[.050,.030,.024],B2=[.060,.037,.030],BK=[.010,.010,.011],DK=[.012,.007,.006],RN=128;
 const ring=Array.from({length:RN+1},(_,i)=>i/RN),edge=u=>{const a=u*TAU,z=lerp(Z0,Z1,.5-.5*Math.cos(a));return[Math.sign(Math.sin(a))*half(z),z]};
 const out=u=>{const d=.002,[a,b]=edge((u+1-d)%1),[c,e]=edge((u+d)%1),l=Math.hypot(e-b,c-a)||1;return[(e-b)/l,-(c-a)/l]};
 const solev=[[Y0+.004,.000,B2],[Y0+.0035,.0035,B2],[Y0+.0015,.0052,DK],[Y0+.0015,.0068,B2],[Y0+.001,.0095,B2],[Y0-.0015,.0112,B2],[Y0-.0045,.0112,DK],[Y0-.0065,.0112,BR],[.030,.0125,BR],[.0145,.0132,BR],[.0125,.0125,BK],[.011,.0125,BK],[.0,.0115,BK],[.0,-.004,BK],[.007,-.030,BK]];
 const sole=grid(ring,solev.map((_,i)=>i),(u,i)=>{const[y,o]=solev[i],[x,z]=edge(u),[nx,nz]=out(u),t=Math.round(u*RN)%4,lug=(i===12||i===13)&&t>1?.0065:0,in_=(i===11||i===12)&&t>1?.004:0;return place(x+nx*(o-in_),y+lug,z+nz*(o-in_))},{loop:true,weights:fw,color:(u,i)=>i===2&&Math.round(u*RN)%2===0?[.16,.11,.09]:solev[i][2]});
 const matt=[sole],pt=(x,z,h=.0)=>{const f=Math.min(1,Math.abs(x)/half(z));return place(x,Y0+Math.pow(Math.sqrt(Math.max(0,1-Math.pow(f,2/.66))),EXP)*top(z)+h,z)};
 const cord=(a,b,r,c)=>{const S=6,at=t=>pt(lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)+Math.sin(t*Math.PI)*.0022);return grid([0,1,2,3,4,5].map(i=>i/5),Array.from({length:S+1},(_,i)=>i/S),(u,t)=>{const q=at(t),d=at(Math.min(1,t+.03)).sub(at(Math.max(0,t-.03))).normalize(),n=v3().crossVectors(d,v3(0,1,0)).normalize(),m=v3().crossVectors(n,d);return q.addScaledVector(n,Math.cos(u*TAU)*r).addScaledVector(m,Math.sin(u*TAU)*r)},{loop:true,weights:fw,color:col(...c)})};
 const LC=[.024,.024,.021],SV2=[.27,.27,.29],rowsZ=[.156,.133,.110,.087,.065],rx=i=>.0215+.0012*i;
 rowsZ.forEach((z,i)=>{const w=rx(i);
  if(i===0)matt.push(cord([-w,z,.0055],[w,z,.0055],.0025,LC));
  if(i<4)for(const s of[1,-1])matt.push(cord([-w*s,z-.001,.006+(s>0?.003:0)],[rx(i+1)*s,rowsZ[i+1]+.002,.006],.0025,LC));
  for(const s of[1,-1]){const a=pt(s*(w+.001),z),b=pt(s*(w+.011),z),f=pt(s*(w+.006),z+.004).sub(pt(s*(w+.006),z-.004)).normalize(),t=b.clone().sub(a).normalize(),n=v3().crossVectors(f,t).normalize();if(n.y<0)n.negate();const W=fw(a),mid=a.clone().lerp(b,.25).addScaledVector(n,.0050),up=n.clone().addScaledVector(t,.55).normalize();
   metal.push(solid(new THREE.TorusGeometry(.0050,.0011,5,12).rotateX(Math.PI/2).scale(1.30,1,1),mid,up,W,SV2,t),solid(new THREE.BoxGeometry(.0105,.0016,.0058),a.clone().lerp(b,.78).addScaledVector(n,.0024),n,W,[.10,.10,.11],t),solid(dome(.0033,.0022,8),a.clone().lerp(b,.98).addScaledVector(n,.0030),n,W,SV2))}});
 metal.push(...metal.filter(m=>m.W[0].L_Foot!==undefined).map(mirror));
 wear('sole',[...matt,...matt.map(mirror)],{vertexColors:true,roughness:.82,envMapIntensity:.7});

 /* ---- badge on his left arm, zips, trouser button and pocket ---- */
 const BU=[.200,.062],BV=[.95,.52],trim=[sewn(sleeve,BU[0],BU[1],BV[0],BV[1],8,6,.0085,AT.badge)];
 {/* the badge is a thick patch held by two buttons, standing a little off the sleeve */const at=onto(sleeve),L=[];for(let i=0;i<=32;i++){const s=i/8,k=Math.min(3,s|0),f=s-k;L.push([[f,0],[1,f],[1-f,1],[0,1-f]][k])}
  trim.push(grid(L.map((_,i)=>i),[0,1],(i,h)=>at(lerp(...BU,L[i][0]),lerp(...BV,L[i][1]),lerp(-.001,.0085,h)).p,{weights:i=>({L_UpperArm:1}),uv:()=>[AT.plain[0]+.01,.15]}));const e=trim.at(-1);e.W=e.P.map((_,k)=>{const q=L[k%e.N];return at(lerp(...BU,q[0]),lerp(...BV,q[1])).w});
  for(const x of[.094,.906]){const q=at(lerp(...BU,x),lerp(...BV,.5),.0085);metal.push(solid(dome(.0062,.0036,18),q.p,q.n,q.w,[.035,.035,.04]),solid(new THREE.TorusGeometry(.0050,.0012,5,14).rotateX(Math.PI/2),q.p.clone().addScaledVector(q.n,.0024),q.n,q.w,[.20,.20,.21]))}}
 for(const s of[1,-1]){trim.push(sewn(jacket,s>0?.945:-.999,s>0?.999:-.945,.02,4.98,3,60,.0022,AT.tape));const at=onto(jacket);for(const v of[3.70,4.28,4.80]){const q=at(s*.968,v,.0025);metal.push(solid(dome(.0052,.0026),q.p,q.n,q.w,[.05,.05,.055]))}}
 const left=jacket.us.length-1-3;const zipper=s=>{const g=grid([0,1],jacket.vs,(u,v)=>{const j=jacket.vs.indexOf(v),k=j*jacket.N+(s>0?left:3),o=jacket.P[k],q=jacket.P[k-s];const d=v3().subVectors(o,q).normalize();return o.clone().addScaledVector(d,u?.0055:-.0030).addScaledVector(jacket.n[k-s*2],.0022)},{weights:(p,u,v)=>jacket.W[jacket.vs.indexOf(v)*jacket.N+(s>0?left:3)],uv:(u,v)=>[lerp(AT.zip[0],AT.zip[2],u),v/5]});return g};
 trim.push(zipper(1),zipper(-1));
 wear('metal',metal,{vertexColors:true,metalness:.85,roughness:.34,envMapIntensity:1.4}).castShadow=false;
 trim.push(sewn(leg,.10,.235,.60,.80,6,8,.0045,AT.pocket));
 {const y=.993,z=PF(y)+.0075;trim.push(grid([0,1],[0,1],(u,v)=>v3((u-.5)*.021,y+(v-.5)*.021,z),{weights:()=>({Pelvis:1}),uv:(u,v)=>[lerp(AT.button[0],AT.button[2],u),1-lerp(AT.button[3],AT.button[1],v)]}))}
 {const k=left,o=jacket.P[k],n=jacket.n[k-2];trim.push(grid([0,1],[0,1],(u,v)=>o.clone().add(v3((u-.5)*.011-.004,-.028+v*.046,0)).addScaledVector(n,.008),{weights:()=>jacket.W[k],uv:(u,v)=>[lerp(AT.tag[0],AT.tag[2],u),1-lerp(AT.tag[3],AT.tag[1],v)]}))}
 wear('trim',trim,{map:sheet(),roughness:.8,side:THREE.DoubleSide}).castShadow=false;
}
