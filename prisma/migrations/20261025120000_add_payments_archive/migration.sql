-- Add payments_archive table (additive, no foreign keys, no personal data).
-- Cuando un usuario elimina su cuenta, sus pagos se copian aquí antes de borrar
-- el perfil: se conserva el respaldo contable/fiscal (monto, fecha, id de
-- Mercado Pago) sin email, nombre ni vínculo con auth.users.
CREATE TABLE IF NOT EXISTS "payments_archive" (
    "id"                  UUID NOT NULL DEFAULT gen_random_uuid(),
    "original_payment_id" UUID NOT NULL,
    "status"              "payment_status" NOT NULL,
    "amount"              DECIMAL NOT NULL,
    "currency"            TEXT NOT NULL,
    "method"              TEXT NOT NULL,
    "external_id"         TEXT,
    "external_ref"        TEXT,
    "paid_at"             TIMESTAMPTZ(6) NOT NULL,
    "archived_at"         TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
    CONSTRAINT "payments_archive_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "idx_payments_archive_original" ON "payments_archive" ("original_payment_id");
CREATE INDEX IF NOT EXISTS "idx_payments_archive_paid_at" ON "payments_archive" ("paid_at");

-- Solo el servidor (service role / Prisma) accede; ningún cliente anónimo o autenticado.
ALTER TABLE "payments_archive" ENABLE ROW LEVEL SECURITY;

NOTIFY pgrst, 'reload schema';
