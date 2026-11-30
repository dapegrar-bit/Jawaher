-- Jawaher Mizan: repair existing database, not a reset. Back up first.
-- Run in Supabase SQL Editor for the same project as Render DATABASE_URL.
BEGIN;
SELECT pg_advisory_xact_lock(739026, 20261130);
SET LOCAL search_path TO public, extensions;
CREATE TABLE IF NOT EXISTS team_board (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
 author_id uuid NOT NULL REFERENCES app_users(id),
 kind text NOT NULL CHECK (kind IN ('task','news','maintenance','update')),
 body text NOT NULL CHECK (length(trim(body)) BETWEEN 1 AND 600),
 closed boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS team_board_company_time ON team_board(company_id,created_at DESC);
ALTER TABLE team_board ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON team_board FROM PUBLIC;
DO $$ BEGIN
 IF EXISTS (SELECT FROM pg_roles WHERE rolname='anon') THEN REVOKE ALL ON team_board FROM anon; END IF;
 IF EXISTS (SELECT FROM pg_roles WHERE rolname='authenticated') THEN REVOKE ALL ON team_board FROM authenticated; END IF;
END $$;
ALTER TABLE memberships DROP CONSTRAINT IF EXISTS memberships_role_check;
ALTER TABLE memberships ADD CONSTRAINT memberships_role_check CHECK (role IN ('owner','accountant','accounts_manager','viewer'));

CREATE TABLE IF NOT EXISTS public.jawaher_schema_migrations (
 name text PRIMARY KEY, executed_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.jawaher_schema_migrations ENABLE ROW LEVEL SECURITY;
INSERT INTO public.jawaher_schema_migrations(name) VALUES ('006_team_board.sql')
 ON CONFLICT (name) DO NOTHING;
COMMIT;
SELECT to_regclass('public.team_board') AS team_board;
