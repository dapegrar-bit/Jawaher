import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html=readFileSync(new URL('../public/waem-illustrative-diagrams/index.html',import.meta.url),'utf8');
test('renamed workspace menu',()=>assert.match(html,/مركز المخططات والمعالجات المحاسبية/));
test('animated connections and SVG arrows',()=>{assert.match(html,/@keyframes waem-flow/);assert.match(html,/marker-end:url\(#waem-arrowhead\)/);assert.match(html,/id="waem-arrowhead"/)});
test('play pause control is accessible',()=>{assert.match(html,/id="atlasMotion"/);assert.match(html,/aria-pressed/);assert.match(html,/motion-paused/)});
test('reduced-motion fallback',()=>assert.match(html,/prefers-reduced-motion:reduce/));
test('existing interactive financial atlas preserved',()=>{for(const text of ['id="atlasGraph"','function atlasActivate','function atlasDetails','id="atlasSearch"','مختبر تسوية بوابة الدفع']) assert.ok(html.includes(text),text)});
