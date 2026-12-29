'use client';
import {FormEvent,useCallback,useEffect,useMemo,useState} from 'react';

type Contact={id:string;name:string;kind:'customer'|'supplier'|'both'};
type Doc={id:string;document_no:number;contact_id:string;status:string;grand_total:string;paid_total:string;kind:'sale'|'purchase'};
type Advance={id:string;contact_id:string;contact_name:string;kind:'customer'|'supplier';received_on:string;amount:string;allocated_total:string;remaining:string;reference:string|null;notes:string|null};
type Allocation={id:string;advance_id:string;document_id:string;document_no:number;amount:string;allocated_on:string};
type Data={items:Advance[];allocations:Allocation[]};
const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Riyadh'});
const fmt=(v:string|number)=>new Intl.NumberFormat('ar-SA',{minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(v||0));
async function api<T>(path:string,body?:object):Promise<T>{
 const r=await fetch('/backend'+path,{credentials:'include',cache:'no-store',...(body?{method:'POST',headers:{'Content-Type':'application/json','X-Jawaher-Client':'web'},body:JSON.stringify(body)}:{})});
 const d=await r.json().catch(()=>({message:'تعذر قراءة استجابة الخادم'}));
 if(!r.ok)throw new Error(Array.isArray(d.message)?d.message.join(' - '):d.message||'تعذر إتمام العملية');return d;
}
export default function AdvancePayments({cid,role,go}:{cid:string;role:string;go:(tab:string)=>void}){
 const editable=role!=='viewer';const root=`/companies/${encodeURIComponent(cid)}`;
 const [data,setData]=useState<Data>({items:[],allocations:[]});
 const [contacts,setContacts]=useState<Contact[]>([]),[sales,setSales]=useState<Doc[]>([]),[purchases,setPurchases]=useState<Doc[]>([]);
 const [busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[message,setMessage]=useState('');
 const [filter,setFilter]=useState<'all'|'customer'|'supplier'>('all');
 const [kind,setKind]=useState<'customer'|'supplier'>('customer'),[contactId,setContactId]=useState(''),[value,setValue]=useState(''),[date,setDate]=useState(today()),[reference,setReference]=useState(''),[notes,setNotes]=useState('');
 const [selected,setSelected]=useState(''),[documentId,setDocumentId]=useState(''),[allocationAmount,setAllocationAmount]=useState(''),[allocationDate,setAllocationDate]=useState(today());
 const load=useCallback(async()=>{
  try{const [d,c,s,p]=await Promise.all([api<Data>(root+'/advances'),api<Contact[]>(root+'/contacts'),api<Doc[]>(root+'/documents/sale'),api<Doc[]>(root+'/documents/purchase')]);
   setData(d);setContacts(c);setSales(s);setPurchases(p);
  }catch(e){setMessage((e as Error).message)}finally{setLoading(false)}
 },[root]);
 useEffect(()=>{void load()},[load]);
 const items=data.items.filter(a=>filter==='all'||a.kind===filter);
 const active=data.items.find(a=>a.id===selected)||null;
 const invoices=(active?.kind==='customer'?sales:purchases).filter(d=>active&&d.contact_id===active.contact_id&&['issued','partial'].includes(d.status)&&Number(d.grand_total)>Number(d.paid_total));
 const balances=useMemo(()=>({customer:data.items.filter(a=>a.kind==='customer').reduce((n,a)=>n+Number(a.remaining),0),supplier:data.items.filter(a=>a.kind==='supplier').reduce((n,a)=>n+Number(a.remaining),0)}),[data]);
 async function create(e:FormEvent){e.preventDefault();setBusy(true);setMessage('');try{
  await api(root+'/advances',{kind,contactId,amount:value,date,reference,notes,idempotencyKey:crypto.randomUUID()});
  setValue('');setReference('');setNotes('');setContactId('');setMessage('تم تسجيل الدفعة المقدمة وترحيل قيدها. راجعي المعالجة الضريبية مع المحاسب.');await load();
 }catch(e){setMessage((e as Error).message)}finally{setBusy(false)}}
 async function allocate(e:FormEvent){e.preventDefault();if(!active)return; if(!confirm('هل تريدين تسوية الدفعة مع الفاتورة؟ سيتم إنشاء قيد تسوية وتحديث رصيد الفاتورة، من دون حركة بنكية جديدة.'))return;
  setBusy(true);setMessage('');try{
   await api(root+`/advances/${active.id}/allocations`,{documentId,amount:allocationAmount,date:allocationDate,idempotencyKey:crypto.randomUUID()});
   setDocumentId('');setAllocationAmount('');setMessage('تمت التسوية وتحديث الفاتورة والقيود مع حفظ سجل الإجراء.');await load();
  }catch(e){setMessage((e as Error).message)}finally{setBusy(false)}
 }
 return <div className="adv-page" dir="rtl">
  <div className="adv-heading"><div><small>ميزان جواهر · المبيعات والتشغيل</small><h2>الدفعات المقدمة والتسويات</h2><p>متابعة مقدمات العملاء والموردين، وتخصيصها للفواتير الصادرة، وترحيل الأثر إلى القيود اليومية والأستاذ.</p></div><span className="adv-symbol">◈</span></div>
  <div className="adv-warning"><b>ملاحظة محاسبية وضريبية:</b> التسجيل الحالي يثبت مقدم العميل التزامًا ومقدم المورد أصلًا بالقيمة الإجمالية، دون فصل ضريبة الدفعة المقدمة أو إصدار فاتورة ضريبية لها تلقائيًا. راجعي المعالجة الضريبية وتوقيت استحقاق الضريبة والفوترة الإلكترونية مع المحاسب قبل استخدام هذه الوحدة للإنتاج؛ لا يوجد ربط ZATCA تلقائي.</div>
  <div className="adv-stats"><div><small>مقدمات العملاء غير المسواة</small><strong>{fmt(balances.customer)} ر.س</strong></div><div><small>مقدمات الموردين غير المسواة</small><strong>{fmt(balances.supplier)} ر.س</strong></div><div><small>عدد الدفعات</small><strong>{data.items.length}</strong></div><div><small>عمليات التسوية</small><strong>{data.allocations.length}</strong></div></div>
  <div className="adv-shortcuts"><button onClick={()=>go('contacts')}>العملاء والموردون</button><button onClick={()=>go('sales')}>فواتير المبيعات</button><button onClick={()=>go('purchases')}>فواتير المشتريات</button><button onClick={()=>go('journals')}>القيود اليومية</button><button onClick={()=>go('ledger')}>دفتر الأستاذ</button><button onClick={()=>go('aging')}>أعمار الذمم</button><button onClick={()=>go('waem-followups')}>مركز المتابعة</button></div>
  {message&&<p className="adv-feedback" role="status">{message}</p>}
  {editable&&<section className="adv-panel"><h3>تسجيل دفعة مقدمة جديدة</h3><p className="adv-muted">يُنشأ قيد حقيقي عند الحفظ في الفترة المالية المفتوحة؛ لا تُسجّلي المبلغ مرة ثانية في سند قبض أو صرف مستقل.</p><form className="adv-form" onSubmit={create}>
   <label>نوع الدفعة<select value={kind} onChange={e=>{setKind(e.target.value as 'customer'|'supplier');setContactId('')}}><option value="customer">مستلمة من عميل</option><option value="supplier">مدفوعة لمورد</option></select></label>
   <label>{kind==='customer'?'العميل':'المورد'}<select required value={contactId} onChange={e=>setContactId(e.target.value)}><option value="">اختاري جهة الاتصال</option>{contacts.filter(c=>c.kind==='both'||c.kind===kind).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
   <label>المبلغ (ريال)<input required inputMode="decimal" placeholder="مثال: 2500.00" value={value} onChange={e=>setValue(e.target.value)}/></label>
   <label>تاريخ القبض / الصرف<input required type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
   <label>مرجع العرض أو العقد (اختياري)<input maxLength={160} value={reference} onChange={e=>setReference(e.target.value)}/></label>
   <label>ملاحظات<input maxLength={1000} value={notes} onChange={e=>setNotes(e.target.value)}/></label>
   <button className="primary" disabled={busy}>{busy?'جارٍ التنفيذ...':'حفظ وترحيل قيد الدفعة'}</button>
  </form></section>}
  <section className="adv-panel"><div className="adv-panel-head"><h3>سجل الدفعات المقدمة</h3><label>تصفية <select value={filter} onChange={e=>setFilter(e.target.value as typeof filter)}><option value="all">الكل</option><option value="customer">العملاء</option><option value="supplier">الموردون</option></select></label></div>
   <div className="table-wrap"><table><thead><tr><th>الجهة</th><th>النوع</th><th>التاريخ</th><th>المبلغ</th><th>المخصص</th><th>المتبقي</th><th>المرجع</th><th>التسوية</th></tr></thead><tbody>{items.map(a=><tr key={a.id}><td>{a.contact_name}</td><td>{a.kind==='customer'?'عميل':'مورد'}</td><td>{String(a.received_on).slice(0,10)}</td><td>{fmt(a.amount)}</td><td>{fmt(a.allocated_total)}</td><td><strong>{fmt(a.remaining)}</strong></td><td>{a.reference||'—'}</td><td><button type="button" disabled={Number(a.remaining)<=0} onClick={()=>{setSelected(a.id);setDocumentId('');setAllocationAmount('')}}>تسوية / تفاصيل</button></td></tr>)}</tbody></table></div>
   {loading?<p>جارٍ تحميل الدفعات…</p>:!items.length?<p className="adv-muted">لا توجد دفعات مسجلة ضمن هذا الاختيار.</p>:null}
  </section>
  {active&&<section className="adv-panel"><div className="adv-panel-head"><div><h3>تسوية دفعة — {active.contact_name}</h3><p>الرصيد المتاح {fmt(active.remaining)} ر.س. التسوية مرتبطة بفواتير الجهة نفسها فقط.</p></div><button type="button" onClick={()=>setSelected('')}>إغلاق</button></div>
   {editable&&Number(active.remaining)>0&&<form className="adv-form" onSubmit={allocate}>
    <label>الفاتورة الصادرة<select required value={documentId} onChange={e=>{setDocumentId(e.target.value);setAllocationAmount('')}}><option value="">اختاري فاتورة لها رصيد مستحق</option>{invoices.map(d=><option key={d.id} value={d.id}>رقم {d.document_no} · متبقٍ {fmt(Number(d.grand_total)-Number(d.paid_total))} ر.س</option>)}</select></label>
    <label>مبلغ التسوية<input required inputMode="decimal" value={allocationAmount} onChange={e=>setAllocationAmount(e.target.value)}/></label>
    <label>تاريخ التسوية<input required type="date" min={String(active.received_on).slice(0,10)} value={allocationDate} onChange={e=>setAllocationDate(e.target.value)}/></label>
    <button className="primary" disabled={busy||!documentId}>{busy?'جارٍ التنفيذ…':'اعتماد التسوية وترحيل القيد'}</button>
   </form>}
   {!invoices.length&&Number(active.remaining)>0&&<p className="adv-muted">لا توجد فاتورة صادرة غير مسددة مرتبطة بهذه الجهة. انتقلي إلى الفواتير، وأصدري الفاتورة أولًا.</p>}
   <h4>سجل تسويات هذه الدفعة</h4><div className="table-wrap"><table><thead><tr><th>رقم الفاتورة</th><th>تاريخ التسوية</th><th>القيمة</th></tr></thead><tbody>{data.allocations.filter(a=>a.advance_id===active.id).map(a=><tr key={a.id}><td>{a.document_no}</td><td>{String(a.allocated_on).slice(0,10)}</td><td>{fmt(a.amount)} ر.س</td></tr>)}</tbody></table></div>
  </section>}
  <section className="adv-panel adv-map"><h3>كيف تنتقل القيود إلى الأستاذ والقوائم؟</h3><div className="adv-flow"><div>استلام عميل: مدين البنك / دائن مقدمات العملاء (2350)</div><span>↓</span><div>تسوية عميل: مدين مقدمات العملاء / دائن العملاء (1300)</div><span>↓</span><div>ترحيل اليومية ← دفتر الأستاذ ← ميزان المراجعة ← القوائم</div></div><div className="adv-flow"><div>دفع مورد: مدين مقدمات الموردين (1450) / دائن البنك</div><span>↓</span><div>تسوية مورد: مدين الموردين (2100) / دائن مقدمات الموردين</div><span>↓</span><div>تحديث رصيد فاتورة الشراء ومتابعة الذمم</div></div></section>
 </div>;
}
