-- Add margin_added column to transactions (additive, nullable).
-- Registra un aporte de margen extra (top-up de colateral) sobre una posición
-- apalancada: reduce la liquidez y engrosa el margen/equity de esa posición sin
-- alterar el tamaño (notional) ni el apalancamiento nominal. Filas existentes = NULL.
ALTER TABLE "transactions" ADD COLUMN IF NOT EXISTS "margin_added" DECIMAL;

-- Recargar el cache de esquema de PostgREST para que supabase-js acepte la columna.
NOTIFY pgrst, 'reload schema';
