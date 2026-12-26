(()=>{
const input=document.querySelector('.find input'),chips=[...document.querySelectorAll('.chips button')],items=[...document.querySelectorAll('.qa')],empty=document.querySelector('#empty'),browse=document.querySelector('.browse'),mobile=matchMedia('(max-width:820px)');
let topic='0',active=null;
const clean=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0640\u064b-\u065f]/g,'').replace(/ى/g,'ي').replace(/ة/g,'ه');
function size(){
 const panel=active?.querySelector('.reply');
 browse.style.setProperty('--height',panel&&!mobile.matches?panel.offsetHeight+'px':'0px')
}
function show(item){
 active=item;
 items.forEach(row=>{
  const open=row===active;
  row.querySelector('button').setAttribute('aria-expanded',open);
  row.querySelector('b').textContent=open?'−':'+';
  row.querySelector('.reply').hidden=!open;
 });
 size()
}
function filter(){
 const words=clean(input.value.trim()).split(/\s+/);
 items.forEach(item=>item.hidden=!(topic==='0'||topic===item.dataset.tag)||!words.every(w=>clean(item.textContent+(item.id==='q2'?' INDUSTRA Medica Network ميديكا إندسترا':'')).includes(w)));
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
window.addEventListener('resize',size);
document.fonts.ready.then(size);
filter();
})();
