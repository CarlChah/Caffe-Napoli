import {THREE,V,M,R,canvas,noise,mat,mesh,box,cyl,lathe,latheHard,tube,extrude,smudge} from './lib.js';
import {cup,saucerStack} from './cup.js';
const brass=M({color:0xb08a3c,metalness:.98,roughness:.24}),panel=M({color:0x74777a,metalness:.95,roughness:.85,roughnessMap:smudge});panel.userData.metres=.5;
/* a slotted screw head, facing +z */
const screw=(x,y,z,o,r=.0042,a=.6)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.z=a;o.add(g);mesh(lathe([[0,.0022],[r*.7,.0019],[r,.0006],[r,0]],14,2),mat.chrome,null,g,{r:[Math.PI/2,0,0],cast:false});box(r*1.5,r*.22,.0004,mat.black,[0,0,.0021],g,.0001,{cast:false})};
export const GX=[-.42,-.14,.14,.42]; /* group centres, metres from the middle of the machine */
const dial=canvas(512,512,(g,w)=>{g.scale(2,2);g.fillStyle='#fbfaf4';g.fillRect(0,0,w,w);g.translate(128,128);for(let i=0;i<=20;i++){const a=2.4+i*.225;g.strokeStyle=i>15?'#c4161c':'#222';g.lineWidth=i%5?2:5;g.beginPath();g.moveTo(Math.cos(a)*104,Math.sin(a)*104);g.lineTo(Math.cos(a)*(i%5?92:82),Math.sin(a)*(i%5?92:82));g.stroke()}g.fillStyle='#222';g.font='600 17px Montserrat,sans-serif';g.textAlign='center';for(let i=0;i<=4;i++){const a=2.4+i*5*.225;g.fillText(i*4,Math.cos(a)*64,Math.sin(a)*64+6)}g.font='22px Montserrat,sans-serif';g.fillText('bar',0,56);g.rotate(3.9);g.fillStyle='#111';g.fillRect(-14,-4,96,8);g.beginPath();g.arc(0,0,11,0,7);g.fill()});
const logo=canvas(1024,96,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#fff';g.font='600 52px Montserrat,sans-serif';g.textAlign='center';g.letterSpacing='16px';g.fillText('LA SAN MARCO',w/2,64)});
/* the filter holder has its own metals: a shade darker and softer than the chrome of the machine, so it stands out in front of it */
const pfMetal=M({color:0xc9ccd0,metalness:1,roughness:.17}),pfBasket=M({color:0xffffff,metalness:.85,roughness:.36,vertexColors:true}),pfHole=M({color:0x0b0a09,roughness:.9});
/* the floor of the basket, with its rings of little holes */
const pfSieve=M({map:canvas(512,512,(g,w)=>{g.fillStyle='#8e9092';g.fillRect(0,0,w,w);g.fillStyle='#1b1a19';for(let i=0;i<15;i++){const r=i*16,n=Math.max(1,Math.round(r*.39));for(let k=0;k<n;k++){const a=k/n*Math.PI*2+i*.4;g.beginPath();g.arc(w/2+Math.cos(a)*r,w/2+Math.sin(a)*r,4.4,0,7);g.fill()}}}),metalness:.7,roughness:.45});
function portafilter(){const o=new THREE.Group();
 /* the body: a heavy bowl with a flat base, and the collar with the two ears that lock into the group */
 mesh(latheHard([[0,-.0305],[.0125,-.0305],[.0145,-.0300],[.0240,-.0272],[.0300,-.0225],[.0335,-.0155],[.0345,-.0080],[.0347,.0035],[.0349,.0042],[.0372,.0046],[.0376,.0052],[.0376,.0130],[.0370,.0138],[.0345,.0140]],64),pfMetal,null,o);
 for(const s of[-1,1])box(.009,.0065,.017,pfMetal,[s*.0405,.0085,0],o,.002);
 /* the basket: rolled lip, wall that gets darker towards the bottom, sieve */
 {const prof=[[.0352,.0136],[.0349,.0143],[.0342,.0143],[.0336,.0136],[.0334,.0100],[.0333,.0000],[.0330,-.0090],[.0318,-.0134]],shade=[.85,.9,.9,.75,.60,.42,.26,.18],g=latheHard(prof,64),p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)c.fill(shade[i%prof.length],i*3,i*3+3);g.setAttribute('color',new THREE.BufferAttribute(c,3));mesh(g,pfBasket,null,o);mesh(new THREE.CircleGeometry(.0321,48),pfSieve,[0,-.0134,0],o,{r:[-Math.PI/2,0,0],cast:false})}
 /* the coffee */
 {const fresh=new THREE.Color(0x2c160a),wet=new THREE.Color(0x120804);const gm=mesh(new THREE.CylinderGeometry(.0333,.0325,1,40),M({color:0x2c160a,roughness:1,bumpMap:noise(64,64,128,220),bumpScale:.8}),null,o);const dm=mesh(new THREE.SphereGeometry(.031,32,12,0,7,0,Math.PI/2),gm.material,null,o);o.setDose=(f,t=0)=>{gm.material.color.copy(fresh);gm.material.roughness=1;gm.visible=f>.01;dm.visible=f>.03&&t<.98;const h=Math.max(.001,.022*f*(1-.28*t));gm.scale.y=h;gm.position.y=-.0133+h/2;dm.position.y=-.0133+h-.001;dm.scale.set(1,.34*f*(1-t)+.001,1)};
  /* what is in the basket: 'empty', 'fresh' (ground coffee) or 'used' (a dark, wet, pressed puck, about 11 mm below the rim) */
  o.setCoffee=s=>{o.setDose(s==='empty'?0:1,s==='used'?1:0);if(s==='used'){gm.material.color.copy(wet);gm.material.roughness=.42}};o.setDose(0)}
 /* neck, ring and handle */
 tube([[0,-.008,.030],[0,-.010,.055],[0,-.014,.074]],.0085,pfMetal,o,12);
 cyl(.0125,.0115,.006,pfMetal,[0,-.0142,.070],o,{r:[Math.PI/2+.13,0,0]},32);
 mesh(lathe([[0,0],[.0105,.001],[.0125,.012],[.0118,.035],[.0135,.075],[.0162,.108],[.0135,.124],[0,.128]],32),mat.black,[0,-.0145,.070],o,{r:[Math.PI/2+.13,0,0]});
 /* the twin spout: a six-sided nut, a bridge and two beaks, dark inside */
 cyl(.0112,.0105,.0085,pfMetal,[0,-.0342,0],o,{},6);
 for(const s of[-1,1]){tube([[0,-.037,0],[s*.009,-.0415,0],[s*.0158,-.0475,0],[s*.0165,-.058,0]],.0060,pfMetal,o,24,16);mesh(new THREE.CircleGeometry(.0060,20),pfHole,[s*.0165,-.0579,0],o,{r:[Math.PI/2,0,0],cast:false})}
 return o}
function group(){const o=new THREE.Group(); /* origin at the brew head, front face of the machine */
 cyl(.041,.041,.022,mat.chrome,[0,.026,0],o);mesh(latheHard([[.0,.066],[.030,.066],[.034,.060],[.036,.044],[.047,.036],[.047,.014],[.044,.010],[.0,.010]]),mat.chrome,null,o);
 cyl(.0275,.0275,.15,mat.chrome,[0,.135,0],o);for(const y of[.155,.162,.169])mesh(new THREE.TorusGeometry(.0276,.0012,8,48),mat.chrome,[0,y,0],o,{r:[Math.PI/2,0,0],cast:false});for(let i=0;i<4;i++)cyl(.0045,.0045,.006,mat.steel,[Math.cos(i*1.571+.785)*.040,.0385,Math.sin(i*1.571+.785)*.040],o,{cast:false},6);cyl(.031,.031,.012,mat.dsteel,[0,.085,0],o);
 /* black fork housing that holds the pivot */
 for(const s of[-1,1]){cyl(.060,.060,.016,mat.black,[s*.021,.243,0],o,{r:[0,0,Math.PI/2]});box(.012,.05,.05,mat.black,[s*.021,.212,0],o,.005)}
 cyl(.008,.008,.062,mat.chrome,[0,.243,0],o,{r:[0,0,Math.PI/2]});for(const s of[-1,1]){mesh(new THREE.TorusGeometry(.0545,.0016,8,56),mat.dsteel,[s*.0292,.243,0],o,{r:[0,Math.PI/2,0],cast:false});cyl(.0125,.0125,.004,mat.chrome,[s*.0305,.243,0],o,{r:[0,0,Math.PI/2]},6)}
 /* fixed side grip, as on the machine in the photos */
 cyl(.0065,.0065,.05,mat.chrome,[.052,.236,.006],o,{r:[0,0,Math.PI/2]});
 mesh(lathe([[0,0],[.008,.001],[.0105,.02],[.0115,.06],[.009,.074],[0,.077]],24),mat.black,[.06,.236,.006],o,{r:[0,0,-Math.PI/2]});
 const pf=portafilter();pf.userData.live=true;pf.position.y=-.004;o.add(pf);o.pf=pf;
 const lv=new THREE.Group();lv.userData.live=true;lv.position.y=.243;o.add(lv);cyl(.013,.013,.03,mat.chrome,[0,0,0],lv,{r:[0,0,Math.PI/2]});
 mesh(lathe([[0,.0],[.0088,.0],[.0078,.06],[.0065,.15],[.0062,.215],[0,.216]],24),mat.chrome,null,lv);cyl(.0095,.0095,.012,mat.chrome,[0,.214,0],lv);
 mesh(lathe([[0,.216],[.0115,.217],[.0118,.24],[.0142,.29],[.0168,.335],[.014,.352],[0,.357]],28),mat.black,null,lv);
 o.setLever=a=>{o.lever=a;lv.rotation.x=a};o.knob=()=>lv.localToWorld(V(0,.31,0));o.setLever(-.16);return o}
/* a: -0.16 resting upright, 0.95 climbing during the pour, 2.15 fully down */
export function machine(){const o=new THREE.Group();const W=1.22;
 for(const x of[-.52,.52])for(const z of[.08,.42])cyl(.018,.022,.03,mat.black,[x,.015,z],o);
 box(W-.04,.085,.44,mat.dsteel,[0,.0725,.25],o,.008);
 /* the big rolled chrome front */
 cyl(.056,.056,W-.10,mat.chrome,[0,.087,.475],o,{r:[0,0,Math.PI/2]},64);for(const s of[-1,1])mesh(new THREE.SphereGeometry(.056,32,24),mat.chrome,[s*(W/2-.05),.087,.475],o,{s:[.35,1,1]});
 box(W-.1,.006,.27,mat.black,[0,.117,.31],o,.002);
 {const b=new THREE.CylinderGeometry(.0024,.0024,.262,8,5).rotateX(Math.PI/2);for(let i=0;i<96;i++)mesh(b,mat.chrome,[-.545+i*.01148,.1335,.31],o)}for(const z of[.19,.31,.43])cyl(.003,.003,1.1,mat.chrome,[0,.130,z],o,{r:[0,0,Math.PI/2]},10);
 /* splash panel with the gauge */
 box(W-.06,.27,.02,panel,[0,.25,.165],o,.004);for(const x of[-.565,-.30,.30,.565])for(const y of[.135,.355])if(Math.abs(x)>.4||y>.2)screw(x,y,.1755,o,.0042,x*9+y*7);
 for(const[x,r]of[[0,.031]]){mesh(new THREE.TorusGeometry(r+.0025,.0028,10,48),mat.chrome,[x,.262,.1915],o);cyl(r+.005,r+.005,.02,mat.chrome,[x,.262,.18],o,{r:[Math.PI/2,0,0]});mesh(new THREE.CircleGeometry(r,48),M({map:dial,roughness:.3,clearcoat:1}),[x,.262,.1912],o).userData.fine=200}
 /* a level glass with its brass ends, and a hot water tap */
 for(const x of[-.28,.28])for(let i=0;i<4;i++)box(.034,.0035,.004,mat.black,[x,.246+i*.009,.177],o,.001);
 /* upper body: chrome hood leaning over the groups */
 const hood=extrude([[.02,.36],[.265,.36],[.300,.366,.306,.392],[.262,.565],[.255,.592,.228,.594],[.02,.594]],W-.12,.006);hood.translate((W-.12)/2,0,0);mesh(hood,mat.chrome,null,o);
 const lg=mesh(new THREE.PlaneGeometry(.30,.028),new THREE.MeshPhysicalMaterial({map:logo,transparent:true,color:0xc01820,roughness:.4}),[0,.527,.2795],o,{r:[-.25,0,0],cast:false});
 box(W-.13,.016,.004,mat.black,[0,.374,.3035],o,.002);
 {const x=.50;cyl(.0048,.0048,.105,mat.glass,[x,.245,.186],o,{},14);cyl(.0036,.0036,.062,M({color:0x9fb8bd,roughness:.05}),[x,.226,.186],o,{},12);for(const y of[.190,.300]){cyl(.0085,.0085,.016,brass,[x,y,.186],o,{},6);cyl(.0055,.0055,.02,brass,[x,y,.178],o,{r:[Math.PI/2,0,0]},14)}}
 {/* maker's plate */const pl=mesh(new THREE.PlaneGeometry(.062,.030),M({metalness:.6,roughness:.35,map:canvas(496,240,(g,w,h)=>{g.fillStyle='#c9ccce';g.fillRect(0,0,w,h);g.strokeStyle='#33363a';g.lineWidth=4;g.strokeRect(10,10,w-20,h-20);g.fillStyle='#22252a';g.textAlign='center';g.font='600 40px Montserrat,sans-serif';g.fillText('LA SAN MARCO',w/2,70);g.font='500 24px Montserrat,sans-serif';g.fillText('MOD. 85 LEVA  4 GR',w/2,112);g.fillText('230/400 V  50 Hz  5,2 kW',w/2,150);g.fillText('MATR. 2741  ·  1,5 BAR',w/2,188)})}),[-.50,.262,.1757],o,{cast:false})}
 /* black glossy cheeks at both ends */
 for(const s of[-1,1]){const c=extrude([[.01,.03],[.47,.03],[.54,.04,.545,.095],[.53,.15,.46,.152],[.33,.158],[.235,.165,.232,.25],[.235,.335,.31,.348],[.345,.36,.338,.41],[.295,.575],[.285,.615,.24,.615],[.01,.615]],.045,.009);c.translate(s*(W/2-.022)+.0225,0,0);mesh(c,mat.black,null,o)}
 /* cup rail on top */
 const top=.602;box(W-.12,.008,.2,mat.steel,[0,top,.13],o,.003);
 for(const z of[.035,.225])cyl(.0045,.0045,W-.12,mat.chrome,[0,top+.048,z],o,{r:[0,0,Math.PI/2]});for(let i=0;i<7;i++)for(const z of[.035,.225])cyl(.0035,.0035,.048,mat.chrome,[-.54+i*.18,top+.024,z],o,{},10);
 /* on top: cappuccino cups with a few espresso cups at the near end, and a stack of plates */
 for(let i=0;i<10;i++){if(i===6)continue;const c=cup({handle:R()*6,kind:'cap',lo:true});c.rotation.x=Math.PI;c.position.set(-.49+i*.0985,top+.0685,.080);o.add(c)}
 for(let i=0;i<7;i++){const c=cup({handle:R()*6,kind:i<3?'cap':'esp',lo:true});c.rotation.x=Math.PI;c.position.set(i<3?-.49+i*.0985:-.205+(i-3)*.078,top+(i<3?.0685:.0625),.177);if(i===2){c.rotation.set(Math.PI,TAKE,0);c.handle.rotation.y=-.35;c.userData.live=true;o.take=c}o.add(c)}
 {const a=saucerStack(9,'cap');a.position.set(.20,top+.004,.165);o.add(a);const b=saucerStack(11);b.position.set(.345,top+.004,.165);o.add(b);const c=saucerStack(6);c.position.set(.47,top+.004,.165);o.add(c)}
 o.groups=GX.map(x=>{const q=group();q.position.set(x,.262,.31);o.add(q);box(.075,.06,.1,mat.dsteel,[x,.335,.27],o,.01);return q});
 /* steam wands */
 for(const s of[-1,1]){const x=s*.565;tube([[x,.36,.31],[x,.345,.36],[x-s*.004,.27,.385],[x-s*.012,.17,.41]],.0045,mat.chrome,o,30);mesh(new THREE.SphereGeometry(.0065,16,12),mat.chrome,[x-s*.0125,.166,.411],o);tube([[x-s*.0036,.285,.381],[x-s*.0056,.25,.391],[x-s*.0074,.225,.397]],.0075,mat.rubber,o,12,14);{const k=new THREE.Group();k.position.set(x-s*.02,.43,.315);k.rotation.x=Math.PI/2-.25;o.add(k);const g=new THREE.CylinderGeometry(.0195,.0205,.024,60,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),r=Math.hypot(p.getX(i),p.getZ(i));if(r>.01){const q=1+.055*Math.cos(a*10);p.setX(i,p.getX(i)*q);p.setZ(i,p.getZ(i)*q)}}g.computeVertexNormals();mesh(g,mat.black,null,k);cyl(.0125,.0125,.003,mat.chrome,[0,.013,0],k,{},28);cyl(.0105,.0105,.0008,M({color:s<0?0xb5202a:0xb5202a,roughness:.3}),[0,.0149,0],k,{},24);cyl(.012,.014,.012,mat.chrome,[0,-.016,0],k,{},24)}}
 return o}
export function pour(){ /* two thin wavering streams, from beads to a steady thread */
 const o=new THREE.Group();const sm=M({color:0x7a3c10,roughness:.1,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.3});const N=46,S=14;const st=[-1,1].map(s=>{const g=new THREE.CylinderGeometry(1,1,1,S,N-1,true);const q=mesh(g,sm,null,o,{});q.frustumCulled=false;q.s=s;return q});
 const drops=[...Array(8)].map(()=>mesh(lathe([[0,-.0022],[.0015,-.0014],[.0019,0],[.0013,.0016],[.0004,.0032],[0,.0040]],20),mat.coffee,null,o));
 const c1=new THREE.Color(0x160702),c2=new THREE.Color(0x4a2209),c3=new THREE.Color(0xb27a3c);
 /* flow 0..1, age 0..1 darkens to blond, top/bottom heights in metres */
 o.update=(t,flow,age,top,bot,fat=1)=>{sm.color.copy(c1).lerp(c2,Math.min(1,age*2.2)).lerp(c3,Math.max(0,age-.55)*1.6);
  const steady=flow>.28;for(const q of st){q.visible=steady;if(!steady)continue;const p=q.geometry.attributes.position;for(let j=0;j<N;j++){const v=j/(N-1),y=top+(bot-top)*v;const fall=1/Math.sqrt(1+v*5.5);const rad=(.0019*flow*fall+.00045)*(1+.07*Math.sin(v*13-t*23+q.s)*v);const wx=Math.sin(v*4-t*5+q.s*2)*.0011*v+q.s*(-.0022)*v,wz=Math.cos(v*5-t*4.2+q.s)*.0010*v;
    for(let i=0;i<=S;i++){const a=i/S*Math.PI*2;p.setXYZ(j*(S+1)+i,q.s*.0165+wx+Math.cos(a)*rad,y,wz+Math.sin(a)*rad)}}p.needsUpdate=true;q.geometry.computeVertexNormals()}
  drops.forEach((d,i)=>{const s=i%2?1:-1;d.visible=!steady&&flow>.01;if(!d.visible)return;const per=1.5-flow*2.6,u=((t/per+i*.27+(i>>1)*.5)%1);const hang=.62;if(i>3){d.visible=false;return}if(u<hang){const k=u/hang;d.scale.setScalar((.35+.65*k)*fat);d.position.set(s*.0165,top-.0012*k,0)}else{const f=(u-hang)*per;d.scale.setScalar(fat);d.position.set(s*.0165,Math.max(bot,top-.002-4.9*f*f),0);if(d.position.y<=bot)d.visible=false}})};
 return o}
const GROUND=M({color:0x3a1f0f,roughness:1,bumpMap:noise(128,128,128,230),bumpScale:1.4});
export function grinder(){const o=new THREE.Group();
 box(.19,.05,.31,mat.black,[0,.025,.17],o,.012);box(.15,.24,.17,mat.steel,[0,.17,.12],o,.02);box(.152,.05,.172,mat.black,[0,.27,.12],o,.01);for(const x of[-.062,.062])for(const y of[.066,.232])screw(x,y,.2055,o,.0036,x*30+y);cyl(.030,.030,.014,mat.black,[.077,.285,.12],o,{r:[0,0,Math.PI/2]},28);cyl(.011,.011,.008,mat.chrome,[-.052,.105,.208],o,{r:[Math.PI/2,0,0]},24);cyl(.0075,.0075,.006,M({color:0xb5202a,roughness:.3}),[-.052,.105,.213],o,{r:[Math.PI/2,0,0]},20);
 /* doser */
 cyl(.056,.056,.105,mat.glass,[0,.245,.245],o);cyl(.058,.058,.012,mat.black,[0,.302,.245],o);cyl(.05,.05,.04,GROUND,[0,.215,.245],o);{const h=new THREE.SphereGeometry(.0495,30,12,0,7,0,1.5),p=h.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)*.34+.0016*Math.sin(p.getX(i)*190)*Math.cos(p.getZ(i)*170));h.computeVertexNormals();mesh(h,GROUND,[0,.2345,.245],o,{cast:false})}for(const y of[.196,.296])mesh(new THREE.TorusGeometry(.0565,.0022,8,48),mat.chrome,[0,y,.245],o,{r:[Math.PI/2,0,0]});mesh(lathe([[.058,.195],[.055,.18],[.035,.15],[.03,.14]]),mat.dsteel,[0,0,.245],o);{const l=new THREE.Group();l.userData.live=true;l.position.set(.03,.235,.245);o.add(l);o.doser=l;cyl(.005,.005,.10,mat.chrome,[.05,0,.025],l,{r:[0,0,Math.PI/2]});mesh(new THREE.SphereGeometry(.012,20,16),mat.black,[.102,0,.025],l)}
 for(const s of[-1,1])cyl(.0045,.0045,.07,mat.chrome,[s*.024,.095,.262],o,{r:[Math.PI/2,0,0]});
 /* glass hopper with beans */
 mesh(lathe([[.045,.30],[.055,.33],[.088,.40],[.094,.50],[.094,.545]]),mat.glass,[0,0,.12],o);
 /* roasted beans: a flat side with a crease, a round side, oily; packed close against the glass */
 {const bg=new THREE.SphereGeometry(1,8,5),p=bg.attributes.position,vc=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let h=y;if(y>0)h=y*.62-.30*Math.exp(-z*z*22)*(1-x*x*.8);p.setXYZ(i,x*.0062,h*.0040,z*.0044);const k=y>0?1-.65*Math.exp(-z*z*26):1;vc.set([k,k,k],i*3)}bg.computeVertexNormals();bg.setAttribute('color',new THREE.BufferAttribute(vc,3));const bm=[0x4a2410,0x3c1b0b,0x552b13].map(c=>M({color:c,vertexColors:true,roughness:.36,clearcoat:.35})),n=V(0,0,0),q=new THREE.Quaternion(),q2=new THREE.Quaternion();
  const rad=y=>THREE.MathUtils.clamp(.0405+Math.max(0,y-.318)*.62,.040,.0865);let k=0;for(let y=.322;y<.482;y+=.0072){const r=rad(y),m=Math.floor(6.283*r/.0098);for(let i=0;i<m;i++){const a=(i+(k%2)*.5+(R()-.5)*.5)/m*6.283,rr=r-R()*.004;n.set(Math.cos(a),R()*.5-.35,Math.sin(a)).normalize();const b=mesh(bg,bm[(R()*3)|0],[Math.cos(a)*rr,y+(R()-.5)*.004,.12+Math.sin(a)*rr],o,{cast:false});b.quaternion.setFromUnitVectors(V(0,R()>.35?1:-1,0),n).multiply(q2.setFromAxisAngle(V(0,1,0),R()*6.283))}k++}
  for(let i=0;i<110;i++){const a=R()*6.283,r=Math.sqrt(R())*.080,b=mesh(bg,bm[(R()*3)|0],[Math.cos(a)*r,.4845+R()*.004,.12+Math.sin(a)*r],o,{cast:false});b.rotation.set((R()-.5)*1.4,R()*6,(R()-.5)*1.4)}}
 mesh(latheHard([[0,.312],[.034,.315],[.040,.33],[.078,.392],[.080,.478],[0,.482]],36),M({color:0x1d0c04,roughness:.9}),[0,0,.12],o,{cast:false});for(const[y,r]of[[.302,.047],[.547,.0955]])mesh(new THREE.TorusGeometry(r,.003,8,56),mat.chrome,[0,y,.12],o,{r:[Math.PI/2,0,0]});
 /* the red tin upside down on top */
 const lab=canvas(2048,900,(g,w,h)=>{const k=g.createLinearGradient(0,0,0,h);k.addColorStop(0,'#a80f1c');k.addColorStop(1,'#7d0a14');g.fillStyle=k;g.fillRect(0,0,w,h);for(const c of[w*.25,w*.75]){g.textAlign='center';g.fillStyle='#fff';g.font='150px "Archivo Black",sans-serif';g.fillText('MORENO',c,250);g.font='600 54px Montserrat,sans-serif';g.fillText('TOP ESPRESSO',c,340);g.strokeStyle='#e9b04a';g.lineWidth=12;g.beginPath();g.arc(c,560,130,0,7);g.stroke();g.fillStyle='#e9b04a';g.font='110px "Kaushan Script",cursive';g.fillText('Extra',c,600)}g.fillStyle='#d9a63f';g.fillRect(0,22,w,12);g.fillRect(0,h-34,w,12)});
 mesh(new THREE.CylinderGeometry(.105,.105,.27,64,1,true),M({map:lab,roughness:.32,metalness:.25,clearcoat:.5}),[0,.70,.12],o);cyl(.107,.107,.008,mat.chrome,[0,.565,.12],o);cyl(.107,.107,.008,mat.chrome,[0,.836,.12],o);cyl(.103,.103,.006,mat.steel,[0,.838,.12],o);
 return o}
/* how the cup he takes is turned: upside down, and half a turn in his fingers brings the handle where it has to be under the spouts */
const TAKE=Math.PI*1.5-.30;
export function boiler(){const o=new THREE.Group();const w=.50,d=.40,h=.13,t=.012; /* low brushed tub with a raised back */
 box(w,h,t,mat.steel,[0,h/2,d],o,.003);box(w,h+.12,t,mat.steel,[0,(h+.12)/2,0],o,.003);for(const s of[-1,1]){box(t,h,d,mat.steel,[s*w/2,h/2,d/2],o,.003)}box(w,.01,d,mat.dsteel,[0,.012,d/2],o,.002);
 cyl(.006,.006,w+.012,mat.chrome,[0,h,d],o,{r:[0,0,Math.PI/2]},16);for(const s of[-1,1])cyl(.006,.006,d,mat.chrome,[s*w/2,h,d/2],o,{r:[Math.PI/2,0,0]},16);
 const nm=noise(256,256,128,190,5,5);nm.repeat.set(2,2);const wm=M({color:0x93a7ab,roughness:.03,metalness:.1,transparent:true,opacity:.62,bumpMap:nm,bumpScale:.35,envMapIntensity:1.8});mesh(new THREE.PlaneGeometry(w-t,d-t),wm,[0,.072,d/2],o,{r:[-Math.PI/2,0,0],cast:false});
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){if((i*5+j*3)%11===0)continue;const c=cup({handle:R()*6.3,lo:true});c.position.set(-.205+i*.081+(R()-.5)*.008,.026+R()*.012,.062+j*.088+(R()-.5)*.008);/* all upside down, some a little askew */c.rotation.x=Math.PI;c.position.y+=.058;if(R()>=.42)c.rotation.z=(R()-.5)*.12;o.add(c)}
 for(const[x,z,a]of[[-.10,.13,.5],[.14,.10,4]]){const c=cup({handle:a,lo:true});c.rotation.set(Math.PI,0,.1);c.position.set(x,.135,z);o.add(c)}
 /* the one he takes: upside down in the water like the others, in the place left free for it */
 {const c=o.take=cup({handle:-.35,lo:true});c.rotation.set(Math.PI,TAKE,0);c.position.set(-.124,.0885,.238);c.userData.live=true;o.add(c)}
 cyl(.014,.014,.03,mat.black,[w/2-.06,.055,d+.018],o,{r:[Math.PI/2,0,0]});return o}
