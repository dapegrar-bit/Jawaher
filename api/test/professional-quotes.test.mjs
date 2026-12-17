import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {quoteTotals} from '../src/professional-quotes.ts';
import {migrations} from '../scripts/migrate.mjs';
test('quotes compute halala totals without floating point drift',()=>{
 assert.deepEqual(quoteTotals([{description:'خدمة',quantity:3,unitPrice:'100.01',taxRate:15}]),{lines:[{description:'خدمة',quantity:3,unitPrice:'100.01',taxRate:15}],net:'300.03',tax:'45.00',gross:'345.03'});
});
test('tax rounded per line and nominal 0% preserved',()=>{const v=quoteTotals([{description:'أ',quantity:1,unitPrice:'0.03',taxRate:15},{description:'ب',quantity:1,unitPrice:'1.00',taxRate:0}]);assert.equal(v.net,'1.03');assert.equal(v.tax,'0.00');assert.equal(v.gross,'1.03');});
test('invalid professional quotes rejected',()=>{for(const b of [[],[{description:'x',quantity:0,unitPrice:'2.00',taxRate:15}],[{description:'x',quantity:1,unitPrice:'1.001',taxRate:15}],[{description:'x',quantity:1,unitPrice:'2.00',taxRate:5}]])assert.throws(()=>quoteTotals(b));});
test('migration contains tenant FK and immutable versions',()=>{assert.ok(migrations.includes('009_professional_quotes.sql'));const sql=readFileSync(new URL('../../db/009_professional_quotes.sql',import.meta.url),'utf8');assert.match(sql,/FOREIGN KEY\(quote_id,company_id\)/);assert.match(sql,/FOR EACH ROW EXECUTE FUNCTION waem_block_quote_mutation/);assert.match(sql,/ENABLE ROW LEVEL SECURITY/);assert.doesNotMatch(sql,/DROP TABLE|TRUNCATE|DELETE FROM/i);});
