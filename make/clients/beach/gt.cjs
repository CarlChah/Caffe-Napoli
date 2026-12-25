// plays a round as the man from the beach and takes pictures: node gt.cjs g part
const {chromium}=require('playwright'),fs=require('fs');const [,,g='1',part='a']=process.argv;(async()=>{const b=await chromium.launch({args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:720,height:560}});
p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').slice(0,400)));p.on('console',m=>(/^LOG/.test(m.text())||/THREE|Error/.test(m.text()))&&console.log(m.text().slice(0,300)));await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
const t0=Date.now();await p.goto(`http://localhost:8123/t/site/index.html?test&g=${g}&who=beach`,{waitUntil:'commit'});await p.waitForFunction('window.ready',null,{timeout:80000});console.log(part,'ready',Date.now()-t0);
await p.evaluate(()=>{for(const i of['title','fade'])document.querySelector('#'+i).style.display='none';addEventListener('unhandledrejection',e=>console.log('LOG reject '+(e.reason?.stack??e.reason)));let sd=5;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;game.day([0,0,0,0,0,0,0]);
window.play=async(c,m)=>{const f=new Function('G','g','return '+c),s=game.T;while(game.T-s<m){game.step(1/30);for(let i=0;i<6;i++)await null;await new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0)});if(f(game.G,game))return+game.T.toFixed(1)}return'TIMEOUT '+game.G.phase};
window.snap=(o)=>{const W=game.W,C=game.C,c=W.cam;if(o){const f=[Math.sin(C.yaw),Math.cos(C.yaw)],q=C.position;const w=(r,u,d)=>[q.x+f[0]*d+f[1]*-r,u,q.z+f[1]*d+f[0]*r];c.position.set(...w(...o.p));c.lookAt(...w(...o.t));c.fov=o.f??40;c.updateProjectionMatrix();C.heads.forEach(h=>h.visible=true);C.fp.value=0;W.A.barista.visible=!o.nob;W.shadows(1,1);W.render(1,.01);W.A.barista.visible=true}else game.draw3d(1/30);return W.cv.toDataURL('image/jpeg',.92)}});
const run=async(pre,c,m=60)=>{if(pre)await p.evaluate(s=>new Function('game','G',s)(game,game.G),pre);console.log(part,c,'->',await p.evaluate(([c,m])=>play(c,m),[c,m]))};
const snap=async(n,o)=>{const u=await p.evaluate(o=>snap(o),o);fs.writeFileSync(`/tmp/w/g_${n}.jpg`,Buffer.from(u.split(',')[1],'base64'))};
const by=id=>`const o=game.offers().find(o=>o.id==='${id}');if(!o)console.log('LOG no ${id} '+game.offers().map(o=>o.id));o?.go()`;
await run('','G.on',30);await snap('walk',{p:[1.2,1.35,2.2],t:[0,.95,0]});
if(part==='c'){await p.setViewportSize({width:1200,height:1600});await p.evaluate(()=>{const g=game,C=g.C;C.go=null;C.drive=null;C.position.set(.15,0,3.35);C.yaw=C.rotation.y=.16;g.W.A.barista.position.set(-.75,0,1.0);for(let i=0;i<60;i++)g.step(1/30);C.position.set(.15,0,3.35);C.yaw=C.rotation.y=.16;C.look=C.position.clone().set(.6,1.55,6);for(let i=0;i<50;i++)C.tick(1/30);g.W.size(1200,1600,1)});
 await snap('full',{p:[.25,1.30,2.55],t:[0,.90,0],f:46});await snap('face',{p:[-.05,1.66,1.15],t:[0,1.58,0],f:27});await snap('face2',{p:[.65,1.68,.85],t:[0,1.61,0],f:26});await snap('back',{p:[.9,1.6,-1.4],t:[0,1.3,0],f:40,nob:1})}
else if(part==='d'){await run('game.goTo(.2,2.75)','!G.path&&!g.C.go&&g.C.position.z<3.1',15);await run("game.setView('eyes')","0",.8);await run('game.look.pitch=1.0','0',1);await snap('eyes_down');await run('game.look.pitch=1.4','0',1);await snap('eyes_low');await run("game.setView('shoulder')","0",1);await snap('neck',{p:[-.3,1.75,.9],t:[0,1.5,0],f:35,nob:1})}
else if(part==='a'){
 await run('game.goTo(.2,2.75)','!G.path&&!g.C.go&&g.C.position.z<3.1',15);await run(by('order'),"G.lock",3);
 await run('',"G.phase==='free'&&!G.lock",190);await run(by('take'),"!G.lock",20);await snap('hold',{p:[-1.0,1.5,.95],t:[0,1.25,.1],nob:1});
 await run('','0',.3);await run("G.itm.find(b=>/Drink/.test(b[0]))[1]()","g.G.coffee.fill<g.G.coffee.full*.97",20);await snap('drink',{p:[-.85,1.62,.85],t:[0,1.45,.1],nob:1});await run('',"!G.lock",20);
 await run("game.setView('eyes')","g.T>0&&0",.8);await run('game.look.yaw=game.C.yaw+Math.PI;game.look.pitch=1.0',"0",1);await snap('eyes_down');await run('game.look.pitch=.35',"0",1);await snap('eyes');await run('game.look.pitch=1.3',"0",1);await snap('eyes_low');
 await run(by('down'),"!G.lock",20);
 await run('game.goTo(1.3,2.75)','!G.path&&!g.C.go',12);await run(by('sweet'),"G.lock",3);await run('',"!G.lock",40);
 await run('','0',.3);await run("G.itm.find(b=>/Bite/.test(b[0]))[1]()","g.G.bite>.97",20);await snap('eat',{p:[.9,1.6,.9],t:[0,1.4,.1],nob:1});
}else{
 const c=await p.evaluate(()=>{game.goTo(1.9,4.0);return 1});await run('',"g.offers().some(o=>o.id==='sit')&&!g.C.go",12);await run(by('sit'),"g.C.seated&&!G.lock",20);await run('','0',1);
 await snap('sit',{p:[.75,1.45,1.35],t:[0,.8,.1]});await snap('sit2',{p:[1.5,1.0,.6],t:[0,.7,.15]});
 await run("game.setView('eyes')","0",.8);await run('game.look.pitch=.95',"0",1);await snap('sit_eyes');await run('game.look.pitch=1.3','0',1);await snap('sit_low');await run('game.look.pitch=1.15;game.look.yaw+=.5','0',1);await snap('sit_side');
}
await b.close()})()
