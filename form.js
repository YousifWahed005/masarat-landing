const form=document.querySelector('form');
if(form){
 const ar=document.documentElement.lang==='ar',tr=(a,b)=>ar?a:b, fields=form.elements;
 const {country,kind,sector,other,message,phone}=fields;
 const out=form.querySelector('output'),btn=form.querySelector('button');
 const names=new Intl.DisplayNames([ar?'ar':'en'],{type:'region'});
 const countries=Object.keys(callingCodes).sort((a,b)=>names.of(a).localeCompare(names.of(b),ar?'ar':'en'));
 for(const iso of ['EG','SA',...countries.filter(c=>!['EG','SA'].includes(c))]){
  country.add(new Option(names.of(iso)+'  (\u200e+'+callingCodes[iso]+')',iso))
 }
 function sync(){
  if(kind.value==='question'){out.textContent='';return}
  other.required=sector.value==='other';other.disabled=other.parentElement.hidden=!other.required;
  message.required=kind.value==='feedback';message.previousElementSibling.hidden=!message.required;
  document.querySelector('#purpose').textContent=kind.value==='quote'?tr('اطلب عرضًا','Request a quote'):kind.selectedOptions[0].textContent;
  btn.textContent=kind.value==='feedback'?tr('أرسل رأيك','Send feedback'):tr('أرسل طلبك','Send request');
  out.textContent='';
 }
 kind.onchange=sector.onchange=sync;
 const q=new URLSearchParams(location.search);
 if(kind.value!=='question'){
  if(['quote','supplier','feedback'].includes(q.get('type')))kind.value=q.get('type');
  if(['medical','industrial','marine','agriculture','other'].includes(q.get('sector')))sector.value=q.get('sector');
 }
 sync();
 document.querySelectorAll('a[href="#contact"]').forEach(a=>a.onclick=()=>{
  if(kind.value==='question')return;
  kind.value=a.dataset.sector?'feedback':a.closest('#suppliers')?'supplier':'quote';
  if(a.dataset.sector)sector.value=a.dataset.sector;
  sync()
 });
 const digits=v=>v.replace(/[٠-٩۰-۹]/g,x=>x.charCodeAt(0)&15).replace(/[ ()-]/g,'');
 phone.oninput=()=>phone.setCustomValidity('');
 form.onsubmit=async e=>{
  e.preventDefault();if(btn.disabled)return;
  const data=Object.fromEntries(new FormData(form));data.phone=digits(phone.value);
  if(!/^\d{6,14}$/.test(data.phone)||data.phone.length+String(callingCodes[country.value]).length>15){
   phone.setCustomValidity(tr('اكتب الرقم المحلي بدون مفتاح الدولة','Enter the local number without the calling code'));phone.reportValidity();return
  }
  btn.disabled=true;out.className='wide';out.textContent=tr('جارٍ الإرسال…','Sending…');
  try{
   if(location.protocol==='file:')throw Error();
   const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
   if(!r.ok||!(await r.json()).ok)throw Error();
   const selection=[kind.value,sector.value];
   form.reset();kind.value=selection[0];sector.value=selection[1];sync();out.textContent=tr('شكرًا لك، تم إرسال رسالتك إلى مسارات.','Thank you. Your message was sent to Masarat.')
  }catch{
   out.classList.add('error');out.textContent=tr('تعذّر الإرسال. بياناتك ما زالت هنا. أعد المحاولة أو راسلنا على info@masaratnet.com','Unable to send. Your entries are still here. Try again or email info@masaratnet.com.')
     const link=document.createElement('a');
   link.href='mailto:info@masaratnet.com?subject='+encodeURIComponent(document.title+' - '+data.kind)+'&body='+encodeURIComponent([data.message,data.person,data.company,data.job,data.email,'+'+callingCodes[data.country]+' '+data.phone,data.sector,data.other].filter(Boolean).join('\n'));
   link.textContent=tr('فتح تطبيق البريد بالبيانات','Open email app with my details');
   out.append(document.createElement('br'),link)
  }finally{btn.disabled=false}
 };
}
