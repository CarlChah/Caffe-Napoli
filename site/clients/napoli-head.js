/* The fourth client, from the neck up: about 40, black buzz cut, short beard, olive skin, Neapolitan tattoos round the neck.
   An invented man. His hair, beard and tattoos are drawn into tex/napoli_head.jpg (made by napoli_head.py), so he costs nothing extra to draw. */
import {THREE} from '../lib.js';
export const HEAD={
 /* square jaw, broad chin, tight under the chin, strong straight nose; a few millimetres of hair on the skull. Leaves everything below the neck alone */
 shape:(x,y,z)=>{let dx=0,dy=0,dz=0;if(y>1.5&&y<1.82){const s=t=>THREE.MathUtils.smoothstep(t,0,1),X=Math.abs(x),g=(v,m,w)=>Math.exp(-(((v-m)/w)**2)),sx=Math.sign(x);
  const jaw=g(y,1.598,.020)*s((X-.030)/.02)*s((z+.012)/.02)*s((.098-z)/.03);dx+=sx*.0088*jaw;dy-=.0030*jaw;
  const chin=g(y,1.580,.014)*s((z-.085)/.02);dx+=x*.16*chin;dz+=.0040*chin;
  const under=s((1.578-y)/.012)*s((y-1.530)/.025)*s((z-.02)/.03)*s((.100-z)/.02);dy+=.006*under;dz-=.004*under;
  const m=g(X,.027,.010)*g(y,1.622,.010)*s((z-.07)/.02);dy+=.0030*m;
  const nose=s((.013-X)/.010)*s((z-.108)/.012);dz+=.0058*nose*g(y,1.674,.011);dy-=.0018*nose*g(y,1.650,.010);
  dx+=x*.20*g(y,1.650,.010)*s((z-.112)/.012)*s((.024-X)/.008);
  dx+=x*.035*s((y-1.56)/.05);dx+=x*.075*g(y,1.545,.030)*s((y-1.505)/.02);dz+=.0028*g(y,1.704,.010)*s((z-.095)/.02);dx+=x*.03*g(y,1.665,.014)*s((X-.045)/.015)*s((z-.02)/.03);
  if(y>1.72){const c=s((y-1.735)/.03);dy+=.0035*c}}return[dx,dy,dz]},
 tune:(m,part)=>{if(part!=='head')return;m.roughness=.50;m.sheen=.05;m.customProgramCacheKey=()=>'napoli-head';
  /* cropped hair does not shine like skin */
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.33));roughnessFactor=mix(.90,roughnessFactor,smoothstep(.02,.10,l));}')}}};
/* the tufts of long hair that come with this model go */
export function head(p){const off=[];p.model.traverse(n=>{if(n.isMesh&&/opacity/.test(n.material.name))off.push(n)});for(const n of off)n.removeFromParent();p.heads=p.heads.filter(n=>!off.includes(n));return p}
