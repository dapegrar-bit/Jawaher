-- v4.0: persist tenant-specific company branding, opt-in per company.
ALTER TABLE companies ADD COLUMN IF NOT EXISTS logo_data text;
