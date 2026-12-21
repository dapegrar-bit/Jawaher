import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(path)=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');
test('40 exact innovation references are indexed without fictitious implementation statuses',()=>{
 const entries=JSON.parse(read('web/app/waem-innovations.json'));
 assert.equal(entries.length,40);
 assert.deepEqual(entries.map(x=>x.id),Array.from({length:40},(_,i)=>i+1));
 assert.ok(entries.every(x=>x.status==='مقترح غير منفذ'));
});
test('innovations are reachable in main navigation',()=>{
 assert.match(read('web/app/page.tsx'),/waem-innovations/);
 assert.match(read('web/app/page.tsx'),/<WaemInnovations\/>/);
});
