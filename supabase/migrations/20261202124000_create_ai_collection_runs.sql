create table public.ai_collection_runs (
  id uuid primary key,
  created_at timestamptz not null default now(),
  run jsonb not null
);

alter table public.ai_collection_runs enable row level security;
