/* the bottle of grappa that lives under the counter, for a caffè corretto. The label is invented: the covered bridge of Bassano, no real distillery */
import {THREE,V,M,canvas,mat,mesh,cyl,lathe,rimGlass} from './lib.js';
/* the shape of the glass from the foot to the neck, [radius, height] in metres. The fingers use it too */
const SHAPE=[[.0355,0],[.0372,.006],[.0372,.150],[.0355,.166],[.0250,.188],[.0155,.206],[.0138,.224],[.0138,.262],[.0155,.264],[.0155,.274]];
export const BOTTLE={H:.274,r:y=>{for(let i=1;i<SHAPE.length;i++)if(y<=SHAPE[i][1])return THREE.MathUtils.mapLinear(y,SHAPE[i-1][1],SHAPE[i][1],SHAPE[i-1][0],SHAPE[i][0]);return .0155}};
/* where the grappa leaves the steel spout */
export const NOZZLE=V(-.0135,.323,0);
const label=()=>canvas(768,560,(g,w,h)=>{g.fillStyle='#f3ecd9';g.fillRect(0,0,w,h);g.strokeStyle='#7c1620';g.lineWidth=9;g.strokeRect(20,20,w-40,h-40);g.lineWidth=2.5;g.strokeRect(34,34,w-68,h-68);
 g.textAlign='center';g.fillStyle='#7c1620';g.font='150px "Kaushan Script",cursive';g.fillText('Grappa',w/2,178);g.fillStyle='#2a211b';g.font='600 37px Montserrat,sans-serif';g.fillText('BASSANO DEL GRAPPA',w/2,238);
 /* Monte Grappa, the wooden bridge with its roof, the Brenta */
 g.fillStyle='#b9c4c0';g.beginPath();g.moveTo(60,398);g.lineTo(200,306);g.lineTo(270,334);g.lineTo(392,268);g.lineTo(520,342);g.lineTo(590,312);g.lineTo(708,398);g.fill();
 g.fillStyle='#8c3a25';g.beginPath();g.moveTo(92,366);g.lineTo(118,338);g.lineTo(650,338);g.lineTo(676,366);g.fill();g.fillStyle='#5a3a22';g.fillRect(104,392,560,15);g.fillRect(104,366,560,5);for(let i=0;i<=20;i++)g.fillRect(106+i*27.6,366,5,30);
 for(let i=0;i<4;i++){const x=176+i*139;g.fillRect(x-7,404,14,54);g.lineWidth=7;g.strokeStyle='#5a3a22';g.beginPath();g.moveTo(x-44,406);g.lineTo(x,440);g.lineTo(x+44,406);g.stroke()}
 g.strokeStyle='#5f8794';g.lineWidth=4;for(let j=0;j<3;j++){g.beginPath();for(let x=76;x<=692;x+=8)g.lineTo(x,458+j*13+Math.sin(x*.05+j*2)*3.5);g.stroke()}
 g.fillStyle='#2a211b';g.font='600 24px Montserrat,sans-serif';g.fillText('70 cl',118,518);g.fillText('45% vol',w-134,518)});
export function grappa(){const o=new THREE.Group();o.kind='bottle';o.rotation.order='YXZ';
 const pts=[...SHAPE,[.0118,.274],[.0112,.206],[.0225,.186],[.0325,.164],[.0340,.150],[.0340,.010],[0,.013]],shell=pts.map(p=>new THREE.Vector2(...p));shell.unshift(new THREE.Vector2(0,.002));
 mesh(new THREE.LatheGeometry(shell,48),rimGlass(mat.glass.clone(),.09,.85),null,o);
 /* what is in it: clear, a little brighter than the glass */
 const inside=mesh(new THREE.LatheGeometry([[0,.013],[.0335,.013],[.0335,.112],[0,.112]].map(p=>new THREE.Vector2(...p)),40),mat.water,null,o,{cast:false});inside.renderOrder=-1;
 /* a label on both sides, so the customer and the barista can both read it */
 const l=new THREE.CylinderGeometry(.0376,.0376,.082,32,1,true,-1.35,2.7),lm=M({map:label(),roughness:.7});for(const r of[0,Math.PI])mesh(l,lm,[0,.084,0],o,{r:[0,r,0]});
 cyl(.0142,.0142,.030,M({color:0x7c1620,roughness:.45}),[0,.247,0],o,{},28);
 /* the pouring spout of the bar: cork, collar and a thin bent tube */
 cyl(.0118,.0108,.012,mat.rubber,[0,.279,0],o,{},20);cyl(.0088,.0112,.010,mat.chrome,[0,.289,0],o,{},20);
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,.290,0),V(0,.302,0),V(-.004,.313,0),NOZZLE]),14,.0040,12),mat.chrome,null,o);return o}
/* a narrow steel trough on the back of the counter, with two dark bottles of amaro beside the place of the grappa */
export function rail(){const o=new THREE.Group(),w=.42;for(const[a,b,c,x,y,z]of[[w,.003,.104,0,-.0015,0],[w,.070,.003,0,.035,-.050],[w,.110,.003,0,.055,.052],[.003,.070,.104,-w/2,.035,0],[.003,.070,.104,w/2,.035,0]])mesh(new THREE.BoxGeometry(a,b,c),mat.dsteel,[x,y,z],o,{cast:false});
 const g=lathe([...SHAPE,[.0155,.284],[0,.285]].map(p=>[...p]),24,2),m=M({color:0x1d0f08,roughness:.12,clearcoat:.6});for(const x of[.02,.12]){mesh(g,m,[x,0,0],o);mesh(new THREE.CylinderGeometry(.0377,.0377,.060,28,1,true),mat.paper,[x,.085,0],o);cyl(.0162,.0162,.022,mat.black,[x,.272,0],o,{},16)}return o}
