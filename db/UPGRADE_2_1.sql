BEGIN;
SELECT pg_advisory_xact_lock(739026, 20261130);
SET LOCAL search_path TO public, extensions;
ALTER TABLE app_users ADD COLUMN IF NOT EXISTS display_name varchar(120);
ALTER TABLE app_users ADD COLUMN IF NOT EXISTS job_title varchar(120);
CREATE TABLE IF NOT EXISTS academy_drafts (
 company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
 user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
 station smallint NOT NULL CHECK(station BETWEEN 0 AND 5), answers jsonb NOT NULL DEFAULT '{}',
 PRIMARY KEY(company_id,user_id,station)
);
CREATE TABLE IF NOT EXISTS academy_attempts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
 user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE, station smallint NOT NULL CHECK(station BETWEEN 0 AND 5),
 answers jsonb NOT NULL, score smallint NOT NULL CHECK(score BETWEEN 0 AND 3), trainee varchar(120) NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS academy_attempts_scope ON academy_attempts(company_id,user_id,station,created_at DESC);
CREATE TABLE IF NOT EXISTS assistant_knowledge (
 scope text PRIMARY KEY, instructions text NOT NULL DEFAULT '', entries jsonb NOT NULL DEFAULT '[]', updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS bridge_keys (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
 created_by uuid NOT NULL REFERENCES app_users(id), label varchar(120) NOT NULL, token_hash text UNIQUE NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), revoked_at timestamptz
);
DO $$ DECLARE t text; r text; BEGIN
 FOREACH t IN ARRAY ARRAY['academy_drafts','academy_attempts','assistant_knowledge','bridge_keys'] LOOP
 EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY',t);
 EXECUTE format('REVOKE ALL ON %I FROM PUBLIC',t);
 FOREACH r IN ARRAY ARRAY['anon','authenticated'] LOOP
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname=r) THEN EXECUTE format('REVOKE ALL ON %I FROM %I',t,r); END IF;
 END LOOP;
 END LOOP;
END $$;

CREATE TABLE IF NOT EXISTS public.jawaher_schema_migrations (name text PRIMARY KEY, executed_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.jawaher_schema_migrations ENABLE ROW LEVEL SECURITY;
INSERT INTO public.jawaher_schema_migrations(name) VALUES ('007_academy_agent_bridge.sql') ON CONFLICT (name) DO NOTHING;
COMMIT;
