/* An arm that moves like a real one. people.js puts the wrist where the work is; here the whole arm shares the way there:
   the shoulder comes forward for things far away, the elbow only bends like a hinge and swings out or in to spare the wrist,
   the forearm turns over along its length, and the wrist itself stays inside what a wrist can do.
   natural(p) switches it on for one person. Angles are in radians and the same for both arms:
   twist + turns the palm down, bend + closes the hand towards the palm, side + leans it towards the thumb. */
import {THREE} from './lib.js';
import {wp,turn} from './people.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),{clamp,lerp}=THREE.MathUtils,near=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
/* what is comfortable, and where a wrist stops: twist, bend, side */
const EASY=[[-.8,.8],[-.55,.5],[-.30,.12]],STOP=[[-1.5,1.4],[-1.0,1.05],[-.62,.38]];
/* the elbow hangs a little out from the body, and may swing this far in and out */
const REST=.42,ELBOW=[-.25,1.45];
const GIVE=[.92,.78,.80];
const NEUTRAL=1.25; /* how the hand hangs beside the thigh, seen from the forearm */
const m4=new THREE.Matrix4(),q1=Q(),q2=Q(),q3=Q(),X=V(),Y=V(),Z=V(),t1=V(),t2=V();
const frame=(x,z,out)=>{Y.crossVectors(z,x);return out.setFromRotationMatrix(m4.makeBasis(x,Y,z))};
/* a wrist as three angles, and back */
const angles=(q,sg)=>{const t=2*Math.atan2(q.x,q.w),c=Math.cos(t/2),s=Math.sin(t/2);let w=c*q.w+s*q.x,y=c*q.y+s*q.z,z=c*q.z-s*q.y;if(w<0){w=-w;y=-y;z=-z}
 return[sg*Math.atan2(Math.sin(t+sg*NEUTRAL),Math.cos(t+sg*NEUTRAL)),2*Math.atan2(z,Math.hypot(w,y)),sg*2*Math.atan2(y,Math.hypot(w,z))]};
const wrist=(a,sg,out)=>{const z=Math.sin(a[1]/2),y=Math.sin(sg*a[2]/2);out.set(0,y,z,Math.sqrt(Math.max(0,1-y*y-z*z)));return out.premultiply(q3.setFromAxisAngle(X.set(1,0,0),sg*a[0]-sg*NEUTRAL))};
const strain=a=>{let c=0;for(let i=0;i<3;i++){const v=a[i],[lo,hi]=EASY[i],[l,h]=STOP[i],e=v<0?v/lo:v/hi,o=v<l?l-v:v>h?v-h:0;c+=e*e*.35+o*o*60}return c};
/* follow without a jerk, the same at any frame rate */
const ease=(s,k,to,T,dt)=>{const w=2/T,e=Math.exp(-w*dt),x=s[k]-to,v=s['v'+k]??0,m=(v+w*x)*dt;s['v'+k]=(v-w*m)*e;s[k]=to+(x+m)*e};

export function natural(p){const B=p.bones,arms={};
 for(const s of['L','R']){const U=B[s+'_UpperArm'],F=B[s+'_Forearm'],H=B[s+'_Hand'],C=B[s+'_Clavicle'],sg=s==='L'?1:-1;
  arms[s]={s,sg,U,F,H,C,psi:REST,phi:0,want:[REST,0],key:null,out:0,fingers:new Map(),twist:twistBones(p,s,F,H)}}
 let stoop=0;
 const side=V(),wq=Q();
 /* the two directions the elbow can go, for an arm that points along d: square to the arm on the side of the back (down when he reaches forward, forward when he reaches up), and outward */
 const swing=(d,sg,e1,e2)=>{e1.crossVectors(side,d).normalize();e2.crossVectors(d,e1).multiplyScalar(sg)};
 const S=V(),d=V(),e1=V(),e2=V(),pole=V(),el=V(),hinge=V(),u=V(),f=V(),fq=Q(),uq=Q();
 /* upper arm and forearm for a wrist at W: fills uq and fq (both in the room) */
 const place=(A,W,psi)=>{d.subVectors(W,S);let D=d.length();d.normalize();D=clamp(D,Math.abs(A.la-A.lb)+.02,(A.la+A.lb)*.997);swing(d,A.sg,e1,e2);pole.copy(e1).multiplyScalar(Math.cos(psi)).addScaledVector(e2,Math.sin(psi));
  const c=(A.la*A.la+D*D-A.lb*A.lb)/(2*A.la*D),n=Math.sqrt(Math.max(0,1-c*c));u.copy(d).multiplyScalar(c).addScaledVector(pole,n);el.copy(S).addScaledVector(u,A.la);f.copy(S).addScaledVector(d,D).sub(el).normalize();hinge.crossVectors(d,pole).normalize();frame(u,hinge,uq);frame(f,hinge,fq)};
 const rel=(A,q)=>angles(q1.copy(fq).invert().multiply(q),A.sg);
 /* the hand's own turn that makes its fingers point along f and its palm along n */
 const handFor=(A,G,out)=>{if(!A.k){const h=wp(A.H),f0=wp(B[A.s+'_Finger2']).sub(h).normalize(),k=wp(B[A.s+'_Finger1']).sub(wp(B[A.s+'_Finger4'])),n0=(A.sg<0?V().crossVectors(k,f0):V().crossVectors(f0,k)).normalize();n0.addScaledVector(f0,-n0.dot(f0)).normalize();A.k=frame(f0,n0,Q()).invert().multiply(A.H.getWorldQuaternion(Q()))}
  const x=G.f.clone().normalize(),z=G.n.clone();z.addScaledVector(x,-z.dot(x)).normalize();return frame(x,z,out).multiply(A.k)};
 const W=V(),hq=Q(),at=V(),gq=Q(),r=V();
 /* the hand turned by phi round the thing it holds */
 const about=(spin,phi)=>{if(!spin||!phi){W.copy(at);hq.copy(gq);return}q2.setFromAxisAngle(spin.axis,phi);W.copy(at).sub(spin.at).applyQuaternion(q2).add(spin.at);hq.copy(gq).premultiply(q2)};
 const shoulder=A=>wp(A.U);
 p.solve=(s,a,dt)=>{const A=arms[s],G=a.goal,sg=A.sg;p.getWorldQuaternion(wq);side.set(1,0,0).applyQuaternion(wq);
  if(!A.la){A.la=wp(A.U).distanceTo(wp(A.F));A.lb=wp(A.F).distanceTo(wp(A.H))}
  for(const b of[A.C,A.U,A.F,A.H])p.keep(b);
  at.copy(typeof G.at==='function'?G.at():G.at);
  /* the pose the movement gives, read before anything is changed */
  const W0=wp(A.H),h0=angles(A.H.quaternion,sg);S.copy(shoulder(A));
  /* letting go: the hand comes back from where it was, it does not run after the thing */
  const off=!a.to&&a.now;if(off)p.localToWorld(at.copy(a.now.at));
  /* the shoulder goes along when the thing is far, up to a hand's width; what is still missing he leans for */
  const reach=(A.la+A.lb)*.955,far=S.distanceTo(at)-reach;ease(A,'out',a.to?clamp(far/.17,0,.42):0,.22,dt);A.short=a.to?far:-1;
  if(A.out*a.w>.002){const c=wp(A.C),x=S.clone().sub(c).normalize(),y=at.clone().sub(c).normalize(),ang=x.angleTo(y);if(ang>.01){turn(A.C,q2.setFromAxisAngle(r.crossVectors(x,y).normalize(),Math.min(ang,A.out*a.w)));S.copy(shoulder(A))}}
  let h,psi;if(off){h=a.now.h;psi=a.now.psi;W.copy(at)}else{
  handFor(A,G,gq);const spin=G.spin?{axis:G.spin.axis(),at:G.spin.at(),lo:G.spin.lo,hi:G.spin.hi,aim:G.spin.aim}:null,stay=G.spin?.stay;if(stay)spin.lo=spin.hi=A.phi;
  /* find the elbow and the turn round the thing that are easiest on the wrist */
  const cost=(psi,phi)=>{about(spin,phi);place(A,W,psi);const e=psi-REST,v=rel(A,hq);return strain(v)+(spin?.aim===undefined?phi*phi*.12:(v[0]-spin.aim)**2)+e*e*(e<0?1.6:.55)+(psi-A.want[0])**2*.10+(phi-A.want[1])**2*.10};
  const fresh=A.goal!==G&&(G.key===undefined||A.key!==G.key);A.goal=G;A.key=G.key;
  let[bp,bf]=A.want;if(fresh){if(!stay)bf=0;A.want[1]=bf;let b=1e9;for(let i=0;i<7;i++)for(let j=spin&&!stay?-3:0;j<=(spin&&!stay?3:0);j++){const x=lerp(ELBOW[0],ELBOW[1],i/6),y=stay?A.phi:j<0?-spin.lo*j/3:j*(spin?.hi??0)/3,c=cost(x,y);if(c<b){b=c;bp=x;bf=y}}}
  bf=spin?clamp(bf,spin.lo,spin.hi):0;let b=cost(bp,bf);for(const h of[.28,.09,.03])for(let n=0;n<3;n++){let hit=false;for(const[i,j]of[[h,0],[-h,0],[0,h],[0,-h]]){if(j&&!spin)continue;const x=clamp(bp+i,...ELBOW),y=spin?clamp(bf+j,spin.lo,spin.hi):0,c=cost(x,y);if(c<b-1e-5){b=c;bp=x;bf=y;hit=true}}if(!hit)break}
  A.want=[bp,bf];
  if(fresh){A.phi=bf;A.psi=bp;A.vphi=A.vpsi=0}else{if(!stay)ease(A,'phi',bf,spin?.aim===undefined?.30:.14,dt);ease(A,'psi',bp,.26,dt)}
  about(spin,A.phi);place(A,W,A.psi);h=rel(A,hq);
  /* a hand that only touches gives way at the end of its range, round the point it touches */
  if(!G.grip)for(let n=0;n<3;n++){const c=h.map((v,i)=>{const x=clamp(v,STOP[i][0]*GIVE[i],STOP[i][1]*GIVE[i]);/* and it never snaps round */return fresh||!A.was?x:clamp(x,A.was[i]-11*dt,A.was[i]+11*dt)});if(!c.some((v,i)=>Math.abs(v-h[i])>.01)&&!n)break;wrist(c,sg,q2).premultiply(fq);t2.copy(G.f).normalize().multiplyScalar(G.palm??.085);const tip=t1.copy(at).add(t2);W.copy(t2).applyQuaternion(gq.clone().invert()).applyQuaternion(q2).negate().add(tip);place(A,W,A.psi);h=c}
  /* from where the hand was busy before */
  A.was=h;psi=A.psi;if(a.from){const from=p.localToWorld(a.from.at.clone());a.len||=clamp(.24+from.distanceTo(W)*.55,.24,.55);a.mix=Math.min(1,a.mix+dt/a.len);const k=a.mix**3*(a.mix*(6*a.mix-15)+10);W.lerpVectors(from,W,k);W.y+=Math.sin(Math.PI*k)*Math.min(.03,from.distanceTo(W)*.08);psi=lerp(a.from.psi,psi,k);h=h.map((v,i)=>lerp(a.from.h[i],v,k))}
  }
  if(!off)a.now={at:p.worldToLocal(W.clone()),h,psi,f:null,n:null,curl:G.curl??.5,thumb:G.thumb??.5};
  /* and from the hanging arm */
  const w=a.w;if(w<1){d.subVectors(W0,S).normalize();swing(d,sg,e1,e2);const x=wp(A.F).sub(S);const p0=Math.atan2(x.dot(e2),x.dot(e1));W.lerpVectors(W0,W,w);/* up past his own shoulder: in a bow in front of it */const bow=clamp((at.y-S.y+.12)/.3,0,1);if(w<.04||A.bow===undefined){A.bow=bow;A.vbow=0}else ease(A,'bow',bow,.18,dt);W.addScaledVector(t1.set(0,0,1).applyQuaternion(wq),1.1*w*(1-w)*A.bow);/* always the same way round */let dp=near(p0,psi);if(w>.04&&A.dp!==undefined)dp=A.dp+near(A.dp,dp);A.dp=dp;psi=p0+dp*w;h=h.map((v,i)=>lerp(h0[i],v,w))}
  place(A,W,psi);A.miss=Math.max(0,S.distanceTo(W)-(A.la+A.lb)*.997);A.C.getWorldQuaternion(q1);A.U.quaternion.copy(q1.invert()).multiply(uq);A.F.quaternion.copy(uq).invert().multiply(fq);wrist(h,sg,A.H.quaternion);A.U.updateMatrixWorld(true);A.h=h;A.at=W};
 /* fingers go over from one hold to the next instead of jumping */
 p.fingers=(s,a)=>{const m=arms[s].fingers,k=a.from?smooth(a.mix):1;for(const f of[0,1,2,3,4])for(const j of['','1','2']){const b=B[`${s}_Finger${f}${j}`];if(!b)continue;if(k<1&&a.from.fingers?.has(b))b.quaternion.copy(q1.copy(a.from.fingers.get(b)).slerp(b.quaternion,k));if(!m.has(b))m.set(b,Q());m.get(b).copy(b.quaternion)}if(a.to)a.now.fingers=new Map([...m].map(([b,q])=>[b,q.clone()]))};
 /* the skin and the sleeve turn over little by little between elbow and hand */
 p.sleeves=()=>{for(const s of['L','R']){const A=arms[s],t=angles(A.H.quaternion,A.sg)[0]-A.twist.t0;A.twist.bones.forEach((b,i)=>b.quaternion.setFromAxisAngle(X.set(1,0,0),A.sg*t*(i+1)/A.twist.bones.length))}};
 p.stoop=dt=>{const short=Math.max(...['L','R'].map(s=>p.arm[s].to?arms[s].short??-1:-1));stoop=clamp(stoop+clamp(short-.035,-.12,.12)*dt*16,0,.30);return stoop};
 /* how fast the hand may set off: a long way takes longer, like a real arm */
 p.pace=(s,a)=>{const G=a.goal;if(!G||!a.to)return 99;if(a.w<.01||!a.far)a.far=wp(B[s+'_Hand']).distanceTo(typeof G.at==='function'?G.at():G.at);return 8/a.far};
 /* a hand that is still free waits until the thing is near enough to reach out for */
 p.canReach=(s,a)=>{const A=arms[s],G=a.goal;if(a.w>.3||!A.la)return true;return wp(A.U).distanceTo(typeof G.at==='function'?G.at():G.at)<A.la+A.lb+.13};
 p.arms=arms;p.sleeves()}
const smooth=t=>t*t*(3-2*t);
/* three helpers along the forearm, each turned a third further: the points of the body between elbow and wrist follow the two nearest */
function twistBones(p,s,F,H){const N=3,len=H.position.x,bones=[];for(let i=0;i<N;i++){const b=new THREE.Bone();b.name=`${s}_Turn${i}`;F.add(b);bones.push(b)}let t0=0;const done=new Set();
 p.model.traverse(n=>{if(!n.isSkinnedMesh||n.skeleton.bones.includes(bones[0]))return;const sk=n.skeleton,fi=sk.bones.indexOf(F),hi=sk.bones.indexOf(H);if(fi<0)return;const base=sk.bones.length;
  if(hi>=0)t0=angles(Q().setFromRotationMatrix(m4.multiplyMatrices(sk.boneInverses[fi],sk.boneInverses[hi].clone().invert())),s==='L'?1:-1)[0];
  if(!done.has(n.geometry)){done.add(n.geometry);const g=n.geometry,pos=g.attributes.position,I=g.attributes.skinIndex,W=g.attributes.skinWeight,v=V(),ni=new Uint16Array(I.count*4),nw=new Float32Array(I.count*4);
   for(let i=0;i<I.count;i++){let l=[];for(let k=0;k<4;k++){const w=W.getComponent(i,k);if(w>0)l.push([I.getComponent(i,k),w])}const e=l.findIndex(x=>x[0]===fi);
    if(e>=0){const w=l[e][1];v.fromBufferAttribute(pos,i).applyMatrix4(n.bindMatrix).applyMatrix4(sk.boneInverses[fi]);const t=clamp((v.x/len-.12)/.80,0,1)*N,a=Math.min(N-1,Math.floor(t)),u=t-a;l.splice(e,1,[a?base+a-1:fi,w*(1-u)],[base+a,w*u]);l=l.filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]).slice(0,4);const sum=l.reduce((q,x)=>q+x[1],0);l.forEach(x=>x[1]/=sum)}
    l.forEach(([b,w],k)=>{ni[i*4+k]=b;nw[i*4+k]=w})}
   g.setAttribute('skinIndex',new THREE.BufferAttribute(ni,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(nw,4))}
  n.bind(new THREE.Skeleton([...sk.bones,...bones],[...sk.boneInverses,...bones.map(()=>sk.boneInverses[fi].clone())]),n.bindMatrix)});
 return{bones,t0}}
