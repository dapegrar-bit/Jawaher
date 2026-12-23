import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const here=dirname(fileURLToPath(import.meta.url));
const app=resolve(here,'../app');
const sector=readFileSync(resolve(app,'SectorFinance.tsx'),'utf8');
const page=readFileSync(resolve(app,'page.tsx'),'utf8');
test('treatments filter declares k and p used in predicate',()=>{
 assert.match(sector,/Object\.entries\(treatmentPresets\)\.filter\(\(\[k,p\]\)=>/);
 assert.doesNotMatch(sector,/Object\.entries\(treatmentPresets\)\.filter\(\(\[,p\]\)=>/);
});
test('native diagrams navigation survives and redundant top shortcut is removed',()=>{
 assert.match(page,/key:'waem-diagrams'/);
 assert.match(page,/title:'مركز المخططات والمعالجات المحاسبية'/);
 assert.doesNotMatch(page,/id="waem-diagrams-entry-v33"/);
 assert.match(page,/tab==='waem-atlas'&&<JawaherFinancialFlows/);
 assert.doesNotMatch(page,/<iframe/);
});
