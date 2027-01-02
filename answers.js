(()=>{
const input=document.querySelector('.find input'),chips=[...document.querySelectorAll('.chips button')],items=[...document.querySelectorAll('.qa')],empty=document.querySelector('#empty'),browse=document.querySelector('.browse'),mobile=matchMedia('(max-width:820px)');
let topic='0',active=null;
const clean=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0640\u064b-\u065f]/g,'').replace(/ى/g,'ي').replace(/ة/g,'ه');
const animations=new WeakMap();
function toggleReply(panel,open){
 const previous=animations.get(panel);
 if(!previous && panel.hidden===!open)return;
 const from=panel.hidden?0:panel.getBoundingClientRect().height;
 previous?.cancel();
 panel.hidden=false;
 panel.inert=!open;
 const to=open?panel.offsetHeight:0;
 if(!panel.animate||matchMedia('(prefers-reduced-motion:reduce)').matches||from===to){
  panel.hidden=!open;animations.delete(panel);return
 }
 panel.style.overflow='hidden';
 const animation=panel.animate([{height:from+'px',opacity:open?0:1},{height:to+'px',opacity:open?1:0}],{duration:320,easing:'cubic-bezier(.22,.7,.25,1)'});
 animations.set(panel,animation);
 animation.onfinish=()=>{
  if(animations.get(panel)!==animation)return;
  panel.hidden=!open;panel.style.overflow='';animations.delete(panel)
 };
}
function show(item){
 active=item;
 items.forEach(row=>{
  const open=row===active;
  row.querySelector('button').setAttribute('aria-expanded',open);
  row.querySelector('b').textContent=open?'−':'+';
  toggleReply(row.querySelector('.reply'),open);
 });

}
function filter(){
 const words=clean(input.value.trim()).split(/\s+/);
 items.forEach(item=>item.hidden=!(topic==='0'||topic===item.dataset.tag)||!words.every(w=>clean(item.textContent).includes(w)));
 const first=items.find(row=>!row.hidden);
 empty.hidden=!!first;
 show(first||null);
}
items.forEach(item=>item.querySelector('button').onclick=()=>show(active===item?null:item));
chips.forEach(chip=>chip.onclick=()=>{
 topic=chip.dataset.topic;
 chips.forEach(c=>c.setAttribute('aria-pressed',c===chip));filter();
});
input.oninput=filter;
empty.querySelector('button').onclick=()=>{input.value='';chips[0].click();input.focus()};
document.querySelectorAll('a[href="#contact"]').forEach(a=>a.addEventListener('click',()=>{if(!form.elements.message.value)form.elements.message.value=input.value.trim()}));


filter();
})();
