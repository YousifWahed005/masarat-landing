(()=>{
const root=document.documentElement, nav=document.querySelector('header nav'), toggle=document.querySelector('#menu');
toggle.onclick=()=>toggle.setAttribute('aria-expanded',nav.classList.toggle('open'));
document.addEventListener('click',e=>{if(!toggle.contains(e.target)){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}});
addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}});
const head=document.querySelector('header'), stick=()=>head.classList.toggle('stuck',scrollY>8);
addEventListener('scroll',stick,{passive:true});stick();
const tr=(ar,en)=>root.lang==='ar'?ar:en;
const players=[];
document.querySelectorAll('.player').forEach(f=>{
 const v=f.querySelector('video'),screen=f.querySelector('.screen'),cover=f.querySelector('.play');
 const deck=document.createElement('div'),tools=document.createElement('div');
 deck.className='deck';tools.className='tools';tools.hidden=true;
 screen.append(deck);deck.append(v,cover,tools);
 const paths={play:'M7 4L20 12L7 20Z',pause:'M8 5V19M16 5V19',sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',full:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',close:'M6 6L18 18M6 18L18 6'};
 function icon(b,key,label){
  b.title=label;b.setAttribute('aria-label',label);
  b.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[key]+'"/></svg>'
 }
 function button(fn){const b=document.createElement('button');b.type='button';b.onclick=fn;tools.append(b);return b}
 const toggleVideo=()=>v.paused?v.play().catch(()=>{v.controls=true;cover.hidden=true;tools.hidden=true}):v.pause();
 cover.onclick=v.onclick=toggleVideo;
 const play=button(toggleVideo),seek=document.createElement('input'),time=document.createElement('span');
 seek.type='range';seek.step='.1';seek.value=0;seek.disabled=true;seek.setAttribute('aria-label',tr('موضع التشغيل','Seek'));
 tools.append(seek,time);
 let lastVolume=v.volume||1;
 const sound=button(()=>{
  if(v.muted||!v.volume){
   if(!v.volume)v.volume=lastVolume;
   v.muted=false
  }else v.muted=true;
  state()
 });
 const volume=document.createElement('input');
 volume.type='range';volume.className='volume';volume.min='0';volume.max='100';volume.step='1';
 volume.setAttribute('aria-label',tr('مستوى الصوت','Volume'));
 volume.oninput=()=>{
  const level=Number(volume.value)/100;
  if(level>0){v.volume=level;lastVolume=v.volume||lastVolume}
  v.muted=level===0;
  state()
 };
 tools.append(volume);
 const full=button(async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(deck.requestFullscreen)await deck.requestFullscreen();else v.webkitEnterFullscreen?.()}catch{v.webkitEnterFullscreen?.()}});
 full.hidden=!document.fullscreenEnabled&&!v.webkitEnterFullscreen;
 icon(full,'full',tr('تبديل ملء الشاشة','Toggle fullscreen'));
 const close=button(()=>{v.pause();dock(false)});
 close.className='dismiss';deck.append(close);icon(close,'close',tr('إغلاق','Close'));
 const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
 function update(){
  seek.disabled=!Number.isFinite(v.duration);
  if(!seek.disabled)seek.max=v.duration;
  seek.value=v.currentTime;
  seek.style.setProperty('--progress',(v.duration?100*v.currentTime/v.duration:0)+'%');
  time.textContent=clock(v.currentTime)+' / '+(seek.disabled?'–:––':clock(v.duration))
 }
 seek.oninput=()=>{v.currentTime=Number(seek.value)};
 v.ontimeupdate=v.ondurationchange=update;update();
 function state(){
  icon(play,v.paused?'play':'pause',v.paused?tr('تشغيل','Play'):tr('إيقاف مؤقت','Pause'));
  const silent=v.muted||!v.volume;
  if(!silent)lastVolume=v.volume;
  const percent=(silent?0:Math.round(v.volume*100))+'%';
  volume.value=parseInt(percent,10);
  volume.style.setProperty('--progress',percent);
  volume.setAttribute('aria-valuetext',percent);
  volume.title=tr('مستوى الصوت','Volume')+' '+percent;
  icon(sound,silent?'mute':'sound',silent?tr('تشغيل الصوت','Unmute'):tr('كتم الصوت','Mute'))
 }
 function dock(on){deck.classList.toggle('mini',on)}
 function scrollCheck(){
  if(document.fullscreenElement)return;
  const box=screen.getBoundingClientRect();
  if(box.bottom>head.offsetHeight+50&&box.top<innerHeight-50)dock(false);
  else if(!v.paused)dock(true)
 }
 players.push({v,dock});
 v.onplay=()=>{
  players.forEach(p=>{if(p.v!==v){p.v.pause();p.dock(false)}});
  v.controls=false;cover.hidden=true;tools.hidden=false;deck.classList.add('started');state();scrollCheck()
 };
 v.onpause=v.onvolumechange=state;v.onended=()=>dock(false);
 addEventListener('scroll',scrollCheck,{passive:true});addEventListener('resize',scrollCheck);
 document.addEventListener('fullscreenchange',scrollCheck);
 state()
});
// reveal on scroll
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});
 document.querySelectorAll('.rise,.mark').forEach(el=>io.observe(el));
 root.classList.add('motion');
}
})();
