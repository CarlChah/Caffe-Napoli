/* How his left hand carries a saucer: four fingers flat under it, each bent until it touches, the thumb on the rim.
   under(person,saucer) -> {q,f,n,at} like person.fit(), seen from the saucer when he looks along -z: at is the wrist, f where the fingers point, n where the palm looks.
   Worked out once for each person and size, then only remembered. */
import {THREE,V} from './lib.js';import {turn,wp} from './people.js';
/* the saucer from below: distance from the middle, height */
const SHAPE=[[0,0],[.026,0],[.032,.0022],[.044,.0068],[.057,.0125],[.0605,.0155],[.0620,.0175]];
const basis=(f,n)=>{const x=f.clone().normalize(),z=n.clone().addScaledVector(x,-n.dot(x)).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,V(0,0,0).crossVectors(z,x),z))};
export function under(p,s){const kx=s.scale.x,ky=s.scale.y,key='u'+kx,done=p.unders??={};if(done[key])return done[key];
 const B=p.bones,H=B.L_Hand,all=[0,1,2,3,4].flatMap(f=>['','1','2'].map(j=>B[`L_Finger${f}${j}`])),was=all.map(b=>b.quaternion.clone());for(const b of all)b.quaternion.copy(p.flat.get(b));H.updateMatrixWorld(true);
 const f=V(.42,-.30,-1).normalize(),n=V(0,1,0),hw=wp(H),f0=wp(B.L_Finger2).sub(hw).normalize(),n0=f0.clone().cross(wp(B.L_Finger1).sub(wp(B.L_Finger4))).normalize(),ax=f0.clone().cross(n0).normalize(),Q=basis(f,n).multiply(basis(f0,n0).invert());
 const low=r=>{r/=kx;for(let i=1;i<SHAPE.length;i++)if(r<=SHAPE[i][0])return ky*THREE.MathUtils.mapLinear(r,SHAPE[i-1][0],SHAPE[i][0],SHAPE[i-1][1],SHAPE[i][1]);return 1};
 /* the knuckles stand just outside the rim, a finger's thickness under it */
 const flat=V(f.x,0,f.z).normalize(),side=V(-flat.z,0,flat.x),mid=wp(B.L_Finger2).lerp(wp(B.L_Finger3),.5).sub(hw).applyQuaternion(Q),at=flat.clone().multiplyScalar(-.060*kx).addScaledVector(side,-.004).setY(.0125*ky-.0145).sub(mid);
 const loc=v=>v.clone().sub(hw).applyQuaternion(Q).add(at),TH=[.0105,.0105,.0110];
 const chain=i=>{const P=['','1','2'].map(j=>wp(B[`L_Finger${i}${j}`]));P.push(P[2].clone().add(P[2].clone().sub(P[1]).multiplyScalar(.85)));return P.map(loc)};
 const free=(i,from)=>{const P=chain(i);let m=1;for(let j=from;j<3;j++)for(let t=.1;t<=1;t+=.15){const q=P[j].clone().lerp(P[j+1],t);m=Math.min(m,low(Math.hypot(q.x,q.z))-q.y-TH[j])}return m};
 for(const i of[1,2,3,4])for(const j of[0,1,2]){const b=B[`L_Finger${i}${['','1','2'][j]}`],q0=b.quaternion.clone();let best=null;for(let a=[-.45,-.30,-.25][j];a<=[.5,.6,.45][j];a+=.03){b.quaternion.copy(q0);b.updateMatrixWorld(true);turn(b,new THREE.Quaternion().setFromAxisAngle(ax,a));if(best===null||free(i,j)>=0)best=b.quaternion.clone()}b.quaternion.copy(best);b.updateMatrixWorld(true)}
 const want=flat.clone().multiplyScalar(-.047*kx).addScaledVector(side,-.024*kx).setY(.0165*ky+.0085).sub(at).applyQuaternion(Q.clone().invert()).add(hw),J=['','1','2'].map(j=>B['L_Finger0'+j]);
 for(let c=0;c<16;c++)for(const[j,w]of[[1,.45],[0,.6],[2,.2]]){const b=wp(J[j]),t=wp(J[2]);t.add(t.clone().sub(wp(J[1])).multiplyScalar(.85));turn(J[j],new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(t.sub(b).normalize(),want.clone().sub(b).normalize()),w))}
 const gap=[1,2,3,4].map(i=>+(free(i,0)*1000).toFixed(1)),ft=[1,2,3,4].map(i=>{const e=chain(i)[3];return[Math.hypot(e.x,e.z),e.y].map(v=>Math.round(v*1000)).join('/')});
 const q=all.map((b,i)=>{const shut=b.quaternion.clone();return[b,shut,i<3?shut.clone().slerp(p.flat.get(b),.6):shut]});all.forEach((b,i)=>b.quaternion.copy(was[i]));H.updateMatrixWorld(true);return done[key]={q,f,n,at,gap,ft}}
