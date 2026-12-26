import {THREE,V,M,R,canvas,mat,rimGlass,mesh,lathe,tube,cyl} from './lib.js';
import {crema,pool,foamRing} from './crema.js';
/* Napoli drawn in one thin line, right round the foot of the cup */
function skyline(g,w,B,u){ /* B: y of the waterline, u: pixels in a millimetre */
 g.save();g.strokeStyle='#1d1b1a';g.lineWidth=u*.27;g.lineJoin=g.lineCap='round';const wob=()=>(R()-.5)*u*.16;
 const P=(pts,close)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x+wob(),B-y*u+wob()):g.moveTo(x,B-y*u));if(close)g.closePath();g.stroke()};
 const C=(x,y,...b)=>{g.beginPath();g.moveTo(x,B-y*u);for(const c of b)g.bezierCurveTo(c[0],B-c[1]*u,c[2],B-c[3]*u,c[4],B-c[5]*u);g.stroke()};
 const dots=(x,y,nx,ny,dx,dy)=>{for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){g.beginPath();g.moveTo(x+i*dx,B-(y+j*dy)*u);g.lineTo(x+i*dx,B-(y+j*dy+.45)*u);g.stroke()}};
 const house=(x,ww,h,y=0,nx=2,ny=2)=>{P([[x,y],[x,y+h],[x+ww,y+h+.2],[x+ww,y]]);if(nx)dots(x+ww/(nx+1),y+h*.28,nx,ny,ww/(nx+1),h*.6/ny)};
 const k=w/3072;const X=v=>v*k;
 /* sea and a sail */
 C(X(0),0,[X(120),.5,X(230),-.3,X(330),.1]);C(X(60),-1.1,[X(150),-.7,X(220),-1.5,X(320),-1]);P([[X(120),.7],[X(142),.1],[X(196),.1],[X(214),.7]],1);P([[X(166),.8],[X(166),5],[X(204),1.2]],1);P([[X(160),1.2],[X(160),4],[X(134),1.2]],1);
 /* Castel dell'Ovo on its rock */
 C(X(330),.1,[X(350),1.2,X(372),1.4,X(392),1.6]);P([[X(392),1.6],[X(396),5.4],[X(470),5.6],[X(472),7.4],[X(560),7.4],[X(562),5.2],[X(622),5],[X(628),1.4]]);dots(X(418),2.6,2,1,X(26),1);dots(X(492),2.4,3,2,X(24),2);dots(X(580),2.4,2,1,X(22),1);C(X(628),1.4,[X(650),1,X(670),.4,X(700),.1]);P([[X(628),1.2],[X(700),.5],[X(760),.5]]);
 /* Vesuvio, two summits, long slopes */
 C(X(700),.1,[X(800),1.4,X(868),4.4,X(930),7.9],[X(946),8.8,X(962),8.3,X(980),7.3],[X(996),6.6,X(1010),7.2,X(1032),9.1],[X(1046),10.1,X(1066),9.6,X(1080),9.9],[X(1130),7.6,X(1230),2.4,X(1400),.6]);C(X(964),7.6,[X(976),6,X(980),5,X(1002),4.1]);C(X(1072),8.8,[X(1088),6.6,X(1104),5.5,X(1130),4.6]);C(X(840),1.2,[X(960),1.7,X(1060),1.2,X(1180),1.5]);C(X(1046),7.6,[X(1100),6.2,X(1170),4.4,X(1290),3.2]);C(X(1090),5.2,[X(1160),3.9,X(1240),2.9,X(1370),2.2]);C(X(780),2.3,[X(850),3.4,X(900),4.6,X(944),5.6]);C(X(900),.2,[X(1040),.6,X(1180),0,X(1330),.3]);
 /* the flat roofs of the port */
 house(X(1330),X(64),3.4,.2);house(X(1394),X(50),5.2,.2,2,3);house(X(1444),X(74),4.2,.2,3,2);house(X(1518),X(46),6.2,.2,2,3);P([[X(1528),6.5],[X(1528),7.4],[X(1546),7.4],[X(1546),6.5]]);
 /* Maschio Angioino: round towers with battlements, and the white arch */
 const tower=(x,ww,h)=>{P([[x,.2],[x+ww*.06,h]]);P([[x+ww,.2],[x+ww*.94,h]]);P([[x-ww*.06,h],[x+ww*1.06,h],[x+ww*1.06,h+.9],[x-ww*.06,h+.9]],1);const n=4,s=ww*1.12/(n*2-1);for(let i=0;i<n;i++)P([[x-ww*.06+i*2*s,h+.9],[x-ww*.06+i*2*s,h+1.7],[x-ww*.06+(i*2+1)*s,h+1.7],[x-ww*.06+(i*2+1)*s,h+.9]]);dots(x+ww*.35,h*.4,2,2,ww*.3,h*.28)};
 tower(X(1590),X(76),7.2);P([[X(1666),5.6],[X(1712),5.6]]);P([[X(1676),.2],[X(1676),5.6]]);P([[X(1704),.2],[X(1704),5.6]]);C(X(1682),.2,[X(1682),3,X(1698),3,X(1698),.2]);tower(X(1712),X(80),8.2);P([[X(1792),4.8],[X(1846),4.8]]);dots(X(1806),1.6,2,1,X(22),1);tower(X(1846),X(76),7.4);
 /* the dome of the Plebiscito between its colonnades */
 P([[X(1948),.2],[X(1948),2.4],[X(2030),2.7],[X(2030),.2]]);dots(X(1960),.4,5,1,X(14),1);dots(X(1960),1.1,5,1,X(14),1);P([[X(2030),2.7],[X(2074),4.6],[X(2118),2.7]]);P([[X(2036),4.2],[X(2036),5],[X(2112),5],[X(2112),4.2]]);C(X(2036),5,[X(2040),9,X(2108),9,X(2112),5]);P([[X(2068),7.9],[X(2068),9],[X(2080),9],[X(2080),7.9]]);P([[X(2074),9],[X(2074),10.2]]);P([[X(2118),2.7],[X(2200),2.4],[X(2200),.2]]);dots(X(2130),.4,5,1,X(14),1);dots(X(2130),1.1,5,1,X(14),1);
 /* the Vomero hill, houses climbing to Castel Sant'Elmo */
 C(X(2200),.4,[X(2270),3,X(2330),7,X(2392),8.4]);house(X(2226),X(44),2.6,.3);house(X(2270),X(48),3.4,.8);house(X(2318),X(44),3.2,1.8);house(X(2362),X(52),3.4,2.4,2,2);house(X(2414),X(46),3,1.6);house(X(2460),X(56),3.2,.6);P([[X(2380),8.4],[X(2392),11.4],[X(2540),11.6],[X(2556),8]]);P([[X(2392),10.4],[X(2540),10.6]]);dots(X(2420),9,4,1,X(30),1);P([[X(2450),11.6],[X(2450),12.6],[X(2478),12.6],[X(2478),11.6]]);C(X(2556),8,[X(2620),6.4,X(2690),3,X(2790),1.2],[X(2880),.4,X(2980),.4,X(3072),0]);house(X(2516),X(44),4,.4);house(X(2560),X(50),3,.4);
 /* umbrella pines at Posillipo */
 for(const[x,h,r]of[[2700,6.4,56],[2806,5,46]]){C(X(x),1.4,[X(x+6),3,X(x-4),h-1.5,X(x+2),h]);C(X(x-r),h,[X(x-r*1.05),h+1.7,X(x-r*.4),h+2.5,X(x),h+2.4],[X(x+r*.5),h+2.6,X(x+r*1.05),h+1.6,X(x+r),h],[X(x+r*.4),h-.5,X(x-r*.4),h-.5,X(x-r),h]);C(X(x+1),h-1.1,[X(x+10),h-.6,X(x+20),h-.4,X(x+26),h])}
 C(X(1330),.2,[X(1700),.35,X(2300),.05,X(2800),.3]);g.restore()}
const label=(H,cir)=>canvas(4096,1024,(g,w,h)=>{const u=h/H;g.fillStyle='#f6f5f1';g.fillRect(0,0,w,h);const sx=w/cir/u; /* keep letters in proportion on the curve */
 for(const cx of[w*.25,w*.75]){g.save();g.translate(cx,0);g.scale(sx,1);g.textAlign='center';g.fillStyle='#231f1e';g.font=`500 ${u*5.6}px "Montserrat Alternates",Montserrat,sans-serif`;g.fillText('Caffè',u*.8,h-u*(H*.505));g.fillStyle='#d3252b';g.font=`${u*10.4}px "Archivo Black",Impact,sans-serif`;g.fillText('MORENO',0,h-u*(H*.505-8.6));g.restore()}
 skyline(g,w,h-u*H*.135,u*(H/57))});
const D={esp:{H:.0582,out:[[.0165,0],[.0185,.0008],[.0225,.006],[.0282,.017],[.0318,.031],[.0332,.045],[.0338,.054]],lip:[[.0338,.054],[.0335,.0568],[.0312,.0582],[.0288,.0572],[.0279,.0545],[.0272,.046],[.0255,.033],[.0212,.019],[.013,.0108],[0,.0095]],foot:.0165,mid:.0295,span:.036,hs:1,hx:0},
 cap:{H:.0645,out:[[.0215,0],[.0238,.001],[.0300,.007],[.0386,.019],[.0440,.033],[.0466,.048],[.0474,.060]],lip:[[.0474,.060],[.0470,.0632],[.0446,.0645],[.0420,.0634],[.0410,.060],[.0398,.049],[.0362,.032],[.0290,.018],[.0165,.0108],[0,.0095]],foot:.0215,mid:.0405,span:.044,hs:1.12,hx:.0128}};
for(const k in D){const d=D[k];d.mat=M({map:label(d.H*1000,2*Math.PI*d.mid*1000),roughness:.14,clearcoat:1,clearcoatRoughness:.03});d.geo=lo=>{const o=lathe(d.out,lo?24:96,lo?1:7),a=o.attributes.position,u=o.attributes.uv;for(let i=0;i<a.count;i++)u.setY(i,a.getY(i)/d.H);return[o,lathe(d.lip,lo?24:96,lo?1:7),lathe([[0,.002],[d.foot*.8,.002],[d.foot*.88,0],[d.foot,0]],lo?24:64,lo?1:7)]};d.hi=d.geo(false);d.lo=d.geo(true);
 const s=d.hs,x=d.hx;d.cv=new THREE.CatmullRomCurve3([[.031,.049],[.041,.0505],[.0505,.0465],[.054,.036],[.050,.0255],[.040,.0195],[.0265,.0175]].map(([a,b])=>V((a-.03)*s+.03+x,b*s+(s-1)*.002,0)));d.hg=[60,12].map((n,q)=>{const g=new THREE.TubeGeometry(d.cv,n,.0044*s,q?6:16);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*1.55);g.computeVertexNormals();return g})}
/* the outside of a cup, for the fingers that hold it: radius at a height */
const TUMBLER={H:.0775,out:[[.022,0],[.0245,.006],[.0288,.044],[.0318,.076]]};
export const outside=k=>({H:(D[k]??TUMBLER).H,r:y=>{const l=(D[k]??TUMBLER).out;for(let i=1;i<l.length;i++)if(y<=l[i][1])return THREE.MathUtils.mapLinear(y,l[i-1][1],l[i][1],l[i-1][0],l[i][0]);return l[l.length-1][0]}});
const inner=(d,y)=>{const l=d.lip;for(let i=3;i<l.length-1;i++)if(y<=l[i][1]&&y>=l[i+1][1])return THREE.MathUtils.lerp(l[i+1][0],l[i][0],(y-l[i+1][1])/(l[i][1]-l[i+1][1]));return l[4][0]};
const disc=(w,f)=>canvas(w,w,g=>{const c=w/2;f(g,c,w)});
const swirl=(g,c,w,a,b,n)=>{g.filter=`blur(${w/110}px)`;for(let i=0;i<n;i++){const t=R()*7,r=Math.sqrt(R())*c*.95;g.strokeStyle=R()>.5?a:b;g.lineWidth=w/200+R()*w/46;g.beginPath();g.arc(c,c,r,t,t+.3+R()*1.1);g.stroke()}g.filter='none'};
const speck=(g,c,n,a,b)=>{for(let i=0;i<n;i++){const t=R()*7,r=Math.sqrt(R())*c,s=.6+R()*R()*2.4;g.fillStyle=R()>.5?a:b;g.beginPath();g.arc(c+Math.cos(t)*r,c+Math.sin(t)*r,s,0,7);g.fill()}};
const milk=(g,c,w)=>{const q=g.createRadialGradient(c,c,0,c,c,c);q.addColorStop(0,'#a8662c');q.addColorStop(.7,'#9a5a24');q.addColorStop(1,'#6b3812');g.fillStyle=q;g.fillRect(0,0,w,w);swirl(g,c,w,'rgba(92,46,14,.20)','rgba(222,172,112,.20)',120)};
/* a Neapolitan cappuccino: white and cloudy all over, the coffee shows only as a thin uneven ring at the rim. It has its own dice, so nothing drawn after it changes */
const capT=disc(1024,(g,c,w)=>{for(let i=0;i<13600;i++)R();let n=11;const D=()=>(n=(n*16807)%2147483647)/2147483647;
 const q=g.createRadialGradient(c,c,c*.80,c,c,c);q.addColorStop(0,'#b87a42');q.addColorStop(.55,'#8f5324');q.addColorStop(1,'#54290d');g.fillStyle=q;g.fillRect(0,0,w,w);
 const foam=(r,b,col)=>{g.filter=`blur(${b}px)`;g.fillStyle=col;g.beginPath();for(let i=0;i<=180;i++){const a=i/90*Math.PI,k=c*(r+.012*Math.sin(a*2+.6)+.009*Math.sin(a*5+2)+.006*Math.sin(a*11+1)+.003*Math.sin(a*23));g.lineTo(c+Math.cos(a)*k,c+Math.sin(a)*k)}g.fill()};
 foam(.952,8,'rgba(222,178,128,.85)');foam(.928,7,'#f3e6d2');foam(.895,13,'#f8f3e9');
 /* clouds: soft puffs, each a little shade with a white top beside it */
 for(let i=0;i<64;i++){const a=D()*7,r=Math.sqrt(D())*c*.77,x=c+Math.cos(a)*r,y=c+Math.sin(a)*r,s=34+D()*62;g.filter='blur(20px)';g.fillStyle='rgba(180,154,120,.27)';g.beginPath();g.ellipse(x+s*.22,y+s*.26,s,s*.74,a,0,7);g.fill();g.filter='blur(17px)';g.fillStyle='rgba(255,253,247,.62)';g.beginPath();g.ellipse(x,y,s*.86,s*.62,a,0,7);g.fill()}
 g.filter='none';for(let i=0;i<2200;i++){const a=D()*7,r=Math.sqrt(D())*c*.88;g.fillStyle=D()>.5?'rgba(176,146,108,.13)':'rgba(255,255,255,.35)';g.beginPath();g.arc(c+Math.cos(a)*r,c+Math.sin(a)*r,.6+D()*D()*2.2,0,7);g.fill()}});
const macT=disc(1024,(g,c,w)=>{const q=g.createRadialGradient(c,c,0,c,c,c);q.addColorStop(0,'#86501f');q.addColorStop(.7,'#6a3a14');q.addColorStop(1,'#3a1b07');g.fillStyle=q;g.fillRect(0,0,w,w);swirl(g,c,w,'rgba(40,16,4,.2)','rgba(206,150,92,.22)',130);g.filter='blur(16px)';g.fillStyle='rgba(222,182,132,.9)';g.beginPath();g.ellipse(c*1.02,c*.98,c*.52,c*.45,.4,0,7);g.fill();g.filter='blur(6px)';g.fillStyle='#f6ecdc';g.beginPath();g.ellipse(c*1.03,c*.97,c*.38,c*.32,.4,0,7);g.fill();g.filter='none';speck(g,c,2200,'rgba(120,70,30,.16)','rgba(255,250,240,.3)')});
const TOPS={macchiato:M({map:macT,roughness:.4,clearcoat:.25,bumpMap:macT,bumpScale:.3}),cappuccino:M({map:capT,color:0xe4e1db,roughness:.7,bumpMap:capT,bumpScale:.6,envMapIntensity:.8})};
/* its foam stands a little higher than the coffee and is soft and uneven, like the top of a cloud */
const cloud=(()=>{const g=pool.clone(),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),r=Math.hypot(x,y),k=1-THREE.MathUtils.smoothstep(r,.84,.985);p.setZ(i,k*(.0017+.00050*Math.sin(x*5.1+1.3)*Math.cos(y*4.3+.4)+.00034*Math.sin(x*9.7-y*6.1)+.00022*Math.cos(x*7.3+y*13.1+2)))}g.computeVertexNormals();return g})();
export {TOPS,cloud};
const red=M({color:0xd3252b,roughness:.3}),green=M({color:0x14693a,roughness:.3}),ringM=M({color:0x5a3010,roughness:.30,clearcoat:.4});
export function cup({fill=0,handle=0,kind='esp',lo=false}={}){const d=D[kind],o=new THREE.Group(),g=lo?d.lo:d.hi;o.kind=kind;mesh(g[0],d.mat,null,o);mesh(g[1],mat.porcelain,null,o);mesh(g[2],mat.porcelain,null,o);
 const h=new THREE.Group();o.add(h);h.rotation.y=handle;o.handle=h;mesh(d.hg[lo?1:0],mat.porcelain,null,h);
 if(!lo)for(const[t,c]of[[.27,green],[.37,red]]){const pt=d.cv.getPointAt(t),tg=d.cv.getTangentAt(t);const q=mesh(new THREE.SphereGeometry(1,16,10,0,7,0,Math.PI/2),c,null,h,{s:[.0024,.0009,.0046]});const nrm=V(-tg.y,tg.x,0);if(nrm.dot(pt.clone().sub(d.cv.getPointAt(.5).lerp(d.cv.getPointAt(0),.6)))<0)nrm.negate();q.position.copy(pt).addScaledVector(nrm,.0040*d.hs);q.quaternion.setFromUnitVectors(V(0,1,0),nrm)}
 if(lo)return o;
 const flat=new THREE.CircleGeometry(1,72),grow={value:1},s=mesh(pool,crema(grow),null,o,{r:[-Math.PI/2,0,0],cast:false});o.surface=s;
 const film=mesh(new THREE.CylinderGeometry(1,1,1,48,3,true),foamRing,null,o,{cast:false}),fp=film.geometry.attributes.position,fy=[...Array(fp.count)].map((_,i)=>fp.getY(i)+.5),fa=[...Array(fp.count)].map((_,i)=>[fp.getX(i),fp.getZ(i)]);film.name='film';
 const ring=mesh(new THREE.TorusGeometry(1,.035,10,72),ringM,null,o,{r:[-Math.PI/2,0,0],cast:false});
 /* the foam is there when a normal shot is nearly poured, and stays while he drinks */
 /* what is in the cup stays level when the cup tips: keepLevel() after the cup has moved. It runs up the wall on the low side, at most to the rim; the foam that clings to the wall stays where it is. brim(): how far the cup has to tip for the drink to reach the rim */
 const liquid=new THREE.Group(),lu=V(0,0,0),lq=new THREE.Quaternion(),wide=y=>inner(d,Math.max(.0112,y));liquid.matrixAutoUpdate=false;liquid.add(s,ring);o.add(liquid);
 o.brim=()=>Math.atan2(d.H-.0030-o.level,wide(o.level));
 o.keepLevel=()=>{lu.set(0,1,0).applyQuaternion(lq.copy(o.quaternion).invert());const l=Math.hypot(lu.x,lu.z),m=liquid.matrix;if(l<.004||!s.visible){m.identity();liquid.matrixWorldNeedsUpdate=true;return}
  const y=o.level,r=wide(y),x=-lu.x/l,z=-lu.z/l,t=Math.min(l/Math.max(.05,lu.y),Math.max(0,d.H-.0036-y)/wide(d.H*.92),(y-.0045)/r),r1=wide(y+t*r),r2=wide(y-t*r),k=(r1+r2)/(2*r),q=(r1-r2)/2;
  m.set(1+(k-1)*x*x,0,(k-1)*x*z,q*x, t*k*x,1,t*k*z,t*q, (k-1)*x*z,0,1+(k-1)*z*z,q*z, 0,0,0,1);liquid.matrixWorldNeedsUpdate=true};
 const full=kind==='cap'?.34:.55;let foam=true;o.setTop=k=>{foam=!TOPS[k];s.material=TOPS[k]??crema(grow,k==='burnt');s.geometry=foam?pool:k==='cappuccino'?cloud:flat;ring.visible=s.visible&&s.geometry===flat};
 /* how high the drink stands. The milk brings a cappuccino up to the rim: a well poured one (about .9) stands just under it, and more milk hardly rises further */
 const height=f=>kind!=='cap'?.0105+f*d.span:.0105+Math.min(f,.88+(f-.88)*.35)*d.span+.0108*THREE.MathUtils.smoothstep(f,.42,.88),wall=kind==='cap'?.0628:d.H*.92;
 o.setFill=f=>{o.fill=f;const y=height(f);const r=inner(d,y)*.99;s.visible=f>.01;ring.visible=s.visible&&s.geometry===flat;s.position.y=y;s.scale.set(r,r,1);ring.position.y=y+.0002;ring.scale.set(r*.985,r*.985,r*.7);o.level=y;if(!fill&&!(o.most>f+.02))o.most=f;grow.value=fill?1:Math.pow(Math.min(1,(o.most??f)/full),1.6);const hi=Math.min(wall,y+.0062*Math.min(1,.3+grow.value)+Math.max(0,height(o.most??f)-height(f))*.9);film.visible=f>.05;if(film.visible){for(let i=0;i<fp.count;i++){const yy=y-.0002+(hi-y)*fy[i],q=inner(d,yy)*.992;fp.setXYZ(i,fa[i][0]*q,yy,fa[i][1]*q)}fp.needsUpdate=true}};o.setFill(fill);return o}
const saucerTex=canvas(1024,1024,(g,w)=>{g.fillStyle='#f7f6f2';g.fillRect(0,0,w,w);g.save();g.translate(w/2,w/2);g.rotate(-.12);g.fillStyle='#1c1c1c';g.font='46px "Kaushan Script",cursive';const s='il vero espresso napoletano   ';for(let i=-11;i<12;i++){g.fillText(s.repeat(3),-w*1.05+(i*173)%400,i*62)}g.restore();
 g.fillStyle='#f7f6f2';g.beginPath();g.ellipse(w*.5,w*.86,w*.15,w*.075,0,0,7);g.fill();g.textAlign='center';g.fillStyle='#2b2b2b';g.font='500 34px "Montserrat Alternates",sans-serif';g.fillText('Caffè',w*.5,w*.845);g.fillStyle='#d3252b';g.font='56px "Archivo Black",sans-serif';g.fillText('MORENO',w*.5,w*.9)});
const sg=lathe([[0,.0045],[.021,.0045],[.024,.0062],[.032,.0068],[.047,.0105],[.058,.0148],[.0595,.0158],[.0590,.0168]],96);{const p=sg.attributes.position,u=sg.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/.122,.5-p.getZ(i)/.122)}
const su=lathe([[.0590,.0168],[.0605,.0155],[.057,.0125],[.044,.0068],[.032,.0022],[.026,0],[.022,0],[0,.001]],96);
const sauM=M({map:saucerTex,roughness:.15,clearcoat:1,clearcoatRoughness:.04,side:THREE.DoubleSide});
export function saucer(kind='esp'){const o=new THREE.Group();mesh(sg,sauM,null,o);mesh(su,mat.porcelain,null,o);if(kind==='cap')o.scale.set(1.28,1.15,1.28);return o}
const sgL=lathe([[0,.0045],[.024,.0062],[.047,.0105],[.0595,.0158],[.0605,.0155],[.044,.0068],[.026,0],[0,.001]],32,2);{const p=sgL.attributes.position,u=sgL.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/.122,.5-p.getZ(i)/.122)}
export function saucerStack(n,kind='esp'){const o=new THREE.Group(),k=kind==='cap';for(let i=0;i<n;i++){const q=mesh(sgL,sauM,null,null);if(k)q.scale.set(1.28,1.15,1.28);q.position.y=i*(k?.0078:.0068);q.rotation.y=R()*6;o.add(q)}return o}
export function spoon(){const o=new THREE.Group();const b=new THREE.SphereGeometry(1,28,14,0,7,Math.PI/2,Math.PI/2);const sm=mat.chrome.clone();sm.side=THREE.DoubleSide;sm.roughness=.16;mesh(b,sm,[0,.004,0],o,{s:[.0165,.0052,.0108]});tube([[.015,.0042,0],[.03,.0075,0],[.055,.0095,0],[.092,.008,0]],.0019,sm,o).scale.z=1.7;return o}
const glG=lathe([[0,.006],[.019,.006],[.0225,.012],[.0272,.045],[.030,.076],[.0312,.0775],[.0318,.076],[.0288,.044],[.0245,.006],[.022,0],[0,0]],20,4),glM=rimGlass(mat.glass.clone(),.07,.8);
/* water that can be seen: tinted, darker at the edges, a bright line round the surface. No lamps in it, so it looks the same and costs almost nothing on light graphics. Fizz is one cloud of points */
const wtU=()=>({uF:{value:0},uT:{value:0},uW:{value:0},uH:{value:700},uS:{value:new THREE.Vector2()}}),wtP=`uniform float uF,uT,uW,uH;uniform vec2 uS;const float Y0=.0075;float lvl(){return .066*uF;}/* the surface stays level when the glass tips: how high it stands at one place in the glass */float lvlAt(vec2 p){return clamp(lvl()+dot(p,uS),.0004,.0690);}float radAt(float y){return .0212+.0088*y/.066;}float rad(float k){return mix(.0212,.0218+.0082*uF,k);}`;
const wtV=wtP+`varying vec3 vP,vN,vV;varying float vTop;void main(){float k=position.y+.5;vTop=step(.5,normal.y);vP=vec3(position.x*rad(k),0.,position.z*rad(k));float y=k*lvlAt(vP.xz);vP.xz=position.xz*radAt(y);y=k*lvlAt(vP.xz);vP.y=Y0+y;vec4 m=modelViewMatrix*vec4(vP,1.);vN=normalMatrix*(vTop>.5?normalize(vec3(-uS.x,1.,-uS.y)):normal);vV=-m.xyz;gl_Position=projectionMatrix*m;}`;
const wtF=wtP+`varying vec3 vP,vN,vV;varying float vTop;void main(){vec3 n=normalize(vN),v=normalize(vV);float nv=abs(dot(n,v)),d=Y0+lvlAt(vP.xz)-vP.y;vec3 c;float a;
 if(vTop>.5){float r=length(vP.xz)/rad(1.),w=sin(r*26.-uT*17.)*uW*(1.-r*.6),ring=smoothstep(.90,.96,r);c=mix(vec3(.34,.53,.61),vec3(.82,.93,.98),clamp(pow(1.-nv,2.)*.75+w*.35,0.,1.));a=.46+w*.14;c=mix(c,vec3(.07,.17,.22),smoothstep(.80,.89,r)*(1.-ring)*.75);c=mix(c,vec3(1.25),ring*.85);a=mix(a,.85,smoothstep(.80,.89,r));}
 else{float e=1.-smoothstep(.05,.80,nv),low=smoothstep(.55,1.,d/max(lvlAt(vP.xz),.001));c=mix(vec3(.42,.61,.68),vec3(.07,.17,.21),e*.85);a=mix(.34,.80,e)+low*.16;float line=1.-smoothstep(.0006,.0022,d);c=mix(c,vec3(.07,.18,.23),line*.7);a+=line*.25;float glint=smoothstep(.07,.0,abs(n.x+.52))*smoothstep(.002,.008,d)*(1.-low);c=mix(c,vec3(1.3),glint*.7);a=max(a,glint*.7);}
 gl_FragColor=vec4(c,min(a,.92));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
/* seed: angle, distance from the middle, start height, speed (0 = clings to the glass) */
const fzV=wtP+`attribute vec4 seed;varying float vA;void main(){float k=fract(seed.z+uT*seed.w),R=rad(k)*.94,r=seed.w>0.?R*seed.y:R;vec2 p=vec2(cos(seed.x),sin(seed.x))*r;vec4 m=modelViewMatrix*vec4(p.x,Y0+k*lvlAt(p),p.y,1.);gl_Position=projectionMatrix*m;float s=.0009+.0007*fract(seed.x*7.)+.0005*k;gl_PointSize=max(s*uH*projectionMatrix[1][1]*.5/-m.z,1.7);vA=uF>.03?1.:0.;}`;
const fzF=`varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.||vA<.5)discard;float hi=1.-smoothstep(.0,.45,length(gl_PointCoord-vec2(.38,.34))*2.);gl_FragColor=vec4(mix(vec3(.85,.95,1.),vec3(1.4),hi),mix(.55,.95,max(hi,smoothstep(.55,.9,r))));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
let wtG,fzG;const fizz=()=>{const n=90,a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([Math.random()*6.283,Math.sqrt(Math.random()),i<34?Math.random()*.97:i<54?.985:Math.random(),i<54?0:.25+Math.random()*.45],i*4);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('seed',new THREE.BufferAttribute(a,4));return g};
export function glassTumbler(fill=.7,sparkling=false){const o=new THREE.Group();o.kind='glass';mesh(glG,glM,null,o);let w=null,u,t0=0;
 const make=()=>{u=wtU();const sm=(v,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:v,fragmentShader:f,transparent:true,depthWrite:false});const ball=new THREE.Sphere(V(0,.04,0),.06);wtG??=Object.assign(new THREE.CylinderGeometry(1,1,1,40),{boundingSphere:ball});w=new THREE.Group();mesh(wtG,sm(wtV,wtF),null,w,{cast:false}).onBeforeRender=rd=>{const e=o.matrixWorld.elements,up=Math.max(.2,e[5]);u.uS.value.set(-e[1]/up,-e[9]/up);const t=performance.now()/1000,dt=Math.min(.1,t-t0);t0=t;u.uT.value=t%1000;u.uW.value*=Math.exp(-dt*3);u.uH.value=rd.getRenderTarget()?.height??rd.domElement.height};
  if(sparkling){fzG??=Object.assign(fizz(),{boundingSphere:ball});w.add(new THREE.Points(fzG,sm(fzV,fzF)))}o.add(w)};
 o.setFill=f=>{if(f>.01&&!w)make();if(w){w.visible=f>.01;if(f>o.fill)u.uW.value=1;u.uF.value=f}o.fill=f};o.setFill(fill);return o}
const plM={};export function plasticCup(){const p=[[0,.001],[.017,.001]];for(let i=0;i<=16;i++)p.push([.0178+i*.00062+(i%2?.0004:0),.003+i*.0034]);p.push([.0292,.0582],[.0302,.0588]);p.smooth=false;return mesh(plM.g??=lathe(p,24),mat.plastic,null,null)}
