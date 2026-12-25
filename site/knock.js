/* the drawer for the used coffee: open steel box under the counter with a rubber bar across it, and the pressed coffee that falls into it */
import {THREE,V,M,R,mat,mesh,box,cyl,noise} from './lib.js';
/* where the filter hits the bar: middle of the basket, upside down */
export const KNOCK=[.74,.7775,.715],BED=.690;
const spent=M({color:0x2c1a11,roughness:.92,bumpMap:noise(64,64,128,200),bumpScale:.7});
/* a pressed cake of coffee: flat faces, slightly broken edge */
const cake=(k=1)=>{const g=new THREE.CylinderGeometry(.0322,.0312,.0165,30,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);if(r<.02)continue;const a=Math.atan2(z,x),d=1-.035*k*(1+Math.sin(a*5+p.getY(i)*170))*.5-.025*k*Math.sin(a*11+1);p.setX(i,x*d);p.setZ(i,z*d)}g.computeVertexNormals();return g};
/* the bed of old coffee, a little lower under the bar */
const height=(x,z)=>.006*Math.sin(x*41+z*23)+.005*Math.sin(x*17-z*61)+.004*Math.sin(x*93+z*77);
export function knockBox(){const g=new THREE.Group();g.position.set(KNOCK[0],0,0);const s=mat.steel;
 box(.36,.215,.012,s,[0,.674,.812],g,.003);cyl(.0045,.0045,.352,s,[0,.7815,.812],g,{r:[0,0,Math.PI/2]},12);
 for(const k of[-1,1])box(.008,.20,.21,s,[k*.170,.678,.706],g,.002);box(.34,.20,.008,s,[0,.678,.604],g,.002);box(.34,.008,.21,s,[0,.582,.706],g,.002);
 /* a cut-out grip in the front, as on the real drawer */
 box(.095,.022,.006,mat.black,[0,.735,.8172],g,.0025);
 {const b=new THREE.PlaneGeometry(.332,.20,36,22);b.rotateX(-Math.PI/2);const p=b.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,height(p.getX(i),p.getZ(i))+(R()-.5)*.004);b.computeVertexNormals();mesh(b,spent,[0,BED-.012,.706],g)}
 /* the coffees of this morning */
 for(const[x,z,a,b]of[[-.125,.69,.35,.2],[-.085,.765,-.3,.5],[-.045,.70,.15,-.35],[.105,.685,-.45,.1],[.128,.76,.25,-.4],[.075,.745,.1,.3]])mesh(cake(1.4),spent,[x,BED+.001+height(x,z-.706),z],g,{r:[a,x*40,b]});
 /* the bar he hits: steel in thick black rubber */
 cyl(.0135,.0135,.300,mat.rubber,[0,KNOCK[1]-.0125,.767],g,{r:[0,0,Math.PI/2]},24);for(const k of[-1,1])cyl(.0075,.0075,.02,mat.chrome,[k*.158,KNOCK[1]-.0125,.767],g,{r:[0,0,Math.PI/2]},16);
 return g}
export function puck(){const o=new THREE.Group();mesh(cake(),spent,null,o);o.visible=false;return o}
