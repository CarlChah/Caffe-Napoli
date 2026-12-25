// draws the neck tattoos flat, 8 px per mm. u: mm round the neck from the middle of the throat, v: mm down from 1.65 m. node tattoo.cjs OUT.png
const {chromium}=require('playwright-core'),fs=require('fs');
const T='stroke="#15191c" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const g=(x,y,s,b,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${b}</g>`;
const rays=(n,a,b,w=.5)=>[...Array(n)].map((_,i)=>{const t=i/n*6.2832,l=i%2?b:b*.82;return`<path ${T} stroke-width="${w}" d="M${Math.cos(t)*a} ${Math.sin(t)*a}L${Math.cos(t)*l} ${Math.sin(t)*l}"/>`}).join('');
let sd=5;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
const dots=(n,f)=>[...Array(n)].map(()=>{const[x,y,r]=f(R(),R());return`<circle cx="${x}" cy="${y}" r="${r??.22}" fill="#15191c"/>`}).join('');
// Vesuvius over the gulf: two summits, smoke, sea, umbrella pine
const vesuvio=`<path fill="url(#sh)" d="M-34 14C-24 11 -19 1 -13 -7L-9 -6L-5 -3C-2 -4 0 -9 4 -13L9 -11.5L13 -13C20 -3 26 9 36 14Z"/><path ${T} stroke-width="1.05" d="M-34 14C-24 11 -19 1 -13 -7L-9 -6L-5 -3C-2 -4 0 -9 4 -13L9 -11.5L13 -13C20 -3 26 9 36 14"/>
<path ${T} stroke-width=".5" d="M5 -10C3 -3 -2 4 -7 12M8 -9C8 -2 5 5 3 12M12 -9C14 -2 16 5 19 12M-12 -3C-13 3 -17 8 -20 12M-8 -2C-9 4 -11 8 -12 12"/>
<path fill="url(#sm)" ${T.replace('fill="none"','')} stroke-width=".8" d="M6 -13C3 -18 8 -20 5 -24C0 -25 0 -31 5 -31C5 -37 13 -38 15 -33C21 -34 23 -27 18 -25C20 -21 13 -21 13 -18C13 -16 11 -15 11 -13"/><path ${T} stroke-width=".5" d="M8 -24C11 -23 12 -26 10 -28M14 -29C16 -29 17 -27 15 -26"/>
${[17.5,21,24.5].map((y,i)=>`<path ${T} stroke-width="${.95-.15*i}" d="M${-34+i*4} ${y}${[...Array(8-i)].map(()=>'q2.2 -2.8 4.4 0t4.4 0').join('')}"/>`).join('')}
<path ${T} stroke-width="1.5" d="M-25 14C-24 6 -26 0 -24 -7"/><path ${T} stroke-width=".8" d="M-24 -4L-29 -10M-24 -4L-19 -10"/><path fill="#15191c" d="M-36 -10C-36 -16 -29 -18 -24 -18C-18 -18 -12 -15 -13 -10C-18 -12 -21 -9 -24 -10C-28 -9 -31 -12 -36 -10Z"/>`;
// San Gennaro: mitre, halo, cope, the two ampoules
const gennaro=`${rays(40,21.5,27)}<circle ${T} stroke-width="1" r="20.5"/><circle ${T} stroke-width=".45" r="18.8"/>
<path fill="url(#sh)" ${T.replace('fill="none"','')} stroke-width="1" d="M-23 40C-22 27 -14 21 -7 19L0 25L7 19C14 21 22 27 23 40Z"/><path ${T} stroke-width=".7" d="M-7 19C-6 29 -4 35 -3 40M7 19C6 29 4 35 3 40M-18 30l4 4l-4 4M18 30l-4 4l4 4"/><circle ${T} stroke-width=".8" cy="29" r="2.4"/><path ${T} stroke-width=".6" d="M0 25.5v7M-3.4 29h6.8"/>
<path fill="#c79a7a" fill-opacity=".001" ${T.replace('fill="none"','')} stroke-width=".95" d="M-8.5 -3C-9.5 6 -7 14 0 18C7 14 9.5 6 8.5 -3"/><path ${T} stroke-width=".9" d="M-6 1.6C-5 .4 -3 .4 -2 1.4M2 1.4C3 .4 5 .4 6 1.6"/><path ${T} stroke-width=".7" d="M-5.6 3.6C-4.5 2.7 -3 2.7 -2.2 3.8C-3.2 4.6 -4.8 4.6 -5.6 3.6M5.6 3.6C4.5 2.7 3 2.7 2.2 3.8C3.2 4.6 4.8 4.6 5.6 3.6M.4 3.5C.2 6 -1.4 8 -.8 8.8C0 9.4 1 9.2 1.4 8.8M-2.8 12C-1 11.2 1 11.2 2.8 12C1.4 13.4 -1.4 13.4 -2.8 12"/><circle cx="-3.8" cy="3.7" r=".6" fill="#15191c"/><circle cx="3.8" cy="3.7" r=".6" fill="#15191c"/>
<path fill="url(#sh)" ${T.replace('fill="none"','')} stroke-width="1.05" d="M-9.5 -2.5C-13 -10 -8 -19 0 -26C8 -19 13 -10 9.5 -2.5C4 -4.6 -4 -4.6 -9.5 -2.5Z"/><path ${T} stroke-width=".8" d="M-10.6 -6C-4 -8.4 4 -8.4 10.6 -6M0 -24V-8M-4.5 -15H4.5"/>
<path ${T} stroke-width=".8" d="M-15 41v-7h-1.4v-3h5v3h-1.4v7M15 41v-7h1.4v-3h-5v3h1.4v7"/>`;
// the red horn on its little crown
const corno=`<path fill="#8f1c1c" stroke="#15191c" stroke-width=".9" stroke-linejoin="round" d="M-4.6 -11C-6.4 -2 -3 5 2.4 9.4C5.6 12 7.4 14.4 6.6 18C10.4 14 9.8 8.4 7 4C4.6 0 4 -5 4.8 -11Z"/><path stroke="#e8b0a0" stroke-opacity=".7" fill="none" stroke-width=".9" stroke-linecap="round" d="M-2.2 -8C-3 -2 -.6 3 3 6.4"/><path fill="url(#sh)" ${T.replace('fill="none"','')} stroke-width=".85" d="M-5.6 -11L-6.6 -17L-3 -14L0 -18.4L3 -14L6.6 -17L5.6 -11Z"/><circle ${T} stroke-width=".8" cy="-20.6" r="1.9"/>`;
// the flaming heart of the street shrines
const cuore=`${rays(28,13,18)}<path fill="#8f1c1c" stroke="#15191c" stroke-width="1" d="M0 11C-9 4 -11 -1 -10 -5C-8.6 -9.6 -2.6 -9.6 0 -4.6C2.6 -9.6 8.6 -9.6 10 -5C11 -1 9 4 0 11Z"/><path ${T} stroke-width=".8" d="M-9.8 0C-4 3 4 -1.6 9.9 .4M-6 .2l-1 -2M-2 .8l.6 -2.2M2 0l-.6 2.2M6 -.4l1 2"/><path fill="url(#sh)" ${T.replace('fill="none"','')} stroke-width=".85" d="M-3 -7C-6 -12 -2 -14 -2.4 -18C1 -16.4 .4 -14 2 -13C3 -14 2.6 -15.4 2.6 -16.6C6 -13 5 -9.6 3 -7"/>`;
const swallow=`<path fill="#15191c" d="M-13 -5C-7 -6 -3 -3 0 -.6C3 -5 8 -8 15 -8C11 -5 8 -1 5 2C7 4 10 6 13 9L6 6.6L4 11L2.4 5C-1 5 -4 3.6 -6 1.6L-9 1.4L-6.4 -.4C-8 -2.6 -10 -4 -13 -5Z"/><path stroke="#b98a6c" fill="none" stroke-width=".5" d="M3 -2C6 -4 9 -6 12 -7M2 0C5 -2 7 -3.4 10 -5"/>`;
const rose=`<path fill="url(#sh)" ${T.replace('fill="none"','')} stroke-width=".95" d="M0 -9C5 -11 10 -7 9 -2C12 2 9 8 4 8C1 11 -5 10 -6 7C-11 6 -12 0 -9 -3C-10 -8 -4 -11 0 -9Z"/><path ${T} stroke-width=".85" d="M0 -5C4 -6 6 -2 4 1C2 4 -4 4 -5 0C-6 -3 -3 -5 0 -5M-2 -2C0 -4 3 -2 2 0C1 2 -2 2 -2 0M4 1C6 3 6 6 4 8M-5 0C-8 1 -8 5 -6 7M0 -5C-2 -7 -1 -8 0 -9M4 -4C6 -5 8 -4 9 -2"/><path fill="#15191c" d="M8 6C13 5 17 8 18 12C13 13 9 11 8 6ZM-9 5C-14 4 -18 7 -19 11C-14 12 -10 10 -9 5Z"/>`;
const star=`<path fill="#15191c" d="M0 -4L.9 -.9L4 0L.9 .9L0 4L-.9 .9L-4 0L-.9 -.9Z"/>`;
const f=fs.readFileSync(__dirname+'/../fonts/UnifrakturCook-Bold.ttf').toString('base64');
const art=`<text x="0" y="0" text-anchor="middle" font-family="UC" font-size="24" fill="#15191c" transform="translate(0 129)">Napoli</text>
<path ${T} stroke-width=".7" d="M-34 133C-20 136 -10 131 0 134.6C10 131 20 136 34 133"/>
${g(54,111,.92,corno,-8)}${g(-55,110,.86,cuore)}
${g(107,84,.80,vesuvio)}${g(-99,72,.95,gennaro)}
${g(143,55,.75,swallow,-12)}${g(-139,46,.7,swallow,14)}${g(151,92,.9,rose,10)}${g(-146,86,1,rose,-10)}
${g(72,122,.8,star)}${g(-71,125,.7,star)}${g(122,115,.7,star)}${g(-126,110,.8,star)}${g(70,96,.6,star)}${g(-128,66,.6,star)}${g(120,40,.6,star)}
${dots(150,(a,b)=>[(a<.5?-1:1)*(62+95*((a*2)%1)),40+90*b,.16+.18*((a*77)%1)])}`;
const html=`<style>@font-face{font-family:UC;src:url(data:font/ttf;base64,${f})}body{margin:0}</style><svg xmlns="http://www.w3.org/2000/svg" width="3120" height="1280" viewBox="-195 0 390 160"><defs><linearGradient id="sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#15191c" stop-opacity=".10"/><stop offset="1" stop-color="#15191c" stop-opacity=".62"/></linearGradient><linearGradient id="sm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#15191c" stop-opacity=".5"/><stop offset="1" stop-color="#15191c" stop-opacity=".05"/></linearGradient></defs>${art}</svg>`;
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:3120,height:1280}});await p.setContent(html);await p.evaluate(()=>document.fonts.ready.then(()=>document.fonts.load('24px UC')));await p.screenshot({path:process.argv[2],omitBackground:true});await b.close()})()
