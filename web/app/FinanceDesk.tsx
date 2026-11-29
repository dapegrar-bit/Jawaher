'use client';
import {useState, type FormEvent} from 'react';

const tracks = [
  {icon:'▤',title:'الدورة المحاسبية',detail:'تتبّعي أثر القيد حتى القوائم المالية.',steps:[['تهيئة الحسابات','accounts'],['مراجعة اليومية','journals'],['تتبّع حركة الحساب','ledger'],['مطابقة الأرصدة','trial'],['قراءة القوائم','financial']]},
  {icon:'⇄',title:'الفوترة والتحصيل',detail:'من بطاقة العميل إلى متابعة المبالغ المستحقة.',steps:[['اختيار العميل','contacts'],['مراجعة فاتورة البيع','sales'],['متابعة أعمار الذمم','aging'],['مطابقة الحساب','ledger']]},
  {icon:'⚖',title:'الخدمات القانونية والامتثال المحاسبي',detail:'ملف عمل للمراجعة مع المحاسب والمستشار القانوني.',steps:[['تحديد طرف المعاملة','contacts'],['مراجعة مستندات الشراء','purchases'],['فحص جاهزية الفوترة','compliance'],['مراجعة سجل الإجراءات','audit'],['تعيين مهمة متابعة','/suite/management/index.html#tasks']]},
  {icon:'◫',title:'الإدارة والتشغيل',detail:'نظّمي التكليفات والباقات والاشتراكات والمدفوعات.',steps:[['توزيع المهام','/suite/management/index.html#tasks'],['تعريف الباقات','/suite/management/index.html#plans'],['متابعة الاشتراكات','/suite/management/index.html#subscriptions'],['مراجعة التحصيل الإداري','/suite/management/index.html#payments']]},
  {icon:'⚙',title:'أدمن المنشأة',detail:'متابعة الفترات المالية والتدقيق والاستمرارية.',owner:true,steps:[['مراجعة الفترات وإقفالها','settings'],['تتبّع سجل التدقيق','audit'],['نسخ بيانات الإدارة','/suite/management/index.html#backup']]}
];
export function ServiceTracks({owner,go}:{owner:boolean;go:(key:string)=>void}){
  return <div className="track-grid">{tracks.filter(t=>!t.owner||owner).map(track=><section className="track" key={track.title}><i aria-hidden="true">{track.icon}</i><h2>{track.title}</h2><p>{track.detail}</p><ol>{track.steps.map(([label,key])=><li key={key}>{key.startsWith('/')?<a href={key}>{label} ←</a>:<button onClick={()=>go(key)}>{label} ←</button>}</li>)}</ol></section>)}</div>;
}
type Row={entry:string;date:string;memo:string;debit:string;credit:string;balance:string};
type Statement={code:string;name:string;opening:string;closing:string;rows:Row[]};
const balance=(v:string)=>Number(v)===0?'0.00':v.startsWith('-')?v.slice(1)+' دائن':v+' مدين';
export function Ledger({cid,accounts,initial}:{cid:string;accounts:{id:string;code:string;name:string}[];initial:string}){
  const today=new Date().toISOString().slice(0,10);
  const [id,setId]=useState(initial),[from,setFrom]=useState(today.slice(0,4)+'-01-01'),[to,setTo]=useState(today);
  const [report,setReport]=useState<Statement|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  async function show(e:FormEvent){e.preventDefault();setBusy(true);setError('');setReport(null);
    try{const res=await fetch('/backend/companies/'+cid+'/ledger/'+id+'?'+new URLSearchParams({from,to}),{cache:'no-store'});
      if(res.status===401){location.replace('/');return;}if(!res.ok)throw Error('تعذّر تحميل كشف الحساب.');setReport(await res.json());
    }catch{setError('تعذّر تحميل كشف الحساب. راجعي الاتصال والفترة المحددة.');}finally{setBusy(false);}}
  return <section className="track"><form onSubmit={show} onChange={()=>setReport(null)}><fieldset disabled={busy} className="ledger-controls"><label>الحساب<select required value={id} onChange={e=>setId(e.target.value)}><option value="">اختاري الحساب</option>{accounts.map(a=><option key={a.id} value={a.id}>{a.code} · {a.name}</option>)}</select></label><label>من<input required type="date" value={from} max={to} onChange={e=>setFrom(e.target.value)}/></label><label>إلى<input required type="date" value={to} min={from} onChange={e=>setTo(e.target.value)}/></label><button className="primary">عرض الحركة</button></fieldset></form>
  <p role="status">{busy?'جارٍ استخراج الحركات…':error}</p>{report&&<><h2>{report.code} · {report.name}</h2><p>رصيد أول الفترة <b>{balance(report.opening)}</b>　 |　 رصيد آخر الفترة <b>{balance(report.closing)}</b></p><div className="table-wrap"><table><thead><tr>{['التاريخ','مرجع القيد','البيان','مدين','دائن','الرصيد الجاري'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{report.rows.map((r,i)=><tr key={i}><td>{r.date}</td><td title={r.entry}>{r.entry.slice(0,8)}</td><td>{r.memo}</td><td>{r.debit}</td><td>{r.credit}</td><td>{balance(r.balance)}</td></tr>)}</tbody></table></div>{!report.rows.length&&<p>لا توجد حركة مرحّلة لهذا الحساب في الفترة المحددة.</p>}</>}</section>;
}
export function Assistant({cid,go}:{cid:string;go:(key:string)=>void}){
 const [question,setQuestion]=useState(''),[busy,setBusy]=useState(false),[reply,setReply]=useState<{mode:string;text:string;target?:string}|null>(null);
 async function ask(q:string){if(!q.trim()||busy)return;setQuestion(q);setBusy(true);setReply(null);
 try{const res=await fetch('/backend/companies/'+cid+'/assistant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q})});
 if(res.status===401){location.replace('/');return;}const data=await res.json();if(!res.ok)throw Error(typeof data.message==='string'?data.message:'تعذّر الاتصال');setReply(data);}
 catch(e){setReply({mode:'حالة الاتصال',text:(e as Error).message});}finally{setBusy(false);}}
 return <section className="track assistant"><i aria-hidden="true">✦</i><h2>اسألي بصيرة</h2><p>مساعدك المحاسبي العام: القيود، التكاليف، المعايير، التحليل المالي والضرائب. عند تشغيل النموذج المحلي يمكنك طرح أسئلة خارج المنصة.</p><div className="chips">{['كم قيدًا ينتظر الترحيل؟','كيف أتابع التحصيل؟','كيف أراجع حركة حساب؟','ما الفرق بين الأساس النقدي والاستحقاق؟','كيف أحسب نقطة التعادل؟'].map(q=><button key={q} disabled={busy} onClick={()=>ask(q)}>{q}</button>)}</div><form onSubmit={e=>{e.preventDefault();ask(question);}}><label>سؤالك<textarea required maxLength={2000} value={question} onChange={e=>setQuestion(e.target.value)}/></label><button disabled={busy||!question.trim()} className="primary">{busy?'جارٍ إعداد الإجابة…':'إرسال السؤال'}</button></form>{reply&&<div className="answer" role="status"><b>{reply.mode}</b><p>{reply.text}</p>{reply.target&&<button className="text-action" onClick={()=>go(reply.target!)}>فتح الأداة المقترحة ←</button>}</div>}</section>;
}
