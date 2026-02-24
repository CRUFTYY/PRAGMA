-- Optimize existing RLS policies for performance
-- Using (select auth.uid()) instead of auth.uid() prevents re-evaluation for every row

-- Profiles
DROP POLICY IF EXISTS "Users can manage their own profile" ON profiles;
CREATE POLICY "Users can manage their own profile" ON profiles 
  FOR ALL USING ((select auth.uid()) = id);

-- Portfolios
DROP POLICY IF EXISTS "Users can manage their own portfolios" ON portfolios;
CREATE POLICY "Users can manage their own portfolios" ON portfolios 
  FOR ALL USING ((select auth.uid()) = user_id);

-- Transactions
DROP POLICY IF EXISTS "Users can manage their own transactions" ON transactions;
CREATE POLICY "Users can manage their own transactions" ON transactions 
  FOR ALL USING ((select auth.uid()) = user_id);

-- Enable RLS and add policies for missing tables

-- Investment Theses
ALTER TABLE IF EXISTS investment_theses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage their own investment_theses" ON investment_theses;
CREATE POLICY "Users can manage their own investment_theses" ON investment_theses 
  FOR ALL USING ((select auth.uid()) IN (SELECT user_id FROM transactions WHERE id = transaction_id));

-- Price Alerts
ALTER TABLE IF EXISTS price_alerts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage their own price_alerts" ON price_alerts;
CREATE POLICY "Users can manage their own price_alerts" ON price_alerts 
  FOR ALL USING ((select auth.uid()) = user_id);

-- Notifications
ALTER TABLE IF EXISTS notifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage their own notifications" ON notifications;
CREATE POLICY "Users can manage their own notifications" ON notifications 
  FOR ALL USING ((select auth.uid()) = user_id);
