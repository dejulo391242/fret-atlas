// Development-only server. The deployed app needs only index.html.
const http=require('node:http'),fs=require('node:fs');
const args=process.argv.slice(2),option=(key,fallback)=>args.includes(key)?args[args.indexOf(key)+1]:fallback;
http.createServer((req,res)=>{
 const path=req.url.split('?')[0];
 if(path==='/'||path==='/index.html'){
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  fs.createReadStream(__dirname+'/index.html').pipe(res);
 }else{res.writeHead(404);res.end('Not found');}
}).listen(Number(option('--port',3000)),option('--host','127.0.0.1'));
