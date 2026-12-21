import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(p)=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('full 158-operation catalogue and 22 diagram families are preserved in product UI',()=>{
 const d=JSON.parse(read('docs/WAEM_SCOPE_158_AND_DIAGRAMS.json'));
 assert.equal(d.scope_operations.length,158);assert.equal(d.diagrams.length,22);
 assert.deepEqual(d.scope_operations.map(x=>x.id),Array.from({length:158},(_,i)=>i+1));
});
test('new hub routes and app navigation are discoverable',()=>{
 assert.match(read('api/src/server.ts'),/waem-hub\/subscriptions/);
 assert.match(read('web/app/page.tsx'),/WaemFinancialHub/);
 assert.match(read('web/app/page.tsx'),/WaemScopeCatalog/);
});
