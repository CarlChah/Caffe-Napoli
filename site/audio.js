/* café sounds are made here, live. The two voices are recordings of invented speakers (voice/, voices.js). */
import {LINES} from './voices.js';
let C,out,soft,nz,loaded=false;const N={};
export function start(){if(C){C.resume();return}C=new(window.AudioContext||window.webkitAudioContext)();out=C.createGain();out.gain.value=.8;const lim=C.createDynamicsCompressor();soft=C.createBiquadFilter();soft.type='lowpass';soft.frequency.value=20000;soft.Q.value=.5;out.connect(soft).connect(lim).connect(C.destination);
 const b=C.createBuffer(1,C.sampleRate*2,C.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;nz=b;
 loop('grind',[['bandpass',820,1.1],['lowpass',3200,.5]],62,.20);loop('steam',[['highpass',2600,.4],['peaking',5200,1]],0,.11);loop('pour',[['bandpass',1500,2.4]],0,.05);loop('water',[['bandpass',950,1.2]],0,.12);loop('scratch',[['bandpass',3400,1.6]],0,.10);loop('sea',[['lowpass',420,.4]],0,.05);loop('room',[['bandpass',240,.5]],0,.05);loop('machine',[['lowpass',190,1]],50,.028);
 on('room',1);on('machine',1);on('sea',1);if(loaded)decode()}
function loop(id,fs,hum,vol){const s=C.createBufferSource();s.buffer=nz;s.loop=true;s.playbackRate.value=.8+Math.random()*.4;let n=s;for(const[t,f,q]of fs){const k=C.createBiquadFilter();k.type=t;k.frequency.value=f;k.Q.value=q;if(t==='peaking')k.gain.value=8;n.connect(k);n=k}const g=C.createGain();g.gain.value=0;n.connect(g).connect(out);s.start();if(hum){const o=C.createOscillator();o.type='sawtooth';o.frequency.value=hum;const h=C.createGain();h.gain.value=.22;const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=420;o.connect(f).connect(h).connect(g);o.start()}N[id]={g,vol}}
export const on=(id,v)=>{const n=N[id];if(n)n.g.gain.setTargetAtTime(n.vol*v,C.currentTime,.06)};
const ping=(f,d,v,type='sine',t=0,bend=1)=>{if(!C)return;const o=C.createOscillator(),g=C.createGain(),w=C.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,w);o.frequency.exponentialRampToValueAtTime(f*bend,w+d);g.gain.setValueAtTime(0,w);g.gain.linearRampToValueAtTime(v,w+.004);g.gain.exponentialRampToValueAtTime(.0001,w+d);o.connect(g).connect(out);o.start(w);o.stop(w+d+.02)};
const burst=(f,q,d,v,t=0,type='bandpass')=>{if(!C)return;const s=C.createBufferSource(),k=C.createBiquadFilter(),g=C.createGain(),w=C.currentTime+t;s.buffer=nz;k.type=type;k.frequency.value=f;k.Q.value=q;g.gain.setValueAtTime(v,w);g.gain.exponentialRampToValueAtTime(.0001,w+d);s.connect(k).connect(g).connect(out);s.start(w,Math.random());s.stop(w+d+.02)};
export const sfx={
 step:()=>{burst(190,.8,.09,.16,0,'lowpass');burst(1500,1,.03,.02)},pat:()=>{burst(150,.7,.07,.10,0,'lowpass');burst(900,.8,.035,.022,.02)},paw:()=>burst(2600,2,.03,.018),
 clank:()=>{for(const[f,v]of[[412,.10],[1130,.06],[1870,.04]])ping(f,.22,v,'triangle');burst(900,1,.07,.25)},lever:()=>{burst(320,1.4,.25,.18);ping(180,.2,.06,'triangle',0,.7)},
 lock:()=>{burst(700,1.2,.08,.3);ping(260,.12,.12,'triangle',.03);burst(1700,2,.05,.14,.10)},
 clink:()=>{for(const[f,v]of[[2480,.07],[4120,.045],[6230,.02]])ping(f*(.97+Math.random()*.06),.34,v)},plate:()=>{for(const[f,v]of[[1720,.07],[2910,.05],[4480,.03]])ping(f,.28,v);burst(2400,2,.03,.08)},
 glass:()=>{for(const[f,v]of[[3120,.06],[5330,.035]])ping(f,.5,v)},tamp:()=>{burst(240,1,.12,.25,0,'lowpass')},doser:()=>{burst(1300,1.4,.06,.22);burst(700,1.2,.08,.16,.07)},
 knock:()=>{burst(170,.9,.13,.55,0,'lowpass');burst(620,1.3,.06,.95);ping(138,.13,.32,'triangle',0,.7);ping(310,.09,.16,'triangle',0,.8);ping(905,.16,.07,'triangle')},plop:()=>{burst(300,.8,.11,.7,0,'lowpass');burst(1100,.9,.08,.20,.02)},
 drip:()=>ping(900+Math.random()*350,.07,.03,'sine',0,1.7),
 sip:()=>{if(!C)return;const s=C.createBufferSource(),k=C.createBiquadFilter(),g=C.createGain(),w=C.currentTime;s.buffer=nz;k.type='bandpass';k.Q.value=5;k.frequency.setValueAtTime(700,w);k.frequency.linearRampToValueAtTime(2300,w+.42);g.gain.setValueAtTime(0,w);g.gain.linearRampToValueAtTime(.09,w+.12);g.gain.linearRampToValueAtTime(0,w+.46);s.connect(k).connect(g).connect(out);s.start(w);s.stop(w+.5);ping(170,.12,.10,'sine',.72,.6)},
 bite:()=>{for(let i=0;i<6;i++)burst(1700+Math.random()*2200,1.6,.03,.13,i*.028+Math.random()*.01)},chair:()=>{burst(420,3,.22,.10);burst(300,3,.18,.08,.12)},
 cash:()=>{ping(1560,.5,.07);ping(2340,.6,.05,'sine',.05);burst(500,1,.12,.14,.18)},win:()=>{[523,659,784,1047].forEach((f,i)=>ping(f,.5,.08,'triangle',i*.11))},lose:()=>{ping(294,.35,.07,'triangle');ping(233,.5,.07,'triangle',.2)},good:()=>{ping(880,.18,.045);ping(1320,.25,.04,'sine',.08)},
 shake:()=>{for(let i=0;i<9;i++){burst(900+Math.random()*500,1.2,.05,.05,i*.075);ping(3300+Math.random()*900,.05,.012,'sine',i*.075)}},
 fridge:k=>{burst(k?240:170,1.2,.14,.24,k?0:.42,'lowpass');burst(k?1500:900,.8,k?.30:.08,.05,k?.05:.42)},carton:()=>burst(620,1.4,.07,.14),cap:()=>{burst(2300,3,.03,.07);burst(1700,3,.03,.06,.07)},
 knob:()=>{burst(1900,4,.05,.06);burst(1300,4,.06,.05,.09)},
 bell:()=>{for(const[f,v]of[[2093,.06],[4186,.03],[2637,.03]])ping(f,1.1,v)},scooter:()=>{}};
/* drunk 0..1: the café sounds as if from under water */
export const dizzy=k=>{if(soft)soft.frequency.setTargetAtTime(20000*Math.pow(1300/20000,k),C.currentTime,.1)};
export const mute=m=>{if(out)out.gain.setTargetAtTime(m?0:.8,C.currentTime,.03)};
/* ---- voices: fetched as files while loading, decoded once the sound is on ---- */
const raw=new Map(),VO=new Map();let rev;export const load=()=>Promise.all(Object.entries(LINES).map(async([t,id])=>{try{const r=await fetch(`voice/${id}.mp3`);if(r.ok)raw.set(t,await r.arrayBuffer())}catch{}})).then(()=>{loaded=true;if(C)decode()});
function decode(){if(rev)return;const n=C.sampleRate*.55|0,b=C.createBuffer(2,n,C.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.4)*(i<C.sampleRate*.008?0:1)}rev=C.createConvolver();rev.buffer=b;const g=C.createGain();g.gain.value=.09;rev.connect(g).connect(out);
 for(const[t,a]of raw)C.decodeAudioData(a.slice(0)).then(b=>{const d=b.getChannelData(0),h=b.sampleRate/30,env=[];let top=1e-4;for(let i=0;i<d.length;i+=h){let s=0,k=0;for(let j=i|0;j<Math.min(d.length,i+h);j+=4){s+=d[j]*d[j];k++}const v=Math.sqrt(s/k);env.push(v);top=Math.max(top,v)}VO.set(t,{b,dur:b.duration,env:env.map(v=>Math.min(1,v/top*1.25))})}).catch(()=>{})}
let speaking=null;export function speak(t,who,p){const v=VO.get(t);if(!v||!C)return null;if(speaking){try{speaking.g.gain.setTargetAtTime(0,C.currentTime,.05);speaking.s.stop(C.currentTime+.25)}catch{}}const s=C.createBufferSource(),g=C.createGain();s.buffer=v.b;g.gain.value=1.15;s.connect(g);g.connect(out);g.connect(rev);s.start();speaking={s,g};return v}
