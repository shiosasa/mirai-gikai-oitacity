-- 選挙特設機能の汎用化・拡張マイグレーション（県版横展開・SNS複数対応・AI要約枠・本人回答枠）

alter table election_candidates
  add column if not exists election_id uuid references election_settings(id) on delete cascade,
  add column if not exists district text,
  add column if not exists social_links jsonb not null default '[]'::jsonb,
  add column if not exists press_summary text not null default '',
  add column if not exists press_sources jsonb not null default '[]'::jsonb,
  add column if not exists is_ai_summarized boolean not null default false,
  add column if not exists contact_status text not null default '未依頼',
  add column if not exists direct_headline text not null default '',
  add column if not exists direct_answers jsonb not null default '{}'::jsonb,
  add column if not exists answered_at date;

-- contact_status の CHECK 制約（重複追加を防ぐため DO ブロックで付与）
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'election_candidates_contact_status_check'
  ) then
    alter table election_candidates
      add constraint election_candidates_contact_status_check
      check (contact_status in ('未依頼', '依頼中', '回答済', '回答辞退'));
  end if;
end $$;

-- 既存レコードの election_id を election_settings.id からバックフィル
update election_candidates as c
set election_id = s.id
from election_settings as s
where c.election_slug = s.slug
  and c.election_id is null;

-- 既存の official_url / sns_url を social_links へ移行（social_links が空の場合のみ）
update election_candidates
set social_links = (
  select coalesce(jsonb_agg(item), '[]'::jsonb)
  from (
    select jsonb_build_object('type', '公式サイト', 'url', official_url) as item
    where official_url is not null and btrim(official_url) <> ''
    union all
    select jsonb_build_object('type', 'X', 'url', sns_url) as item
    where sns_url is not null and btrim(sns_url) <> ''
  ) as links
)
where jsonb_array_length(social_links) = 0
  and (
    (official_url is not null and btrim(official_url) <> '')
    or (sns_url is not null and btrim(sns_url) <> '')
  );

create index if not exists idx_election_candidates_election_id_published_kana
  on election_candidates(election_id, is_published, kana);
