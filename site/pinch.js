/* How a hand holds a small cup by its handle: the first finger goes through the ring, the thumb presses on top, the others are folded under it.
   pinch(person,'esp'|'cap') -> {q,f,n,at,hole} like person.fit(), seen from the cup with its handle along +x: at is the wrist, f where the fingers point, n where the palm looks, hole the middle of the ring.
   Right hand. Worked out once for each person and cup, then only remembered. */
import {THREE,V} from './lib.js';import {turn,wp} from './people.js';
/* hole: the middle of the ring. top: where the thumb lies. */
const RING={esp:{hole:[.0410,.0355],top:[.0445,.0590]},cap:{hole:[.0550,.0400],top:[.0590,.0665]}};
const YAW=.52,UPWARD=.20,CURL=[[.62,1.30,.55],[1.02,1.30,.75],[1.16,1.38,.80],[1.22,1.42,.80]];
const basis=(f,n)=>{const x=f.clone().normalize(),z=n.clone().addScaledVector(x,-n.dot(x)).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,V(0,0,0).crossVectors(z,x),z))};
export function pinch(p,kind){const done=p.pinches??={};if(done[kind])return done[kind];
 const B=p.bones,H=B.R_Hand,all=[0,1,2,3,4].flatMap(f=>['','1','2'].map(j=>B[`R_Finger${f}${j}`])),was=all.map(b=>b.quaternion.clone());for(const b of all)b.quaternion.copy(p.flat.get(b));H.updateMatrixWorld(true);
 const f=V(-Math.cos(YAW)*Math.cos(UPWARD),Math.sin(UPWARD),-Math.sin(YAW)*Math.cos(UPWARD)),n=V(-Math.sin(YAW),0,Math.cos(YAW)),R=RING[kind];
 const hw=wp(H),f0=wp(B.R_Finger2).sub(hw).normalize(),n0=wp(B.R_Finger1).sub(wp(B.R_Finger4)).cross(f0).normalize(),ax=f0.clone().cross(n0).normalize(),Q=basis(f,n).multiply(basis(f0,n0).invert());
 CURL.forEach((c,i)=>c.forEach((a,j)=>turn(B[`R_Finger${i+1}${['','1','2'][j]}`],new THREE.Quaternion().setFromAxisAngle(ax,a))));
 /* the wrist is where the middle joint of the first finger crosses the ring */
 const cross=wp(B.R_Finger11).lerp(wp(B.R_Finger12),.55).sub(hw).applyQuaternion(Q),at=V(R.hole[0],R.hole[1],0).sub(cross);
 const want=V(R.top[0],R.top[1],.002).sub(at).applyQuaternion(Q.clone().invert()).add(hw),J=['','1','2'].map(j=>B['R_Finger0'+j]);
 for(let c=0;c<16;c++)for(const[j,w]of[[1,.45],[0,.6],[2,.2]]){const b=wp(J[j]),t=wp(J[2]);t.add(t.clone().sub(wp(J[1])).multiplyScalar(.75));turn(J[j],new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(t.sub(b).normalize(),want.clone().sub(b).normalize()),w))}
 const q=all.map((b,i)=>{const shut=b.quaternion.clone();return[b,shut,shut.clone().slerp(p.flat.get(b),i<3?.5:i<6?.10:.22)]});all.forEach((b,i)=>b.quaternion.copy(was[i]));H.updateMatrixWorld(true);return done[kind]={q,f,n,at,hole:V(R.hole[0],R.hole[1],0)}}
