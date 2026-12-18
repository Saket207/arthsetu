-- Arthsetu schema. Run once in the Supabase SQL editor (or `supabase db push`).
-- The app talks to the database only from the server, with the service role key.
-- RLS is on for every table and there are no policies, so the public anon key can read
-- or write nothing.

-- Reports: the workload only. No email, no company. This is what the public URL shows.
create table public.reports (
  id text primary key,
  created_at timestamptz not null default now(),
  catalog_version text not null,
  input jsonb not null,
  -- Headline numbers at creation time, for analytics and price-change alerts.
  current_monthly_usd numeric(14, 2) not null,
  optimised_monthly_usd numeric(14, 2) not null,
  monthly_savings_usd numeric(14, 2) not null
);

-- Leads: kept apart from reports so a public page can never leak them.
create table public.leads (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  report_id text not null references public.reports (id) on delete cascade,
  email text not null,
  company text,
  role text,
  spend_band text,
  wants_call boolean not null default false,
  wants_price_alerts boolean not null default false,
  email_sent boolean not null default false
);
create index leads_report_id_idx on public.leads (report_id);

-- Fixed-window rate limits. `bucket` is "<route>:<salted hash of IP>", never a raw IP.
create table public.rate_limits (
  bucket text not null,
  window_start timestamptz not null,
  hits integer not null default 0,
  primary key (bucket, window_start)
);

-- Daily LLM budget, in USD. One row per UTC day.
create table public.llm_spend (
  day date primary key,
  reserved_usd numeric(12, 6) not null default 0,
  calls integer not null default 0
);

alter table public.reports enable row level security;
alter table public.leads enable row level security;
alter table public.rate_limits enable row level security;
alter table public.llm_spend enable row level security;

-- New Supabase projects no longer grant access to new tables automatically, not even to
-- the service role, so the server needs this grant. anon and authenticated get none.
grant select, insert, update, delete
  on public.reports, public.leads, public.rate_limits, public.llm_spend
  to service_role;

-- Counts one hit and says whether the caller is still under the limit.
-- A single INSERT ... ON CONFLICT is atomic, so parallel requests can't both slip through.
create or replace function public.hit_rate_limit(p_bucket text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  v_window timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_hits integer;
begin
  insert into public.rate_limits as r (bucket, window_start, hits)
  values (p_bucket, v_window, 1)
  on conflict (bucket, window_start) do update set hits = r.hits + 1
  returning r.hits into v_hits;

  -- Occasional cleanup keeps the table small without a cron job.
  if random() < 0.01 then
    delete from public.rate_limits where window_start < now() - interval '2 days';
  end if;

  return v_hits <= p_limit;
end;
$$;

-- Reserves the worst-case cost of one LLM call against today's cap.
-- The UPDATE takes a row lock and re-checks the cap, so two parallel calls can never
-- push the total past p_cap. Returns false (and reserves nothing) when the cap is hit.
create or replace function public.reserve_llm_budget(p_amount numeric, p_cap numeric)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  v_day date := (now() at time zone 'utc')::date;
begin
  insert into public.llm_spend (day) values (v_day) on conflict (day) do nothing;
  update public.llm_spend
     set reserved_usd = reserved_usd + p_amount, calls = calls + 1
   where day = v_day and reserved_usd + p_amount <= p_cap;
  return found;
end;
$$;

-- After a successful call, gives back the part of the reservation that wasn't used.
create or replace function public.release_llm_budget(p_amount numeric)
returns void
language sql
set search_path = ''
as $$
  update public.llm_spend
     set reserved_usd = greatest(0, reserved_usd - p_amount)
   where day = (now() at time zone 'utc')::date;
$$;

-- Only the server (service role) may call these.
revoke all on function public.hit_rate_limit(text, integer, integer) from public, anon, authenticated;
revoke all on function public.reserve_llm_budget(numeric, numeric) from public, anon, authenticated;
revoke all on function public.release_llm_budget(numeric) from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, integer, integer) to service_role;
grant execute on function public.reserve_llm_budget(numeric, numeric) to service_role;
grant execute on function public.release_llm_budget(numeric) to service_role;
