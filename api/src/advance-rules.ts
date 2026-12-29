/** قواعد الدفعات المقدمة بالمبالغ الصحيحة بالهللة؛ لا تحتسب ضرائب الدفعة تلقائيًا. */
export type AdvanceSettlementInput={
 kind:'customer'|'supplier';documentKind:'sale'|'purchase';
 contactId:string;invoiceContactId:string;date:string;advanceDate:string;
 gross:bigint;allocated:bigint;invoiceGross:bigint;invoicePaid:bigint;amount:bigint;
};
export function validateAdvanceSettlement(i:AdvanceSettlementInput):string|null{
 if(i.contactId!==i.invoiceContactId)return 'لا يمكن تسوية دفعة تخص جهة أخرى';
 if(i.documentKind!==(i.kind==='customer'?'sale':'purchase'))return 'نوع الفاتورة لا يطابق نوع الدفعة';
 if(i.date<i.advanceDate)return 'لا يمكن تخصيص دفعة بتاريخ يسبق قبضها أو صرفها';
 if(i.amount<=0n)return 'مبلغ التسوية يجب أن يكون موجبًا';
 if(i.allocated<0n||i.gross<0n||i.allocated>i.gross)return 'رصيد الدفعة المقدمة غير سليم';
 if(i.invoicePaid<0n||i.invoiceGross<0n||i.invoicePaid>i.invoiceGross)return 'رصيد الفاتورة غير سليم';
 if(i.amount>i.gross-i.allocated)return 'قيمة التسوية أكبر من الرصيد المتبقي للدفعة المقدمة';
 if(i.amount>i.invoiceGross-i.invoicePaid)return 'قيمة التسوية أكبر من رصيد الفاتورة المستحق';
 return null;
}
