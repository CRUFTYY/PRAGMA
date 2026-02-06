-- Drop previous MVP tables to ensure clean slate for new architecture
drop table if exists theses_logs;
drop table if exists assets; -- We are replacing this with a calculated approach or new structure
-- Keep profiles as it is standard

-- Portfolios: Logical grouping of assets (e.g., "Personal", "Joint", "Crypto Cold Storage")
create table portfolios (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  currency text default 'USD' not null -- Base currency for this portfolio
);

alter table portfolios enable row level security;

create policy "Users can manage their own portfolios" on portfolios
  for all using (auth.uid() = user_id);

-- Transactions: The immutable ledger of all actions
create type transaction_type as enum ('BUY', 'SELL', 'DIVIDEND', 'DEPOSIT', 'WITHDRAWAL');

create table transactions (
  id uuid default gen_random_uuid() primary key,
  portfolio_id uuid references portfolios on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null, -- Redundant but useful for RLS speed
  
  asset_symbol text not null, -- e.g., 'BTC', 'AAPL'
  asset_type text not null, -- 'CRYPTO', 'STOCK', 'FIAT'
  
  transaction_type transaction_type not null,
  
  quantity numeric not null, -- Positive value. Logic determines sign based on type.
  price_per_unit numeric, -- Price at execution
  currency text not null default 'USD', -- Currency used for the transaction
  
  executed_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  notes text
);

alter table transactions enable row level security;

create policy "Users can manage their own transactions" on transactions
  for all using (auth.uid() = user_id);

-- Indices for performance
create index idx_transactions_portfolio on transactions(portfolio_id);
create index idx_transactions_user on transactions(user_id);
create index idx_transactions_symbol on transactions(asset_symbol);
