CREATE TABLE IF NOT EXISTS private_workspaces (
 user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
 area text NOT NULL CHECK (area IN ('management','practice')),
 version integer NOT NULL DEFAULT 1,
 payload jsonb NOT NULL,
 PRIMARY KEY(user_id,area)
);
ALTER TABLE private_workspaces ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private_workspaces FROM PUBLIC;
DO $$ BEGIN
 IF EXISTS (SELECT FROM pg_roles WHERE rolname='anon') THEN REVOKE ALL ON private_workspaces FROM anon; END IF;
 IF EXISTS (SELECT FROM pg_roles WHERE rolname='authenticated') THEN REVOKE ALL ON private_workspaces FROM authenticated; END IF;
END $$;
