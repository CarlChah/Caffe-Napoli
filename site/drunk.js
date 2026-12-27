/* one coffee with grappa too many: what the customer sees and how he stands. Hard for 15 seconds, gone after 30 */
import {THREE} from './lib.js';
const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
export const HARD=15,GONE=30;
/* 0..1, for a number of seconds since the sip */
export const levelAt=t=>t<0||t>=GONE?0:t<HARD?smooth(t/1.6):1-smooth((t-HARD)/(GONE-HARD));
/* slow swings that never quite repeat. Each is about -1..1 */
export const swing={roll:t=>.62*Math.sin(t*1.13)+.38*Math.sin(t*1.93+1.2),yaw:t=>.6*Math.sin(t*.83+.5)+.4*Math.sin(t*1.57),pitch:t=>.6*Math.sin(t*.97+2)+.4*Math.sin(t*1.71+.7),zoom:t=>Math.sin(t*.71+1)};
/* people who asked their computer for less movement get the blur, and only a little of the swaying */
const calm=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches?.25:1;
const q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ');
/* the head swims: turns the camera after it has been aimed, and gives the factor for its angle of view */
export function sway(cam,t,k){k*=calm;cam.quaternion.multiply(q.setFromEuler(e.set(swing.pitch(t)*.085*k,swing.yaw(t)*.13*k,swing.roll(t)*.17*k)));return 1+swing.zoom(t)*.10*k}
/* the finished picture is copied from the screen and drawn again: seen double, soft, bent like under water, and smeared over the last moments. It works the same on Low, Normal and High and costs nothing while he is sober */
export function blurred(rd){let a=null,b=null,w=0,h=0,last=false;const size=new THREE.Vector2();
 const m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{now:{value:null},was:{value:null},k:{value:0},t:{value:0},keep:{value:0},ar:{value:1}},
  vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 u;uniform sampler2D now,was;uniform float k,t,keep,ar;
  vec3 soft(vec2 p,float r){vec3 c=texture2D(now,p).rgb*.2;for(int i=0;i<10;i++){float f=float(i),a=f*2.39996,d=sqrt((f+.7)/10.)*r;c+=texture2D(now,p+vec2(cos(a),sin(a)*ar)*d).rgb*.08;}return c;}
  void main(){vec2 c=u-.5;float out_=dot(c,c)*2.;
   vec2 p=.5+c*(1.-.035*k);p+=k*vec2(.0075*sin(u.y*7.+t*1.7)+.004*sin(u.y*15.-t*2.3),.0075*sin(u.x*6.-t*1.4)*ar*.6);
   /* two pictures that drift apart and come together again */
   vec2 two=k*vec2(.006+.018*(.5+.5*sin(t*.9)),.007*sin(t*1.3));float r=k*(.0022+.0030*(.5+.5*sin(t*1.15+2.))+.010*out_);
   vec3 x=mix(soft(p-two,r),soft(p+two,r),.44);
   float g=dot(x,vec3(.3,.59,.11));x=mix(vec3(g),x,1.+.28*k);x*=1.-k*.55*smoothstep(.25,1.,out_);
   gl_FragColor=vec4(mix(x,texture2D(was,u).rgb,keep),1.);}`});
 const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);quad.frustumCulled=false;const scene=new THREE.Scene();scene.add(quad);const cam=new THREE.Camera();
 const free=()=>{a?.dispose();b?.dispose();a=b=null;last=false};
 return(k,t,dt)=>{if(k<=.002){if(a)free();return}rd.getDrawingBufferSize(size);if(!a||w!==size.x||h!==size.y){free();w=size.x;h=size.y;a=new THREE.FramebufferTexture(w,h);b=new THREE.FramebufferTexture(w,h);for(const x of[a,b])x.minFilter=x.magFilter=THREE.LinearFilter}
  const u=m.uniforms;rd.setRenderTarget(null);rd.copyFramebufferToTexture(a);u.now.value=a;u.was.value=b;u.k.value=k;u.t.value=t;u.ar.value=w/h;
  /* the smear lasts as long at any number of frames a second */
  u.keep.value=last?.92*k*Math.exp(-dt/.16):0;rd.render(scene,cam);rd.copyFramebufferToTexture(b);last=true}}
