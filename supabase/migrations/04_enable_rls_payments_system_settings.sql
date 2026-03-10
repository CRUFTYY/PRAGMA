-- Enable Row Level Security (RLS) for public tables that lack it
-- This resolves Supabase linter errors for public.payments and public.system_settings

-- 1. Enable RLS
ALTER TABLE IF EXISTS public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.system_settings ENABLE ROW LEVEL SECURITY;

-- 2. Policies for payments
-- Users should be able to view their own payment records (transaction history)
DROP POLICY IF EXISTS "Users can view their own payments" ON public.payments;
CREATE POLICY "Users can view their own payments" ON public.payments 
  FOR SELECT 
  TO authenticated 
  USING ((select auth.uid()) = user_id);

-- 3. Policies for system_settings
-- No public policies are added for system_settings to keep them strictly private.
-- PostgREST will return empty results for non-admin users.
-- Prisma (using the direct connection or service role) will still have full access.
