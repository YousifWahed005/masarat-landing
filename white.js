const nav=document.querySelector('nav'),toggle=document.querySelector('#menu'),form=document.querySelector('form'),[kind,sector,other]=form.elements;
toggle.onclick=()=>toggle.setAttribute('aria-expanded',nav.classList.toggle('open'));
sector.onchange=()=>{other.required=sector.selectedIndex===sector.options.length-1;other.disabled=other.parentElement.hidden=!other.required};
sector.onchange();
document.querySelectorAll('a').forEach(a=>a.onclick=()=>{
nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');
if(a.dataset.sector||a.dataset.type){
kind.value=a.dataset.type||kind.options[2].value;
sector.selectedIndex=Number(a.dataset.sector||0);sector.onchange()
}});
form.onsubmit=e=>{
e.preventDefault();
const body=Array.from(form.elements).filter(x=>x.labels?.length&&!x.disabled).map(x=>x.labels[0].firstChild.textContent+' - '+x.value).join('\n');
location.href='mailto:info@masaratnet.com?subject='+encodeURIComponent(kind.value+' - '+sector.value)+'&body='+encodeURIComponent(body)
};
