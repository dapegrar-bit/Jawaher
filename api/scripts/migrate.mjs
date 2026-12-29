import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
export const migrations=['001_init.sql','002_commerce.sql','003_zatca_preparation.sql','004_supabase_hardening.sql','005_private_workspaces.sql','006_team_board.sql','007_academy_agent_bridge.sql','008_sector_finance.sql','009_professional_quotes.sql','010_waem_financial_hub.sql','011_waem_unified_followup.sql','012_advance_payments.sql','013_advance_wallet_tax_review.sql'];
const repairable={'005_private_workspaces.sql':'public.private_workspaces','006_team_board.sql':'public.team_board'};

export async function runMigrations(client, log=console.log) {
  // Same transaction-scoped lock in the manual SQL repair: serialize concurrent deployments.
  for (const file of migrations) {
    await client.query('BEGIN');
    try {
      await client.query('SELECT pg_advisory_xact_lock(739026, 20261130)');
      await client.query('SET LOCAL search_path TO public, extensions');
      await client.query(`CREATE TABLE IF NOT EXISTS public.jawaher_schema_migrations (name text PRIMARY KEY, executed_at timestamptz NOT NULL DEFAULT now())`);
      await client.query('ALTER TABLE public.jawaher_schema_migrations ENABLE ROW LEVEL SECURITY');
      const existing=await client.query('SELECT 1 FROM public.jawaher_schema_migrations WHERE name=$1',[file]);
      let repair=false;
      if (existing.rowCount && repairable[file]) {
        const result=await client.query('SELECT to_regclass($1) IS NULL AS missing',[repairable[file]]);
        repair=result.rows[0].missing;
      }
      if (!existing.rowCount || repair) {
        const sql=await readFile(resolve(import.meta.dirname,'../../db',file),'utf8');
        await client.query(sql);
        await client.query('INSERT INTO public.jawaher_schema_migrations(name) VALUES($1) ON CONFLICT (name) DO NOTHING',[file]);
      }
      await client.query('COMMIT');
      log(repair ? `Repaired ${file}` : existing.rowCount ? `Already applied ${file}` : `Applied ${file}`);
    } catch(error) {
      await client.query('ROLLBACK');
      throw error;
    }
  }
  // Fail before accepting HTTP traffic if required schema objects are unavailable.
  await client.query('SELECT id, company_id, author_id, kind, body, closed, created_at FROM public.team_board LIMIT 0');
  await client.query('SELECT user_id, area, version, payload FROM public.private_workspaces LIMIT 0');
  await client.query('SELECT display_name,job_title FROM public.app_users LIMIT 0');
  for(const table of ['academy_drafts','academy_attempts','assistant_knowledge','bridge_keys','company_finance_settings','sector_projects','project_certificates','professional_quotes','professional_quote_versions','professional_contracts','waem_hub_products','waem_hub_plans','waem_hub_subscriptions','waem_hub_events','waem_followups','waem_followup_events','waem_customer_approval_links','advance_payments','advance_allocations','advance_tax_profiles','advance_invoice_evidence','advance_tax_allocation_links','advance_promotional_credits','advance_refund_reviews','wallet_charge_events']) await client.query(`SELECT 1 FROM public.${table} LIMIT 0`);
  log('Database schema ready.');
}

async function main() {
  if (!process.env.DATABASE_URL) {console.error('Set DATABASE_URL before running migrations.');process.exitCode=2;return;}
  const {default:pg}=await import('pg');
  const client=new pg.Client({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:10000});
  try {await client.connect();await runMigrations(client);}
  catch(error) {console.error('Migration failed:',error.message);process.exitCode=1;}
  finally {await client.end();}
}
if (process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) await main();
