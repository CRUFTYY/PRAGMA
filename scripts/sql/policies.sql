-- 1. Habilitar RLS en todas las tablas
ALTER TABLE public.investment_funds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fund_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public._prisma_migrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investment_theses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- 2. Limpiar políticas antiguas (por si existían de antes) para evitar conflictos
DROP POLICY IF EXISTS "user_access" ON public.investment_funds;
DROP POLICY IF EXISTS "user_access" ON public.fund_assets;
DROP POLICY IF EXISTS "user_access" ON public.price_alerts;
DROP POLICY IF EXISTS "user_access" ON public.notifications;
DROP POLICY IF EXISTS "public_read" ON public.system_settings;
DROP POLICY IF EXISTS "no_access" ON public._prisma_migrations;
DROP POLICY IF EXISTS "user_access" ON public.investment_theses;
DROP POLICY IF EXISTS "user_access" ON public.profiles;
DROP POLICY IF EXISTS "user_access" ON public.payments;
DROP POLICY IF EXISTS "user_access" ON public.portfolios;
DROP POLICY IF EXISTS "user_access" ON public.transactions;

-- 3. Crear Políticas Directas de Usuario (auth.uid() = columna)
CREATE POLICY "user_access" ON public.portfolios FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "user_access" ON public.transactions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "user_access" ON public.profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "user_access" ON public.investment_funds FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "user_access" ON public.price_alerts FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "user_access" ON public.notifications FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "user_access" ON public.payments FOR ALL USING (auth.uid() = user_id);

-- 4. Crear Políticas Relacionales (buscar el ID del padre)
CREATE POLICY "user_access" ON public.fund_assets FOR ALL USING (fund_id IN (SELECT id FROM public.investment_funds WHERE user_id = auth.uid()));
CREATE POLICY "user_access" ON public.investment_theses FOR ALL USING (transaction_id IN (SELECT id FROM public.transactions WHERE user_id = auth.uid()));

-- 5. Tablas del Sistema y Migraciones
-- settings puede ser publico para su lectura
CREATE POLICY "public_read" ON public.system_settings FOR SELECT USING (true);
-- _prisma_migrations ni siquiera el front auth lo lee
CREATE POLICY "no_access" ON public._prisma_migrations FOR ALL USING (false);
