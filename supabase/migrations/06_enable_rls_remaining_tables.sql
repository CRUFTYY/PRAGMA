-- Enable RLS on remaining tables exposed to PostgREST to fix security vulnerabilities
-- These policies block direct PostgREST/anon-key access while leaving Prisma unaffected.

-- ── portfolio_alerts ──────────────────────────────────────────────────────────
ALTER TABLE public.portfolio_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own portfolio alerts"
  ON public.portfolio_alerts
  FOR ALL
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- ── user_invitations ──────────────────────────────────────────────────────────
ALTER TABLE public.user_invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own user invitations"
  ON public.user_invitations
  FOR ALL
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- ── goals ─────────────────────────────────────────────────────────────────────
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own goals"
  ON public.goals
  FOR ALL
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- ── price_scenarios ───────────────────────────────────────────────────────────
ALTER TABLE public.price_scenarios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own price scenarios"
  ON public.price_scenarios
  FOR ALL
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- ── portfolio_events ──────────────────────────────────────────────────────────
ALTER TABLE public.portfolio_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own portfolio events"
  ON public.portfolio_events
  FOR ALL
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- ── invitation_codes ──────────────────────────────────────────────────────────
-- No user_id here, and it's queried via Prisma. We just enable RLS with no policies 
-- to default deny all access via PostgREST.
ALTER TABLE public.invitation_codes ENABLE ROW LEVEL SECURITY;
