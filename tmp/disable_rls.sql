-- Revertir Seguridad a Nivel de Filas (Zero-Trust) en todas las tablas
ALTER TABLE public.investment_funds DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.fund_assets DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_alerts DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings DISABLE ROW LEVEL SECURITY;
ALTER TABLE public._prisma_migrations DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.investment_theses DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolios DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions DISABLE ROW LEVEL SECURITY;
