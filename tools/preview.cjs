'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..','dist');
const port=Number(process.env.PORT||4197),prefix='/data-security-lab/';
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.wasm':'application/wasm','.txt':'text/plain'};
const files=new Set(['index.html','base.js','style.css','explorer.js','mark.svg','diagram.svg','wasm_exec.js','go-LICENSE.txt','lab.wasm','cisa/index.html','cisa/controls.js','cisa/content.js','cisa/verification.js','doj/index.html']);
http.createServer((req,res)=>{
 const end=(status,headers={})=>{res.writeHead(status,headers);res.end()};
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Referrer-Policy','no-referrer');
 if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host)) return end(403);
 if(!['GET','HEAD'].includes(req.method))return end(405);
 const p=req.url.split('?')[0];
 if(p==='/'||p===prefix.slice(0,-1))return end(302,{Location:prefix});
 for(const name of ['cisa','doj'])if(p===prefix+name||p==='/'+name+'/'||p==='/'+name)return end(302,{Location:prefix+name+'/'});
 if(!p.startsWith(prefix))return end(404);
 let key=p.slice(prefix.length);
 if(key===''||key==='cisa/'||key==='doj/')key+='index.html';
 if(!files.has(key))return end(404);
 fs.readFile(path.join(root,key),(err,data)=>{
 if(err)return end(404);
 res.writeHead(200,{'Content-Type':mime[path.extname(key)],'Content-Length':data.length});
 res.end(req.method==='HEAD'?undefined:data);
 });
}).listen(port,'127.0.0.1',()=>console.log('Local preview http://127.0.0.1:'+port+prefix));
