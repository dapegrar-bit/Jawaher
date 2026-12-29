-- ميزان جواهر v5.1: مقدمات العملاء والموردين. لا تغير جداول الفواتير القديمة.
-- لا تتضمن هذه الوحدة أتمتة المعالجة الضريبية للدفعات المقدمة أو الربط بزاتكا.
INSERT INTO accounts(company_id,code,name,kind,active,postable)
SELECT id,'1450','دفعات مقدمة للموردين','asset',true,true FROM companies
ON CONFLICT(company_id,code) DO NOTHING;
INSERT INTO accounts(company_id,code,name,kind,active,postable)
SELECT id,'2350','دفعات مقدمة من العملاء','liability',true,true FROM companies
ON CONFLICT(company_id,code) DO NOTHING;
CREATE TABLE IF NOT EXISTS advance_payments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 company_id uuid NOT NULL REFERENCES companies(id),
 contact_id uuid NOT NULL,
 kind text NOT NULL CHECK(kind IN ('customer','supplier')),
 received_on date NOT NULL,
 amount numeric(18,2) NOT NULL CHECK(amount>0),
 allocated_total numeric(18,2) NOT NULL DEFAULT 0 CHECK(allocated_total>=0),
 reference varchar(160), notes varchar(1000),
 journal_id uuid NOT NULL,
 created_by uuid NOT NULL REFERENCES app_users(id),
 idempotency_key varchar(150) NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(company_id,idempotency_key),UNIQUE(id,company_id),
 FOREIGN KEY(contact_id,company_id) REFERENCES contacts(id,company_id),
 FOREIGN KEY(journal_id,company_id) REFERENCES journal_entries(id,company_id),
 CHECK(allocated_total<=amount)
);
CREATE INDEX IF NOT EXISTS advance_payments_company_idx ON advance_payments(company_id,kind,created_at DESC);
CREATE TABLE IF NOT EXISTS advance_allocations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 company_id uuid NOT NULL REFERENCES companies(id),
 advance_id uuid NOT NULL,
 document_id uuid NOT NULL,
 journal_id uuid NOT NULL,
 payment_id uuid NOT NULL,
 amount numeric(18,2) NOT NULL CHECK(amount>0),
 allocated_on date NOT NULL,
 created_by uuid NOT NULL REFERENCES app_users(id),
 idempotency_key varchar(150) NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(company_id,idempotency_key),
 FOREIGN KEY(advance_id,company_id) REFERENCES advance_payments(id,company_id),
 FOREIGN KEY(document_id,company_id) REFERENCES business_documents(id,company_id),
 FOREIGN KEY(journal_id,company_id) REFERENCES journal_entries(id,company_id),
 FOREIGN KEY(payment_id,company_id) REFERENCES document_payments(id,company_id)
);
CREATE INDEX IF NOT EXISTS advance_allocations_parent_idx ON advance_allocations(company_id,advance_id,allocated_on DESC);
