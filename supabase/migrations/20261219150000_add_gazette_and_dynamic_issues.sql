-- 選挙公報対応（source_category / gazette_url / gazette_published_at）および動的争点テーマ管理（issue_fields）

alter table election_candidates
  add column if not exists source_category text not null default 'press',
  add column if not exists gazette_url text,
  add column if not exists gazette_published_at date;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'election_candidates_source_category_check'
  ) then
    alter table election_candidates
      add constraint election_candidates_source_category_check
      check (source_category in ('press', 'gazette', 'hybrid'));
  end if;
end $$;

alter table election_settings
  add column if not exists issue_fields jsonb not null default '[]'::jsonb;
