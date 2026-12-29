'use client';
import {FormEvent,useCallback,useEffect,useMemo,useState} from 'react';

type Contact={id:string;name:string;kind:'customer'|'supplier'|'both'};
type Doc={id:string;document_no:number;contact_id:string;status:string;grand_total:string;paid_total:string;kind:'sale'|'purchase'};
type Advance={id:string;contact_id:string;contact_name:string;kind:'customer'|'supplier';received_on:string;amount:string;allocated_total:string;remaining:string;reference:string|null;notes:string|null};
type Allocation={id:string;advance_id:string;document_id:string;document_no:number;amount:string;allocated_on:string};
type Data={items:Advance[];allocations:Allocation[]};
type TaxProfile={advance_id:string;classification:string;receipt_reference:string|null;tax_category:string;tax_rate_bps:number;base_amount:string;tax_amount:string;gross_amount:string;remaining:string;invoice_number:string|null;invoice_uuid:string|null;issued_at:string|null;contact_name:string};
type TaxLink={allocation_id:string;advance_id:string;document_id:string;document_no:number;original_invoice_number:string;base_amount:string;tax_amount:string;gross_amount:string;tax_category:string;tax_rate_bps:number};
type Promo={id:string;contact_name:string;credit_amount:string;notes:string|null};
type Refund={id:string;advance_id:string;requested_amount:string;reason:string;status:string};
type ChargeEvent={id:string;contact_name:string;provider:string;external_id:string;event_status:string;attempted_amount:string};
type TaxTrace={profiles:TaxProfile[];links:TaxLink[];promotionalCredits:Promo[];refundReviews:Refund[];chargeEvents:ChargeEvent[];reviewOnly:boolean};
const emptyTrace:TaxTrace={profiles:[],links:[],promotionalCredits:[],refundReviews:[],chargeEvents:[],reviewOnly:true};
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
 const [trace,setTrace]=useState<TaxTrace>(emptyTrace),[traceError,setTraceError]=useState('');
 const [taxClass,setTaxClass]=useState<'unclassified'|'taxable_advance'|'other_wallet'>('unclassified'),[taxCategory,setTaxCategory]=useState('S'),[taxRate,setTaxRate]=useState('15'),[receiptReference,setReceiptReference]=useState(''),[receiptVerified,setReceiptVerified]=useState(false);
 const [externalNumber,setExternalNumber]=useState(''),[externalUuid,setExternalUuid]=useState(''),[externalIssuedAt,setExternalIssuedAt]=useState(''),[externalXml,setExternalXml]=useState('');
 const [promoContact,setPromoContact]=useState(''),[promoAmount,setPromoAmount]=useState(''),[promoNotes,setPromoNotes]=useState('');
 const [refundAmount,setRefundAmount]=useState(''),[refundReason,setRefundReason]=useState('');
 const [attemptContact,setAttemptContact]=useState(''),[attemptReference,setAttemptReference]=useState(''),[attemptAmount,setAttemptAmount]=useState(''),[attemptStatus,setAttemptStatus]=useState('failed');
 const [preview,setPreview]=useState(''),[previewXml,setPreviewXml]=useState(''),[previewBusy,setPreviewBusy]=useState(false);

 const [contacts,setContacts]=useState<Contact[]>([]),[sales,setSales]=useState<Doc[]>([]),[purchases,setPurchases]=useState<Doc[]>([]);
 const [busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[message,setMessage]=useState('');
 const [filter,setFilter]=useState<'all'|'customer'|'supplier'>('all');
 const [kind,setKind]=useState<'customer'|'supplier'>('customer'),[contactId,setContactId]=useState(''),[value,setValue]=useState(''),[date,setDate]=useState(today()),[reference,setReference]=useState(''),[notes,setNotes]=useState('');
 const [selected,setSelected]=useState(''),[documentId,setDocumentId]=useState(''),[allocationAmount,setAllocationAmount]=useState(''),[allocationDate,setAllocationDate]=useState(today());
 const load=useCallback(async()=>{
  try{const [d,c,s,p]=await Promise.all([api<Data>(root+'/advances'),api<Contact[]>(root+'/contacts'),api<Doc[]>(root+'/documents/sale'),api<Doc[]>(root+'/documents/purchase')]);
   setData(d);setContacts(c);setSales(s);setPurchases(p);
   try{setTrace(await api<TaxTrace>(root+'/advance-tax/trace'));setTraceError('');}catch(e){setTrace(emptyTrace);setTraceError('سجل الضريبة والمحفظة غير متاح: تأكدي من تطبيق ترحيل قاعدة البيانات 013.');}

  }catch(e){setMessage((e as Error).message)}finally{setLoading(false)}
 },[root]);
 useEffect(()=>{void load()},[load]);
 const items=data.items.filter(a=>filter==='all'||a.kind===filter);
 const active=data.items.find(a=>a.id===selected)||null;
 const invoices=(active?.kind==='customer'?sales:purchases).filter(d=>active&&d.contact_id===active.contact_id&&['issued','partial'].includes(d.status)&&Number(d.grand_total)>Number(d.paid_total));
 const balances=useMemo(()=>({customer:data.items.filter(a=>a.kind==='customer').reduce((n,a)=>n+Number(a.remaining),0),supplier:data.items.filter(a=>a.kind==='supplier').reduce((n,a)=>n+Number(a.remaining),0)}),[data]);
 async function create(e:FormEvent){e.preventDefault();setBusy(true);setMessage('');try{
  await api(root+'/advances',{kind,contactId,amount:value,date,reference,notes,
   taxClassification:kind==='customer'?taxClass:'unclassified',taxCategory,taxRate,receiptReference,receiptVerified,
   idempotencyKey:crypto.randomUUID()});
  setValue('');setReference('');setNotes('');setContactId('');setReceiptReference('');setReceiptVerified(false);
  setMessage('تم تسجيل الدفعة وقيدها. تصنيف الضريبة سجل للمراجعة فقط؛ لم تصدر فاتورة 386 رسمية.');await load();
 }catch(e){setMessage((e as Error).message)}finally{setBusy(false)}}
 async function allocate(e:FormEvent){e.preventDefault();if(!active)return; if(!confirm('هل تريدين تسوية الدفعة مع الفاتورة؟ سيتم إنشاء قيد تسوية وتحديث رصيد الفاتورة، من دون حركة بنكية جديدة.'))return;
  setBusy(true);setMessage('');try{
   await api(root+`/advances/${active.id}/allocations`,{documentId,amount:allocationAmount,date:allocationDate,idempotencyKey:crypto.randomUUID()});
   setDocumentId('');setAllocationAmount('');setMessage('تمت التسوية وتحديث الفاتورة والقيود مع حفظ سجل الإجراء.');await load();
  }catch(e){setMessage((e as Error).message)}finally{setBusy(false)}
 }
 async function recordEvidence(e:FormEvent){e.preventDefault();if(!active)return;setBusy(true);setMessage('');try{
   await api(root+`/advances/${active.id}/external-invoice`,{invoiceNumber:externalNumber,invoiceUuid:externalUuid,issuedAt:new Date(externalIssuedAt).toISOString(),originalXml:externalXml});
   setExternalNumber('');setExternalUuid('');setExternalXml('');setMessage('تم أرشفة XML الأصلي ومرجع 386 بوصفه مستندًا خارجيًا غير متحقق منه مع زاتكا.');await load();
  }catch(e){setMessage((e as Error).message)}finally{setBusy(false)} }
 async function grantPromo(e:FormEvent){e.preventDefault();setBusy(true);setMessage('');try{
  await api(root+'/wallet/promotional-credits',{contactId:promoContact,amount:promoAmount,notes:promoNotes,idempotencyKey:crypto.randomUUID()});
  setPromoAmount('');setPromoNotes('');setPromoContact('');setMessage('أضيف رصيد ترويجي منفصل دون حركة نقدية أو قيد محاسبي.');await load();
 }catch(e){setMessage((e as Error).message)}finally{setBusy(false)} }
 async function recordAttempt(e:FormEvent){e.preventDefault();setBusy(true);setMessage('');try{
   await api(root+'/wallet/charge-attempts',{contactId:attemptContact,externalId:attemptReference,eventStatus:attemptStatus,amount:attemptAmount,provider:'manual_review'});
   setAttemptReference('');setAttemptAmount('');setMessage('سُجلت محاولة دفع غير مؤكدة دون قيد أو فاتورة أو زيادة رصيد.');await load();
  }catch(e){setMessage((e as Error).message)}finally{setBusy(false)} }
 async function requestRefund(e:FormEvent){e.preventDefault();if(!active)return;setBusy(true);setMessage('');try{
  await api(root+`/advances/${active.id}/refund-review`,{amount:refundAmount,reason:refundReason,idempotencyKey:crypto.randomUUID()});
  setRefundAmount('');setRefundReason('');setMessage('سُجّل طلب للمراجعة فقط؛ لم يجرِ تحويل بنكي أو إصدار إشعار دائن.');await load();
 }catch(e){setMessage((e as Error).message)}finally{setBusy(false)} }
 async function showInvoiceReview(docId:string){if(!docId)return;setPreviewBusy(true);setPreview('');try{
  const result=await api<any>(root+`/advance-tax/invoice/${docId}/review`);setPreviewXml(result.reviewXml||'');setPreview(JSON.stringify({...result,reviewXml:undefined},null,2));
 }catch(e){setMessage((e as Error).message)}finally{setPreviewBusy(false)}}
 const activeTax=trace.profiles.find(x=>x.advance_id===active?.id);
 return <div className="adv-page" dir="rtl">
  <div className="adv-heading"><div><small>ميزان جواهر · المبيعات والتشغيل</small><h2>الدفعات المقدمة والتسويات</h2><p>متابعة مقدمات العملاء والموردين، وتخصيصها للفواتير الصادرة، وترحيل الأثر إلى القيود اليومية والأستاذ.</p></div><span className="adv-symbol">◈</span></div>
  <div className="adv-warning"><b>متطلبات ملف وائم المضاف (إصدار 5.2):</b> يتم تسجيل تصنيف شحن المحفظة وحفظ المبالغ والفئات وحركة التسوية للمراجعة، ولا يصدر هذا النظام فاتورة 386 أو 388 متوافقة مع زاتكا أو إقرار VAT معتمدًا. لا تعتمدي أي إخراج رسمي قبل المراجعة الضريبية وربط ZATCA واختبارات UBL وQR والتوقيع. <br/><b>ملاحظة محاسبية وضريبية:</b> التسجيل الحالي يثبت مقدم العميل التزامًا ومقدم المورد أصلًا بالقيمة الإجمالية، دون فصل ضريبة الدفعة المقدمة أو إصدار فاتورة ضريبية لها تلقائيًا. راجعي المعالجة الضريبية وتوقيت استحقاق الضريبة والفوترة الإلكترونية مع المحاسب قبل استخدام هذه الوحدة للإنتاج؛ لا يوجد ربط ZATCA تلقائي.</div>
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
   {kind==='customer'&&<><label>تكييف المبلغ بعد مراجعة العقد والضريبة<select value={taxClass} onChange={e=>setTaxClass(e.target.value as typeof taxClass)}><option value="unclassified">غير محدد — بانتظار مراجعة</option><option value="taxable_advance">دفعة مقدمة لتوريد خاضع للضريبة</option><option value="other_wallet">شحن محفظة — غير مصنف كتوريد</option></select></label>
    {taxClass==='taxable_advance'&&<><label>فئة الضريبة<select value={taxCategory} onChange={e=>{const v=e.target.value;setTaxCategory(v);setTaxRate(v==='S'?'15':'0')}}><option value="S">قياسية (S)</option><option value="Z">صفرية (Z)</option><option value="E">معفاة (E)</option><option value="O">خارج النطاق (O)</option></select></label><label>نسبة الضريبة الأصلية %<input value={taxRate} onChange={e=>setTaxRate(e.target.value)} inputMode="decimal"/></label><label>مرجع تحصيل البنك أو بوابة الدفع (مؤكد يدويًا)<input required maxLength={180} value={receiptReference} onChange={e=>setReceiptReference(e.target.value)}/></label><label className="adv-confirm"><input type="checkbox" checked={receiptVerified} onChange={e=>setReceiptVerified(e.target.checked)}/>أؤكد أن النقد وصل فعلًا، وهذه ليست حالة دفع قيد الانتظار.</label></>}
   </>}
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
   {active.kind==='customer'&&<div className="adv-tax-details"><h4>فاتورة الدفعة 386 — بيانات الفاتورة الخارجية</h4>
    <p className="adv-muted">التكييف: {activeTax?.classification||'دفعة قديمة غير مصنفة'} · الأساس: {activeTax?fmt(activeTax.base_amount):'—'} · ضريبة المراجعة: {activeTax?fmt(activeTax.tax_amount):'—'} · إجمالي: {activeTax?fmt(activeTax.gross_amount):'—'} ر.س.</p>
    {activeTax?.invoice_number?<p className="adv-ok">فاتورة خارجية مؤرشفة رقم {activeTax.invoice_number} — لا يعني ذلك تحقق زاتكا أو استيفاء متطلبات UBL.</p>:<p className="adv-muted">لم تُرفق فاتورة 386 خارجية محفوظة لهذه الدفعة.</p>}
    {editable&&role==='owner'&&activeTax?.classification==='taxable_advance'&&!activeTax.invoice_number&&<form className="adv-form" onSubmit={recordEvidence}>
      <label>رقم الفاتورة الخارجية 386<input required value={externalNumber} onChange={e=>setExternalNumber(e.target.value)}/></label>
      <label>UUID للفاتورة الخارجية<input required value={externalUuid} onChange={e=>setExternalUuid(e.target.value)}/></label>
      <label>تاريخ ووقت إصدار الفاتورة<input required type="datetime-local" value={externalIssuedAt} onChange={e=>setExternalIssuedAt(e.target.value)}/></label>
      <label>ملف XML الأصلي الصادر من نظام فوترة معتمد<input type="file" accept=".xml,text/xml,application/xml" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>500000){setMessage('ملف XML أكبر من الحد المسموح.');return;}setExternalXml(await file.text());}}/></label>
      <button className="primary" disabled={busy||!externalXml}>أرشفة المرجع دون إصدار فاتورة جديدة</button>
    </form>}
   </div>}
   {role==='owner'&&active.kind==='customer'&&Number(active.remaining)>0&&<form className="adv-form" onSubmit={requestRefund}>
    <label>طلب مراجعة استرداد مبلغ نقدي (دون تنفيذ)<input required inputMode="decimal" value={refundAmount} onChange={e=>setRefundAmount(e.target.value)}/></label>
    <label>سبب طلب الاسترداد<input required maxLength={1000} value={refundReason} onChange={e=>setRefundReason(e.target.value)}/></label>
    <button disabled={busy} className="primary">إضافة طلب مراجعة الاسترداد</button>
   </form>}
   <h4>سجل تسويات هذه الدفعة</h4><div className="table-wrap"><table><thead><tr><th>رقم الفاتورة</th><th>تاريخ التسوية</th><th>القيمة</th></tr></thead><tbody>{data.allocations.filter(a=>a.advance_id===active.id).map(a=><tr key={a.id}><td>{a.document_no}</td><td>{String(a.allocated_on).slice(0,10)}</td><td>{fmt(a.amount)} ر.س</td></tr>)}</tbody></table></div>
  </section>}
  <section className="adv-panel adv-tax-panel">
   <h3>سجل الدفعات والضريبة والتسويات — مراجعة ZATCA</h3>
   <p className="adv-muted">المبالغ لأغراض التتبع والتحقق من التصنيف قبل الاعتماد، وليست مبالغ جاهزة لإقرار VAT. ملف 386 يجب أن يكون صادرًا خارجيًا ومؤرشفًا قبل تسوية الدفعة المصنفة خاضعة.</p>
   {traceError&&<p className="adv-warning" role="alert">{traceError}</p>}
   <div className="table-wrap"><table><thead><tr><th>العميل</th><th>التصنيف</th><th>الفاتورة الأصلية</th><th>الأساس</th><th>الضريبة</th><th>الإجمالي</th><th>غير مسوى</th></tr></thead><tbody>
    {trace.profiles.map(t=><tr key={t.advance_id}><td>{t.contact_name}</td><td>{t.classification==='taxable_advance'?'خاضعة — مراجعة':t.classification==='other_wallet'?'شحن غير مصنف كتوريد':'غير مصنفة'}</td><td>{t.invoice_number||'لم تُؤرشف'}</td><td>{fmt(t.base_amount)}</td><td>{fmt(t.tax_amount)}</td><td>{fmt(t.gross_amount)}</td><td>{fmt(t.remaining)}</td></tr>)}
   </tbody></table></div>
   <h4>ربط الفواتير اللاحقة — بيانات BT-113 وKSA-26 إلى KSA-34</h4>
   <div className="table-wrap"><table><thead><tr><th>فاتورة الخدمة</th><th>فاتورة الدفعة الأصلية</th><th>أساس مسوى</th><th>ضريبة مسواة</th><th>إجمالي مسوى</th><th>بيانات المراجعة</th></tr></thead><tbody>
    {trace.links.map(l=><tr key={l.allocation_id}><td>{l.document_no}</td><td>{l.original_invoice_number}</td><td>{fmt(l.base_amount)}</td><td>{fmt(l.tax_amount)}</td><td>{fmt(l.gross_amount)}</td><td><button type="button" disabled={previewBusy} onClick={()=>void showInvoiceReview(l.document_id)}>مراجعة 388</button></td></tr>)}
   </tbody></table></div>
   {preview&&<div className="adv-preview"><b>بيانات مراجعة حقول الفاتورة اللاحقة — ليست XML معتمدًا</b><pre dir="ltr">{preview}</pre>
      <button type="button" onClick={()=>{const blob=new Blob([preview],{type:'application/json;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='jawaher-prepayment-review.json';a.click();URL.revokeObjectURL(url);}}>تصدير بيانات المراجعة JSON</button>
      {previewXml&&<><h4>مقطع XML للمراجعة فقط، غير مطابق لـ UBL ولا يصلح للإرسال لزاتكا</h4><pre dir="ltr">{previewXml}</pre><button type="button" onClick={()=>{const blob=new Blob([previewXml],{type:'application/xml;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='jawaher-internal-review-NOT-ZATCA.xml';a.click();URL.revokeObjectURL(url);}}>تصدير XML توضيحي غير معتمد</button></>}
   </div>}
   <p className="adv-muted">تصنيف الفواتير الضريبية المبسطة/العادية، قواعد UBL وQR والتوقيع والتخليص أو الإبلاغ، وخريطة إقرار VAT تحتاج اعتمادًا واختبارات مستقلة قبل التشغيل الرسمي.</p>
  </section>
  <section className="adv-panel"><h3>محاولات شحن المحفظة التي لم يثبت تحصيلها</h3>
   <p className="adv-muted">توثيق طلبات الدفع المنتظرة أو الفاشلة أو الملغاة فقط. لا يتم إنشاء دفعة مقدمة أو إصدار فاتورة أو إضافة رصيد نقدي لهذه المحاولات.</p>
   {role==='owner'&&<form className="adv-form" onSubmit={recordAttempt}>
    <label>العميل<select required value={attemptContact} onChange={e=>setAttemptContact(e.target.value)}><option value="">اختاري عميلًا</option>{contacts.filter(c=>c.kind==='customer'||c.kind==='both').map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select></label>
    <label>رقم محاولة الدفع الخارجي<input required maxLength={180} value={attemptReference} onChange={e=>setAttemptReference(e.target.value)}/></label>
    <label>قيمة المحاولة<input required inputMode="decimal" value={attemptAmount} onChange={e=>setAttemptAmount(e.target.value)}/></label>
    <label>الحالة<select value={attemptStatus} onChange={e=>setAttemptStatus(e.target.value)}><option value="pending">بانتظار التأكيد</option><option value="failed">فاشلة</option><option value="cancelled">ملغاة</option></select></label>
    <button className="primary" disabled={busy}>تسجيل حالة بدون حركة نقدية</button>
   </form>}
   <div className="table-wrap"><table><thead><tr><th>العميل</th><th>مرجع الدفع</th><th>قيمة المحاولة</th><th>الحالة</th></tr></thead><tbody>{trace.chargeEvents.map(x=><tr key={x.id}><td>{x.contact_name}</td><td>{x.external_id}</td><td>{fmt(x.attempted_amount)}</td><td>{x.event_status==='failed'?'فاشلة':x.event_status==='cancelled'?'ملغاة':'بانتظار التأكيد'}</td></tr>)}</tbody></table></div>
  </section>
  <section className="adv-panel"><h3>المحفظة الترويجية — رصيد مجاني مستقل</h3><p className="adv-muted">الرصيد الترويجي لا يمثل نقدًا مستلمًا، ولا يُنشئ قيد بنك ولا فاتورة 386 ولا يستخدم في تسوية المبالغ النقدية تلقائيًا.</p>
   {role==='owner'&&<form className="adv-form" onSubmit={grantPromo}>
    <label>العميل<select required value={promoContact} onChange={e=>setPromoContact(e.target.value)}><option value="">اختاري عميلًا</option>{contacts.filter(c=>c.kind==='both'||c.kind==='customer').map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
    <label>قيمة الرصيد الترويجي<input required inputMode="decimal" value={promoAmount} onChange={e=>setPromoAmount(e.target.value)}/></label>
    <label>سبب الإضافة<input maxLength={1000} value={promoNotes} onChange={e=>setPromoNotes(e.target.value)}/></label>
    <button type="submit" className="primary" disabled={busy}>إضافة رصيد مجاني مستقل</button>
   </form>}
   <div className="table-wrap"><table><thead><tr><th>العميل</th><th>الرصيد الممنوح</th><th>السبب</th></tr></thead><tbody>{trace.promotionalCredits.map(x=><tr key={x.id}><td>{x.contact_name}</td><td>{fmt(x.credit_amount)}</td><td>{x.notes||'—'}</td></tr>)}</tbody></table></div>
   <h4>طلبات الاسترداد التي تنتظر المراجعة الإدارية</h4>
   <div className="table-wrap"><table><thead><tr><th>الدفعة</th><th>المبلغ</th><th>السبب</th><th>الحالة</th></tr></thead><tbody>{trace.refundReviews.map(r=><tr key={r.id}><td>{r.advance_id.slice(0,8)}</td><td>{fmt(r.requested_amount)}</td><td>{r.reason}</td><td>للمراجعة — لم ينفذ رد أو إشعار دائن</td></tr>)}</tbody></table></div>
  </section>
  <section className="adv-panel adv-map"><h3>كيف تنتقل القيود إلى الأستاذ والقوائم؟</h3><div className="adv-flow"><div>استلام عميل: مدين البنك / دائن مقدمات العملاء (2350)</div><span>↓</span><div>تسوية عميل: مدين مقدمات العملاء / دائن العملاء (1300)</div><span>↓</span><div>ترحيل اليومية ← دفتر الأستاذ ← ميزان المراجعة ← القوائم</div></div><div className="adv-flow"><div>دفع مورد: مدين مقدمات الموردين (1450) / دائن البنك</div><span>↓</span><div>تسوية مورد: مدين الموردين (2100) / دائن مقدمات الموردين</div><span>↓</span><div>تحديث رصيد فاتورة الشراء ومتابعة الذمم</div></div></section>
 </div>;
}
