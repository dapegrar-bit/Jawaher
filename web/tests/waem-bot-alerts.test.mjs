import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWaemAlerts,getRiyadhDate} from '../app/waem-bot-alerts.ts';

test('overdue with outstanding is shown; paid records are not',()=>{
 const alerts=makeWaemAlerts({today:'2026-12-21',aging:[{kind:'sale',document_no:'5',due_date:'2026-12-18',outstanding:'180.00',contact_name:'عميل'},{kind:'sale',document_no:'6',due_date:'2026-12-17',outstanding:'0'}]});
 assert.equal(alerts.length,1);assert.equal(alerts[0].category,'overdue');assert.equal(alerts[0].target,'aging');
});
test('due today is separate from overdue',()=>{
 const alerts=makeWaemAlerts({today:'2026-12-21',aging:[{kind:'purchase',document_no:'7',due_date:'2026-12-21',outstanding:'20'}]});assert.equal(alerts[0].category,'due');
});
test('awaiting approval never labels client overdue',()=>{
 const alerts=makeWaemAlerts({followups:[{id:'q1',reference:'Q-10',customer_status:'awaiting'}]});assert.equal(alerts[0].category,'approval');assert.doesNotMatch(alerts[0].description,/متأخر/);
});
test('unverified customer payment is not called confirmed',()=>{
 const alerts=makeWaemAlerts({followups:[{id:'p1',reference:'P-10',payment_status:'customer_reported'}]});assert.equal(alerts[0].category,'payment');assert.match(alerts[0].description,/ليس إثبات تحصيل/);
});
test('updates, maintenance, and drafts are listed, archived posts excluded',()=>{
 const alerts=makeWaemAlerts({board:[{id:'a',kind:'update',body:'أضيفت خدمة جديدة'},{id:'b',kind:'maintenance',body:'صيانة اليوم'},{id:'c',kind:'news',body:'قديم',closed:true}],draftJournals:2});assert.equal(alerts.length,3);assert.ok(alerts.some(a=>a.target==='journals'));
});
test('no alerts when sources empty',()=>assert.deepEqual(makeWaemAlerts({}),[]));
test('Riyadh date is ISO formatted',()=>assert.equal(getRiyadhDate(new Date('2026-12-20T22:00:00Z')),'2026-12-21'));
