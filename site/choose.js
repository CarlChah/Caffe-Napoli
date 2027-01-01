/* The first screen: who walks into the café today? It stands on its own, so it is there at once while the café loads behind it.
   To drop a client, take his line out of this list. The game loads only the one that is picked (clients/<id>.js). */
import {start} from './audio.js';
export const CLIENTS=[
 {id:'beach',name:'Tutto passa'},
 {id:'tank',name:'The tank top'},
 {id:'buzz',name:'The buzz cut'},
];
const box=document.querySelector('#title'),row=box.querySelector('.men'),say=box.querySelector('.state');let on=null;
for(const[i,c]of CLIENTS.entries()){const b=document.createElement('button'),m=document.createElement('img'),n=document.createElement('b');b.type='button';b.dataset.id=c.id;m.src=`tex/clients/${c.id}.jpg`;m.alt='';m.width=600;m.height=800;m.draggable=false;n.textContent=c.name;b.append(m,n);b.addEventListener('click',()=>take(i));row.append(b)}
row.style.setProperty('--n',CLIENTS.length);
function take(i){const c=CLIENTS[i];if(!on||!c)return;const f=on;on=null;start();for(const b of row.children)b.disabled=b.dataset.id!==c.id;box.classList.add('wait');say.textContent='He is on his way. This can take a minute the first time.';f(c.id)}
addEventListener('keydown',e=>{if(!on||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;const n=+e.key;if(n>=1&&n<=CLIENTS.length){e.stopImmediatePropagation();take(n-1);return}
 const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const l=[...row.children],k=l.indexOf(document.activeElement);l[k<0?0:(k+d+l.length)%l.length].focus();e.preventDefault()}},true);
/* shows the men and waits for a choice */
export function choose(text=''){box.hidden=false;box.classList.remove('wait');say.textContent=text;for(const b of row.children)b.disabled=false;return new Promise(r=>on=r)}
export const done=()=>{box.hidden=true};
