/**
 * Advance tax review arithmetic, in halalas only.
 * These helpers do NOT issue ZATCA-compliant invoices, signatures, or VAT filings.
 */
export type VatClass='unclassified'|'taxable_advance'|'other_wallet';
export type VatCategory='S'|'Z'|'E'|'O';
export type VatMoney={base:bigint;tax:bigint;gross:bigint};
export function rateToBps(value:unknown):number {
  if(typeof value!=='string' || !/^(?:0|[1-9]\d?)(?:\.\d{1,2})?$/.test(value))throw Error('نسبة الضريبة يجب أن تكون بين صفر و99.99 بدقة منزلتين');
  const [whole,decimal='']=value.split('.');
  const bps=Number(whole)*100+Number(decimal.padEnd(2,'0'));
  if(bps>9999)throw Error('نسبة ضريبة غير صالحة');
  return bps;
}
export function splitIncludedVat(gross:bigint,rateBps:number):VatMoney {
  if(gross<0n||!Number.isInteger(rateBps)||rateBps<0||rateBps>9999)throw Error('مدخلات احتساب الضريبة غير صالحة');
  const divisor=10000n+BigInt(rateBps);
  const base=(gross*10000n+divisor/2n)/divisor;
  return {base,tax:gross-base,gross};
}
export function splitAllocation(originalGross:bigint,previous:bigint,amount:bigint,rateBps:number):VatMoney {
  if(originalGross<0n||previous<0n||amount<=0n||previous+amount>originalGross)throw Error('التخصيص تجاوز الدفعة الأصلية');
  const after=splitIncludedVat(previous+amount,rateBps);
  const before=splitIncludedVat(previous,rateBps);
  return {base:after.base-before.base,tax:after.tax-before.tax,gross:amount};
}
export type PrepaymentReference={invoiceNo:string;issueDate:string;issueTime:string;category:VatCategory;rateBps:number;base:bigint;tax:bigint;gross:bigint};
export function validatePrepaymentReferences(references:PrepaymentReference[],bt113:bigint):string|null {
  if(!references.length && bt113!==0n)return 'لا يمكن إظهار مبلغ مسوى دون مرجع فاتورة مقدمة';
  if(references.some(r=>!r.invoiceNo||r.base<0n||r.tax<0n||r.base+r.tax!==r.gross))return 'سجل أساس وضريبة الدفعات غير متوازن';
  if(references.reduce((n,r)=>n+r.gross,0n)!==bt113)return 'BT-113 لا يساوي مجموع أساس وضريبة المبالغ المسواة';
  if(references.some(r=>{const expected=(r.base*BigInt(r.rateBps)+5000n)/10000n;const difference=expected>=r.tax?expected-r.tax:r.tax-expected;return difference>1n;}))return 'معادلة الفئة الضريبية غير متطابقة';
  return null;
}
export const sar=(v:bigint)=>`${v/100n}.${(v%100n).toString().padStart(2,'0')}`;
export function reviewSettlement(invoiceNo:string,invoiceTotal:bigint,entries:PrepaymentReference[]){
  const prepaid=entries.reduce((n,r)=>n+r.gross,0n);
  const reason=validatePrepaymentReferences(entries,prepaid);
  if(reason)throw Error(reason);
  if(prepaid>invoiceTotal)throw Error('المبلغ المسوى أكبر من قيمة الفاتورة');
  return {
    reviewOnly:true,
    standardInvoiceType:'388',
    invoiceNo,
    'BT-112':sar(invoiceTotal),
    'BT-113':sar(prepaid),
    'BT-114':'0.00',
    'BT-115':sar(invoiceTotal-prepaid),
    references:entries.map(e=>({
      'KSA-26':e.invoiceNo,'KSA-28':e.issueDate,'KSA-29':e.issueTime,'KSA-30':'386',
      'KSA-31':sar(e.base),'KSA-32':sar(e.tax),'KSA-33':e.category,'KSA-34':(e.rateBps/100).toFixed(2),
      amount:sar(e.gross), referenceLineQuantity:0,referenceLineValue:'0.00'
    })),
    warning:'مراجعة داخلية فقط، لا يمثل هذا النموذج XML متوافقًا مع UBL أو توقيعًا أو ربطًا مع زاتكا.'
  };
}

/** XML-shaped diagnostic artifact; intentionally NOT UBL 2.1 or suitable for ZATCA submission. */
export function reviewXml(preview:ReturnType<typeof reviewSettlement>):string {
  const xmlEscape=(value:string)=>value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
  const fields=['BT-112','BT-113','BT-114','BT-115'] as const;
  const result=['<?xml version="1.0" encoding="UTF-8"?>','<JawaherAdvanceReview status="REVIEW_ONLY_NOT_ZATCA" version="5.2">',
    `  <InvoiceNumber>${xmlEscape(preview.invoiceNo)}</InvoiceNumber>`,
    ...fields.map(k=>`  <Field id="${k}">${xmlEscape(preview[k])}</Field>`),
    '  <PrepaymentReferences>',
    ...preview.references.flatMap(ref=>['    <Reference originalInvoiceType="386">',...Object.entries(ref).map(([key,value])=>`      <Field id="${xmlEscape(key)}">${xmlEscape(String(value))}</Field>`),'    </Reference>']),
    '  </PrepaymentReferences>','  <Warning>NOT_VALID_FOR_FILING_SIGNING_REPORTING_OR_CLEARANCE</Warning>','</JawaherAdvanceReview>'];
  return result.join('\n');
}
