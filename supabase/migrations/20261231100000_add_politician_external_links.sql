begin;

alter table public.politicians add column if not exists external_links jsonb
  check (external_links is null or jsonb_typeof(external_links) = 'array');
alter table public.politicians enable row level security;

commit;
