-- Enable RLS on diagnostic module tables exposed to PostgREST
-- All three tables are accessed exclusively via Prisma (direct connection, bypasses RLS).
-- These policies block direct PostgREST/anon-key access while leaving Prisma unaffected.

-- ── expenses ─────────────────────────────────────────────────────────────────
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own expenses"
  ON public.expenses
  FOR ALL
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- ── commercial_products ───────────────────────────────────────────────────────
ALTER TABLE public.commercial_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own commercial products"
  ON public.commercial_products
  FOR ALL
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- ── diagnostic_wallets ────────────────────────────────────────────────────────
ALTER TABLE public.diagnostic_wallets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own diagnostic wallets"
  ON public.diagnostic_wallets
  FOR ALL
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);
