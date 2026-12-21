// Deterministic sandbox pricing; actual tax treatment requires approved rules.
import {parseHalalas,formatHalalas} from './money.ts';
export function pricePreview(unitPrice:string, quantity:number, taxRate:0|15=0){
 if(!Number.isSafeInteger(quantity)||quantity<1||quantity>100000)throw new Error('الكمية غير صالحة');
 if(taxRate!==0&&taxRate!==15)throw new Error('نسبة الضريبة التجريبية غير صالحة');
 const unit=parseHalalas(unitPrice);if(unit<=0n)throw new Error('سعر الباقة يجب أن يكون موجبًا');
 const net=unit*BigInt(quantity),tax=(net*BigInt(taxRate)+50n)/100n;
 return {net:formatHalalas(net),tax:formatHalalas(tax),total:formatHalalas(net+tax),currency:'SAR'};
}
export function transitionAllowed(current:string,next:string){
 const transitions:Record<string,string[]>={draft:['trial','active','cancelled'],trial:['active','cancelled','expired'],active:['paused','cancelled','expired'],paused:['active','cancelled'],expired:[],cancelled:[]};
 return transitions[current]?.includes(next)??false;
}
