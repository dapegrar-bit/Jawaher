import {parseHalalas,formatHalalas} from './money.ts';
export type QuoteLine={description:string;quantity:number;unitPrice:string;taxRate:0|15};
export function quoteTotals(input:unknown){
 if(!Array.isArray(input)||input.length<1||input.length>100)throw new Error('يلزم بند واحد إلى 100 بند');
 let net=0n,tax=0n;
 const lines:QuoteLine[]=input.map((x:any)=>{
  if(!x||typeof x.description!=='string'||!x.description.trim()||x.description.length>500)throw new Error('وصف البند غير صالح');
  if(!Number.isSafeInteger(x.quantity)||x.quantity<1||x.quantity>100000)throw new Error('كمية غير صالحة');
  if(x.taxRate!==0&&x.taxRate!==15)throw new Error('المعدل التجريبي 0 أو 15 فقط');
  const price=parseHalalas(x.unitPrice);if(price<=0n)throw new Error('السعر يجب أن يكون موجبًا');
  const lineNet=price*BigInt(x.quantity),lineTax=(lineNet*BigInt(x.taxRate)+50n)/100n;
  net+=lineNet;tax+=lineTax;
  return {description:x.description.trim(),quantity:x.quantity,unitPrice:formatHalalas(price),taxRate:x.taxRate};
 });
 if(net+tax>999999999999999999n)throw new Error('المبلغ يتجاوز الحد المسموح');
 return {lines,net:formatHalalas(net),tax:formatHalalas(tax),gross:formatHalalas(net+tax)};
}
