-- WAEM 2.8: unified document/approval/payment follow-up; NOT a payment processor.
CREATE TABLE IF NOT EXISTS waem_followups (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 company_id uuid NOT NULL REFERENCES companies(id),
 kind text NOT NULL CHECK(kind IN ('quote','contract','sales_invoice','purchase_invoice','payment_gateway')),
 source_id uuid, reference text NOT NULL CHECK(length(reference) BETWEEN 1 AND 160),
 customer_name text NOT NULL CHECK(length(customer_name) BETWEEN 1 AND 180),
 document_status text NOT NULL DEFAULT 'tracked' CHECK(document_status IN ('tracked','under_review','approved_internally','closed')),
 customer_status text NOT NULL DEFAULT 'not_requested' CHECK(customer_status IN ('not_requested','awaiting','accepted','rejected')),
 payment_status text NOT NULL DEFAULT 'not_started' CHECK(payment_status IN ('not_started','awaiting_provider','customer_reported','requires_reconciliation')),
 notes text NOT NULL DEFAULT '', created_by uuid NOT NULL REFERENCES app_users(id),
 created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(id,company_id), UNIQUE(company_id,kind,source_id)
);
CREATE INDEX IF NOT EXISTS waem_followups_company_idx ON waem_followups(company_id,created_at DESC);
CREATE TABLE IF NOT EXISTS waem_followup_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL REFERENCES companies(id),
 followup_id uuid NOT NULL, event_type text NOT NULL,
 notes text NOT NULL DEFAULT '', actor_id uuid REFERENCES app_users(id),
 actor_kind text NOT NULL CHECK(actor_kind IN ('staff','link_holder')),
 created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(followup_id,company_id) REFERENCES waem_followups(id,company_id)
);
CREATE INDEX IF NOT EXISTS waem_followup_events_idx ON waem_followup_events(company_id,followup_id,created_at);
CREATE TABLE IF NOT EXISTS waem_customer_approval_links (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),company_id uuid NOT NULL REFERENCES companies(id),
 followup_id uuid NOT NULL, token_hash text NOT NULL UNIQUE,
 status text NOT NULL DEFAULT 'active' CHECK(status IN ('active','used','revoked')),
 source_snapshot jsonb NOT NULL,expires_at timestamptz NOT NULL,
 decided_at timestamptz,created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(followup_id,company_id) REFERENCES waem_followups(id,company_id)
);
CREATE INDEX IF NOT EXISTS waem_customer_links_idx ON waem_customer_approval_links(company_id,followup_id);
DO $$ DECLARE t text; r text; BEGIN
 FOREACH t IN ARRAY ARRAY['waem_followups','waem_followup_events','waem_customer_approval_links'] LOOP
 EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY',t);
 EXECUTE format('REVOKE ALL ON %I FROM PUBLIC',t);
 FOREACH r IN ARRAY ARRAY['anon','authenticated'] LOOP
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname=r) THEN EXECUTE format('REVOKE ALL ON %I FROM %I',t,r); END IF;
 END LOOP;
 END LOOP;
END $$;
