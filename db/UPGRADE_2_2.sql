BEGIN;
SELECT pg_advisory_xact_lock(739026, 20261130);
SET LOCAL search_path TO public, extensions;
CREATE TABLE IF NOT EXISTS company_finance_settings (
 company_id uuid PRIMARY KEY REFERENCES companies(id), sector text NOT NULL DEFAULT 'services',
 size text NOT NULL DEFAULT 'sme' CHECK(size IN ('micro','sme','large')),
 framework text NOT NULL DEFAULT 'sme2015' CHECK(framework IN ('sme2015','sme2025','full','special')),
 basis text NOT NULL DEFAULT 'accrual' CHECK(basis IN ('accrual','cash')),
 chart_template text NOT NULL DEFAULT 'custom', updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sector_projects (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL REFERENCES companies(id),
 name text NOT NULL, reference text NOT NULL, customer text NOT NULL, contract_value numeric(18,2) NOT NULL CHECK(contract_value>0),
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(company_id,reference), UNIQUE(id,company_id)
);
CREATE TABLE IF NOT EXISTS project_certificates (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL REFERENCES companies(id), project_id uuid NOT NULL,
 reference text NOT NULL, certificate_date date NOT NULL, gross numeric(18,2) NOT NULL CHECK(gross>0),
 retention numeric(18,2) NOT NULL CHECK(retention>=0), advance numeric(18,2) NOT NULL CHECK(advance>=0),
 vat numeric(18,2) NOT NULL CHECK(vat>=0), due numeric(18,2) NOT NULL CHECK(due>=0), treatment text NOT NULL CHECK(treatment IN ('revenue','contract_asset')),
 journal_id uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 CHECK(retention+advance<=gross AND due=gross-retention-advance+vat),
 FOREIGN KEY(project_id,company_id) REFERENCES sector_projects(id,company_id), FOREIGN KEY(journal_id,company_id) REFERENCES journal_entries(id,company_id),
 UNIQUE(project_id,reference), UNIQUE(journal_id)
);
DO $$ DECLARE t text; r text; BEGIN
 FOREACH t IN ARRAY ARRAY['company_finance_settings','sector_projects','project_certificates'] LOOP
 EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY',t);
 EXECUTE format('REVOKE ALL ON %I FROM PUBLIC',t);
 FOREACH r IN ARRAY ARRAY['anon','authenticated'] LOOP
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname=r) THEN EXECUTE format('REVOKE ALL ON %I FROM %I',t,r); END IF;
 END LOOP;
 END LOOP;
END $$;

INSERT INTO public.jawaher_schema_migrations(name) VALUES ('008_sector_finance.sql') ON CONFLICT (name) DO NOTHING;
COMMIT;
