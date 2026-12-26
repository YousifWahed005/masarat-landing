const canvas=document.querySelector('#matrix'),ctx=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)');
// Each row uses five bits, from left to right.
const digits=[
 [14,17,19,21,25,17,14],[4,12,4,4,4,4,14],
 [14,17,1,6,8,16,31],[30,1,1,14,1,1,30],
 [2,6,10,18,31,2,2],[31,16,16,30,1,1,30],
 [14,16,16,30,17,17,14],[31,1,2,4,8,8,8],
 [14,17,17,14,17,17,14],[14,17,17,15,1,1,14]
].map(rows=>['#008780','#195171'].map(color=>{
 const glyph=document.createElement('canvas');
 glyph.width=10;glyph.height=14;
 const pen=glyph.getContext('2d');pen.fillStyle=color;
 rows.forEach((mask,y)=>{for(let x=0;x<5;x++)if(mask&(16>>x))pen.fillRect(x*2,y*2,2,2)});
 return glyph;
}));
let columns=[],last=0;
function resize(){
 const d=Math.min(2,devicePixelRatio);
 canvas.width=innerWidth*d;canvas.height=innerHeight*d;ctx.setTransform(d,0,0,d,0,0);
 columns=Array.from({length:Math.ceil(innerWidth/34)},(_,i)=>({x:i*34+10,y:Math.random()*(innerHeight+400),v:17+Math.random()*31,n:9+Math.random()*12,seed:Math.random()*100|0}));
 draw(0)
}
let hoverX=-500,hoverTime=0;
document.querySelector('.hero')?.addEventListener('pointermove',e=>{hoverX=e.clientX;hoverTime=performance.now()});
function draw(dt){
 ctx.clearRect(0,0,innerWidth,innerHeight);ctx.imageSmoothingEnabled=false;
 for(const p of columns){
 const near=Math.max(0,1-Math.abs(p.x-hoverX)/100)*Math.max(0,1-(performance.now()-hoverTime)/800);
 p.y+=dt*p.v*(1+near*1.8);if(p.y>innerHeight+p.n*21)p.y=-5;
 const strength=Math.min(1,near*.32+.075+Math.pow(Math.abs(p.x/innerWidth-.5)*2,3)*1.8);
 for(let j=0;j<p.n;j++){
 ctx.globalAlpha=(innerWidth<821 && p.x>innerWidth*.06 && p.x<innerWidth*.94 ? .11 : strength)*(1-j/p.n)*(j===0?.50:.25);
 const y=Math.round(p.y-j*21);
 if(y< -14||y>innerHeight)continue;
 const digit=(p.seed+j*7+Math.floor(p.y/90))%10;
 ctx.drawImage(digits[digit][j===0?0:1],p.x,y,8,11)
  }}
}
function frame(t){if(t-last>36){if(!motion.matches&&!document.hidden)draw(Math.min(.1,(t-last)/1000));last=t}requestAnimationFrame(frame)}
addEventListener('resize',resize);resize();requestAnimationFrame(frame);

