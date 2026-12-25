/* The man in the black T-shirt, from the neck up: about 40, deep tan, clean shaven, black buzz cut, Neapolitan tattoos round the neck.
   An invented man: a Microsoft Rocketbox head (MIT) with another skull, jaw, nose and brow. Hair, tattoos and lines are drawn into
   tex/buzz_head.jpg (made by make/buzz_head.py), so they cost nothing extra to draw. */
import {THREE} from '../lib.js';
export const HEAD={
 shape:(x,y,z)=>{let dx=0,dy=0,dz=0;if(y>1.5&&y<1.84){const s=t=>THREE.MathUtils.smoothstep(t,0,1),X=Math.abs(x),g=(v,m,w)=>Math.exp(-(((v-m)/w)**2)),sx=Math.sign(x);
  /* the volume of longer hair comes off: what is left is the skull with a few millimetres on it */
  const top=s((y-1.735)/.055);dy-=.0100*top;dx-=x*.075*s((y-1.700)/.05)*s((.085-z)/.05);dz+=.0065*s((-.045-z)/.04)*s((y-1.66)/.05);dz-=.0075*s((z-.080)/.035)*s((y-1.755)/.025)+.0055*s((z-.075)/.02)*g(y,1.784,.020);const front=s((z-.045)/.05)*s((y-1.762)/.035);dz-=.013*front;dy-=.009*front;
  /* broad square jaw, flat cheeks, strong chin */
  const jaw=g(y,1.600,.022)*s((X-.030)/.02)*s((z+.012)/.02)*s((.098-z)/.03);dx+=sx*.0050*jaw;dy-=.0020*jaw;
  const cheek=g(X,.050,.018)*g(y,1.632,.018)*s((z-.03)/.03);dx-=sx*.0030*cheek;dz-=.0032*cheek;
  const bone=g(X,.056,.014)*g(y,1.668,.010)*s((z-.03)/.03);dx+=sx*.0022*bone;dz+=.0012*bone;
  const chin=g(y,1.578,.014)*s((z-.085)/.02);dx+=x*.14*chin;dz+=.0035*chin;
  /* a nose with a bump, broader at the wings; a heavy brow; lids a little lowered */
  const nose=s((.013-X)/.010)*s((z-.108)/.012);dz+=.0040*nose*g(y,1.678,.010);dy-=.0025*nose*g(y,1.652,.010);dx+=x*.13*g(y,1.650,.010)*s((z-.112)/.012)*s((.024-X)/.008);
  dz+=.0028*g(X,.026,.022)*g(y,1.709,.009)*s((z-.07)/.02);
  dy-=.0024*g(X,.032,.013)*g(y,1.6945,.0045)*s((z-.06)/.02);
  /* thicker neck */
  dx+=x*.060*s((1.575-y)/.03)*s((y-1.505)/.02)}return[dx,dy,dz]},
 tune:(m,part)=>{if(part!=='head')return;m.roughness=.50;m.sheen=.05;m.customProgramCacheKey=()=>'buzz-head';
  /* cropped hair does not shine like skin */
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.33));roughnessFactor=mix(.92,roughnessFactor,smoothstep(.015,.07,l));}')}}};
