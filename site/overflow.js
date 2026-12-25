/* water that runs over: a skin over the rim and down the glass, a puddle on the drip tray, then the counter, drops off the front edge */
import {THREE,V,M,mesh} from './lib.js';
const {clamp,lerp}=THREE.MathUtils,TAU=Math.PI*2;
/* the drip tray and the steel counter under it, as built in room.js */
const TRAY={y:.9625,x0:-1.128,x1:-.832,z0:1.232,z1:1.388},STEEL={y:.9505,x0:-2.2,x1:2.6,z0:1.242,z1:1.598};
/* skin of the glass from the middle of the water, over the rim, to the foot: radius, height */
const SKIN=[[0,.0790],[.012,.0790],[.022,.0789],[.0285,.0787],[.0312,.0783],[.0326,.0770],[.0326,.0745],[.0313,.064],[.0303,.054],[.0293,.044],[.0282,.034],[.0271,.025],[.0261,.016],[.0252,.008],[.0246,.001]],TOPS=4;
const grid=(rows,cols)=>{const g=new THREE.BufferGeometry(),n=rows*(cols+1),ix=[];for(let i=0;i<rows-1;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;ix.push(a,b,a+1,b,b+1,a+1)}g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*4).fill(1),4));g.setIndex(ix);return g};
const done=(g,rows,cols)=>{g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<rows;i++){const a=i*(cols+1),b=a+cols;n.setXYZ(a,n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b));n.setXYZ(b,n.getX(a),n.getY(a),n.getZ(a))}g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=n.needsUpdate=true};
export function overflow(scene){
 const wet=(o,c=0x333a3c,e=5)=>M({color:c,roughness:.03,transparent:true,opacity:o,envMapIntensity:e,vertexColors:true,depthWrite:false});
 const put=(g,m,k)=>{const q=mesh(g,m,null,scene,{cast:false});q.renderOrder=k;q.visible=false;q.frustumCulled=false;return q};
 const C=40,R=SKIN.length*2-1,skin=put(grid(R,C),wet(.72,0xa9bfc6,3.6),2),PR=14,PC=48,tray=put(grid(PR,PC),wet(.55),1),steel=put(grid(PR,PC),wet(.42),1);
 const N=48,drops=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),M({color:0xe4f2f6,roughness:.03,transparent:true,opacity:.7,envMapIntensity:2.4}),N);drops.frustumCulled=false;drops.visible=false;scene.add(drops);
 const D=[...Array(N)].map(()=>({on:false,p:V(0,0,0),v:V(0,0,0),r:0,floor:0})),m4=new THREE.Matrix4(),q0=new THREE.Quaternion(),sc=V(1,1,1);let next=0,due=0;
 const o={spilt:0,flow:0,glass:null,t:0,at:V(0,0,0)};
 const drip=(x,y,z,vx,vy,vz,r,floor)=>{const d=D[next++%N];d.on=true;d.p.set(x,y,z);d.v.set(vx,vy,vz);d.r=r;d.floor=floor};
 /* how far the first water has run down the glass, 0 at the rim, 1 at the foot; it breaks into fingers */
 function drawSkin(){const p=skin.geometry.attributes.position,c=skin.geometry.attributes.color,t=o.t,front=o.spilt*2.6;for(let i=0;i<R;i++){const k=i/2|0,f=i%2/2,a=SKIN[k],b=SKIN[Math.min(k+1,SKIN.length-1)],r=lerp(a[0],b[0],f),y=lerp(a[1],b[1],f),down=clamp((i/2-TOPS)/(SKIN.length-1-TOPS),0,1);
   for(let j=0;j<=C;j++){const h=j/C*TAU,finger=.5+.25*Math.sin(h*3+1.3)+.15*Math.sin(h*7+4)+.1*Math.sin(h*11),run=.5+.5*Math.sin(h*9+Math.sin(down*7-t*9)*1.1)*Math.sin(down*16-t*23+h*2),n=i*(C+1)+j;let thick=0,al=1;
    if(down>0){const seen=clamp((front-down-finger*.55)*7,0,1),stay=lerp(clamp((finger-.55)*2,0,.35),1,o.flow);al=seen*stay*(.45+.55*run);thick=(.0004+.0011*run)*seen*stay}else y===SKIN[0][1]||(al=.8);
    const lift=down>0?0:Math.sin(r*620-t*24)*.0005*o.flow-.0055*(1-Math.min(1,o.spilt*6))*(1-clamp(i/2/TOPS,0,1)),rr=r+thick;p.setXYZ(n,Math.sin(h)*rr,y+lift,Math.cos(h)*rr);c.setW(n,al)}}
  done(skin.geometry,R,C)}
 function drawPool(m,r,h,b){m.visible=r>.004;if(!m.visible)return;const p=m.geometry.attributes.position,c=m.geometry.attributes.color,t=o.t;for(let i=0;i<PR;i++){const f=1-Math.pow(1-i/(PR-1),1.7);for(let j=0;j<=PC;j++){const a=j/PC*TAU,R=r*f*(1+.10*Math.sin(a*3+1)+.07*Math.sin(a*5+2.4)+.035*Math.sin(a*9)),n=i*(PC+1)+j,rip=(Math.sin(R*300-t*21)*.0006*o.flow+Math.sin(R*110+a*4)*.0002)*(1-f);
   p.setXYZ(n,clamp(o.at.x+Math.sin(a)*R,b.x0,b.x1),b.y+h*(1-Math.pow(f,3))+rip,clamp(o.at.z+Math.cos(a)*R,b.z0,b.z1));c.setW(n,i===PR-1?.25:1)}}done(m.geometry,PR,PC)}
 o.reset=()=>{o.spilt=o.flow=0;o.glass=null;due=0;for(const d of D)d.on=false;for(const m of[skin,tray,steel,drops])m.visible=false};
 o.start=g=>{o.reset();o.glass=g;o.at.copy(g.position)};
 /* on: the tap is open and the glass is already full to the brim */
 o.tick=(dt,on)=>{o.t+=dt;if(on)o.spilt+=dt;o.flow+=((on?1:0)-o.flow)*Math.min(1,dt*(on?9:2.2));if(!o.spilt)return;const s=o.spilt,g=o.glass;
  skin.visible=!!g?.parent;if(skin.visible){skin.position.copy(g.position);drawSkin()}
  const late=Math.max(0,s-.35);if(o.flow>.004){drawPool(tray,late?.030+.068*Math.sqrt(late):0,.0034,TRAY);drawPool(steel,s>2?.10+.075*Math.sqrt(s-2):0,.0030,STEEL)}
  due-=dt*o.flow;if(due<0&&o.flow>.12){due=.05;const a=Math.random()*TAU,k=.10+Math.random()*.16;drip(o.at.x+Math.sin(a)*.012,o.at.y+.080,o.at.z+Math.cos(a)*.012,Math.sin(a)*k,.35+Math.random()*.45,Math.cos(a)*k,.0009+Math.random()*.0009,TRAY.y);
   if(s>1.15)for(let i=0;i<2;i++)drip(o.at.x+(Math.random()-.5)*Math.min(.24,.05*s),TRAY.y-.004,TRAY.z0-.004,0,-.05,-.06-Math.random()*.05,.0016+Math.random()*.0014,0)}
  let any=false;D.forEach((d,i)=>{if(d.on){d.v.y-=9.8*dt;d.p.addScaledVector(d.v,dt);if(d.p.y<d.floor)d.on=false}const l=d.on?d.r:0;any||=d.on;sc.set(l,l*(1+Math.min(2.5,Math.abs(d.v.y)*1.1)),l);m4.compose(d.p,q0,sc);drops.setMatrixAt(i,m4)});drops.visible=any;if(any)drops.instanceMatrix.needsUpdate=true};
 return o}
