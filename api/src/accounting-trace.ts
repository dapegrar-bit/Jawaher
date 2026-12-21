// WAEM 2.7: read-only accounting provenance. No duplicate ledger or postings.
// Mirrors the existing integer-halalah invariant, without JS floating point.
function parseHalalas(value:string):bigint {
 if(!/^(0|[1-9]\d{0,15})(?:\.\d{1,2})?$/.test(value))throw Error('Invalid SAR amount');
 const [whole,fraction='']=value.split('.');return BigInt(whole)*100n+BigInt(fraction.padEnd(2,'0'));
}
function formatHalalas(value:bigint):string {return `${value/100n}.${String(value%100n).padStart(2,'0')}`;}
export type TraceLine = {entry_id:string; entry_date:string; memo:string; status:string; source_kind:string; source_id:string|null; source_number:string|null; code:string; name:string; kind:string; debit:string; credit:string};
export function americanJournal(rows:TraceLine[]) {
  const docs=new Map<string,{id:string;date:string;memo:string;source:string;sourceId:string|null;sourceNumber:string|null;accounts:Record<string,{code:string;name:string;debit:string;credit:string}>;debit:bigint;credit:bigint}>();
  for(const r of rows){
    let entry=docs.get(r.entry_id);
    if(!entry){entry={id:r.entry_id,date:r.entry_date,memo:r.memo,source:r.source_kind,sourceId:r.source_id,sourceNumber:r.source_number,accounts:{},debit:0n,credit:0n};docs.set(r.entry_id,entry)}
    const key=r.code;const acc=entry.accounts[key]??{code:key,name:r.name,debit:'0.00',credit:'0.00'};
    acc.debit=formatHalalas(parseHalalas(acc.debit)+parseHalalas(r.debit));
    acc.credit=formatHalalas(parseHalalas(acc.credit)+parseHalalas(r.credit));entry.accounts[key]=acc;
    entry.debit+=parseHalalas(r.debit);entry.credit+=parseHalalas(r.credit);
  }
  return Array.from(docs.values()).map(r=>({id:r.id,date:r.date,memo:r.memo,source:r.source,sourceId:r.sourceId,sourceNumber:r.sourceNumber,accounts:Object.values(r.accounts).sort((a,b)=>a.code.localeCompare(b.code)),debit:formatHalalas(r.debit),credit:formatHalalas(r.credit),balanced:r.debit===r.credit}));
}
export const ACCOUNTING_STAGES=[
 {id:'source',label:'المستند المصدر',details:'عرض سعر / عقد / فاتورة بيع أو شراء / سند'},
 {id:'validation',label:'الفحص والاعتماد',details:'الصلاحيات والضريبة والفترة وتوازن القيد'},
 {id:'journal',label:'دفتر اليومية العامة',details:'قيد واحد بمفتاح منع تكرار'},
 {id:'american',label:'اليومية الأمريكية',details:'عرض تبويبي للقيود نفسها — لا ترحيل مستقل'},
 {id:'ledger',label:'دفتر الأستاذ العام',details:'حركة كل حساب من القيود المرحلة'},
 {id:'trial',label:'ميزان المراجعة',details:'أرصدة الحسابات في تاريخ محدد'},
 {id:'statements',label:'القوائم المالية',details:'الدخل والمركز المالي والتدفقات بعد التسويات'}
] as const;
