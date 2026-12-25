// npm run web: makes web/, the game as it goes on the website, with its own copy of three.js.
// The host runs this after every push to main. A problem found here stops the build, and the website keeps the version it has.
import {execFileSync} from 'node:child_process';
import {cpSync,existsSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs';
import {dirname,join,relative} from 'node:path';

const OUT='web',problems=[];
// named in code that is no longer called: people.js still has the first dog
const UNUSED=new Set(['models/dog.glb']);
rmSync(OUT,{recursive:true,force:true});
cpSync('site',OUT,{recursive:true});
cpSync('LICENSES.txt',join(OUT,'LICENSES.txt'));

const scripts=readdirSync(OUT,{recursive:true}).filter(f=>f.endsWith('.js')).map(f=>join(OUT,f));
const need=(from,file)=>{if(!existsSync(file))problems.push(`${from} needs ${relative(OUT,file)}, which is missing`)};
for(const file of scripts){
  try{execFileSync(process.execPath,['--input-type=module','--check'],{input:readFileSync(file),stdio:['pipe','ignore','pipe']})}
  catch(e){problems.push(`${relative(OUT,file)} does not parse:\n${e.stderr}`)}
}

for(const part of['build/three.module.js','build/three.core.js','examples/jsm','LICENSE'])
  cpSync(join('node_modules/three',part),join(OUT,'three',part),{recursive:true});
const page=join(OUT,'index.html'),html=readFileSync(page,'utf8');
if(!html.includes('/node_modules/three/'))problems.push('index.html does not load three.js from /node_modules/three/');
writeFileSync(page,html.replaceAll('/node_modules/three/','./three/'));

// every script, picture, model and voice that is named in full has to be there
for(const file of[page,...scripts]){
  const text=readFileSync(file,'utf8'),from=relative(OUT,file);
  for(const[,name]of text.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)['"]([^'"]+)['"]/g)){
    if(name.startsWith('.'))need(from,join(dirname(file),name));
    else if(name.startsWith('three/addons/'))need(from,join(OUT,'three/examples/jsm',name.slice(13)));
  }
  for(const[,name]of text.matchAll(/['"`]((?:tex|models|voice)\/[\w\/-]+\.\w+)['"`]/g))if(!UNUSED.has(name))need(from,join(OUT,name));
}
const clients=[...readFileSync(join(OUT,'choose.js'),'utf8').matchAll(/\{id:'(\w+)'/g)].map(m=>m[1]);
if(!clients.length)problems.push('choose.js lists no clients');
for(const id of clients){need('choose.js',join(OUT,`clients/${id}.js`));need('choose.js',join(OUT,`tex/clients/${id}.jpg`))}

if(problems.length){console.error(problems.join('\n'));process.exit(1)}
console.log(`web/ is ready: ${scripts.length} scripts and ${clients.length} clients checked`);
