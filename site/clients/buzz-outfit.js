/* The buzz cut man's second outfit: plain black T-shirt, bare arms, wide black cargo trousers, Diemme boots. Every piece is one light
   skinned mesh with pictures drawn once at the start. outfit(person) must run while he still stands in the pose he was modelled in. */
import {THREE,canvas,mergeGeometries} from '../lib.js';
const {clamp,lerp}=THREE.MathUtils,ss=(x,a,b)=>THREE.MathUtils.smoothstep(x,Math.min(a,b),Math.max(a,b))*(a<b?1:-1)+(a<b?0:1),TAU=Math.PI*2;
const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
/* a value read off a list of [position, value] points, eased between them */
const curve=pts=>x=>{if(x<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(x<=pts[i][0]){const[a,p]=pts[i-1],[b,q]=pts[i];const t=(x-a)/(b-a);const m=(i>1?(q-pts[i-2][1])/(b-pts[i-2][0]):(q-p)/(b-a))*(b-a),n=(i<pts.length-1?(pts[i+1][1]-p)/(pts[i+1][0]-a):(q-p)/(b-a))*(b-a);const t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*p+(t3-2*t2+t)*m+(3*t2-2*t3)*q+(t3-t2)*n}return pts.at(-1)[1]};
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* ---- textures ---- */
/* turns a height field into a normal map, wrapping sideways */
function normalMap(w,h,H,k){const t=canvas(w,h,g=>{const d=g.createImageData(w,h),p=d.data;for(let y=0;y<h;y++){const a=(y+h-1)%h*w,b=(y+1)%h*w,c=y*w;for(let x=0;x<w;x++){const dx=(H[c+(x+1)%w]-H[c+(x+w-1)%w])*k,dy=(H[b+x]-H[a+x])*k,l=1/Math.hypot(dx,dy,1),i=(c+x)*4;p[i]=127.5-dx*l*127.5;p[i+1]=127.5+dy*l*127.5;p[i+2]=127.5+l*127.5;p[i+3]=255}}g.putImageData(d,0,0)},false);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const shade=(w,h,f,draw)=>{const t=canvas(w,h,g=>{const d=g.createImageData(w,h),p=d.data,c=[0,0,0];for(let i=0;i<w*h;i++){f(i,c);p[i*4]=c[0];p[i*4+1]=c[1];p[i*4+2]=c[2];p[i*4+3]=255}g.putImageData(d,0,0);draw?.(g)});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
/* a soft crease: from (x,y) along (dx,dy), fading out at its far end; pixels, wraps both ways */
function crease(H,w,h,x,y,dx,dy,r,amp,soft=0){const n=Math.max(1,Math.round(Math.max(Math.abs(dx),Math.abs(dy)))),R=Math.ceil(r*2.4),up=Math.abs(dy)>Math.abs(dx);for(let i=0;i<=n;i++){const t=i/n,cx=x+dx*t,cy=y+dy*t,a=amp*(1-t)*(1-t*.3)*Math.min(1,i/(n*soft+3));for(let q=-R;q<=R;q++){const X=up?Math.round(cx)+q:Math.round(cx),Y=up?Math.round(cy):Math.round(cy)+q,e=(up?X-cx:Y-cy)/r;H[((Y%h+h)%h)*w+(X%w+w)%w]-=a*Math.exp(-e*e)}}}

/* ---- the T-shirt, laid flat: body in the upper part (front in the middle, back split left and right), a sleeve below ---- */
const JW=2048,JH=1408,JB=1024;/* the body takes the first JB rows */
function cotton1(){const w=JW/2,h=JH/2,b=JB/2,H=new Float32Array(w*h);
 for(const s of[-1,1])for(const c of[0,.5]){const X=(c+s*.235)*w;for(let i=0;i<9;i++)crease(H,w,h,X,b*(.24+rnd()*.10),-s*(60+rnd()*80),30+rnd()*110,7+rnd()*8,1.1+rnd()*1.5)}          /* from the armpits */
 for(let i=0;i<34;i++){const s=rnd()<.5?1:-1;crease(H,w,h,rnd()*w,b*(.55+rnd()*.42),s*(30+rnd()*90),(rnd()-.5)*70,14+rnd()*12,.35+rnd()*.6,.5)}                                  /* loose at the waist */
 for(let i=0;i<22;i++)crease(H,w,h,rnd()*w,b*(.95-rnd()*.1),(rnd()-.5)*30,-50-rnd()*130,8+rnd()*9,.8+rnd()*1.1);                                                              /* hanging folds */
 for(let i=0;i<16;i++)crease(H,w,h,rnd()*w,b+20+rnd()*110,(rnd()-.5)*110,20+rnd()*60,6+rnd()*7,.8+rnd()*1.2,.3);
 for(let y=b-2;y<b+4;y++)for(let x=0;x<w;x++)H[y*w+x]=0;
 const at=(x,y)=>H[Math.min(h-1,y>>1)*w+(x>>1)];
 const map=shade(w,h,(i,c)=>{const x=i%w,y=i/w|0,body=y<b,u=x/w;let k=22*clamp(1+H[i]*.055,.55,1.15)+((x*73+y*19)%31/31-.5)*1.6;
   const e=body?Math.min(Math.abs(u-.25),Math.abs(u-.75)):1;if(e<.0015)k*=.6;                                   /* side seams */
   if(body&&y<13)k*=x%4<2?1.12:.80;if(body&&(y===13||y===14))k*=.35;                                             /* ribbed collar */
   if(body&&(y===b-9||y===b-13)||!body&&(y===h-13||y===h-17))k*=x%5<3?.55:1;                                     /* hem stitching */
   c[0]=k*.99;c[1]=k*.99;c[2]=k*1.04});
 return{normalMap:normalMap(w,h,H,.40),map}}
const grey=(w,h,f)=>{const t=canvas(w,h,g=>{const d=g.createImageData(w,h),p=d.data;for(let i=0;i<w*h;i++){const c=clamp(f(i),0,1)*255;p[i*4]=p[i*4+1]=p[i*4+2]=c;p[i*4+3]=255}g.putImageData(d,0,0)});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
/* one trouser leg laid flat: across = round the leg (0 front, .25 outer side), up = hem to waist */
function twill(){const w=512,h=1024,H=new Float32Array(w*h),L=new Float32Array(w*h).fill(1);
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
 return{normalMap:normalMap(w,h,H,.36),map:grey(w,h,i=>.72*L[i]*clamp(1+H[i]*.055,.7,1.1))}}
/* badge, zip, button and pocket on one small sheet */
const AT={tape:[.01,.77,.24,.99],plain:[.27,.80,.30,.90],badge:[0,0,.5,.75],zip:[.52,0,.58,1],button:[.60,0,.72,.24],pocket:[.75,0,.98,1],tag:[.60,.30,.70,.60]};
function sheet(){return canvas(2048,1024,g=>{g.scale(2,2);g.fillStyle='#0d0d10';g.fillRect(0,0,1024,512);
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
const chain=y=>{const L=[['Pelvis',.93],['Spine',1.06],['Spine1',1.21],['Spine2',1.36]];for(let i=0;i<3;i++)if(y<L[i+1][1]){const t=ss(y,L[i][1],L[i+1][1]);return{[L[i][0]]:1-t,[L[i+1][0]]:t}}return{Spine2:1}};

/* the point, outward direction and bones at (u,v) of a grid */
const onto=g=>{const find=(a,x)=>{let i=0;while(i<a.length-2&&a[i+1]<x)i++;return[i,clamp((x-a[i])/(a[i+1]-a[i]),0,1)]};return(u,v,off=0)=>{const[i,s]=find(g.us,u),[j,t]=find(g.vs,v),k=j*g.N+i,p=v3(),n=v3(),w={};for(const[a,b]of[[k,(1-s)*(1-t)],[k+1,s*(1-t)],[k+g.N,(1-s)*t],[k+g.N+1,s*t]]){p.addScaledVector(g.P[a],b);n.addScaledVector(g.n[a],b);for(const[x,y]of Object.entries(g.W[a]))w[x]=(w[x]??0)+y*b}n.normalize();return{p:p.addScaledVector(n,off),n,w}}};
/* a ready-made shape set down at p with its y axis along n */
function solid(geo,p,n,w,c,x=null){const y=n.clone().normalize(),X=(x??v3(1,0,0)).clone();X.addScaledVector(y,-X.dot(y)).normalize();const m=new THREE.Matrix4().makeBasis(X,y,v3().crossVectors(X,y)).setPosition(p),q=geo.clone().applyMatrix4(m),P=[],N=[],A=q.attributes;for(let i=0;i<A.position.count;i++){P.push(v3().fromBufferAttribute(A.position,i));N.push(v3().fromBufferAttribute(A.normal,i))}return{P,n:N,W:P.map(()=>w),UV:[...A.uv.array],I:[...q.index.array],C:P.flatMap(()=>c)}}
const dome=(r,h,k=14)=>new THREE.SphereGeometry(r,k,6,0,TAU,0,Math.PI/2).scale(1,h/r,1);

export function outfit(p){seed=11;
 p.updateMatrixWorld(true);const B=p.bones,names=Object.keys(B).filter(n=>/^(Pelvis|Spine\d?|Neck|[LR]_(Clavicle|UpperArm|Forearm|Hand|Thigh|Calf|Foot|Toe0))$/.test(n));ID=Object.fromEntries(names.map((n,i)=>[n,i]));const skeleton=new THREE.Skeleton(names.map(n=>B[n]));
 const J=Object.fromEntries(names.map(n=>[n,B[n].getWorldPosition(v3())])),HAND=J.L_Hand;
 /* seen through his own eyes, the neckline under the camera is left out */
 const own=(m,add)=>{m.customProgramCacheKey=()=>'napoli'+add;m.onBeforeCompile=s=>{s.uniforms.uFP=p.fp;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 rest;varying vec3 vRest;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=rest;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRest;uniform float uFP;').replace('#include <map_fragment>','if(uFP>.5&&vRest.y>1.34&&abs(vRest.x)<.17)discard;\n#include <map_fragment>\n'+(add??''))};return m};
 const wear=(name,parts,m,add='')=>{const q=new THREE.SkinnedMesh(mergeGeometries(parts.map(build)),own(m,add));m.name=q.name=name;q.frustumCulled=false;q.castShadow=q.receiveShadow=true;p.add(q);q.updateMatrixWorld(true);q.bind(skeleton);return q};
 const std=o=>new THREE.MeshStandardMaterial(o);

 /* ---- the man himself: of the old clothed body only the hands stay ---- */
 let skin=null;const edges=new Map(),at=new Map(),same=new Map(),drop=[];const key=q=>q.toArray().map(x=>Math.round(x*2e4)).join();
 let neck=new Map(),neckAt=new Map();
 p.traverse(n=>{if(!n.isSkinnedMesh)return;const ix=n.geometry.index,uv=n.geometry.attributes.uv,pos=n.geometry.attributes.position,P=i=>n.applyBoneTransform(i,v3().fromBufferAttribute(pos,i)).applyMatrix4(n.matrixWorld);
  if(/head/.test(n.material.name)){/* the lower edge of the neck */const r=n.geometry.attributes.rest;for(let i=0;i<ix.count;i+=3){const t=[0,1,2].map(k=>ix.getX(i+k));const K=t.map(k=>key(v3().fromBufferAttribute(r,k)));t.forEach((k,j)=>{neckAt.set(K[j],[P(k),n,k]);const e=[K[j],K[(j+1)%3]].sort().join('|');neck.set(e,(neck.get(e)??0)+1)})}return}
  if(!/body/.test(n.material.name))return;skin??=n.material;const out=[];
  for(let i=0;i<ix.count;i+=3){const t=[0,1,2].map(k=>ix.getX(i+k));if(n.geometry.attributes.rest.getY(t[0])<.5||!t.every(k=>{const x=uv.getX(k),y=1-uv.getY(k);return y>.845&&(x>.75&&x<.965||x<.25&&x>.035||y>.87&&(x>.75||x<.25))}))continue;out.push(...t);
   const K=t.map(k=>key(v3().fromBufferAttribute(n.geometry.attributes.rest,k)));t.forEach((k,j)=>{at.set(K[j],[P(k),n,k]);(same.get(K[j])??same.set(K[j],[]).get(K[j])).push([n,k]);const e=[K[j],K[(j+1)%3]].sort().join('|');edges.set(e,(edges.get(e)??0)+1)})}
  if(out.length)n.geometry.setIndex(out);else drop.push(n)});drop.forEach(n=>n.removeFromParent());
 const rim=(E,A,ok)=>{const L=new Map();for(const[e,c]of E)if(c===1)for(const k of e.split('|')){const a=A.get(k);if(ok(a[0]))L.set(k,a)}return[...L.values()]};
 const bonesOf=([,n,i])=>{const g=n.geometry.attributes,w={};for(let k=0;k<4;k++){const x=g.skinWeight.getComponent(i,k);if(x>0){const b=n.skeleton.bones[g.skinIndex.getComponent(i,k)].name.replace('Bip01_','');const m=ID[b]!==undefined?b:/^[LR]_Finger/.test(b)?b[0]+'_Hand':/Head|M|Eye/.test(b)?'Neck':'Spine2';w[m]=(w[m]??0)+x}}return w};

 /* ---- bare arms: the wrist ring is exactly the edge of the hand ---- */
 const ax=v3().subVectors(HAND,J.L_Forearm).normalize(),wrist=rim(edges,at,q=>q.x>.45&&v3().subVectors(q,HAND).dot(ax)<.03);
 const wc=wrist.reduce((a,q)=>a.add(q[0]),v3()).divideScalar(wrist.length),e1=v3(0,0,1).addScaledVector(ax,-ax.z).normalize(),e2=v3().crossVectors(ax,e1);
 const pol=wrist.map(q=>{const d=v3().subVectors(q[0],wc);return{a:Math.atan2(d.dot(e2),d.dot(e1)),r:Math.hypot(d.dot(e1),d.dot(e2)),h:d.dot(ax),u:q[1].geometry.attributes.uv.getX(q[2]),v:q[1].geometry.attributes.uv.getY(q[2]),w:bonesOf(q)}}).sort((a,b)=>a.a-b.a);
 const round=a=>{let i=pol.findIndex(q=>q.a>a);const A=pol[(i<=0?pol.length:i)-1],C=pol[i<0?0:i];let d=C.a-A.a;if(d<=0)d+=TAU;let t=a-A.a;if(t<0)t+=TAU;t=d?t/d:0;const m=k=>lerp(A[k],C[k],t);return{r:m('r'),h:m('h'),v:m('v'),w:t<.5?A.w:C.w}};
 const path=new THREE.CatmullRomCurve3([v3(.165,1.445,-.024),J.L_UpperArm.clone().add(v3(.004,-.004,0)),J.L_UpperArm.clone().lerp(J.L_Forearm,.5),J.L_Forearm.clone(),J.L_Forearm.clone().lerp(wc,.5),wc.clone()]);
 const thick=curve([[0,.055],[.15,.058],[.30,.054],[.44,.047],[.52,.0455],[.62,.047],[.75,.040],[.90,.031],[1,.030]]);
 const angles=[...new Set([...pol.map(q=>q.a),...pol.map((q,i)=>{const n=pol[(i+1)%pol.length].a;return i<pol.length-1?(q.a+n)/2:q.a})])].sort((a,b)=>a-b),as=[...angles,angles[0]+TAU];
 const bend=q=>{const T=v3().subVectors(J.L_Forearm,J.L_UpperArm),l=T.length();T.divideScalar(l);const d=v3().subVectors(q,J.L_UpperArm).dot(T);return[d,ss(d,l-.055,l+.055)]};
 const arm=grid(as,[.33,.38,.43,.47,.51,.55,.60,.66,.72,.78,.84,.89,.94,.975,1,1.01],(a,S)=>{const s=Math.min(1,S),c=path.getPointAt(s),t=path.getTangentAt(s).lerp(ax,ss(s,.80,1)).normalize(),x=e1.clone().addScaledVector(t,-e1.dot(t)).normalize(),y=v3().crossVectors(t,x),q=round(a>Math.PI?a-TAU:a),k=ss(s,.80,1),r=lerp(thick(s)*(1+.05*Math.cos(a*2+.5)),q.r,k)*(S>1?.95:1);if(S>1)c.addScaledVector(ax,.011);return c.addScaledVector(x,Math.cos(a)*r).addScaledVector(y,Math.sin(a)*r).addScaledVector(t,q.h*ss(s,.90,1))},
  {loop:true,weights:(q,a,s)=>{const[d,f]=bend(q),c=.4*ss(d,.05,-.05),h=ss(s,.70,1),w=round(a>Math.PI?a-TAU:a).w,o={L_Clavicle:c,L_UpperArm:(1-c)*(1-f),L_Forearm:f};if(h>0){for(const k in o)o[k]*=1-h;for(const k in w)o[k]=(o[k]??0)+w[k]*h}return o},
   uv:(a,s)=>{const q=round(a>Math.PI?a-TAU:a);return[.785+.14*Math.abs(((a-as[0])/TAU*2+1)%2-1),lerp(.44,q.v,ss(s,0,1)*.0+Math.min(1,s))]}});
 /* hand and arm share one normal along the wrist, so that no line shows */
 {const N=arm.N,last=(arm.vs.length-2)*N;for(let i=0;i<N;i++)arm.n[last+i].copy(arm.n[last-N+i]);const M=new THREE.Vector3();
  const lay=(list,n)=>{for(const[m,i]of list){const g=m.geometry.attributes,o=v3().fromBufferAttribute(g.position,i),P=q=>m.applyBoneTransform(i,q).applyMatrix4(m.matrixWorld),z=P(o.clone());M.set(...[[1,0,0],[0,1,0],[0,0,1]].map(e=>P(o.clone().add(v3(...e))).sub(z).dot(n))).normalize();g.normal.setXYZ(i,M.x,M.y,M.z);g.normal.needsUpdate=true}};
  for(const[k,list]of same){const q=at.get(k)[0],f=v3(Math.abs(q.x),q.y,q.z);for(let i=0;i<N-1;i++)if(arm.P[last+i].distanceTo(f)<.0012){const n=arm.n[last+i].clone();if(q.x<0)n.x*=-1;lay(list,n);break}}}
 /* throat and collarbones, from the edge of the neck down under the jersey */
 const nk=rim(neck,neckAt,q=>q.y<1.60&&Math.abs(q.x)<.11).map(q=>({a:Math.atan2(q[0].x,q[0].z),q:q[0],n:q[1].geometry.attributes.normal,w:bonesOf(q)})).sort((a,b)=>a.a-b.a);
 const nring=[...nk,{...nk[0],a:nk[0].a+TAU}];
 const bib=grid(nring.map((_,i)=>i),[-1,0,.12,.3,.6,1],(i,t)=>{const q=nring[i].q;if(t<0)return v3(q.x*.90,q.y+.004,-.012+(q.z+.012)*.90);const a=nring[i].a,s=Math.sin(a),c=Math.cos(a),R=v3(s*.112,1.448-.035*Math.max(0,c),c*(c>0?.092:.078)-.012);const o=q.clone().lerp(R,t);o.y+=(q.y-R.y)*lerp(-.30,-.20,Math.max(0,c))*Math.sin(Math.PI*t)*(1-.3*Math.abs(s));return o},{loop:true,weights:(q,i,t)=>{t=Math.max(0,t);const w=nring[i].w,o={Spine2:t};for(const k in w)o[k]=(o[k]??0)+w[k]*(1-t);return o},uv:(i,t)=>[.31+.34*i/nring.length,.72+.2*(1-Math.max(0,t))]});
 bib.I=bib.I.flatMap((_,i,I)=>i%3?[]:[I[i],I[i+2],I[i+1]]);bib.n.forEach(n=>n.negate());
 for(let i=0;i<nring.length;i++){const m=neckAt.get([...neckAt.keys()].find(k=>neckAt.get(k)[0]===nring[i].q)),g=m[1].geometry.attributes.normal;const n=v3().fromBufferAttribute(g,m[2]);const e=m[1];n.copy(v3().fromBufferAttribute(g,m[2]));const z=e.applyBoneTransform(m[2],v3().fromBufferAttribute(e.geometry.attributes.position,m[2]).addScaledVector(n,1)).applyMatrix4(e.matrixWorld).sub(m[0]).normalize();bib.n[i].copy(z);bib.n[i+nring.length].copy(z)}
 const sk=()=>new THREE.MeshPhysicalMaterial({map:skin.map,normalMap:skin.normalMap,roughness:.56,specularIntensity:.6});
 {const m=own(sk(),'');m.name='napoli_body';p.traverse(n=>{if(n.isSkinnedMesh&&n.material===skin||n.isSkinnedMesh&&/body/.test(n.material.name)&&n.name!=='arms')n.material=m})}
 wear('body_arms',[arm,mirror(arm),bib].map((g,i)=>i===1?{...g,UV:g.UV.map((x,k)=>k%2?x:1-x)}:g),sk());

 /* ---- T-shirt ---- */
 const hw=curve([[.85,.222],[.95,.214],[1.10,.206],[1.25,.206],[1.35,.209],[1.41,.210],[1.455,.196],[1.485,.160],[1.505,.118],[1.525,.090],[1.541,.077]]);
 const zf=curve([[.85,.186],[1.0,.176],[1.15,.166],[1.27,.160],[1.36,.140],[1.43,.112],[1.48,.092],[1.541,.071]]);
 const zb=curve([[.85,.170],[1.0,.146],[1.15,.134],[1.30,.138],[1.40,.134],[1.46,.116],[1.50,.096],[1.541,.071]]);
 const ys=[.850,.858,.875,.90,.93,.96,.99,1.02,1.05,1.08,1.11,1.14,1.17,1.20,1.23,1.26,1.29,1.32,1.35,1.38,1.405,1.43,1.45,1.468,1.484,1.499,1.512,1.524,1.533,1.541];
 /* round the body in equal steps of cloth, so that the crest and the letters are not stretched */
 const rings=new Map(),ringAt=(y,u)=>{let R=rings.get(y);if(!R){R=[];let l=0,o=null;for(let i=0;i<=360;i++){const a=(i/360-.5)*TAU,s=Math.sin(a),c=Math.cos(a),x=Math.sign(s)*Math.pow(Math.abs(s),.84)*hw(y),z=Math.sign(c)*Math.pow(Math.abs(c),.84)*(c>0?zf(y):zb(y));if(o)l+=Math.hypot(x-o[0],z-o[1]);o=[x,z,l];R.push(o)}R.forEach(q=>q[2]/=l);rings.set(y,R)}
  let i=1;while(i<360&&R[i][2]<u)i++;const a=R[i-1],b=R[i],t=clamp((u-a[2])/(b[2]-a[2]||1),0,1);return[lerp(a[0],b[0],t),lerp(a[1],b[1],t)]};
 const top=1.541,flat=y=>1-(y-.85)/(top-.85);
 const shirt=q=>{const X=Math.abs(q.x),y=q.y,s=q.x>0?'L':'R',w=chain(y);let c=ss(X,.08,.19)*ss(y,1.34,1.45)*.65,a=ss(X,.150,.215)*ss(y,1.22,1.40)*.45;const n=ss(X,.09,.13);c*=n;a*=n;const t=ss(y,.985,.80)*ss(q.z,-.06,.07),l=ss(q.x,-.07,.07);for(const k in w)w[k]*=1-c-a-t;w[s+'_Clavicle']=c;w[s+'_UpperArm']=a;w.L_Thigh=t*l;w.R_Thigh=t*(1-l);return w};
 const torso=grid(Array.from({length:65},(_,i)=>i/64),ys,(u,y)=>{const[x,z]=ringAt(y,u),c=Math.cos((u-.5)*TAU);return v3(x,y-ss(y,1.38,1.541)*(.062*Math.max(0,c)-.010*Math.max(0,-c))-.010*ss(y,.95,.85)*Math.max(0,-c),z-.006)},
  {loop:true,puff:(u,y,q)=>{const k=ss(y,1.38,1.05);return k*(.0050*Math.sin(u*TAU*7+y*9)+.0034*Math.sin(u*TAU*11-y*14+1)+.0045*Math.sin(y*46+Math.sin(u*TAU*2)*2.2)*ss(y,1.12,.95))+(y<.86?-.003:0)+(y>1.523?.0030:0)},
   weights:shirt,
   uv:(u,y)=>[u,1-flat(y)*(JB-2)/JH]});
 const sleeveR=curve([[0,.040],[.10,.053],[.20,.064],[.32,.074],[.42,.079],[.49,.084]]);
 const sleeve=grid(Array.from({length:29},(_,i)=>i/28),[0,.05,.10,.15,.20,.25,.30,.35,.40,.44,.47,.487,.490],(u,s)=>{const c=path.getPointAt(Math.min(1,s*.94)),t=path.getTangentAt(s*.94),o=v3(.72,.69,0).addScaledVector(t,-(t.x*.72+t.y*.69)).normalize(),f=v3().crossVectors(t,o).normalize();if(f.z<0)f.negate();const a=u*TAU,r=sleeveR(s)-(s>.489?.004:0);return c.addScaledVector(o,Math.cos(a)*r*.92-.012*ss(s,.30,.05)).addScaledVector(f,Math.sin(a)*r*1.02)},
  {loop:true,puff:(u,s)=>ss(s,.12,.3)*(.0042*Math.sin(u*TAU*4+s*9)+.0030*Math.sin(u*TAU*7-s*22)+.0030*Math.sin(s*60+Math.sin(u*TAU)*2)*ss(s,.47,.40)),weights:q=>{const[d,f]=bend(q),c=.5*ss(d,.06,-.06);return{L_Clavicle:c,L_UpperArm:(1-c)*(1-f*.5),L_Forearm:f*.5}},uv:(u,s)=>[u,(1-s/.49)*(JH-JB-8)/JH+.001]});
 const chest=grid(Array.from({length:17},(_,i)=>i/16),[0,.5,1],(u,v)=>{const[x,z]=ringAt(1.322,1-u);return v3(x*.965*v,1.332-.010*v,z*.975*v-.006)},{loop:true,weights:shirt,uv:(u,v)=>[.30+u*.02,.62+v*.02]});
 wear('tee',[torso,sleeve,mirror(sleeve),chest],std({...cotton1(),roughness:.92,envMapIntensity:.7,side:THREE.DoubleSide}),'if(!gl_FrontFacing)diffuseColor.rgb*=.45;');

 {const metal=[],put=(name,parts,m)=>wear(name,parts,std(m));
 /* ---- trousers ---- */
 const LX=curve([[.04,.134],[.25,.130],[.50,.121],[.72,.106],[.80,.103]]),LZ=curve([[.04,-.008],[.12,-.008],[.50,.012],[.80,.012]]);
 const RX=curve([[.04,.083],[.10,.088],[.30,.092],[.50,.095],[.70,.101],[.80,.102]]),RZ=curve([[.04,.100],[.10,.101],[.30,.101],[.50,.110],[.70,.128],[.80,.140]]);
 const PW=curve([[.70,.205],[.80,.206],[.88,.200],[.95,.184],[1.012,.166]]),PF=curve([[.70,.150],[.80,.164],[.88,.160],[.95,.146],[1.012,.130]]),PB=curve([[.70,.140],[.80,.160],[.90,.150],[1.012,.120]]);
 const pys=[.040,.052,.066,.080,.094,.108,.122,.136,.150,.166,.184,.205,.23,.26,.30,.35,.40,.44,.47,.50,.53,.56,.60,.65,.70,.74,.77,.80,.83,.87,.92,.965,.975,.995,1.012];
 const leg=grid(Array.from({length:33},(_,i)=>i/32),pys,(u,y)=>{const a=u*TAU,s=Math.sin(a),c=Math.cos(a),k=ss(y,.735,.865);
   const drape=(.0065*Math.cos(a*3+.6+y*3)+.004*Math.cos(a*5+2+y*5))*ss(y,.80,.45),stack=ss(y,.27,.06)*(.0065*Math.sin(y*84+Math.sin(a)*1.3+Math.cos(a)*.9+1))+ss(Math.abs(y-.5),.09,.0)*.0045*Math.sin(y*105+c*2.5)*(.5-.5*c);
   const lx=LX(y)+s*(RX(y)+drape+stack),lz=LZ(y)+c*(RZ(y)+drape+stack);const px=s>0?s*PW(y):.0008,pz=c*(c>0?PF(y):PB(y))+.002;return v3(lerp(lx,px,k),y+(.5+.5*c)*.086*ss(y,.26,.04),lerp(lz,pz,k))},
  {loop:true,weights:(q,u,y)=>{const f=ss(y,.575,.42),h=ss(y,.97,.80),o=.5+.5*ss(q.x,0,.06)*1,side=lerp(1,o,ss(y,.80,.86));return{L_Calf:f,L_Thigh:(1-f)*h*side,R_Thigh:(1-f)*h*(1-side),Pelvis:(1-f)*(1-h)}},uv:(u,y)=>[u,y/1.012]});
 /* no crease where the two halves meet in the middle */
 leg.P.forEach((q,k)=>{if(Math.abs(q.x)<.0012&&(k%leg.N===0||k%leg.N===leg.N-1||k%leg.N===16)){leg.n[k].x=0;leg.n[k].normalize()}});
 put('trousers',[leg,mirror(leg)],{...twill(),color:0x26262b,roughness:.88});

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
 put('boots',[upper,shaft,mirror(upper),mirror(shaft)],{map:bootMap,roughnessMap:bootRough,roughness:1,envMapIntensity:.38});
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
 put('sole',[...matt,...matt.map(mirror)],{vertexColors:true,roughness:.82,envMapIntensity:.7});

 put('metal',metal,{vertexColors:true,metalness:.85,roughness:.34,envMapIntensity:1.4}).castShadow=false;
 put('pocket',[sewn(leg,.10,.235,.60,.80,6,8,.0045,AT.pocket)],{map:sheet(),roughness:.8,side:THREE.DoubleSide}).castShadow=false}
}
