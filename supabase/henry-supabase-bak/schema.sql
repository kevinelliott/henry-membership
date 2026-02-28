-- Profiles table
create table if not exists profiles (
  id uuid references auth.users primary key,
  email text,
  full_name text,
  creator_slug text unique,
  bio text,
  plan text default 'free',
  stripe_customer_id text,
  created_at timestamptz default now()
);

-- Membership tiers table
create table if not exists membership_tiers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  name text not null,
  slug text not null,
  price_monthly numeric not null,
  description text,
  perks text[],
  stripe_price_id text,
  member_count int default 0,
  created_at timestamptz default now()
);

-- Memberships table
create table if not exists memberships (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid references auth.users not null,
  member_email text not null,
  tier_id uuid references membership_tiers,
  stripe_subscription_id text,
  status text default 'active',
  started_at timestamptz default now(),
  cancelled_at timestamptz
);

-- Posts table
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  title text not null,
  slug text not null,
  content text,
  required_tier_id uuid references membership_tiers,
  is_published bool default false,
  published_at timestamptz,
  created_at timestamptz default now()
);

-- RLS Policies
alter table profiles enable row level security;
alter table membership_tiers enable row level security;
alter table memberships enable row level security;
alter table posts enable row level security;

-- Profiles: users can read/update their own profile
create policy "Users can view own profile" on profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

create policy "Public profiles are viewable" on profiles
  for select using (true);

-- Membership tiers: creator owns their tiers
create policy "Creators can manage own tiers" on membership_tiers
  for all using (auth.uid() = user_id);

create policy "Public tiers are viewable" on membership_tiers
  for select using (true);

-- Memberships: creator can see their members
create policy "Creators can view their memberships" on memberships
  for select using (auth.uid() = creator_id);

create policy "Service can manage memberships" on memberships
  for all using (true);

-- Posts: creator owns their posts
create policy "Creators can manage own posts" on posts
  for all using (auth.uid() = user_id);

create policy "Published posts are viewable" on posts
  for select using (is_published = true);

-- Profile auto-create trigger
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
