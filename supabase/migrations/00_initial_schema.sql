-- Create a table for public profiles using Supabase Auth
create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  updated_at timestamp with time zone,
  username text unique,
  full_name text,
  avatar_url text,
  website text,

  constraint username_length check (char_length(username) >= 3)
);

alter table profiles enable row level security;

create policy "Public profiles are viewable by everyone." on profiles
  for select using (true);

create policy "Users can insert their own profile." on profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile." on profiles
  for update using (auth.uid() = id);

-- Create Assets table
create type asset_category as enum ('Protection', 'Growth', 'Speculation');

create table assets (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  symbol text not null,
  name text not null,
  quantity numeric not null,
  category asset_category not null,
  thesis_text text not null,
  exit_condition text not null,
  
  -- Validation: Tesis must be provided (handled by not null/app logic, but good to have)
  constraint thesis_length check (char_length(thesis_text) > 10)
);

alter table assets enable row level security;

create policy "Users can view their own assets" on assets
  for select using (auth.uid() = user_id);

create policy "Users can insert their own assets" on assets
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own assets" on assets
  for update using (auth.uid() = user_id);

create policy "Users can delete their own assets" on assets
  for delete using (auth.uid() = user_id);

-- Create Theses Logs (for auditing bias later/history)
create table theses_logs (
  id uuid default gen_random_uuid() primary key,
  asset_id uuid references assets on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  previous_thesis text,
  new_thesis text,
  reason_for_change text
);

alter table theses_logs enable row level security;

create policy "Users can view their own logs" on theses_logs
  for select using (auth.uid() = user_id);

-- Trigger to create profile on signup
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
