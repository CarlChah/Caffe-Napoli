// npm start: serves the game on http://localhost:8123
import http from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {extname,join,normalize} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('.',import.meta.url));
const port=process.env.PORT||8123;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.mp3':'audio/mpeg','.glb':'model/gltf-binary'};
// only the game and its 3D library are served
const allowed=/^(site|dist|node_modules\/three)\//;

http.createServer(async(req,res)=>{
  let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(path==='/'){res.writeHead(302,{location:'/site/'}).end();return}
  if(path.endsWith('/'))path+='index.html';
  path=normalize(path).replace(/^[/\\]+/,'');
  try{
    if(!allowed.test(path.replaceAll('\\','/')))throw Error('not served');
    const file=join(root,path);
    if(!(await stat(file)).isFile())throw Error('not a file');
    res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream'});
    createReadStream(file).pipe(res);
  }catch{res.writeHead(404).end('Not found')}
}).listen(port,'127.0.0.1',()=>console.log(`Bar Vittoria: http://localhost:${port}`));
