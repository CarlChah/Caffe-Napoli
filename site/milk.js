/* Milk: the fridge under the machine, the carton, and what the milk looks like in the pitcher. */
import {THREE,V,M,canvas,mat,mesh,box,cyl,mergeGeometries} from './lib.js';
import {TOPS,cloud} from './cup.js';
const at=(g,x,y,z)=>g.translate(x,y,z);
/* ---- a litre of whole milk: spout towards +x, base at the origin ---- */
const CW=.070,CH=.170,CG=.203,CT=.222;
export const SPOUT=V(.030,.206,0);
const cartonG=(()=>{const w=CW/2,p=[],u=[];const quad=(a,b,c,d,x0,y0,x1,y1)=>{p.push(...a,...b,...c,...a,...c,...d);u.push(x0,y0,x1,y0,x1,y1,x0,y0,x1,y1,x0,y1)};
 const s=.8; /* the picture: front label left, side label right, plain blue above y=.8 */
 quad([-w,0,w],[w,0,w],[w,CH,w],[-w,CH,w],0,0,.5,s);quad([w,0,-w],[-w,0,-w],[-w,CH,-w],[w,CH,-w],0,0,.5,s);quad([w,0,w],[w,0,-w],[w,CH,-w],[w,CH,w],.5,0,1,s);quad([-w,0,-w],[-w,0,w],[-w,CH,w],[-w,CH,-w],.5,0,1,s);
 quad([-w,0,-w],[w,0,-w],[w,0,w],[-w,0,w],.1,.9,.2,.95);
 for(const e of[1,-1]){const a=[e*w,CH,e*w],b=[e*w,CH,-e*w],c=[0,CG,-e*w],d=[0,CG,e*w];quad(a,b,c,d,.1,.85,.4,.95);const f=[-e*w,CH,e*w],g=[e*w,CH,e*w],h=[0,CG,e*w];p.push(...f,...g,...h);u.push(.1,.85,.4,.85,.25,.95)}
 for(const e of[1,-1])quad([e*.0012,CG,e*w],[e*.0012,CG,-e*w],[e*.0012,CT,-e*w],[e*.0012,CT,e*w],.1,.85,.4,.95);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();return g})();
const cartonM=M({roughness:.42,side:THREE.DoubleSide,map:canvas(512,640,(g,w,h)=>{g.fillStyle='#1f6fb0';g.fillRect(0,0,w,h);const y0=h*.2;for(const x of[0,w/2]){g.fillStyle='#fbfaf5';g.fillRect(x,y0+70,w/2,h);g.beginPath();g.moveTo(x,y0+92);g.bezierCurveTo(x+70,y0+20,x+170,y0+130,x+w/2,y0+60);g.lineTo(x+w/2,y0+140);g.lineTo(x,y0+140);g.fill()}
 g.textAlign='center';g.fillStyle='#1f6fb0';g.font='104px "Kaushan Script",cursive';g.fillText('Latte',w*.25,y0+230);g.font='600 27px Montserrat,sans-serif';g.fillText('INTERO FRESCO',w*.25,y0+284);g.fillStyle='#d3252b';g.fillRect(w*.25-70,y0+308,140,6);g.fillStyle='#1f6fb0';g.font='56px "Kaushan Script",cursive';g.fillText('Napoli',w*.25,y0+380);g.font='600 26px Montserrat,sans-serif';g.fillText('1 litro',w*.25,y0+440);
 g.font='600 24px Montserrat,sans-serif';g.fillText('BUONO PER',w*.75,y0+200);g.fillText('IL CAPPUCCINO',w*.75,y0+234);g.font='22px Montserrat,sans-serif';for(let i=0;i<6;i++)g.fillRect(w*.75-84,y0+276+i*24,168-(i%3)*36,4)})});
const capM=M({color:0xd3252b,roughness:.4});
export function carton(){const o=new THREE.Group();o.rotation.order='YXZ';mesh(cartonG,cartonM,null,o);const a=Math.atan2(CW/2,CG-CH);cyl(.0105,.0105,.010,mat.paper,[.0185,.1895,0],o,{r:[0,0,-Math.PI/2+a]},20);o.cap=cyl(.0120,.0120,.011,capM,[.0225,.1935,0],o,{r:[0,0,-Math.PI/2+a]},20);return o}
/* ---- the fridge: everything in metres of the room, the door hangs on its right side ---- */
export const FX0=.02,FX1=.55,SHELF=.478;export const MILK=[.135,SHELF,.455];
export function fridge(){const o=new THREE.Group(),cx=(FX0+FX1)/2;const inn=new THREE.Group();o.add(inn);
 const lin=M({color:0xe9eef0,roughness:.5,side:THREE.BackSide,emissive:0xdfeeff,emissiveIntensity:0});mesh(at(new THREE.BoxGeometry(.50,.75,.45),cx,.46,.385),lin,null,inn,{cast:false});
 const strip=new THREE.MeshBasicMaterial({color:new THREE.Color(3,3.3,3.6)});mesh(new THREE.BoxGeometry(.40,.010,.018),strip,[cx,.826,.575],inn,{cast:false});
 const rods=[];for(const y of[SHELF-.004,.108]){for(let i=0;i<13;i++)rods.push(at(new THREE.BoxGeometry(.0035,.0035,.43),FX0+.035+i*.0385,y,.38));for(const z of[.17,.585])rods.push(at(new THREE.BoxGeometry(.49,.006,.006),cx,y-.002,z))}mesh(mergeGeometries(rods),mat.chrome,null,inn,{cast:false});
 const put=[[.225,1,.455,.1],[.315,1,.450,-.06],[.135,1,.345,.05],[.225,1,.340,0],[.315,1,.345,-.1],[.42,1,.36,1.5],[.14,0,.45,.04],[.23,0,.45,-.05],[.14,0,.33,0],[.23,0,.33,.08]],c=new THREE.InstancedMesh(cartonG,cartonM,put.length),k=new THREE.Object3D(),caps=new THREE.InstancedMesh(new THREE.CylinderGeometry(.0120,.0120,.011,12),capM,put.length);
 put.forEach(([x,s,z,r],i)=>{k.position.set(x,s?SHELF:.112,z);k.rotation.set(0,r,0);k.updateMatrix();c.setMatrixAt(i,k.matrix);const q=k.matrix.clone().multiply(new THREE.Matrix4().makeRotationZ(-.75).setPosition(.0225,.1935,0));caps.setMatrixAt(i,q)});inn.add(c,caps);
 box(.15,.075,.11,M({color:0xf2d684,roughness:.6}),[.41,.150,.43],inn,.008,{cast:false});
 const d=new THREE.Group();d.position.set(FX1-.004,0,.612);o.add(d);const w=FX1-FX0-.010;
 box(w,.77,.036,M({color:0x4a4c4e,metalness:.95,roughness:.24}),[-w/2,.455,.018],d,.006);box(w-.05,.70,.016,M({color:0xe9eef0,roughness:.5}),[-w/2,.455,-.007],d,.006,{cast:false});
 mesh(mergeGeometries([at(new THREE.CylinderGeometry(.008,.008,.30,16),-w+.05,.62,.072),...[.50,.74].map(y=>at(new THREE.CylinderGeometry(.006,.006,.04,10).rotateX(Math.PI/2),-w+.05,y,.053))]),mat.chrome,null,d);
 mesh(new THREE.PlaneGeometry(.11,.040),new THREE.MeshBasicMaterial({map:canvas(330,120,(g,W,H)=>{g.fillStyle='#0b0d10';g.fillRect(0,0,W,H);g.fillStyle='#7fd0ff';g.font='600 62px Montserrat,sans-serif';g.textAlign='center';g.fillText('+3 °C',W/2,82)})}),[-.10,.775,.0368],d,{cast:false});
 o.open=0;o.setOpen=k=>{o.open=k;d.rotation.y=1.32*k;inn.visible=k>.004;lin.emissiveIntensity=.42*Math.min(1,k*5)};o.setOpen(0);
 o.handle=()=>d.localToWorld(V(-w+.05,.64,.072));return o}
/* the steam knob he turns: it sits over the still one on the machine, with a white mark so you see it move */
export function steamKnob(){const o=new THREE.Group(),k=new THREE.Group();o.position.set(.895,1.35,.345);o.rotation.x=Math.PI/2-.25;o.add(k);const g=new THREE.CylinderGeometry(.0207,.0217,.0262,60,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),r=Math.hypot(p.getX(i),p.getZ(i));if(r>.01){const q=1+.055*Math.cos(a*10);p.setX(i,p.getX(i)*q);p.setZ(i,p.getZ(i)*q)}}g.computeVertexNormals();mesh(g,mat.black,null,k);cyl(.0132,.0132,.0034,mat.chrome,[0,.0142,0],k,{},28);cyl(.0110,.0110,.0010,M({color:0xb5202a,roughness:.3}),[0,.0164,0],k,{},24);box(.0026,.0012,.0085,mat.paper,[0,.0170,-.0055],k,.0004,{cast:false});
 o.knob=k;o.turn=0;o.setTurn=t=>{o.turn=t;k.rotation.y=-.2+1.35*t};o.setTurn(0);return o}
/* ---- milk in the pitcher: big bubbles while it steams, wet paint once it is swirled ---- */
export function milkInside(jug){const s=new THREE.Group();jug.add(s);s.rotation.order='YXZ';
 const silk=canvas(256,256,(g,w)=>{g.fillStyle='#fbf6ea';g.fillRect(0,0,w,w);g.filter='blur(3px)';for(let i=0;i<26;i++){g.strokeStyle=i%2?'rgba(190,166,126,.5)':'rgba(255,255,255,.8)';g.lineWidth=2+i%4*2;g.beginPath();for(let a=0;a<4.4;a+=.15){const r=8+i*4.4+a*9,b=a+i*2.4;g.lineTo(128+Math.cos(b)*r,128+Math.sin(b)*r)}g.stroke()}});
 const froth=canvas(256,256,(g,w)=>{g.fillStyle='#fffdf6';g.fillRect(0,0,w,w);for(let i=0;i<900;i++){const x=Math.random()*w,y=Math.random()*w,r=1.5+Math.pow(Math.random(),3)*11;g.fillStyle='rgba(220,204,172,.6)';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle='rgba(138,116,82,.8)';g.lineWidth=1.2;g.stroke();g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.arc(x-r*.3,y-r*.35,r*.34,0,7);g.fill()}});
 const flat=(m,y)=>mesh(new THREE.CircleGeometry(1,40),m,[0,y,0],s,{r:[-Math.PI/2,0,0],cast:false});
 const a=flat(M({map:silk,roughness:.3,clearcoat:.5,clearcoatRoughness:.08}),0),b=flat(M({map:froth,bumpMap:froth,bumpScale:1.2,roughness:.6,transparent:true,opacity:0,depthWrite:false}),.0006);
 jug.fill=0;jug.setFill=f=>{jug.fill=f;s.visible=f>.02;const y=.006+f*.070;s.position.y=y;const r=y<.03?.040:.040-(y-.03)*.12;a.scale.set(r,r,1);b.scale.set(r,r,1);jug.level=y};
 /* bubbles 0..1, turn in radians, and how far the milk leans against the wall */
 jug.setMilk=(bub,turn=0,rx=0,rz=0)=>{b.material.opacity=bub;b.visible=bub>.01;a.rotation.z=b.rotation.z=turn;a.material.roughness=.12+.3*bub;s.rotation.x=rx;s.rotation.z=rz};jug.setFill(0);jug.setMilk(0)}
/* the white coming up through the coffee: one disc for each drink, faded in while he pours */
export function milkTops(){const o={};for(const k of['cappuccino','macchiato']){const m=TOPS[k].clone();m.transparent=true;m.depthWrite=false;if(k==='cappuccino')m.alphaMap=canvas(128,128,(g,w)=>{const q=g.createRadialGradient(64,64,48,64,64,63);q.addColorStop(0,'#fff');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,w,w)},false);o[k]=mesh(k==='cappuccino'?cloud:new THREE.CircleGeometry(1,72),m,null,null,{r:[-Math.PI/2,0,0],cast:false});o[k].visible=false}
 o.show=(k,cup,a)=>{const t=o[k];t.visible=a>.01&&a<1;if(a>=1){cup.setTop(k);return}if(!t.visible)return;const d=cup.surface;/* the cappuccino's white opens from the middle and pushes the coffee out to the rim */const cap=k==='cappuccino';t.material.opacity=cap?Math.min(1,a*3.5):a;t.scale.setScalar(d.scale.x*(cap?.22+.78*a:.55+.45*a));if(cap)t.scale.z=a;t.position.copy(cup.position).y+=cup.level+.0004};return o}
