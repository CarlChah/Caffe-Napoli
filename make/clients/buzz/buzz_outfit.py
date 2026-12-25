# buzz-outfit.js = T-shirt cut and bare arms of napoli-outfit.js + cargo trousers and Diemme boots of stone-outfit.js
import re
N=open('site/clients/napoli-outfit.js',encoding='utf8').read();S=open('site/clients/stone-outfit.js',encoding='utf8').read()
def cut(t,a,b):i=t.index(a);return t[i:t.index(b,i)]
def sub(t,a,b):assert t.count(a)==1,(t.count(a),a[:70]);return t.replace(a,b)
o=N[:N.index(" /* ---- jeans ---- */")]
o=o.replace(cut(o,"/* The fourth client's clothes","import {THREE"),"""/* The buzz cut man's second outfit: plain black T-shirt, bare arms, wide black cargo trousers, Diemme boots. Every piece is one light
   skinned mesh with pictures drawn once at the start. outfit(person) must run while he still stands in the pose he was modelled in. */
""")
o=o.replace(cut(o,"const AZ=[","const JW="),"/* ---- the T-shirt, laid flat: body in the upper part (front in the middle, back split left and right), a sleeve below ---- */\n")
# the arm runs on for a centimetre inside the hand, so that no gap opens at the wrist when it bends
o=sub(o,".94,.975,1],(a,s)=>{const c=path.getPointAt(s),t=path.getTangentAt(s)",".94,.975,1,1.01],(a,S)=>{const s=Math.min(1,S),c=path.getPointAt(s),t=path.getTangentAt(s)")
o=sub(o,"r=lerp(thick(s)*(1+.05*Math.cos(a*2+.5)),q.r,k);return c.","r=lerp(thick(s)*(1+.05*Math.cos(a*2+.5)),q.r,k)*(S>1?.95:1);if(S>1)c.addScaledVector(ax,.011);return c.")
o=sub(o,"last=(arm.vs.length-1)*N","last=(arm.vs.length-2)*N")
o=sub(o,"function jersey(){","function cotton1(){")
o=o.replace(cut(o," const map=shade(JW,JH","/* one leg of the jeans"),""" const map=shade(w,h,(i,c)=>{const x=i%w,y=i/w|0,body=y<b,u=x/w;let k=22*clamp(1+H[i]*.055,.55,1.15)+((x*73+y*19)%31/31-.5)*1.6;
   const e=body?Math.min(Math.abs(u-.25),Math.abs(u-.75)):1;if(e<.0015)k*=.6;                                   /* side seams */
   if(body&&y<13)k*=x%4<2?1.12:.80;if(body&&(y===13||y===14))k*=.35;                                             /* ribbed collar */
   if(body&&(y===b-9||y===b-13)||!body&&(y===h-13||y===h-17))k*=x%5<3?.55:1;                                     /* hem stitching */
   c[0]=k*.99;c[1]=k*.99;c[2]=k*1.04});
 return{normalMap:normalMap(w,h,H,.40),map}}
""")
trous=cut(S,"/* one trouser leg laid flat","/* badge, zip").replace("shade(","grey(").replace("function cotton(","function twill(")
small=cut(S,"/* badge, zip","/* ---- cloth as a grid")
small=small.replace(cut(small,"{/* badge: 512 x 384 */"," const zip=")," ").replace("function sheet(){","function sheet(){")
o=o.replace(cut(o,"/* one leg of the jeans","/* ---- cloth as a grid"),cut(S,"const shade=(w,h,f)","\n").replace("const shade","const grey")+"\n"+trous+small)
o=sub(o,"\n\nexport function outfit(p)","\n"+cut(S,"/* the point, outward direction","const steps=[")+"\nexport function outfit(p)")
o=sub(o,"/* ---- jersey ---- */","/* ---- T-shirt ---- */");o=sub(o,"wear('jersey',","wear('tee',");o=sub(o,"std({...jersey(),roughness:.74,","std({...cotton1(),roughness:.92,envMapIntensity:.7,")
body=cut(S," /* ---- trousers ---- */"," /* ---- badge on his left arm").replace("wear(","put(").replace("cotton()","twill()")
body=sub(body,"[.80,.172],[.90,.176],[.96,.166],[1.012,.153]","[.80,.164],[.88,.160],[.95,.146],[1.012,.130]")
body=sub(body,"[.80,.212],[.88,.210],[.95,.198],[1.012,.181]","[.80,.206],[.88,.200],[.95,.184],[1.012,.166]")
body=sub(body,"PB=curve([[.70,.140],[.80,.162],[.90,.160],[1.012,.146]])","PB=curve([[.70,.140],[.80,.160],[.90,.150],[1.012,.120]])")
o+=" {const metal=[],put=(name,parts,m)=>wear(name,parts,std(m));\n"+body+""" put('metal',metal,{vertexColors:true,metalness:.85,roughness:.34,envMapIntensity:1.4}).castShadow=false;
 put('pocket',[sewn(leg,.10,.235,.60,.80,6,8,.0045,AT.pocket)],{map:sheet(),roughness:.8,side:THREE.DoubleSide}).castShadow=false}
}
"""
# his own neck: a wider edge, one hidden row tucked up behind it, a straight nape
o=sub(o,"Math.abs(q.x)<.09).map","Math.abs(q.x)<.11).map")
o=sub(o,"nring.map((_,i)=>i),[0,.12,.3,.6,1],(i,t)=>{const q=nring[i].q,","nring.map((_,i)=>i),[-1,0,.12,.3,.6,1],(i,t)=>{const q=nring[i].q;if(t<0)return v3(q.x*.90,q.y+.004,-.012+(q.z+.012)*.90);const ")
o=sub(o,"{const w=nring[i].w,o={Spine2:t};","{t=Math.max(0,t);const w=nring[i].w,o={Spine2:t};")
o=sub(o,".72+.2*(1-t)]});",".72+.2*(1-Math.max(0,t))]});");o=sub(o,"bib.n[i].copy(z)}","bib.n[i].copy(z);bib.n[i+nring.length].copy(z)}")
o=sub(o,"c*(c>0?.092:.105)-.012)","c*(c>0?.092:.078)-.012)");o=sub(o,"lerp(-.02,-.20,Math.max(0,c))","lerp(-.30,-.20,Math.max(0,c))")
open('site/clients/buzz-outfit.js','w',encoding='utf8').write(o)
