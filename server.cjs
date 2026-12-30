const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const contact=require('./api/contact.js');
const files=new Set(['index.html','en.html','faq.html','faq-en.html','white.css','answers.css','rev37.css','answers.js','site37.js','hero-c.js','dial.js','motion.js','motion.css']);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.ttf':'font/ttf','.png':'image/png','.webp':'image/webp','.txt':'text/plain'};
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
  if(!files.has(file)&&!/^assets\/[a-zA-Z0-9_-]+\.(png|webp|ttf|txt)$/.test(file))return res.writeHead(404).end();
  const data=await fs.promises.readFile(path.join(__dirname,file));
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]});res.end(data)
 }catch(e){res.writeHead(e.code==='ENOENT'?404:400).end()}
}).listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1');
