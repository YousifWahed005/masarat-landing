(()=>{
 const root=document.documentElement;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const fine=matchMedia('(hover:hover) and (pointer:fine)');
 const all=s=>[...document.querySelectorAll(s)];
 const photos=all('.pair>img').map(img=>{
   const frame=document.createElement('div');
   frame.className='photo-frame';img.before(frame);frame.append(img);
   return frame
 });
 const hero=document.querySelector('.hero');
 const items=all('.steps li,.cards>a,.road>div>div');
 const line=document.createElement('div');
 line.className='readline';line.setAttribute('aria-hidden','true');document.body.append(line);
 const clamp=v=>Math.min(1,Math.max(0,v));
 const sections=all('main>section:not(.hero)');
 const groups=all('.pair>div:not(.photo-frame),#solutions>h2,#products>h2,.road>h3,.foot-main>div,#solutions>p,#solutions>h3');
 const nodes=[...sections,...photos,...groups,...items];
 const small=matchMedia('(max-width:820px)');
 let scheduled=false,dirty=true,layout=[];
 function measure(){
   layout=nodes.map(el=>{
     let y=0;
     for(let parent=el;parent;parent=parent.offsetParent)y+=parent.offsetTop;
     const type=sections.includes(el)?'section':photos.includes(el)?'photo':items.includes(el)?'card':'text';
     const idx=Array.from(el.parentElement.children).indexOf(el);
     const delay=type==='card'&&!small.matches?idx*.035:0;
     return {el,y,height:el.offsetHeight,type,idx,delay};
   });
   dirty=false;
 }
 function paint(){
   scheduled=false;
   if(dirty)measure();
   const h=innerHeight,top=scrollY,span=root.scrollHeight-h;
   line.style.transform='scaleX('+clamp(top/Math.max(1,span))+')';
   if(reduced.matches)return;
   const mobile=small.matches;
   const direction=root.dir==='rtl'?-1:1;
   for(const node of layout){
     const {el,y,height,type,idx,delay}=node;
     const distance=top+h-y;
     const p=clamp((distance/h-delay)/(mobile?.31:.34));
     const end=clamp((y+height-top)/(.16*h));
     const phase=Math.min(p,end);
     const drift=type==='photo'?clamp(distance/(h+height)):0;
     if(node.last===phase&&node.drift===drift)continue;
     node.last=phase;node.drift=drift;
     if(type==='section'){
       el.style.setProperty('--sweep',clamp(distance/(h*.38)));
       continue;
     }
     const left=(1-phase)**2;
     const offset=(p<=end?1:-1)*left;
     const css=el.style;
     if(type==='photo'){
       css.setProperty('--drift',((drift*2-1)*(mobile?7:8))+'%');
       const edge=(left*29)+'%';
       css.setProperty('--crop',mobile?'inset('+edge+' 0 0 0 round '+left*28+'px)':'inset(0 '+edge+' 0 '+edge+' round '+left*34+'px)');
       css.setProperty('--zoom',1.17+.16*left);
     }
     const lateral=type==='text'?direction*(mobile?20:46):type==='card'&&mobile?(idx%2?16:-16):0;
     css.setProperty('--dx',lateral*left+'px');
     css.setProperty('--dy',offset*(mobile?46:72)+'px');
     css.setProperty('--size',1-left*(type==='card'?.09:.045));
     css.setProperty('--alpha',.18+.82*phase);
   }
   hero.style.setProperty('--slide',Math.min(42,top*.105)+'px');
 }
 function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(paint)}}
 function resize(){dirty=true;queue()}
 addEventListener('scroll',queue,{passive:true});
 addEventListener('resize',resize);addEventListener('load',resize);
 const observer=new ResizeObserver(resize);
 [document.body,...sections,...photos].forEach(el=>observer.observe(el));
 reduced.addEventListener('change',resize);document.fonts.ready.then(resize);
 [...photos,...groups,...items].forEach(el=>el.classList.add('scroll-part'));
 paint();
 if(!reduced.matches)all('.hero small,.hero h1,.hero p,.hero .actions').forEach((el,i)=>{
   el.animate([{opacity:0,translate:'0 15px'},{opacity:1,translate:'0 0'}],{duration:600,delay:i*85,fill:'backwards',easing:'ease-out'})
 });
 for(const el of [hero,...items,...photos,...all('.hero .actions a,header .btn')]){
   let id=0,px,py;
   function reset(){cancelAnimationFrame(id);id=0;el.classList.remove('tracking');el.style.removeProperty('--x');el.style.removeProperty('--y')}
   el.addEventListener('pointermove',e=>{
     if(!fine.matches||reduced.matches||e.pointerType==='touch')return;
     px=e.clientX;py=e.clientY;
     if(id)return;
     id=requestAnimationFrame(()=>{
       id=0;const r=el.getBoundingClientRect();
       el.style.setProperty('--x',Math.max(0,Math.min(1,(px-r.left)/r.width))-.5);
       el.style.setProperty('--y',Math.max(0,Math.min(1,(py-r.top)/r.height))-.5);
       el.classList.add('tracking')
     })
   });
   el.addEventListener('pointerleave',reset);el.addEventListener('pointercancel',reset)
 }
})();
