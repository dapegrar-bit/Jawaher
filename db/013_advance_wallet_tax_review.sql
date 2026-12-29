-- ميزان جواهر v5.2: تتبع ضريبة دفعات العملاء وسجل المحفظة المرجعي.
-- هذه الجداول للمراجعة ولا تُصدر فواتير ZATCA ولا تُرحّل ضريبة إلى الإقرار تلقائياً.
CREATE TABLE IF NOT EXISTS advance_tax_profiles (
 company_id uuid NOT NULL REFERENCES companies(id),
 advance_id uuid NOT NULL,
 classification text NOT NULL CHECK(classification IN ('unclassified','taxable_advance','other_wallet')),
 receipt_reference varchar(180),
 tax_category varchar(1) NOT NULL CHECK(tax_category IN ('S','Z','E','O')),
 tax_rate_bps integer NOT NULL CHECK(tax_rate_bps BETWEEN 0 AND 9999),
 base_amount numeric(18,2) NOT NULL CHECK(base_amount>=0),
 tax_amount numeric(18,2) NOT NULL CHECK(tax_amount>=0),
 gross_amount numeric(18,2) NOT NULL CHECK(gross_amount>0),
 snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
 created_by uuid NOT NULL REFERENCES app_users(id),
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(company_id,advance_id),
 FOREIGN KEY(advance_id,company_id) REFERENCES advance_payments(id,company_id),
 CHECK(base_amount+tax_amount=gross_amount)
);
CREATE TABLE IF NOT EXISTS advance_invoice_evidence (
 company_id uuid NOT NULL REFERENCES companies(id),
 advance_id uuid NOT NULL,
 invoice_number varchar(150) NOT NULL,
 invoice_uuid uuid NOT NULL,
 issued_at timestamptz NOT NULL,
 original_xml text NOT NULL,
 original_sha256 char(64) NOT NULL,
 verified_with_zatca boolean NOT NULL DEFAULT false,
 recorded_by uuid NOT NULL REFERENCES app_users(id),
 recorded_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(company_id,advance_id),
 FOREIGN KEY(advance_id,company_id) REFERENCES advance_payments(id,company_id),
 CHECK(length(original_xml)>0 AND length(original_xml)<=500000)
);
CREATE TABLE IF NOT EXISTS advance_tax_allocation_links (
 company_id uuid NOT NULL REFERENCES companies(id),
 allocation_id uuid NOT NULL,
 advance_id uuid NOT NULL,
 document_id uuid NOT NULL,
 original_invoice_number varchar(150) NOT NULL,
 base_amount numeric(18,2) NOT NULL CHECK(base_amount>=0),
 tax_amount numeric(18,2) NOT NULL CHECK(tax_amount>=0),
 gross_amount numeric(18,2) NOT NULL CHECK(gross_amount>0),
 tax_category varchar(1) NOT NULL,
 tax_rate_bps integer NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(company_id,allocation_id),
 FOREIGN KEY(allocation_id,company_id) REFERENCES advance_allocations(id,company_id),
 FOREIGN KEY(advance_id,company_id) REFERENCES advance_payments(id,company_id),
 FOREIGN KEY(document_id,company_id) REFERENCES business_documents(id,company_id),
 FOREIGN KEY(company_id,advance_id) REFERENCES advance_invoice_evidence(company_id,advance_id),
 CHECK(base_amount+tax_amount=gross_amount)
);
CREATE INDEX IF NOT EXISTS advance_tax_alloc_document_idx ON advance_tax_allocation_links(company_id,document_id);
CREATE TABLE IF NOT EXISTS advance_promotional_credits (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 company_id uuid NOT NULL REFERENCES companies(id),
 contact_id uuid NOT NULL,
 credit_amount numeric(18,2) NOT NULL CHECK(credit_amount>0),
 notes varchar(1000),
 created_by uuid NOT NULL REFERENCES app_users(id),
 idempotency_key varchar(150) NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(company_id,idempotency_key),
 FOREIGN KEY(contact_id,company_id) REFERENCES contacts(id,company_id)
);
CREATE TABLE IF NOT EXISTS advance_refund_reviews (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 company_id uuid NOT NULL REFERENCES companies(id),
 advance_id uuid NOT NULL,
 requested_amount numeric(18,2) NOT NULL CHECK(requested_amount>0),
 reason varchar(1000) NOT NULL,
 status text NOT NULL DEFAULT 'needs_review' CHECK(status='needs_review'),
 created_by uuid NOT NULL REFERENCES app_users(id),
 idempotency_key varchar(150) NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(company_id,idempotency_key),
 FOREIGN KEY(advance_id,company_id) REFERENCES advance_payments(id,company_id)
);

-- محاولات الدفع غير الناجحة للمتابعة فقط؛ لا تُنشئ قيودًا أو أرصدة محفظة.
CREATE TABLE IF NOT EXISTS wallet_charge_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 company_id uuid NOT NULL REFERENCES companies(id),
 contact_id uuid NOT NULL,
 provider varchar(50) NOT NULL DEFAULT 'manual_review',
 external_id varchar(180) NOT NULL,
 event_status text NOT NULL CHECK(event_status IN ('pending','failed','cancelled')),
 attempted_amount numeric(18,2) NOT NULL CHECK(attempted_amount>0),
 notes varchar(1000),
 recorded_by uuid NOT NULL REFERENCES app_users(id),
 recorded_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(company_id,provider,external_id),
 FOREIGN KEY(contact_id,company_id) REFERENCES contacts(id,company_id)
);
