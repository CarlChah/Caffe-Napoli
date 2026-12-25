/* The fourth client's clothes: Napoli jersey, bare arms, baggy grey jeans, white sneakers. Every piece is one light skinned
   mesh with pictures drawn once at the start. outfit(person) must run while he still stands in the pose he was modelled in. */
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

const AZ=[14,134,204];
/* ---- the jersey, laid flat: body in the upper part (front in the middle, back split left and right), a sleeve below ---- */
const JW=2048,JH=1408,JB=1024;/* the body takes the first JB rows */
function jersey(){const w=JW/2,h=JH/2,b=JB/2,H=new Float32Array(w*h);
 for(const s of[-1,1])for(const c of[0,.5]){const X=(c+s*.235)*w;for(let i=0;i<9;i++)crease(H,w,h,X,b*(.24+rnd()*.10),-s*(60+rnd()*80),30+rnd()*110,7+rnd()*8,1.1+rnd()*1.5)}          /* from the armpits */
 for(let i=0;i<34;i++){const s=rnd()<.5?1:-1;crease(H,w,h,rnd()*w,b*(.55+rnd()*.42),s*(30+rnd()*90),(rnd()-.5)*70,14+rnd()*12,.35+rnd()*.6,.5)}                                  /* loose at the waist */
 for(let i=0;i<22;i++)crease(H,w,h,rnd()*w,b*(.95-rnd()*.1),(rnd()-.5)*30,-50-rnd()*130,8+rnd()*9,.8+rnd()*1.1);                                                              /* hanging folds */
 for(let i=0;i<16;i++)crease(H,w,h,rnd()*w,b+20+rnd()*110,(rnd()-.5)*110,20+rnd()*60,6+rnd()*7,.8+rnd()*1.2,.3);
 for(let y=b-2;y<b+4;y++)for(let x=0;x<w;x++)H[y*w+x]=0;
 const at=(x,y)=>H[Math.min(h-1,y>>1)*w+(x>>1)];
 const map=shade(JW,JH,(i,c)=>{const x=i%JW,y=i/JW|0,body=y<JB,u=x/JW,stripe=body?((x>>4)+(y>>4))%2*.012:0;let k=clamp(1+at(x,y)*.028,.72,1.06)+stripe-((x&3)===0&&(y&3)===0?.05:0);
   const e=body?Math.min(Math.abs(u-.25),Math.abs(u-.75)):1;if(e<.0011)k*=.80;                                   /* side seams */
   let q=AZ;if(body&&y<26||!body&&y>JH-34)q=[238,241,243];if(body&&(y===26||y===27)||!body&&(y===JH-35||y===JH-36))k*=.7;if(body&&y>JB-13&&y<JB-10)k*=.86;
   for(let j=0;j<3;j++)c[j]=q[j]*k},g=>{
   const crest=(x,y,r)=>{g.save();g.translate(x,y);const disc=(R,f)=>{g.fillStyle=f;g.beginPath();g.arc(0,0,R,0,TAU);g.fill()};disc(r,'#f4f6f8');disc(r*.94,'#0d2f7e');disc(r*.80,'#f4f6f8');disc(r*.75,'#1a9ad8');g.fillStyle='#fff';g.font=`900 ${r*1.12}px "Archivo Black",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('N',0,r*.05);g.restore()};
   const shield=(x,y,s)=>{g.save();g.translate(x,y);g.beginPath();g.moveTo(-s,-s*1.1);g.lineTo(s,-s*1.1);g.lineTo(s,s*.2);g.quadraticCurveTo(s*.9,s*.95,0,s*1.35);g.quadraticCurveTo(-s*.9,s*.95,-s,s*.2);g.closePath();g.save();g.clip();for(const[i,c]of[[-1,'#12924a'],[-1/3,'#f6f6f4'],[1/3,'#d3202e']]){g.fillStyle=c;g.fillRect(i*s,-s*1.2,s*.68,s*2.7)}g.restore();g.lineWidth=3;g.strokeStyle='#e9c65a';g.stroke();g.restore()};
   const m=JW/2,px=JW/1.24;crest(m+.090*px,JB*.250,.036*px);shield(m,JB*.262,.017*px);
   g.fillStyle='#f7f9fa';g.textAlign='center';g.textBaseline='middle';g.font='900 74px Montserrat,Arial,sans-serif';g.save();g.translate(m-.088*px,JB*.250);g.scale(1.1,.62);g.font='900 58px "Archivo Black",Arial,sans-serif';g.fillText('EA7',0,0);g.restore();
   g.save();g.translate(m,JB*.415);g.scale(1.2,1);g.font='900 118px "Archivo Black",Arial,sans-serif';g.fillText('MSC',0,0);g.restore();
   /* the back is cut in two by the edge of the picture, so it is drawn at both ends */
   for(const x of[0,JW]){g.save();g.translate(x,JB*.215);g.font='600 74px "Archivo Black",Arial,sans-serif';g.fillText('N A P O L I',0,0);g.restore();g.save();g.translate(x,JB*.475);g.scale(.86,1.12);g.font='900 372px "Archivo Black",Arial,sans-serif';g.lineWidth=16;g.strokeStyle='#0d2f7e';g.strokeText('10',0,0);g.fillText('10',0,0);g.restore()}});
 return{normalMap:normalMap(w,h,H,.34),map}}
/* one leg of the jeans laid flat: across = round the leg (0 front, .25 outer side, .5 back), up = hem to waist */
function denim(){const w=1024,h=2048,H=new Float32Array(w*h),F=new Float32Array(w*h),Y=y=>(1-y/1.012)*h,X=u=>((u%1+1)%1)*w;
 const fold=(x,y,dx,dy,r,a,s)=>crease(H,w,h,x,y,dx,dy,r,a,s);
 for(let i=0;i<34;i++){const s=rnd()<.5?1:-1;fold(rnd()*w,Y(.05+.20*rnd()*rnd()),s*(90+rnd()*190),(rnd()-.5)*70,14+rnd()*14,1.6+rnd()*2.4,.7)}
 for(let i=0;i<18;i++){const s=rnd()<.5?1:-1;fold(X(.5+(rnd()-.5)*.5),Y(.50+(rnd()-.5)*.16),s*(80+rnd()*150),(rnd()-.3)*90,12+rnd()*12,1.5+rnd()*2.2,.5)}
 for(let i=0;i<14;i++){const s=rnd()<.5?1:-1;fold(X(s*.02),Y(.79+(rnd()-.5)*.07),s*(90+rnd()*130),40+rnd()*110,9+rnd()*10,1.2+rnd()*1.6)}
 for(let i=0;i<12;i++)fold(rnd()*w,Y(.25+rnd()*.6),(rnd()-.5)*90,(rnd()-.5)*560,16+rnd()*18,1.2+rnd()*1.6,.3);
 const slub=Float32Array.from({length:w},(_,x)=>.035*Math.sin(x*.9)*Math.sin(x*.13)+.05*(rnd()-.5));
 const map=shade(w,h,(i,c)=>{const x=i%w,y=i/w|0,u=x/w,v=(1-y/h)*1.012,f=Math.min(u,1-u),b=Math.abs(u-.5);
   /* washed out over the thigh, the knee and the seat */
   const fade=.34*Math.exp(-((f/.12)**2)-(((v-.66)/.17)**2))+.22*Math.exp(-((f/.10)**2)-(((v-.47)/.07)**2))+.20*Math.exp(-((b/.14)**2)-(((v-.80)/.10)**2));
   const yarn=((x+y)%6<3?.035:-.035)+((x*73+y*19)%31/31-.5)*.055+(((x*2654435761)>>>21)%64/64-.5)*.07,e=clamp(H[i],-6,2);
   const k=(50+5*Math.sin(v*5+1))*(1+fade+yarn*1.3+slub[x]+e*.045-.14*ss(Math.abs(u-.25),.03,0)-.10*ss(v,.09,.03));c[0]=k*.985;c[1]=k*1.0;c[2]=k*1.025},g=>{
   const line=(p,o={})=>{g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](X(q[0])===0&&q[0]>=1?w:q[0]*w,Y(q[1])));g.strokeStyle=o.c??'rgba(38,39,42,.75)';g.lineWidth=o.w??3;g.setLineDash(o.d??[]);g.stroke();g.setLineDash([])};
   const st={c:'rgba(206,203,192,.75)',w:2,d:[7,4]},seam=(u,a,b)=>{line([[u,a],[u,b]],{w:4});line([[u+.007,a],[u+.007,b]],{c:'rgba(255,255,255,.13)',w:7})};
   seam(.25,.0,1);seam(.75,0,.80);for(const y of[.058])line([[0,y],[1,y]],st);line([[0,.040],[1,.040]],{w:9,c:'rgba(170,170,170,.18)'});
   line([[0,.972],[1,.972]],{w:4});line([[0,.977],[1,.977]],st);
   line([[.085,.972],[.10,.935],[.15,.905],[.25,.893]],{w:4});line([[.080,.968],[.096,.930],[.15,.899],[.25,.887]],st); /* front pocket */
   /* back pocket with its double arc of stitching */
   const P=[[.555,.925],[.555,.800],[.622,.772],[.690,.800],[.690,.925]];line([...P,P[0]],{w:4});g.save();g.translate(0,3);line(P.map(([a,b],i)=>[a+(a>.62?-.006:.006)*(i===2?0:1),b+(i===2?.006:.004)]),st);g.restore();for(const o of[0,.007])line([[.557,.880-o],[.59,.876-o],[.615,.852-o],[.622,.846-o],[.63,.852-o],[.655,.876-o],[.688,.880-o]],st);
   line([[.5,.94],[.75,.905]],{w:4});line([[.5,.934],[.75,.899]],st);
   /* spare strip under the hem: button, red tab, leather label */
   const y0=h-70;g.fillStyle='#28292b';g.fillRect(0,y0,w,70);const k=g.createRadialGradient(30,y0+28,3,35,y0+35,32);k.addColorStop(0,'#e8e6e0');k.addColorStop(.6,'#8b8a86');k.addColorStop(1,'#4a4a4a');g.fillStyle=k;g.fillRect(0,y0,70,70);g.fillStyle='#b5121b';g.fillRect(100,y0,120,70);g.fillStyle='#fff';g.font='700 38px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText("LEVI'S",160,y0+36,100);g.fillStyle='#9a6a3c';g.fillRect(250,y0,150,70);g.fillStyle='#5a2d17';g.font='700 34px Arial,sans-serif';g.fillText('501',325,y0+36)});
 return{normalMap:(()=>{const q=new Float32Array(w*h/4);for(let y=0;y<h/2;y++)for(let x=0;x<w/2;x++)q[y*w/2+x]=H[y*2*w+x*2];return normalMap(w/2,h/2,q,.30)})(),map}}
/* sneaker: heel to toe across, over the foot from edge to edge downwards; the sole is the strip at the bottom */
function leather(){return canvas(1024,1024,g=>{const W=1024,T=880;g.fillStyle='#f1f1ee';g.fillRect(0,0,W,W);const seam=(f,w=5)=>{g.beginPath();f();g.strokeStyle='rgba(120,122,126,.55)';g.lineWidth=w;g.stroke();g.save();g.setLineDash([7,5]);g.translate(-6,0);g.strokeStyle='rgba(150,152,156,.55)';g.lineWidth=2;g.stroke();g.restore()};
  for(const s of[1,-1]){g.save();g.translate(0,T/2);g.scale(1,s);
   seam(()=>{g.moveTo(700,440);g.quadraticCurveTo(735,250,835,150);g.quadraticCurveTo(880,90,884,0)});                          /* toe overlay */
   seam(()=>{g.moveTo(330,92);g.lineTo(700,86);g.quadraticCurveTo(752,80,756,0)});                                                /* eyestay */
   seam(()=>{g.moveTo(330,170);g.lineTo(640,168);g.quadraticCurveTo(745,170,790,205)},4);
   seam(()=>{g.moveTo(215,440);g.quadraticCurveTo(205,300,120,215);g.lineTo(0,205)});                                            /* heel counter */
   g.beginPath();g.moveTo(690,300);g.bezierCurveTo(560,395,420,415,330,360);g.bezierCurveTo(270,320,300,240,345,205);g.bezierCurveTo(330,270,360,315,430,318);g.bezierCurveTo(510,320,600,310,690,300);g.fillStyle='#fbfbfa';g.fill();g.strokeStyle='rgba(105,107,112,.75)';g.lineWidth=5;g.stroke();
   g.fillStyle='rgba(95,97,102,.6)';for(let i=0;i<4;i++)for(let j=0;j<4-(i>>1);j++){g.beginPath();g.arc(782+i*24,14+j*30+(i%2)*13,4.6,0,TAU);g.fill()}
   for(let i=0;i<7;i++){g.beginPath();g.arc(360+i*54,112,6,0,TAU);g.fill()}
   g.restore()}
  g.fillStyle='#dcdcda';g.fillRect(330,T/2-66,390,132);                                                                          /* tongue */
  g.fillStyle='#efefec';g.fillRect(0,T,W,W-T);g.fillStyle='rgba(120,122,126,.55)';g.fillRect(0,T+34,W,4);g.fillStyle='rgba(130,132,136,.6)';for(let x=0;x<W;x+=14)g.fillRect(x,T+22,8,3);g.fillStyle='#c9c9c5';g.fillRect(0,W-26,W,26)})}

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
 const arm=grid(as,[.33,.38,.43,.47,.51,.55,.60,.66,.72,.78,.84,.89,.94,.975,1],(a,s)=>{const c=path.getPointAt(s),t=path.getTangentAt(s).lerp(ax,ss(s,.80,1)).normalize(),x=e1.clone().addScaledVector(t,-e1.dot(t)).normalize(),y=v3().crossVectors(t,x),q=round(a>Math.PI?a-TAU:a),k=ss(s,.80,1),r=lerp(thick(s)*(1+.05*Math.cos(a*2+.5)),q.r,k);return c.addScaledVector(x,Math.cos(a)*r).addScaledVector(y,Math.sin(a)*r).addScaledVector(t,q.h*ss(s,.90,1))},
  {loop:true,weights:(q,a,s)=>{const[d,f]=bend(q),c=.4*ss(d,.05,-.05),h=ss(s,.70,1),w=round(a>Math.PI?a-TAU:a).w,o={L_Clavicle:c,L_UpperArm:(1-c)*(1-f),L_Forearm:f};if(h>0){for(const k in o)o[k]*=1-h;for(const k in w)o[k]=(o[k]??0)+w[k]*h}return o},
   uv:(a,s)=>{const q=round(a>Math.PI?a-TAU:a);return[.785+.14*Math.abs(((a-as[0])/TAU*2+1)%2-1),lerp(.44,q.v,ss(s,0,1)*.0+Math.min(1,s))]}});
 /* hand and arm share one normal along the wrist, so that no line shows */
 {const N=arm.N,last=(arm.vs.length-1)*N;for(let i=0;i<N;i++)arm.n[last+i].copy(arm.n[last-N+i]);const M=new THREE.Vector3();
  const lay=(list,n)=>{for(const[m,i]of list){const g=m.geometry.attributes,o=v3().fromBufferAttribute(g.position,i),P=q=>m.applyBoneTransform(i,q).applyMatrix4(m.matrixWorld),z=P(o.clone());M.set(...[[1,0,0],[0,1,0],[0,0,1]].map(e=>P(o.clone().add(v3(...e))).sub(z).dot(n))).normalize();g.normal.setXYZ(i,M.x,M.y,M.z);g.normal.needsUpdate=true}};
  for(const[k,list]of same){const q=at.get(k)[0],f=v3(Math.abs(q.x),q.y,q.z);for(let i=0;i<N-1;i++)if(arm.P[last+i].distanceTo(f)<.0012){const n=arm.n[last+i].clone();if(q.x<0)n.x*=-1;lay(list,n);break}}}
 /* throat and collarbones, from the edge of the neck down under the jersey */
 const nk=rim(neck,neckAt,q=>q.y<1.60&&Math.abs(q.x)<.09).map(q=>({a:Math.atan2(q[0].x,q[0].z),q:q[0],n:q[1].geometry.attributes.normal,w:bonesOf(q)})).sort((a,b)=>a.a-b.a);
 const nring=[...nk,{...nk[0],a:nk[0].a+TAU}];
 const bib=grid(nring.map((_,i)=>i),[0,.12,.3,.6,1],(i,t)=>{const q=nring[i].q,a=nring[i].a,s=Math.sin(a),c=Math.cos(a),R=v3(s*.112,1.448-.035*Math.max(0,c),c*(c>0?.092:.105)-.012);const o=q.clone().lerp(R,t);o.y+=(q.y-R.y)*lerp(-.02,-.20,Math.max(0,c))*Math.sin(Math.PI*t)*(1-.3*Math.abs(s));return o},{loop:true,weights:(q,i,t)=>{const w=nring[i].w,o={Spine2:t};for(const k in w)o[k]=(o[k]??0)+w[k]*(1-t);return o},uv:(i,t)=>[.31+.34*i/nring.length,.72+.2*(1-t)]});
 bib.I=bib.I.flatMap((_,i,I)=>i%3?[]:[I[i],I[i+2],I[i+1]]);bib.n.forEach(n=>n.negate());
 for(let i=0;i<nring.length;i++){const m=neckAt.get([...neckAt.keys()].find(k=>neckAt.get(k)[0]===nring[i].q)),g=m[1].geometry.attributes.normal;const n=v3().fromBufferAttribute(g,m[2]);const e=m[1];n.copy(v3().fromBufferAttribute(g,m[2]));const z=e.applyBoneTransform(m[2],v3().fromBufferAttribute(e.geometry.attributes.position,m[2]).addScaledVector(n,1)).applyMatrix4(e.matrixWorld).sub(m[0]).normalize();bib.n[i].copy(z)}
 const sk=()=>new THREE.MeshPhysicalMaterial({map:skin.map,normalMap:skin.normalMap,roughness:.56,specularIntensity:.6});
 {const m=own(sk(),'');m.name='napoli_body';p.traverse(n=>{if(n.isSkinnedMesh&&n.material===skin||n.isSkinnedMesh&&/body/.test(n.material.name)&&n.name!=='arms')n.material=m})}
 wear('body_arms',[arm,mirror(arm),bib].map((g,i)=>i===1?{...g,UV:g.UV.map((x,k)=>k%2?x:1-x)}:g),sk());

 /* ---- jersey ---- */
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
 wear('jersey',[torso,sleeve,mirror(sleeve),chest],std({...jersey(),roughness:.74,side:THREE.DoubleSide}),'if(!gl_FrontFacing)diffuseColor.rgb*=.45;');

 /* ---- jeans ---- */
 const LX=curve([[.04,.136],[.25,.132],[.50,.122],[.72,.104],[.80,.100]]),LZ=curve([[.04,-.014],[.12,-.012],[.50,.012],[.80,.010]]);
 const RX=curve([[.04,.097],[.10,.101],[.30,.101],[.50,.099],[.70,.099],[.80,.098]]),RZ=curve([[.04,.126],[.10,.124],[.30,.113],[.50,.114],[.70,.126],[.80,.134]]);
 const PW=curve([[.70,.197],[.80,.200],[.88,.198],[.95,.182],[1.012,.165]]),PF=curve([[.70,.145],[.80,.158],[.88,.156],[.94,.140],[1.012,.118]]),PB=curve([[.70,.140],[.80,.158],[.90,.146],[1.012,.115]]);
 const pys=[.040,.050,.062,.075,.088,.101,.114,.128,.142,.156,.172,.19,.21,.235,.27,.31,.36,.41,.44,.47,.50,.53,.56,.60,.65,.70,.74,.77,.80,.83,.87,.92,.965,.975,.995,1.012];
 const leg=grid(Array.from({length:37},(_,i)=>i/36),pys,(u,y)=>{const a=u*TAU,s=Math.sin(a),c=Math.cos(a),k=ss(y,.735,.865);
   const drape=(.0070*Math.cos(a*3+.6+y*3)+.0042*Math.cos(a*5+2+y*5))*ss(y,.80,.45),stack=ss(y,.29,.07)*(.0088*Math.sin(y*80+Math.sin(a)*1.6+Math.cos(a)*1.1+1)+.0030*Math.sin(y*47+a*2))+ss(Math.abs(y-.5),.09,0)*.0045*Math.sin(y*105+c*2.5)*(.5-.5*c);
   const lx=LX(y)+s*(RX(y)+drape+stack),lz=LZ(y)+c*(RZ(y)+drape+stack),px=s>0?s*PW(y):.0008,pz=c*(c>0?PF(y):PB(y))+.002;return v3(lerp(lx,px,k),y+(.5+.5*c)*.046*ss(y,.22,.04)-(.5-.5*c)*.012*ss(y,.14,.04),lerp(lz,pz,k))},
  {loop:true,weights:(q,u,y)=>{const f=ss(y,.575,.42),h=ss(y,.97,.80),o=.5+.5*ss(q.x,0,.06),side=lerp(1,o,ss(y,.80,.86));return{L_Calf:f,L_Thigh:(1-f)*h*side,R_Thigh:(1-f)*h*(1-side),Pelvis:(1-f)*(1-h)}},uv:(u,y)=>[u,y/1.012]});
 leg.P.forEach((q,k)=>{const i=k%leg.N;if(Math.abs(q.x)<.0012&&(i===0||i===leg.N-1||i===18)){leg.n[k].x=0;leg.n[k].normalize()}});
 const right=mirror(leg);
 const spare=(x0,x1)=>[x0/1024,1-66/2048,x1/1024,1-4/2048];
 const tab=sewn(right,.690,.672,.862,.888,1,2,.004,spare(104,216));tab.UV=tab.UV.map((v,i)=>i%2?clamp(v,.002,.032):v);
 wear('jeans',[leg,right,tab],std({...denim(),roughness:.92,side:THREE.DoubleSide}),'if(!gl_FrontFacing)diffuseColor.rgb*=.35;');

 /* ---- sneakers, built along the foot: x across, y up, z from heel to toe ---- */
 const foot=J.L_Foot,dir=Math.atan2(J.L_Toe0.x-foot.x,J.L_Toe0.z-foot.z)*.75,cs=Math.cos(dir),sn=Math.sin(dir),place=(x,y,z)=>v3(foot.x+x*cs+z*sn,y,foot.z-x*sn+z*cs);
 const Z0=-.092,Z1=.214,half=curve([[Z0,0],[-.088,.020],[-.072,.035],[-.03,.040],[.05,.042],[.11,.050],[.15,.052],[.18,.046],[.198,.034],[.208,.020],[.2125,.010],[Z1,0]]),up=curve([[Z0,.02],[-.085,.078],[-.05,.098],[.02,.100],[.06,.088],[.11,.066],[.145,.049],[.175,.040],[.196,.033],[.208,.022],[.2125,.013],[Z1,.004]]);
 const fw=q=>{const z=(q.x-foot.x)*sn+(q.z-foot.z)*cs,t=ss(z,.095,.150);return{L_Foot:1-t,L_Toe0:t}},SH=.033,Zt=z=>(z-Z0)/(Z1-Z0),TV=880/1024;
 const over=(x,z)=>{const h=half(z)||1e-4;return SH+Math.pow(Math.sqrt(Math.max(0,1-Math.pow(Math.min(1,Math.abs(x)/h),2/.62))),.82*2/2)*up(z)};
 const shoe=grid(Array.from({length:23},(_,i)=>i/22),[-.092,-.088,-.08,-.066,-.045,-.02,.01,.035,.06,.085,.10,.115,.13,.145,.158,.17,.18,.19,.198,.205,.2095,.2125,.214],(u,z)=>{const a=u*Math.PI,c=Math.cos(a),s=Math.sin(a),lift=z>.03&&z<.135&&Math.abs(c)>.13&&Math.abs(c)<.42?.0024:0;return place(Math.sign(c)*Math.pow(Math.abs(c),.62)*half(z),SH+Math.pow(s,.82)*(up(z)+lift),z)},{weights:fw,uv:(u,z)=>[Zt(z),1-u*TV]});
 const edge=u=>{const a=u*TAU,z=lerp(Z0,Z1,.5-.5*Math.cos(a));return[Math.sign(Math.sin(a))*half(z),z]},rowsS=[[SH+.003,-.001,0],[SH+.003,.0035,.05],[SH-.001,.0055,.12],[.014,.0068,.6],[.004,.0062,.82],[0,.003,.98],[0,-.03,.99]];
 const sole=grid(Array.from({length:49},(_,i)=>i/48),rowsS.map((_,i)=>i),(u,i)=>{const[y,o]=rowsS[i],a=u*TAU,[x,z]=edge(u);if(i===6)return place(x*.3,.001,lerp(z,.06,.6));return place(x+Math.sin(a)*o,y+(i<5?.006*ss(z,.17,.215):.004*ss(z,.16,.21)),z-Math.cos(a)*o)},{loop:true,weights:fw,uv:(u,i)=>[Math.abs(u*2-1),1-TV-(1-TV)*rowsS[i][2]]});
 const sock=grid(Array.from({length:17},(_,i)=>i/16),[0,1,2,3,4,5],(u,j)=>{const r=[.043,.044,.046,.047,.041,.040][j],a=u*TAU;return place(Math.sin(a)*r,[.085,.110,.130,.143,.146,.200][j],-.014+Math.cos(a)*r*1.25+.018*(1-j/5))},{loop:true,weights:(q,u,j)=>({L_Foot:1-j*.09,L_Calf:j*.09}),uv:(u,j)=>[.02+.02*u,.95]});
 const lace=(a,b,r)=>{const pt=t=>{const x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t);return place(x,over(x,z)+.0042,z)};return grid([0,.25,.5,.75,1],[0,.2,.4,.6,.8,1],(u,t)=>{const p=pt(t),d=pt(Math.min(1,t+.02)).sub(pt(Math.max(0,t-.02))).normalize(),n=v3().crossVectors(d,v3(0,1,0)).normalize(),m=v3().crossVectors(n,d);return p.addScaledVector(n,Math.cos(u*TAU)*r*1.7).addScaledVector(m,Math.sin(u*TAU)*r*.8)},{loop:true,weights:fw,uv:()=>[.02,.95]})};
 const laces=[.134,.119,.104,.089,.074].map((z,i)=>lace([-.021-.001*i,z],[.021+.001*i,z-.002],.0021));
 const parts=[shoe,sole,sock,...laces];wear('sneakers',[...parts,...parts.map(mirror)],std({map:leather(),roughness:.48}));
}
