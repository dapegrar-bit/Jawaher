-- WAEM Financial Hub: central SaaS billing catalog, separate from accounting ledger.
-- Additive migration, NOT a ZATCA-approved invoicing/payment system.
CREATE TABLE IF NOT EXISTS waem_hub_products (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL REFERENCES companies(id),
 code text NOT NULL CHECK(length(code) BETWEEN 2 AND 50), name text NOT NULL,
 description text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'active' CHECK(status IN ('active','archived')),
 created_by uuid NOT NULL REFERENCES app_users(id),created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(company_id,code),UNIQUE(id,company_id)
);
CREATE TABLE IF NOT EXISTS waem_hub_plans (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),company_id uuid NOT NULL REFERENCES companies(id),
 product_id uuid NOT NULL,code text NOT NULL,name text NOT NULL,
 interval text NOT NULL CHECK(interval IN ('monthly','yearly')),
 price numeric(18,2) NOT NULL CHECK(price>0),currency char(3) NOT NULL DEFAULT 'SAR',
 version integer NOT NULL DEFAULT 1 CHECK(version>0),active boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(company_id,product_id,code,version),UNIQUE(id,company_id),
 FOREIGN KEY(product_id,company_id) REFERENCES waem_hub_products(id,company_id)
);
CREATE TABLE IF NOT EXISTS waem_hub_subscriptions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),company_id uuid NOT NULL REFERENCES companies(id),
 plan_id uuid NOT NULL, customer_name text NOT NULL,
 status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','trial','active','paused','cancelled','expired')),
 agreed_price numeric(18,2) NOT NULL CHECK(agreed_price>0),currency char(3) NOT NULL DEFAULT 'SAR',
 activated_at timestamptz,created_by uuid NOT NULL REFERENCES app_users(id),created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(id,company_id),FOREIGN KEY(plan_id,company_id) REFERENCES waem_hub_plans(id,company_id)
);
CREATE TABLE IF NOT EXISTS waem_hub_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),company_id uuid NOT NULL REFERENCES companies(id),
 subscription_id uuid NOT NULL,event text NOT NULL,payload jsonb NOT NULL DEFAULT '{}'::jsonb,
 actor_id uuid NOT NULL REFERENCES app_users(id),created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(subscription_id,company_id) REFERENCES waem_hub_subscriptions(id,company_id)
);
CREATE INDEX IF NOT EXISTS waem_hub_subscription_company_status ON waem_hub_subscriptions(company_id,status);
CREATE INDEX IF NOT EXISTS waem_hub_event_subscription_time ON waem_hub_events(company_id,subscription_id,created_at);
DO $$ DECLARE t text; role_name text; BEGIN
 FOREACH t IN ARRAY ARRAY['waem_hub_products','waem_hub_plans','waem_hub_subscriptions','waem_hub_events'] LOOP
  EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY',t);
  EXECUTE format('REVOKE ALL ON %I FROM PUBLIC',t);
  FOREACH role_name IN ARRAY ARRAY['anon','authenticated'] LOOP
   IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname=role_name) THEN
    EXECUTE format('REVOKE ALL ON %I FROM %I',t,role_name);
   END IF;
  END LOOP;
 END LOOP;
END $$;
-- Backend is responsible for tenant checks, including every joined object.
