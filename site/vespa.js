/* The family's scooter: pressed-steel body, side cowls, bench seat. +z is forward, wheels stand on y=0. Merged by material: 8 things to draw */
import {THREE,V,M,canvas,mergeGeometries} from './lib.js';
const sm=THREE.MathUtils.smoothstep,mix=THREE.MathUtils.lerp,PI=Math.PI;
/* skin over a row of outlines. shut: each outline is a closed loop */
function loft(rows,shut=true,caps=false){const n=rows[0].length,pos=[],uv=[],ix=[];rows.forEach((r,i)=>r.forEach((p,j)=>{pos.push(...p);uv.push(j/(shut?n:n-1),i/(rows.length-1))}));
 for(let i=0;i<rows.length-1;i++)for(let j=0;j<(shut?n:n-1);j++){const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;ix.push(a,b,c,b,d,c)}
 if(caps)for(const[i,f]of[[0,1],[rows.length-1,0]]){const c=pos.length/3,m=rows[i].reduce((s,p)=>[s[0]+p[0]/n,s[1]+p[1]/n,s[2]+p[2]/n],[0,0,0]);pos.push(...m);uv.push(.5,i?1:0);for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;f?ix.push(c,b,a):ix.push(c,a,b)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
const oval=(n,cx,cy,a,b,z,e=2.6)=>Array.from({length:n},(_,k)=>{const t=k/n*2*PI,c=Math.cos(t),s=Math.sin(t);return[cx+a*Math.sign(c)*Math.abs(c)**(2/e),cy+b*Math.sign(s)*Math.abs(s)**(2/e),z]});
const pipe=(pts,r,seg=30,rs=6,shut=false)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),shut),seg,r,rs,shut);
const at=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{if(s!==1)g.scale(...[].concat(s,s,s).slice(0,3));if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);g.translate(x,y,z);return g};
const turned=(pts,seg=36)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),seg);
export const HOLD={grip:(s)=>[s*.315,1.035,.345],bar:(s)=>[s*.135,1.045,.375],seat:.815,floor:.292};
export function vespa(){
 const mats={paint:M({name:'paint',color:0x2b6169,roughness:.22,metalness:.12,clearcoat:1,clearcoatRoughness:.04,side:THREE.DoubleSide}),chrome:M({name:'chrome',color:0xe2e5e8,metalness:1,roughness:.12}),steel:M({name:'steel',color:0x9ea3a6,metalness:.9,roughness:.42}),dark:M({name:'dark',color:0x17181a,roughness:.62}),
  seat:M({name:'seat',color:0x2c1a11,roughness:.52,specularIntensity:.6}),cream:M({name:'cream',color:0xd9cfb6,roughness:.55}),red:M({name:'red',color:0xa30d12,roughness:.12,emissive:0x3a0305})};
 const B={},add=(m,...g)=>{(B[m]??=[]).push(...g)};
 /* ---- body under the seat */
 const hw=z=>mix(.105,.158,sm(-z,-.02,.30))*(1-.55*sm(-z,.72,1.03)),top=z=>.742-.012*sm(-z,.55,.80)-.125*sm(-z,.78,1.03)**1.6,bot=z=>.31+.13*sm(-z,.10,.40)+.07*sm(-z,.55,1.03);
 {const R=[];for(let i=0;i<=30;i++){const z=.03-1.06*i/30;R.push(oval(36,0,(top(z)+bot(z))/2,hw(z),(top(z)-bot(z))/2,z,3.2))}add('paint',loft(R,true,true))}
 /* ---- the two round cowls */
 for(const s of[-1,1]){const R=[];for(let i=0;i<=30;i++){const u=-1+2*i/30,z=-.575-.375*u,f=Math.max(.02,(1-Math.abs(u)**2.7))**.5,w=f*(1-.12*sm(u,.1,1));R.push(oval(32,s*.125,.535+.022*u,.142*w,.166*f*(1-.10*sm(u,0,1)),z,2.35))}add('paint',loft(R));
  /* breathing slots, and a bright strip along the widest line */
  const cx=(z)=>{const u=(-.575-z)/.375,f=Math.max(.02,(1-Math.abs(u)**2.7))**.5;return .125+.142*f*(1-.12*sm(u,.1,1))};
  for(let i=0;i<7;i++){const z=-.50-.030*i,x=cx(z)-.0135;const g=new THREE.CapsuleGeometry(.0052,.052,4,8);at(g,0,0,0,.30,0,0);at(g,s*(x+.0015),.612,z);add('dark',g);const l=new THREE.CapsuleGeometry(.0040,.050,4,8);at(l,0,0,0,.30,0,0);at(l,s*(x+.0045),.612,z+.0085);add('paint',l)}
  add('chrome',pipe(Array.from({length:14},(_,i)=>{const z=-.27-.60*i/13;return[s*(cx(z)+.0015),.528+.022*(-.575-z)/.375,z]}),.0042,40,6));
  /* foot rest for whoever sits behind */
  add('steel',pipe([[s*.10,.33,-.42],[s*.20,.325,-.42]],.009,4,6));add('dark',at(new THREE.CapsuleGeometry(.0165,.085,4,12),s*.255,.325,-.42,0,0,PI/2))}
 /* ---- floor, with its four rubber runners */
 {const R=[];for(let i=0;i<=12;i++){const z=-.03+.50*i/12;R.push(oval(24,0,.270+.012*sm(z,.36,.47),.182-.012*sm(z,.3,.47),.020,z,5))}add('paint',loft(R,true,true));for(const x of[-.135,-.075,.075,.135]){const g=new THREE.CapsuleGeometry(.0105,.33,4,8);at(g,0,0,0,PI/2,0,0,1);g.scale(1,.62,1);at(g,x,.2905,.195);add('dark',g);for(const e of[-1,1])add('chrome',at(new THREE.SphereGeometry(.0115,10,8),x,.2905,.195+e*.176,0,0,0,[1,.7,1.3]))}for(const s of[-1,1])add('chrome',pipe([[s*.150,.272,-.03],[s*.183,.272,.03],[s*.184,.272,.25],[s*.174,.280,.45]],.0065,24,6))}
 /* ---- leg shield: one bent sheet with a chrome edge */
 const yv=v=>.272+.735*v,zv=v=>.455+.055*Math.sin(Math.min(1,v/.42)*PI/2)-.125*sm(v,.18,1.05),wv=v=>v>.80?.222*Math.sqrt(Math.max(0,1-((v-.80)/.2)**2.3))*.86+.031:mix(.172,.222,sm(v,0,.34));
 const sh=(u,v,o)=>[u*wv(v),yv(v),zv(v)-.075*(u*u)*(wv(v)/.222)**2+o];
 {for(const o of[0,-.011]){const R=[];for(let i=0;i<=36;i++)R.push(Array.from({length:21},(_,j)=>sh(-1+j/10,i/36,o)));add('paint',loft(R,false))}
  const e=[];for(let i=0;i<=20;i++)e.push(sh(-1,i/20,-.0055));for(let i=1;i<6;i++)e.push(sh(-1+i/3,1,-.0055));for(let i=20;i>=0;i--)e.push(sh(1,i/20,-.0055));add('chrome',pipe(e,.0085,84,6));
  /* the raised rib down the front, with the horn behind its grille */
  const R=[];for(let i=0;i<=24;i++){const v=.10+.88*i/24,f=Math.sin(Math.min(1,(i+.4)/7)*PI/2)*Math.sin(Math.min(1,(24.4-i)/4)*PI/2),c=sh(0,v,0),w=.030+.026*Math.exp(-(((v-.70)/.13)**2));R.push(Array.from({length:15},(_,j)=>{const a=PI*j/14;return[Math.cos(a)*w,c[1],c[2]-.008+Math.sin(a)*.044*f]}))}add('paint',loft(R,false));
  const c=sh(0,.70,.037);add('chrome',at(new THREE.TorusGeometry(.036,.0045,8,30),c[0],c[1],c[2],-.17));add('dark',at(new THREE.CircleGeometry(.035,24),c[0],c[1],c[2]+.001,-.17));for(let i=-2;i<=2;i++)add('chrome',at(new THREE.BoxGeometry(2*Math.sqrt(.035**2-(i*.012)**2),.0035,.004),0,c[1]+i*.012,c[2]+.003+i*.002));
  /* small box for gloves, inside */
  {const R=[];for(let i=0;i<=8;i++){const y=.62+.20*i/8;R.push(Array.from({length:24},(_,k)=>{const t=k/24*2*PI,c=Math.cos(t),q=Math.sin(t);return[.135*Math.sign(c)*Math.abs(c)**.45,y,.395-.10*(y-.62)+.055*Math.sign(q)*Math.abs(q)**.45]}))}add('paint',loft(R,true,true))}
  /* turn lights at the corners */
  for(const s of[-1,1]){const p=sh(s*.80,.80,.006);add('chrome',at(new THREE.SphereGeometry(.024,16,10),...p,0,0,0,[1,.72,.55]))}}
 /* ---- wheels */
 const tread=canvas(512,64,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.strokeStyle='#000';c.lineWidth=3;for(let x=0;x<w;x+=16){c.beginPath();c.moveTo(x,24);c.lineTo(x+9,2);c.moveTo(x+8,40);c.lineTo(x+17,62);c.stroke()}c.lineWidth=2.5;for(const y of[26,38]){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}},false);tread.wrapS=THREE.RepeatWrapping;tread.repeat.set(2,1);
 mats.tyre=M({name:'tyre',color:0x1b1b1c,roughness:.88,bumpMap:tread,bumpScale:1.6});
 const wheel=(z)=>{const T=[];for(let k=0;k<=18;k++){const a=-PI*.80+PI*1.60*k/18;T.push([.1690+.0460*Math.cos(a),.0465*Math.sin(a)])}const w=[];w.push(['tyre',turned(T,40)]);
  w.push(['cream',turned([[.142,-.036],[.146,-.032],[.134,-.026],[.128,-.010],[.112,-.004],[.098,-.016],[.060,-.024],[.046,-.024]],48)],['cream',turned([[.142,.036],[.146,.032],[.134,.026],[.128,.010],[.112,.004],[.098,.016],[.060,.024],[.046,.024]],48)]);
  for(const s of[-1,1]){w.push(['chrome',at(turned([[.0001,s*.046],[.016,s*.045],[.026,s*.040],[.030,s*.030],[.031,s*.022]],28))]);for(let i=0;i<5;i++){const a=i*1.2566;w.push(['steel',at(new THREE.CylinderGeometry(.0068,.0068,.012,6),Math.cos(a)*.052,s*.028,Math.sin(a)*.052)])}for(let i=0;i<8;i++){const a=i*.7854;w.push(['dark',at(new THREE.CylinderGeometry(.0115,.0115,.003,14),Math.cos(a)*.088,s*.0205,Math.sin(a)*.088,0,0,0,[1,1,1])])}}
  for(const[m,g]of w){g.rotateZ(PI/2);g.translate(0,.215,z);add(m,g)}};wheel(.655);wheel(-.60);
 mats.cream.side=THREE.DoubleSide;
 /* ---- front mudguard: a teardrop over the wheel */
 {const R=[];for(let i=0;i<=34;i++){const t=i/34,a=mix(-.42,PI+.18,t),e=Math.sin(Math.min(1,(t+.02)/.20)*PI/2)**.7*Math.sin(Math.min(1,(1.03-t)/.26)*PI/2)**.7;R.push(Array.from({length:19},(_,j)=>{const b=-1+j/9,k=Math.abs(b),r=.247+.030*Math.sin(t*PI)-(.075+.05*Math.sin(t*PI))*k**2.6*e-.010*(1-e),x=.082*Math.sin(b*PI/2)*mix(.45,1,e);return[x,.215+r*Math.sin(a),.655+r*Math.cos(a)*(1+.05*Math.sin(t*PI))]}))}add('paint',loft(R,false));add('chrome',pipe(Array.from({length:12},(_,i)=>{const a=mix(.55,2.0,i/11),r=.283+.004*Math.sin(i/11*PI);return[0,.215+r*Math.sin(a),.655+r*Math.cos(a)*1.05]}),.0055,30,8))}
 /* fork and brake drum */
 add('steel',pipe([[0,.52,.53],[.045,.45,.555],[.078,.36,.585],[.080,.25,.60],[.078,.215,.655]],.0165,30,12),at(turned([[.0001,-.030],[.058,-.030],[.062,-.022],[.062,.018],[.030,.030],[.0001,.030]],32),.046,.215,.655,0,0,PI/2));add('dark',at(new THREE.CylinderGeometry(.019,.019,.15,14),.082,.33,.625,.18));
 /* ---- handlebar, headlight, clock */
 {const R=[];for(let i=0;i<=32;i++){const x=-.245+.49*i/32,k=Math.exp(-((x/.088)**2)),r=.0185+.043*k;R.push(Array.from({length:20},(_,j)=>{const t=j/20*2*PI;return[x,1.035+.012*k+Math.sin(t)*r*(1-.06*k),.385-.055*(Math.abs(x)/.245)**1.6+.018*k+Math.cos(t)*r*1.18]}))}add('paint',loft(R,true,true));
  add('paint',at(turned([[.048,-.07],[.058,-.03],[.063,.0],[.064,.030]],36),0,1.047,.445,PI/2));add('chrome',at(new THREE.TorusGeometry(.0625,.0062,10,44),0,1.047,.477));
  const ray=canvas(256,256,(c,w)=>{const g=c.createRadialGradient(128,140,6,128,128,128);g.addColorStop(0,'#fff');g.addColorStop(.18,'#dfe6ea');g.addColorStop(.6,'#8f9ca4');g.addColorStop(1,'#4b555c');c.fillStyle=g;c.fillRect(0,0,w,w);for(let x=0;x<w;x+=11){c.fillStyle='rgba(255,255,255,.28)';c.fillRect(x,0,4,w);c.fillStyle='rgba(20,30,40,.22)';c.fillRect(x+6,0,3,w)}});mats.lamp=M({name:'lamp',map:ray,roughness:.05,metalness:.25,emissive:0x20241f});
  {const g=new THREE.SphereGeometry(.105,28,12,0,PI*2,0,.62);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/.125,.5+p.getZ(i)/.125);g.rotateX(PI/2);g.translate(0,1.047,.477-.0855);add('lamp',g)}
  add('paint',at(new THREE.SphereGeometry(.068,20,10,0,PI*2,0,.75),0,1.070,.470,.9,0,0,[1,.42,.7]));
  const dial=canvas(256,256,(c)=>{c.fillStyle='#f1ecdc';c.fillRect(0,0,256,256);c.translate(128,128);c.fillStyle='#1d1d1d';c.font='600 26px Montserrat,sans-serif';c.textAlign='center';for(let i=0;i<=8;i++){const a=(-120+i*30)*PI/180;c.save();c.rotate(a);c.fillRect(-2,-112,4,18);c.restore();if(i%2===0)c.fillText(String(i*15),Math.sin(a)*76,-Math.cos(a)*76+9)}c.rotate(-120*PI/180);c.fillStyle='#c22';c.fillRect(-2.5,-84,5,92)});mats.dial=M({name:'dial',map:dial,roughness:.12});
  add('dial',at(new THREE.CircleGeometry(.034,30),0,1.1150,.3765,-PI/2-.42,0,0));add('chrome',at(new THREE.TorusGeometry(.035,.0042,8,32),0,1.1135,.377,PI/2-.42));
  for(const s of[-1,1]){const gx=(t)=>[s*mix(.235,.375,t),1.035,mix(.335,.312,t)];const G=[];for(let i=0;i<=30;i++){const t=i/30,p=gx(t),r=(.0158+.0020*(i%2))*(i<2||i>28?1.13:1);G.push(Array.from({length:14},(_,j)=>{const a=j/14*2*PI*s;return[p[0],p[1]+Math.sin(a)*r,p[2]+Math.cos(a)*r]}))}add('dark',loft(G,true,true),at(new THREE.SphereGeometry(.0175,14,10),s*.374,1.035,.312,0,0,0,[.5,1,1]));
   add('chrome',pipe([[s*.215,1.030,.365],[s*.245,1.028,.392],[s*.30,1.024,.388],[s*.368,1.020,.366]],.0048,20,6),at(new THREE.SphereGeometry(.0085,10,8),s*.370,1.020,.365));
   add('chrome',pipe([[s*.205,1.045,.360],[s*.225,1.10,.365],[s*.262,1.185,.352],[s*.282,1.232,.338]],.0042,20,6));
   const m=turned([[.0001,-.017],[.026,-.014],[.040,-.004],[.043,.004],[.0405,.007]],32);add('chrome',at(m,s*.288,1.262,.330,-PI/2+.06,-s*.20));const f=new THREE.CircleGeometry(.0405,32);mats.mirror??=M({name:'mirror',color:0xcdd6dc,metalness:1,roughness:.02});add('mirror',at(f,s*.288,1.262,.3225,0,PI-s*.20,0))}}
 /* ---- bench seat: soft sides, stitched across, cream piping */
 {const N=132,R=[],P=[[],[]];for(let i=0;i<=N;i++){const t=i/N,z=.045-1.07*t,e=Math.min(1,Math.sin(Math.min(1,(t+.006)/.05)*PI/2),Math.sin(Math.min(1,(1.006-t)/.06)*PI/2)),w=(.088+.045*sm(t,.02,.30)-.030*sm(t,.72,1))*mix(.72,1,e),hi=.804+.014*sm(t,.40,.62)-.010*sm(t,.86,1),lo=.735-.004*sm(t,.7,1),stitch=t>.07&&t<.93?Math.pow(Math.abs(Math.sin(t*PI*21)),.38)-1:0;
   R.push(Array.from({length:22},(_,k)=>{const a=k/22*2*PI,c=Math.cos(a),q=Math.sin(a),x=w*Math.sign(c)*Math.abs(c)**.62,h=(lo+hi)/2+(hi-lo)/2*Math.sign(q)*Math.abs(q)**.62*mix(.5,1,e);return[x,h+(q>.15?stitch*.0048*Math.min(1,(1-Math.abs(x)/w)*5):0),z]}));if(i%4===0)[1,-1].forEach((s,o)=>P[o].push([s*w*.965,mix(lo,hi,.80),z]))}
  add('seat',loft(R,true,true));add('cream',pipe([...P[0],...P[1].reverse()],.0042,90,5,true));add('chrome',pipe([...P[0],...P[1]].map(([x,y,z])=>[x*1.0,.741-.004*sm(-z,.6,1),z]),.0055,90,5,true));
  /* strap across the middle */
  add('dark',pipe([[-.140,.765,-.50],[-.128,.812,-.50],[-.07,.826,-.50],[0,.828,-.50],[.07,.826,-.50],[.128,.812,-.50],[.140,.765,-.50]],.008,30,6))}
 /* ---- back light, number plate, silencer, stand */
 {const g=new THREE.SphereGeometry(.05,24,14);add('chrome',at(g,0,.600,-1.008,0,0,0,[1.05,.62,.40]));add('red',at(new THREE.SphereGeometry(.05,24,14),0,.600,-1.018,0,0,0,[.90,.50,.52]));
  const pl=canvas(256,256,(c)=>{c.fillStyle='#f4f4f0';c.fillRect(0,0,256,256);c.fillStyle='#1746a2';c.fillRect(0,0,256,30);c.fillStyle='#14161a';c.textAlign='center';c.font='600 92px Montserrat,sans-serif';c.fillText('NA',128,126);c.font='600 74px Montserrat,sans-serif';c.fillText('50926',128,214)});mats.plate=M({name:'plate',map:pl,roughness:.35});add('plate',at(new THREE.PlaneGeometry(.125,.125),0,.478,-1.040,.20,PI));add('dark',at(new THREE.BoxGeometry(.135,.135,.004),0,.478,-1.036,-.20));
  add('dark',pipe([[0,.62,-.98],[0,.55,-1.035],[0,.42,-1.03]],.012,10,6));
  const R=[];for(let i=0;i<=16;i++){const t=i/16,f=Math.sin(Math.min(1,(t+.01)/.14)*PI/2)*Math.sin(Math.min(1,(1.01-t)/.14)*PI/2);R.push(oval(20,-.150,.205,.050*f,.062*f,-.36-.34*t,2.5))}add('steel',loft(R));add('steel',pipe([[-.03,.27,-.10],[-.10,.20,-.18],[-.14,.19,-.32],[-.150,.205,-.40]],.014,20,10),pipe([[-.150,.19,-.68],[-.152,.185,-.76],[-.165,.178,-.79]],.012,10,10));
  /* engine block beside the wheel */
  add('steel',at(new THREE.BoxGeometry(.075,.13,.24),.075,.27,-.50),at(turned([[.0001,-.03],[.075,-.03],[.082,-.018],[.082,.02],[.05,.032],[.0001,.032]],30),.075,.215,-.60,0,0,PI/2));for(let i=0;i<6;i++)add('dark',at(new THREE.BoxGeometry(.085,.006,.17),.080,.29+.013*i,-.42));
  add('steel',pipe([[-.115,.25,-.24],[-.13,.18,-.34],[-.135,.135,-.46]],.010,12,6),pipe([[.115,.25,-.24],[.13,.18,-.34],[.135,.135,-.46]],.010,12,6));add('dark',pipe([[.02,1.0,.41],[.09,.93,.47],[.10,.80,.44]],.004,16,6))}
 const o=new THREE.Group();o.name='scooter';for(const k in B){const g=mergeGeometries(B[k].map(q=>{if(!q.index){q.setIndex([...Array(q.attributes.position.count).keys()])}q.clearGroups();for(const a in q.attributes)if(!['position','normal','uv'].includes(a))q.deleteAttribute(a);return q}));const m=new THREE.Mesh(g,mats[k]);m.name=k;m.castShadow=!/chrome|dial|plate|lamp|mirror/.test(k);m.receiveShadow=true;o.add(m)}
 return o}
