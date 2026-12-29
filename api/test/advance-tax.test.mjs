import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {rateToBps,splitIncludedVat,splitAllocation,reviewSettlement,validatePrepaymentReferences} from '../src/advance-tax.ts';

test('15 percent rate as exact basis points',()=>assert.equal(rateToBps('15.00'),1500));
test('advance 11500 SAR split into 10000 plus 1500',()=>{
 assert.deepEqual(splitIncludedVat(1150000n,1500),{base:1000000n,tax:150000n,gross:1150000n});
});
test('partial settlement preserves gross and tax split',()=>{
 assert.deepEqual(splitAllocation(1150000n,0n,575000n,1500),{base:500000n,tax:75000n,gross:575000n});
 assert.deepEqual(splitAllocation(1150000n,575000n,575000n,1500),{base:500000n,tax:75000n,gross:575000n});
});
test('multiple settlements at small amount preserve original cents',()=>{
 let totalBase=0n,totalVat=0n;
 for(let i=0;i<3;i++){const m=splitAllocation(100n,BigInt(i)*33n,i===2?34n:33n,1500);totalBase+=m.base;totalVat+=m.tax;}
 const original=splitIncludedVat(100n,1500);assert.equal(totalBase,original.base);assert.equal(totalVat,original.tax);
});
test('prevents reusing a paid advance beyond its original balance',()=>assert.throws(()=>splitAllocation(100n,90n,11n,1500)));
test('does not classify promotional credit as a taxable advance',()=>assert.throws(()=>rateToBps('15.123')));
test('settlement preview links original invoice and computes balance',()=>{
 const r=reviewSettlement('SALE-01',1150000n,[{invoiceNo:'ADV-01',issueDate:'2026-12-01',issueTime:'10:30:00',category:'S',rateBps:1500,base:1000000n,tax:150000n,gross:1150000n}]);
 assert.equal(r['BT-113'],'11500.00');assert.equal(r['BT-115'],'0.00');assert.equal(r.references[0]['KSA-30'],'386');assert.equal(r.reviewOnly,true);
});
test('refuses unbalanced original prepayment references',()=>{
 const r=[{invoiceNo:'A',issueDate:'2026-12-01',issueTime:'10:30',category:'S',rateBps:1500,base:10000n,tax:1000n,gross:12000n}];
 assert.match(validatePrepaymentReferences(r,12000n),/غير متوازن/);
});
test('multiple sources can be used in a subsequent invoice',()=>{
 const r=reviewSettlement('INV-02',23000n,[
 {invoiceNo:'A1',issueDate:'2026-12-01',issueTime:'12:00',category:'S',rateBps:1500,base:5000n,tax:750n,gross:5750n},
 {invoiceNo:'A2',issueDate:'2026-12-02',issueTime:'12:00',category:'S',rateBps:1500,base:5000n,tax:750n,gross:5750n}]);
 assert.equal(r['BT-113'],'115.00');assert.equal(r['BT-115'],'115.00');assert.equal(r.references.length,2);
});
test('review XML is explicitly not ZATCA compliant',async()=>{
 const {reviewXml}=await import('../src/advance-tax.ts');
 const data=reviewSettlement('S1',11500n,[]);
 const xml=reviewXml(data);
 assert.match(xml,/REVIEW_ONLY_NOT_ZATCA/);
 assert.match(xml,/BT-113/);
 assert.doesNotMatch(xml,/<Invoice xmlns=/);
});
