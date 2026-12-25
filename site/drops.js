/* drops of water that come off a wet cup. One set of little balls, only drawn while some of them are in the air */
import {THREE,V,M} from './lib.js';
const N=48,DOWN=V(0,-1,0);
export function drops(scene){const m=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,5),M({color:0xe2eef2,roughness:.06}),N),l=[],k=new THREE.Matrix4(),q=new THREE.Quaternion(),s=V(1,1,1),d=V(0,0,0);m.frustumCulled=false;m.castShadow=false;m.visible=false;scene.add(m);
 return{get n(){return l.length},clear(){l.length=0;m.visible=false},
  /* p where, v how fast (metres a second), floor(p): the height where it is gone, for the place it is over */
  add(p,v,floor){if(l.length<N)l.push({p:p.clone(),v:v.clone(),floor,r:.0015+Math.random()*.0016})},
  tick(dt){for(let i=l.length;i--;){const o=l[i];o.v.y-=9.8*dt;o.p.addScaledVector(o.v,dt);if(o.p.y<o.floor(o.p))l.splice(i,1)}
   m.visible=l.length>0;m.count=l.length;l.forEach((o,i)=>{const w=o.v.length();q.setFromUnitVectors(DOWN,d.copy(o.v).divideScalar(w||1));s.set(o.r,o.r*(1+Math.min(2.2,w*1.1)),o.r);m.setMatrixAt(i,k.compose(o.p,q,s))});if(m.visible)m.instanceMatrix.needsUpdate=true}}}
