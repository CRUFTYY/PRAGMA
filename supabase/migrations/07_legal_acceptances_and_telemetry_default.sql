-- Migración ADITIVA. No elimina ni modifica datos existentes.
--   1. Crea la tabla legal_acceptances (registro de aceptación de documentos legales).
--   2. Cambia el valor por defecto de profiles.telemetry_enabled a FALSE (opt-in) para
--      perfiles NUEVOS. Las filas existentes no se modifican.
-- Ejecutar manualmente en Supabase (SQL Editor) tras revisarla. Es idempotente.

-- 1. Registro de aceptaciones ---------------------------------------------------------
-- Sin clave foránea a propósito: la evidencia de aceptación debe sobrevivir a operaciones
-- sobre profiles y no debe interferir con el flujo existente de eliminación de cuenta.
CREATE TABLE IF NOT EXISTS public.legal_acceptances (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID        NOT NULL,
  document    TEXT        NOT NULL,   -- 'terms' | 'privacy' | 'refunds' | 'cookies'
  version     TEXT        NOT NULL,   -- versión publicada del documento, p. ej. '2.0.0'
  source      TEXT        NOT NULL,   -- 'signup' | 'checkout'
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_legal_acceptances_user_doc_ver
  ON public.legal_acceptances (user_id, document, version);
CREATE INDEX IF NOT EXISTS idx_legal_acceptances_user
  ON public.legal_acceptances (user_id);

ALTER TABLE public.legal_acceptances ENABLE ROW LEVEL SECURITY;

-- Solo lectura e inserción de filas propias. Sin políticas de UPDATE ni DELETE:
-- el registro es de solo agregado para los usuarios (Prisma usa un rol que no pasa por RLS).
DROP POLICY IF EXISTS "Users can read their own legal acceptances" ON public.legal_acceptances;
CREATE POLICY "Users can read their own legal acceptances"
  ON public.legal_acceptances
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert their own legal acceptances" ON public.legal_acceptances;
CREATE POLICY "Users can insert their own legal acceptances"
  ON public.legal_acceptances
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- 2. Telemetría opt-in para perfiles nuevos ------------------------------------------------
-- Solo cambia el DEFAULT: no ejecuta ningún UPDATE sobre filas existentes.
ALTER TABLE public.profiles
  ALTER COLUMN telemetry_enabled SET DEFAULT FALSE;
