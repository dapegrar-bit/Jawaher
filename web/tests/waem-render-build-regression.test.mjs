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
test('diagrams entry and embedded page remain included',()=>{
 assert.match(page,/key:'waem-diagrams'/);
 assert.match(page,/id="waem-diagrams-entry-v33"/);
 assert.match(page,/waem-illustrative-diagrams\/index\.html/);
 assert.ok(existsSync(resolve(here,'../public/waem-illustrative-diagrams/index.html')));
});
