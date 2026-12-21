import test from 'node:test';
import assert from 'node:assert/strict';
import {americanJournal,ACCOUNTING_STAGES} from '../src/accounting-trace.ts';
const row=(changes={})=>({entry_id:'e1',entry_date:'2026-12-21',memo:'فاتورة شراء',status:'posted',source_kind:'purchase_invoice',source_id:'doc',source_number:'120',code:'5100',name:'المصروفات التشغيلية',kind:'expense',debit:'100.00',credit:'0.00',...changes});
test('American journal is a balanced view of posted entries',()=>{
 const result=americanJournal([row(),row({code:'2100',name:'الموردون',kind:'liability',debit:'0.00',credit:'100.00'})]);
 assert.equal(result.length,1);assert.equal(result[0].balanced,true);assert.equal(result[0].debit,'100.00');assert.equal(result[0].source,'purchase_invoice');
});
test('unbalanced entries are visibly flagged',()=>{
 assert.equal(americanJournal([row()])[0].balanced,false);
});
test('distinct journals are never merged',()=>{
 assert.equal(americanJournal([row(),row({entry_id:'e2'})]).length,2);
});
test('financial stages keep journal, American view, ledger, trial and statements separate',()=>{
 assert.deepEqual(ACCOUNTING_STAGES.map(x=>x.id),['source','validation','journal','american','ledger','trial','statements']);
});
test('large SAR decimals sum without float rounding',()=>{
 let r=americanJournal([row({debit:'0.10'}),row({debit:'0.20'}),row({code:'2100',debit:'0.00',credit:'0.30'})]);
 assert.equal(r[0].debit,'0.30');assert.equal(r[0].balanced,true);
});
