import test from 'node:test';
import assert from 'node:assert/strict';
import {runMigrations,migrations} from '../scripts/migrate.mjs';

function mock({applied=migrations, missingBoard=false, failBoard=false}={}) {
 const queries=[];
 return {queries, async query(sql,args=[]) {
  queries.push({sql,args});
  if (sql.startsWith('SELECT 1 FROM public.jawaher_schema_migrations')) return {rowCount:Number(applied.includes(args[0]))};
  if (sql.startsWith('SELECT to_regclass')) return {rows:[{missing:missingBoard && args[0]==='public.team_board'}]};
  if (failBoard && sql.includes('CREATE TABLE IF NOT EXISTS team_board')) throw new Error('test migration failed');
  return {rowCount:0,rows:[]};
 }};
}
const boardDdl=q=>q.sql.includes('CREATE TABLE IF NOT EXISTS team_board');
test('unapplied migrations execute in sequence',async()=>{
 const client=mock({applied:[]});const logs=[];
 await runMigrations(client,x=>logs.push(x));
 assert.deepEqual(logs,[...migrations.map(x=>`Applied ${x}`),'Database schema ready.']);
 assert.equal(client.queries.filter(boardDdl).length,1);
});
test('already applied migrations skip schema SQL',async()=>{
 const client=mock();await runMigrations(client,()=>{});
 assert.equal(client.queries.filter(boardDdl).length,0);
 assert.equal(client.queries.filter(q=>q.sql.startsWith('INSERT INTO public.jawaher_schema_migrations')).length,0);
});
test('missing board repaired even if migration recorded',async()=>{
 const client=mock({missingBoard:true});const logs=[];
 await runMigrations(client,x=>logs.push(x));
 assert.equal(client.queries.filter(boardDdl).length,1);
 assert.ok(logs.includes('Repaired 006_team_board.sql'));
});
test('migration failure rolls back and does not report ready',async()=>{
 const client=mock({missingBoard:true,failBoard:true});const logs=[];
 await assert.rejects(runMigrations(client,x=>logs.push(x)),/test migration failed/);
 assert.equal(client.queries.at(-1).sql,'ROLLBACK');
 assert.ok(!logs.includes('Database schema ready.'));
});
