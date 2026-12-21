'use client';
import {useEffect,useState} from 'react';
import {useParams} from 'next/navigation';
type Approval={active:boolean;kind:string;snapshot:{reference:string;clientName:string;version?:number;scope?:string;deliverables?:string;terms?:string;gross?:string;agreement?:Record<string,unknown>};expiresAt:string};
export default function CustomerApproval(){
 const params=useParams(),token=String(params.token||'');
 const [data,D]=useState<Approval|null>(null),[message,M]=useState(''),[busy,B]=useState(false);
 const path='/backend/public/waem-approval/'+encodeURIComponent(token);
 useEffect(()=>{fetch(path,{cache:'no-store'}).then(async r=>{const x=await r.json();if(!r.ok)throw new Error(x.message||'رابط غير صالح');D(x)}).catch(e=>M(e.message))},[path]);
 async function decide(decision:'accept'|'reject'){B(true);try{const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({decision})});const x=await r.json();if(!r.ok)throw new Error(x.message||'تعذر التسجيل');M(decision==='accept'?'سُجلت الموافقة عبر هذا الرابط بنجاح.':'سُجل الرفض عبر هذا الرابط.');D(a=>a?{...a,active:false}:a)}catch(e){M((e as Error).message)}finally{B(false)}}
 return <main dir="rtl" style={{maxWidth:720,margin:'5rem auto',padding:28,fontFamily:'Tahoma,Arial,sans-serif',background:'#fff',borderRadius:16,color:'#183b39'}}><h1>وائم | مراجعة مستند العميل</h1><p>هذه الصفحة تعرض نسخة المستند التي أُرسلت للمراجعة. الرابط مؤقت ويمكن استخدامه مرة واحدة.</p>
 {data&&<><h2>{data.kind==='quote'?'عرض سعر':'عقد'}: {data.snapshot.reference}</h2><p><b>العميل:</b> {data.snapshot.clientName}</p>{data.snapshot.version&&<p><b>إصدار العرض:</b> {data.snapshot.version}</p>}{data.snapshot.scope&&<p><b>النطاق:</b> {data.snapshot.scope}</p>}{data.snapshot.deliverables&&<p><b>المخرجات:</b> {data.snapshot.deliverables}</p>}{data.snapshot.terms&&<p><b>شروط الدفع:</b> {data.snapshot.terms}</p>}{data.snapshot.gross&&<p><b>المبلغ المعروض:</b> {data.snapshot.gross} ر.س</p>}{data.snapshot.agreement&&<pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',background:'#f1f5f3',padding:16}}>{JSON.stringify(data.snapshot.agreement,null,2)}</pre>}
 <p style={{fontSize:13}}>تنبيه: قبول الرابط يسجل قرار حامل الرابط ولا يمثل تحققًا من الهوية أو توقيعًا إلكترونيًا موثقًا أو إنشاء قيد محاسبي.</p>
 {data.active?<div style={{display:'flex',gap:12}}><button disabled={busy} onClick={()=>decide('accept')}>أوافق على المستند المعروض</button><button disabled={busy} onClick={()=>decide('reject')}>لا أوافق</button></div>:<p>الرابط منتهي أو تم استخدامه.</p>}</>}
 <p role="status">{message}</p></main>
}
