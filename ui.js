(()=>{
const root=document.documentElement, nav=document.querySelector('header nav'), toggle=document.querySelector('#menu');
toggle.onclick=()=>toggle.setAttribute('aria-expanded',nav.classList.toggle('open'));
document.addEventListener('click',e=>{if(!toggle.contains(e.target)){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}});
addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}});
const head=document.querySelector('header'), stick=()=>head.classList.toggle('stuck',scrollY>8);
addEventListener('scroll',stick,{passive:true});stick();
// videos: big play button, one video playing at a time
const videos=[...document.querySelectorAll('video')];
document.querySelectorAll('.player').forEach(f=>{
 const v=f.querySelector('video'), b=f.querySelector('.play');
 b.onclick=()=>v.play();
 v.addEventListener('play',()=>{b.hidden=true;v.controls=true;videos.forEach(o=>o!==v&&o.pause())});
});
// reveal on scroll
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});
 document.querySelectorAll('.rise,.mark').forEach(el=>io.observe(el));
 root.classList.add('motion');
}
})();
