import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(file)=>readFileSync(new URL('../app/'+file,import.meta.url),'utf8');
const page=read('page.tsx'),flows=read('JawaherFinancialFlows.tsx'),bot=read('WaemCompanion.tsx'),style=read('globals.css');
test('top shortcut blocks removed',()=>{assert.doesNotMatch(page,/waem-diagrams-entry-v33/);assert.doesNotMatch(page,/◈ &nbsp; دليل مساحات العمل ←/)});
test('indexes moved out of overview and into treatment reference',()=>{
 const groups=page.slice(page.indexOf('const GROUPS:'),page.indexOf('async function request'));
 const overview=groups.match(/title:'نظرة عامة',keys:\[([^\]]*)\]/)?.[1]||'';
 const reference=groups.match(/title:'مرجع النظام — المعالجات',keys:\[([^\]]*)\]/)?.[1]||'';
 for(const k of ['waem-innovations','waem-scope','waem-operations']){assert.doesNotMatch(overview,new RegExp(k));assert.match(reference,new RegExp(k))}
});
test('atlas is a native page without an iframe and without WAEM header',()=>{assert.match(page,/view="atlas"/);assert.doesNotMatch(page,/<iframe/);assert.match(flows,/ميزان جواهر \| أطلس المعالجات المحاسبية/);assert.doesNotMatch(flows,/أطلس وائم/)});
test('flow navigation uses monochrome symbols',()=>{assert.match(flows,/\['▤','◇','▣','▦','▥'/);assert.match(style,/\.sidebar \.nav-icon/)});
test('bot called Jawaher and is visually refined',()=>{assert.match(bot,/>جواهر<\/span>/);assert.match(bot,/jawaher-bot-bow/);assert.match(style,/jawaher-bot-sparkle/);assert.match(bot,/makeWaemAlerts/)});
