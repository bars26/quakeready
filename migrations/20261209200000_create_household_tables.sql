-- QuakeReady schema: one household profile, one family plan, many supply items per user.
-- Every table is owner-only (RLS). The shared read-only plan and the reminder job
-- read through server code as service_role; browsers never get that role.

create table public.profiles (
  owner_id        text primary key default auth.uid() references auth."user"(id) on delete cascade,
  adults          int  not null default 1 check (adults between 0 and 30),
  children        int  not null default 0 check (children between 0 and 30),
  babies          int  not null default 0 check (babies between 0 and 30),
  elderly         int  not null default 0 check (elderly between 0 and 30),
  pets            int  not null default 0 check (pets between 0 and 30),
  on_medication   int  not null default 0 check (on_medication between 0 and 30),
  disabled        int  not null default 0 check (disabled between 0 and 30),
  locale          text not null default 'tr' check (locale in ('tr', 'en')),
  notify_enabled  boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table public.family_plans (
  owner_id         text primary key default auth.uid() references auth."user"(id) on delete cascade,
  household_name   text check (length(household_name) <= 80),
  meeting_near     text check (length(meeting_near) <= 300),
  meeting_area     text check (length(meeting_area) <= 300),
  meeting_far      text check (length(meeting_far) <= 300),
  contacts         jsonb not null default '[]'::jsonb check (jsonb_typeof(contacts) = 'array' and jsonb_array_length(contacts) <= 20),
  members          jsonb not null default '[]'::jsonb check (jsonb_typeof(members) = 'array' and jsonb_array_length(members) <= 30),
  notes            text check (length(notes) <= 2000),
  share_enabled    boolean not null default false,
  share_token      uuid not null unique default gen_random_uuid(),
  updated_at       timestamptz not null default now()
);

create table public.supplies (
  id          bigint generated always as identity primary key,
  owner_id    text not null default auth.uid() references auth."user"(id) on delete cascade,
  item_key    text check (length(item_key) <= 60),
  name        text not null check (length(name) between 1 and 120),
  category    text not null check (category in ('water', 'food', 'medicine', 'battery', 'hygiene', 'document', 'tool', 'other')),
  quantity    numeric(10, 2) not null default 1 check (quantity >= 0 and quantity < 100000),
  unit        text check (length(unit) <= 20),
  expires_on  date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index supplies_owner_idx on public.supplies (owner_id);
create index supplies_expires_idx on public.supplies (expires_on) where expires_on is not null;

-- Written only by the reminder job (service_role); owners may read their own log.
create table public.reminder_log (
  id          bigint generated always as identity primary key,
  owner_id    text not null references auth."user"(id) on delete cascade,
  supply_id   bigint not null references public.supplies(id) on delete cascade,
  expires_on  date not null,
  threshold   int  not null check (threshold in (30, 7, 0)),
  sent_at     timestamptz not null default now(),
  unique (supply_id, expires_on, threshold)
);
create index reminder_log_owner_idx on public.reminder_log (owner_id);

alter table public.profiles     enable row level security;
alter table public.family_plans enable row level security;
alter table public.supplies     enable row level security;
alter table public.reminder_log enable row level security;

create policy "profiles_select_own" on public.profiles for select to authenticated using ((select auth.uid()) = owner_id);
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "profiles_update_own" on public.profiles for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "profiles_delete_own" on public.profiles for delete to authenticated using ((select auth.uid()) = owner_id);

create policy "plans_select_own" on public.family_plans for select to authenticated using ((select auth.uid()) = owner_id);
create policy "plans_insert_own" on public.family_plans for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "plans_update_own" on public.family_plans for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "plans_delete_own" on public.family_plans for delete to authenticated using ((select auth.uid()) = owner_id);

create policy "supplies_select_own" on public.supplies for select to authenticated using ((select auth.uid()) = owner_id);
create policy "supplies_insert_own" on public.supplies for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "supplies_update_own" on public.supplies for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "supplies_delete_own" on public.supplies for delete to authenticated using ((select auth.uid()) = owner_id);

create policy "reminder_log_select_own" on public.reminder_log for select to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.profiles     to authenticated;
grant select, insert, update, delete on public.family_plans to authenticated;
grant select, insert, update, delete on public.supplies     to authenticated;
grant select on public.reminder_log to authenticated;
