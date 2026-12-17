-- WAEM professional proposals and immutable revisions (non-destructive upgrade).
CREATE TABLE IF NOT EXISTS professional_quotes (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 company_id uuid NOT NULL REFERENCES companies(id),
 reference text NOT NULL, client_name text NOT NULL,
 current_version integer NOT NULL DEFAULT 1 CHECK(current_version>0),
 status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','sent','accepted','rejected')),
 created_by uuid NOT NULL REFERENCES app_users(id),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(company_id,reference), UNIQUE(id,company_id)
);
CREATE TABLE IF NOT EXISTS professional_quote_versions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 company_id uuid NOT NULL REFERENCES companies(id),
 quote_id uuid NOT NULL, version integer NOT NULL CHECK(version>0),
 technical_scope text NOT NULL, deliverables text NOT NULL,
 payment_terms text NOT NULL,
 lines jsonb NOT NULL, net numeric(18,2) NOT NULL CHECK(net>=0),
 tax numeric(18,2) NOT NULL CHECK(tax>=0),
 gross numeric(18,2) NOT NULL CHECK(gross>0),
 created_by uuid NOT NULL REFERENCES app_users(id),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(quote_id,version), UNIQUE(id,company_id), UNIQUE(id,quote_id,company_id),
 FOREIGN KEY(quote_id,company_id) REFERENCES professional_quotes(id,company_id)
);
CREATE TABLE IF NOT EXISTS professional_contracts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 company_id uuid NOT NULL REFERENCES companies(id),
 quote_id uuid NOT NULL, quote_version_id uuid NOT NULL,
 contract_reference text NOT NULL, client_name text NOT NULL,
 agreement_snapshot jsonb NOT NULL,
 created_by uuid NOT NULL REFERENCES app_users(id),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(quote_id), UNIQUE(company_id,contract_reference),
 FOREIGN KEY(quote_id,company_id) REFERENCES professional_quotes(id,company_id),
 FOREIGN KEY(quote_version_id,quote_id,company_id) REFERENCES professional_quote_versions(id,quote_id,company_id)
);
-- Enforce immutability at database level, including in case of buggy handlers.
CREATE OR REPLACE FUNCTION waem_block_quote_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'Accepted quote versions and contracts are immutable; create a new agreement amendment'; END $$;
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM pg_trigger WHERE tgname='waem_quote_versions_no_modify') THEN
 CREATE TRIGGER waem_quote_versions_no_modify BEFORE UPDATE OR DELETE ON professional_quote_versions FOR EACH ROW EXECUTE FUNCTION waem_block_quote_mutation(); END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_trigger WHERE tgname='waem_contracts_no_modify') THEN
 CREATE TRIGGER waem_contracts_no_modify BEFORE UPDATE OR DELETE ON professional_contracts FOR EACH ROW EXECUTE FUNCTION waem_block_quote_mutation(); END IF;
END $$;
DO $$ DECLARE t text; r text; BEGIN
 FOREACH t IN ARRAY ARRAY['professional_quotes','professional_quote_versions','professional_contracts'] LOOP
 EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY',t);
 EXECUTE format('REVOKE ALL ON %I FROM PUBLIC',t);
 FOREACH r IN ARRAY ARRAY['anon','authenticated'] LOOP
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname=r) THEN EXECUTE format('REVOKE ALL ON %I FROM %I',t,r); END IF;
 END LOOP;
 END LOOP;
END $$;
