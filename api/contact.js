const codes=require('../dial.js');
const kinds={question:'سؤال من صفحة الأسئلة الشائعة',quote:'طلب عرض',supplier:'تسجيل مورد',feedback:'رأي أو مقترح'};
const sectors={general:'استفسار عام',medical:'طبي',industrial:'صناعي',agriculture:'زراعي',marine:'بحري',other:'آخر'};
module.exports=async function contact(req,res){
 const fail=n=>res.status(n).json({ok:false});
 if(req.method==='GET'){
  res.setHeader('Cache-Control','no-store');
  return res.status(200).json({acceptingSubmissions:!!process.env.RESEND_API_KEY?.trim()})
 }
 if(req.method!=='POST')return fail(405);
 if(!req.headers['content-type']?.startsWith('application/json'))return fail(415);
 if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return fail(403);
 const d=req.body||{};
 if(d.website||!Object.hasOwn(kinds,d.kind)||!Object.hasOwn(sectors,d.sector)||!Object.hasOwn(codes,d.country))return fail(400);
 if(['person','company','email','phone','kind','sector','country'].some(k=>typeof d[k]!=='string'||!d[k].trim()||d[k].length>254))return fail(400);
 if(['job','other','message'].some(k=>d[k]!=null&&(typeof d[k]!=='string'||d[k].length>2000)))return fail(400);
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)||!/^\d{6,14}$/.test(d.phone)||String(codes[d.country]).length+d.phone.length>15)return fail(400);
 if((d.sector==='other'&&!d.other?.trim())||(['question','feedback'].includes(d.kind)&&!d.message?.trim()))return fail(400);
 if(!process.env.RESEND_API_KEY?.trim())return fail(503);
 const text=[kinds[d.kind],sectors[d.sector],d.sector==='other'?d.other:'', 'الاسم: '+d.person,'الشركة: '+d.company,'المسمى الوظيفي: '+(d.job||'—'),'البريد: '+d.email,'الهاتف: '+d.country+' (+'+codes[d.country]+') '+d.phone,'الرسالة: '+(d.message||'—')].join('\n');
 try{
  const response=await fetch('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(9000),
   headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},
   body:JSON.stringify({from:process.env.MASARAT_FROM||'Masarat <website@masaratnet.com>',to:['info@masaratnet.com'],reply_to:d.email,subject:'مسارات | '+kinds[d.kind]+' | '+sectors[d.sector]+' | '+d.company.replace(/[\r\n]/g,' ').slice(0,80),text})});
  if(!response.ok||!(await response.json()).id)return fail(502);
  return res.status(200).json({ok:true})
 }catch{return fail(502)}
};
