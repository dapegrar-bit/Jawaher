import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../app/page.tsx',import.meta.url),'utf8');
const html=readFileSync(new URL('../public/waem-illustrative-diagrams/index.html',import.meta.url),'utf8');
test('menu and visible content included',()=>{assert.match(app,/key:'waem-diagrams'/);assert.match(app,/المخططات التوضيحية/);assert.match(app,/waem-illustrative-diagrams\/index.html/);});
test('embedded content preserves interactive atlas and financial tools',()=>{for (const token of ['id="atlasGraph"','id="atlasNodes"','id="atlasDetails"','id="labSummary"','id="reviewCount"']) assert.ok(html.includes(token),token);});
test('WAEM visual identity styles are applied',()=>{assert.match(html,/#143d35/);assert.match(html,/font-family:Tahoma,Arial/);assert.match(html,/dir="rtl"/);});
test('no financial backend integration claimed',()=>{assert.match(html,/waem-data-mode" content="illustrative-only"/)});
