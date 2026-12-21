import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {migrations} from '../scripts/migrate.mjs';
const sql=readFileSync(new URL('../../db/011_waem_unified_followup.sql',import.meta.url),'utf8');
const server=readFileSync(new URL('../src/server.ts',import.meta.url),'utf8');
const ui=readFileSync(new URL('../../web/app/WaemFollowups.tsx',import.meta.url),'utf8');
const approval=readFileSync(new URL('../../web/app/approval/[token]/page.tsx',import.meta.url),'utf8');
test('upgrade is registered, tenant scoped, and non destructive',()=>{
 assert.ok(migrations.includes('011_waem_unified_followup.sql'));
 for(const table of ['waem_followups','waem_followup_events','waem_customer_approval_links']) assert.ok(sql.includes(`'${table}'`));
 assert.match(sql,/FOREIGN KEY\(followup_id,company_id\)/);assert.match(sql,/format\('ALTER TABLE %I ENABLE ROW LEVEL SECURITY',t\)/);
 assert.doesNotMatch(sql,/DROP TABLE|TRUNCATE|DELETE FROM/i);
});
test('five tracked document kinds and source-of-truth references',()=>{
 for(const kind of ['quote','contract','sales_invoice','purchase_invoice','payment_gateway']) assert.ok(sql.includes(`'${kind}'`));
 assert.match(server,/professional_quotes WHERE company_id/);assert.match(server,/business_documents/);
 assert.match(server,/source_status/);
});
test('customer approval uses one-time hashed tokens and locks records',()=>{
 assert.match(server,/randomBytes\(32\)\.toString\('hex'\)/);
 assert.match(server,/createHash\('sha256'\)\.update\(token\)/);
 assert.match(server,/FOR UPDATE OF l,f/);
 assert.match(server,/status='used'/);
 assert.match(server,/current\.current_version===Number\(l\.source_snapshot\.version\)/);
 assert.match(server,/status='revoked'/);
});
test('payment tracking does not forge payment confirmation, receipts, or journals',()=>{
 assert.match(sql,/customer_reported/);
 assert.match(ui,/غير مؤكد/);
 assert.match(ui,/لا يتم تأكيد خصم أو إنشاء سند قبض أو قيد/);
 assert.doesNotMatch(server.slice(server.indexOf('  async followupSources'),server.indexOf('  async cashOverview')),/INSERT INTO journal_entries|INSERT INTO document_payments/);
});
test('public customer approval page declares identity limitations',()=>{
 assert.match(approval,/توقيعًا إلكترونيًا موثقًا/);
 assert.match(approval,/أوافق على المستند المعروض/);
 assert.match(approval,/لا أوافق/);
});
