-- Enable RLS
ALTER TABLE IF EXISTS "payments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "system_settings" ENABLE ROW LEVEL SECURITY;

-- Policies for payments
DROP POLICY IF EXISTS "Users can view their own payments" ON "payments";
CREATE POLICY "Users can view their own payments" ON "payments" 
  FOR SELECT 
  TO authenticated 
  USING ((select auth.uid()) = user_id);

-- Policies for system_settings
-- Explicitly deny all public access to satisfy Supabase linter: rls_enabled_no_policy
-- This keeps the table strictly private while telling the linter it was intentional.
DROP POLICY IF EXISTS "System settings are private" ON "system_settings";
CREATE POLICY "System settings are private" ON "system_settings" 
  FOR ALL 
  TO public 
  USING (false);
