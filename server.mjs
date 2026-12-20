import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import {spawn} from 'node:child_process';
import {handleStudyRequest} from './supabase/functions/generate/provider.mjs';

const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.md':'text/plain'};
const origin='http://localhost:8080';
let busy=false;
const server=createServer(async (req,res)=>{
  const finish=(status,body='')=>{res.writeHead(status);res.end(body)};
  if(req.headers.host!=='localhost:8080') return finish(403);
  const path=req.url.split('?')[0];
  if(path==='/api/generate'){
    res.setHeader('Content-Type','application/json');
    res.setHeader('Cache-Control','no-store');
    if(req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json') return finish(403);
    if(busy) return finish(429,JSON.stringify({error:'Дождитесь завершения предыдущего запроса.'}));
    const abort=new AbortController();
    res.on('close',()=>abort.abort());
    busy=true;
    try {
      let raw='';
      req.setEncoding('utf8');
      for await(const chunk of req){raw+=chunk;if(raw.length>2160000)return finish(413)}
      const result=await handleStudyRequest(JSON.parse(raw),name=>process.env[name],abort.signal);
      finish(200,JSON.stringify(result));
    } catch {finish(400)} finally {busy=false}
    return;
  }
  if(req.method!=='GET'||!/^\/(?:[a-zA-Z0-9._-]+\/)*[a-zA-Z0-9._-]*$/.test(path)||path.includes('..')) return finish(404);
  const file=path==='/'?'/index.html':path;
  if(!types[extname(file)])return finish(404);
  try{
    const body=await readFile(new URL('./Phone-PWA'+file,import.meta.url));
    res.setHeader('Content-Type',types[extname(file)]+(extname(file)==='.png' ? '' : '; charset=utf-8'));
    finish(200,body);
  }catch{finish(404)}
});
server.on('error',()=>{console.error('Не удалось запустить сервер. Закройте предыдущий сервер на порту 8080.');process.exitCode=1});
server.listen(8080,'127.0.0.1',()=>{
  console.log(origin);
  if(process.argv.includes('--open')){
    const env={...process.env};
    for (const name of Object.keys(env)) if (/^FOCUS_.*KEY/i.test(name)) delete env[name];
    spawn('explorer.exe',[origin],{env,windowsHide:true}).unref();
  }
});
