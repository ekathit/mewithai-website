create table if not exists public.boring_boiler_store (
  app_key text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.boring_boiler_store enable row level security;

-- No anon/authenticated browser policies are created intentionally.
-- Boring Boiler API routes use the server-only Supabase service role key after
-- they verify Supabase Auth session + BORING_BOILER_ALLOWED_EMAILS.

create or replace function public.set_boring_boiler_store_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists boring_boiler_store_updated_at on public.boring_boiler_store;
create trigger boring_boiler_store_updated_at
before update on public.boring_boiler_store
for each row execute function public.set_boring_boiler_store_updated_at();
