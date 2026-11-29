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
