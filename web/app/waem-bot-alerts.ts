/** Pure alert mapping from the signed-in company's existing API responses. */
export type BotAlert={id:string;category:'overdue'|'due'|'approval'|'payment'|'update'|'welcome'|'review';title:string;description:string;target:string;priority:number};
export type AgingSource={kind?:string;document_no?:string|number;due_date?:string;outstanding?:string;contact_name?:string;overdue_days?:number};
export type FollowupSource={id?:string;kind?:string;reference?:string;customer_status?:string;payment_status?:string;document_status?:string};
export type BoardSource={id?:string;kind?:string;body?:string;closed?:boolean};
export function getRiyadhDate(now:Date=new Date()):string{
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  const get=(key:string)=>parts.find(part=>part.type===key)?.value||'';
  return `${get('year')}-${get('month')}-${get('day')}`;
}
export function makeWaemAlerts(input:{aging?:AgingSource[];followups?:FollowupSource[];board?:BoardSource[];draftJournals?:number;today?:string}):BotAlert[]{
 const today=input.today||getRiyadhDate();const items:BotAlert[]=[];
 for(const d of input.aging||[]){
   const day=String(d.due_date||'').slice(0,10);const ref=String(d.document_no||'—');
   if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!day||!(Number(d.outstanding)>0))continue;
   const sale=d.kind==='sale'; const label=sale?'فاتورة بيع':'فاتورة شراء';
   if(day<today)items.push({id:`aging:${d.kind}:${ref}`,category:'overdue',priority:100,title:`فاتورة متأخرة: ${ref}`,description:`${label} على ${d.contact_name||'جهة مسجلة'} · تاريخ الاستحقاق ${day} · المتبقي ${d.outstanding} ر.س`,target:'aging'});
   else if(day===today)items.push({id:`due:${d.kind}:${ref}`,category:'due',priority:85,title:`استحقاق اليوم: ${ref}`,description:`${label} مستحقة اليوم، راجعي حالة السداد في أعمار الذمم.`,target:'aging'});
 }
 for(const f of input.followups||[]){
   if(!f.id||f.document_status==='closed')continue;
   const ref=f.reference||'بدون مرجع';
   if(f.customer_status==='awaiting')items.push({id:`followup:${f.id}:approval`,category:'approval',priority:72,title:`بانتظار رد العميل: ${ref}`,description:'عرض سعر أو عقد أُرسل للمراجعة. هذه متابعة دون افتراض تأخر العميل عن موعد محدد.',target:'waem-followups'});
   if(f.payment_status==='requires_reconciliation'||f.payment_status==='customer_reported')items.push({id:`followup:${f.id}:payment`,category:'payment',priority:90,title:`دفع يحتاج تحققًا: ${ref}`,description:'بلاغ الدفع ليس إثبات تحصيل؛ راجعي عملية الدفع والمطابقة قبل التأكيد.',target:'waem-followups'});
   else if(f.payment_status==='awaiting_provider')items.push({id:`followup:${f.id}:provider`,category:'payment',priority:62,title:`انتظار مزود الدفع: ${ref}`,description:'عملية متابعة معلّقة، ولا يوجد تأكيد بنجاح الدفع.',target:'waem-followups'});
 }
 for(const b of input.board||[]){
   if(b.closed||!['update','maintenance','news'].includes(b.kind||'')||!b.body?.trim())continue;
   items.push({id:`board:${b.id||b.body}`,category:'update',priority:b.kind==='maintenance'?80:50,title:b.kind==='maintenance'?'تنبيه صيانة':b.kind==='update'?'تحديث منشور':'إعلان من المنشأة',description:b.body.slice(0,220),target:'news'});
 }
 if(Number(input.draftJournals)>0)items.push({id:'journal:drafts',category:'review',priority:58,title:'قيود تحتاج مراجعة',description:`يوجد ${input.draftJournals} قيد/قيود مسودة لم تُرحّل بعد.`,target:'journals'});
 return items.sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id)).slice(0,25);
}
