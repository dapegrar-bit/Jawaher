'use client';
import {Fragment,useEffect,useState} from 'react';
type Account={code:string;name:string;debit:string;credit:string};
type Entry={id:string;date:string;memo:string;source:string;sourceId:string|null;sourceNumber:string|null;accounts:Account[];debit:string;credit:string;balanced:boolean};
type Payload={asOf:string;stages:{id:string;label:string;details:string}[];entries:Entry[];limited:boolean;note:string};
const steps=[
 ['العروض والخدمات','عروض أسعار فنية ومالية، وإصدارات وعقود','professional-quotes'],
 ['المبيعات والتحصيل','فواتير بيع ثم سند قبض وقيد تحصيل','sales'],
 ['المشتريات','فواتير مورّدين ثم اعتماد ثم سداد','purchases'],
 ['المصروفات','المصروف المثبت في فاتورة شراء لا يسجل مرة ثانية','purchases'],
 ['اليومية العامة','قيد مدين ودائن واحد لكل عملية معتمدة','journals'],
 ['دفتر الأستاذ','حركة الحساب من قيود اليومية المرحلة','ledger'],
 ['ميزان المراجعة','تجميع أرصدة حسابات المنشأة','trial'],
 ['القوائم المالية','قوائم من القيود المرحلة بعد التسويات','financial']
] as const;
export default function AccountingTrace({cid,go}:{cid:string;go:(tab:string)=>void}){
 const [data,setData]=useState<Payload|null>(null),[error,setError]=useState(''),[date,setDate]=useState(()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Riyadh'})),[loading,L]=useState(false);
 useEffect(()=>{let live=true;L(true);setError('');fetch(`/backend/companies/${cid}/accounting-trace?asOf=${date}`,{credentials:'include',cache:'no-store'}).then(async r=>{const x=await r.json();if(!r.ok)throw Error(x.message||'تعذر تحميل القيود');return x}).then(x=>{if(live)setData(x)}).catch(e=>{if(live)setError(e.message)}).finally(()=>{if(live)L(false)});return()=>{live=false}},[cid,date]);
 const codes=Array.from(new Map((data?.entries||[]).flatMap(e=>e.accounts).map(a=>[a.code,a.name])).entries()).sort(([a],[b])=>a.localeCompare(b));
 return <section className="panel full-panel" dir="rtl" id="accounting-trace">
 <div className="panel-heading"><div><h2>رحلة المعالجة المحاسبية | وائم × ميزان جواهر</h2><p>مربعات وأسهم توضح وصول المستند إلى اليومية والأستاذ والميزان والقوائم.</p></div></div>
 <p className="helptext"><strong>قاعدة أساسية:</strong> عرض السعر أو العقد لا ينشئ قيد إيراد تلقائيًا. يصدر القيد فقط عندما تستوفي العملية شروط الاعتراف ومراجعتها. اليومية الأمريكية عرض آخر لليومية العامة؛ ليست نسخة مالية مكررة.</p>
 <div className="waem-trace-flow">{(data?.stages||[
 {id:'source',label:'المستند المصدر',details:'عرض سعر، عقد، فاتورة، سند'},
 {id:'validation',label:'فحص واعتماد',details:'مراجعة المتطلبات والصلاحيات'},
 {id:'journal',label:'دفتر اليومية العامة',details:'قيود مدين ودائن'},
 {id:'american',label:'اليومية الأمريكية',details:'عرض تبويبي للقيود'},
 {id:'ledger',label:'الأستاذ العام',details:'حركات الحسابات'},
 {id:'trial',label:'ميزان المراجعة',details:'الأرصدة'},
 {id:'statements',label:'القوائم المالية',details:'الدخل والمركز المالي'}]).map((s,i)=><div className="waem-flow-wrap" key={s.id}><div className="waem-flow-box"><strong>{s.label}</strong><small>{s.details}</small></div>{i<6&&<div className="waem-flow-arrow" aria-label="ينتقل إلى المرحلة التالية">↓</div>}</div>)}</div>
 <h3>مسارات الشاشات — افتحي الوحدة الفعلية</h3><div className="waem-trace-grid">{steps.map(([title,detail,target])=><button className="waem-trace-link" type="button" key={title} onClick={()=>go(target)}><strong>{title}</strong><small>{detail}</small><span>فتح الشاشة ←</span></button>)}</div>
 <div className="waem-trace-toolbar"><h3>اليومية الأمريكية — عرض تحليلي من قاعدة البيانات</h3><label>القيود حتى تاريخ <input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label></div>
 {loading&&<p role="status">جار تحميل القيود المرحلة...</p>}{error&&<p role="alert">{error}</p>}{data?.limited&&<p role="alert">تحذير: عدد سطور البيانات يتجاوز حد العرض؛ لا تعتمدي هذه الصفحة ككشف كامل.</p>}
 {data&&<><p className="helptext">{data.note}</p><div className="table-wrap"><table><thead><tr><th>التاريخ</th><th>المرجع / المصدر</th><th>البيان</th>{codes.map(([code,name])=><th colSpan={2} key={code}>{code} — {name}</th>)}<th>المدين</th><th>الدائن</th><th>التوازن</th></tr><tr><th colSpan={3}>نوع العرض</th>{codes.map(([code])=><Fragment key={code}><th>مدين</th><th>دائن</th></Fragment>)}<th colSpan={3}>إجمالي القيد</th></tr></thead><tbody>{data.entries.map(e=><tr key={e.id}><td>{e.date}</td><td>{e.sourceNumber||e.source}</td><td>{e.memo}</td>{codes.map(([code])=>{const a=e.accounts.find(x=>x.code===code);return <Fragment key={code}><td>{a?.debit||'—'}</td><td>{a?.credit||'—'}</td></Fragment>})}<td>{e.debit}</td><td>{e.credit}</td><td>{e.balanced?'متوازن':'تحقق'}</td></tr>)}</tbody></table></div>{!data.entries.length&&<p>لا توجد قيود مرحلة حتى التاريخ المحدد. أنشئي المستند وراجعِيه ثم اعتمديه لتظهر آثاره المحاسبية.</p>}</>}
 <p className="helptext">المبيعات: فاتورة البيع ترحل إلى العملاء والإيرادات والضريبة بحسب إعدادات النسخة. المشتريات: فاتورة المورد تُرحل إلى المصروفات أو حسابها المحدد والموردين والمدخلات؛ لا تعيدي تسجيل المصروف ذاته في شاشة أخرى. التقارير الرسمية والتدفقات النقدية تحتاج استكمال قواعد التصنيف والتسويات.</p>
 </section>;
}
