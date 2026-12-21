import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pricePreview,transitionAllowed} from '../src/hub-calculations.ts';
test('preview monetary arithmetic is exact',()=>assert.deepEqual(pricePreview('99.99',3,15),{net:'299.97',tax:'45.00',total:'344.97',currency:'SAR'}));
test('reject fractional quantities and malformed prices',()=>{assert.throws(()=>pricePreview('1.00',1.5),/الكمية/);assert.throws(()=>pricePreview('1.001',1),/decimal|digits|رقم|صيغة|منزل|قيمة|المبلغ/i)});
test('subscriptions cannot self-activate or reactivate cancelled states',()=>{assert.equal(transitionAllowed('draft','active'),true);assert.equal(transitionAllowed('cancelled','active'),false);assert.equal(transitionAllowed('draft','paused'),false)});
test('hub has separate tables from main accounting',async()=>{const {readFileSync}=await import('node:fs');const sql=readFileSync(new URL('../../db/010_waem_financial_hub.sql',import.meta.url),'utf8');assert.match(sql,/waem_hub_events/);assert.doesNotMatch(sql,/CREATE TABLE.*journal_entries/);});
