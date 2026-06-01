-- Add ADJUSTMENT transaction type (additive only)
-- El enum ya está declarado en schema.prisma pero faltaba la migración que lo
-- aplica a la base de datos. ADD VALUE IF NOT EXISTS es idempotente y no destructivo.
ALTER TYPE "transaction_type" ADD VALUE IF NOT EXISTS 'ADJUSTMENT';
