const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const contact=require('./api/contact.js');
const pages=['platforms','solutions','about','partners','contact'].flatMap(p=>[p+'.html',p+'-en.html']);
const files=new Set(['index.html','en.html','faq.html','faq-en.html',...pages,'site.css','ui.js','form.js','answers.js','dial.js']);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.mp4':'video/mp4','.ttf':'font/ttf','.woff2':'font/woff2'};
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/api/contact'){
   let size=0;const chunks=[];
   for await(const c of req){size+=c.length;if(size>32000)return res.writeHead(413).end();chunks.push(c)}
   req.body=JSON.parse(Buffer.concat(chunks).toString()||'{}');
   res.status=n=>{res.statusCode=n;return res};
   res.json=data=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))};
   return await contact(req,res);
  }
  const file=url.pathname.slice(1)||'index.html';
  if(!files.has(file)&&!/^assets\/((video|shots|fonts)\/)?[a-zA-Z0-9_-]+\.(png|webp|jpg|mp4|woff2|ttf)$/.test(file))return res.writeHead(404).end();
  const data=await fs.promises.readFile(path.join(__dirname,file));
  const head={'Content-Type':mime[path.extname(file)],'Accept-Ranges':'bytes'};
  const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'');
  if(m&&(m[1]||m[2])){
   const start=m[1]?Number(m[1]):Math.max(0,data.length-Number(m[2]));
   const end=m[1]&&m[2]?Math.min(Number(m[2]),data.length-1):data.length-1;
   if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+data.length});return res.end()}
   res.writeHead(206,{...head,'Content-Range':'bytes '+start+'-'+end+'/'+data.length,'Content-Length':end-start+1});
   return res.end(data.subarray(start,end+1))
  }
  res.writeHead(200,{...head,'Content-Length':data.length});res.end(data)
 }catch(e){res.writeHead(e.code==='ENOENT'?404:400).end()}
}).listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1');
