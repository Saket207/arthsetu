-- The waiting clock: when a team says "we fixed it", the clock on their report stops.
-- Run once in the Supabase SQL editor, after 0001_init.sql. Running it twice is safe.
alter table public.reports add column if not exists fixed_at timestamptz;

-- Tells the Supabase API about the new column at once.
notify pgrst, 'reload schema';
