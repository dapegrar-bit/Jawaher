import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root = new URL('../../',import.meta.url);
const read=(f)=>readFileSync(new URL(f,root),'utf8');
test('WAEM 32 units are unique, ordered and navigation declares visibility honestly',()=>{
  const s=read('web/app/WaemOperations.tsx');
  const rows=[...s.matchAll(/\{id:"(\d{2})",title:/g)].map(x=>x[1]);
  assert.deepEqual(rows,Array.from({length:32},(_,i)=>String(i).padStart(2,'0')));
  assert.match(s,/تحتاج تنفيذ/);
  assert.match(s,/صفحة مرتبطة/);
});
test('sidebar and dashboard link to WAEM operations',()=>{
  const s=read('web/app/page.tsx');
  assert.match(s,/waem-operations/);
  assert.match(s,/<WaemOperations go=\{go\}/);
  assert.match(s,/افتحي خريطة وائم/);
});
test('contract history and quote versions respect company-based API authorization',()=>{
  const s=read('api/src/server.ts');
  assert.match(s,/async professionalContracts\(req:Request,cid:string\)/);
  assert.match(s,/async professionalQuoteVersions\(req:Request,cid:string,qid:string\)/);
  assert.match(s,/await this\.allow\(req,cid\)/);
  assert.match(s,/WHERE c\.company_id=\$1 ORDER BY/);
  assert.match(s,/WHERE v\.company_id=\$1 AND v\.quote_id=\$2/);
});
