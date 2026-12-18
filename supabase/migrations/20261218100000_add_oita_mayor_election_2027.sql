-- 2027年4月 大分市長選挙 特設ページ用テーブル作成
create table if not exists election_settings (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  is_published boolean not null default false,
  show_on_top boolean not null default false,
  notice_date date not null,
  early_voting_start date not null,
  early_voting_end date not null,
  voting_date date not null,
  policy_note text not null default '',
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists election_candidates (
  id uuid primary key default gen_random_uuid(),
  election_slug text not null references election_settings(slug) on delete cascade,
  name text not null,
  kana text not null,
  age integer check (age is null or (age >= 0 and age <= 120)),
  status text not null check (status in ('現職', '新人', '元職')),
  party_support text not null default '未発表',
  profile_summary text not null default '',
  policy_tags text[] not null default '{}',
  issue_answers jsonb not null default '{}'::jsonb,
  avatar_url text,
  official_url text,
  sns_url text,
  source_note text not null default '',
  is_published boolean not null default false,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

-- RLS有効化（ポリシーなし、Service Role経由で全アクセスし、アプリ層で公開/管理認可を制御）
alter table election_settings enable row level security;
alter table election_candidates enable row level security;

-- インデックス
create index if not exists idx_election_candidates_slug_published_kana
  on election_candidates(election_slug, is_published, kana);

-- 初期シードデータ（2026年12月18日時点の報道ベース・初期状態はすべて非公開）
insert into election_settings (
  slug,
  title,
  is_published,
  show_on_top,
  notice_date,
  early_voting_start,
  early_voting_end,
  voting_date,
  policy_note
)
values (
  'oita-city-mayor-2027',
  '2027年 大分市長選挙',
  false,
  false,
  '2027-04-18',
  '2027-04-19',
  '2027-04-24',
  '2027-04-25',
  '・本ページは特定候補者の支持・不支持を目的とせず、有権者の判断材料となる事実情報を中立かつ公平に整理して掲載します。
・立候補予定者は公職選挙法上の立候補予定に関する報道・公式発表等をもとに掲載し、並び順は全員「ふりがな五十音順」で固定しています。
・各予定者の枠サイズ・表示項目・似顔絵サイズは同一規格とし、主観的評価や優劣を示す表現は行いません。
・記載内容は確認日および出典に基づき随時更新します。誤りや最新情報の提供は管理窓口までお知らせください。'
)
on conflict (slug) do nothing;

insert into election_candidates (
  id,
  election_slug,
  name,
  kana,
  age,
  status,
  party_support,
  profile_summary,
  policy_tags,
  issue_answers,
  avatar_url,
  official_url,
  sns_url,
  source_note,
  is_published
)
values
(
  '20270000-0000-4000-8000-000000000001',
  'oita-city-mayor-2027',
  '足立 信也',
  'あだち しんや',
  69,
  '現職',
  '推薦未発表',
  '現職の大分市長。医師、元参議院議員。',
  '{}'::text[],
  '{"childcare_education":"","economy_industry":"","transport_machizukuri":"","admin_dx":""}'::jsonb,
  null,
  null,
  null,
  '2026年12月18日時点の報道ベース（詳細確認中）',
  false
),
(
  '20270000-0000-4000-8000-000000000002',
  'oita-city-mayor-2027',
  '阿部 洋樹',
  'あべ ひろき',
  57,
  '新人',
  '無所属・推薦未発表',
  '新人。無所属での立候補予定が報じられている。',
  '{}'::text[],
  '{"childcare_education":"","economy_industry":"","transport_machizukuri":"","admin_dx":""}'::jsonb,
  null,
  null,
  null,
  '2026年12月18日時点の報道ベース（詳細確認中）',
  false
),
(
  '20270000-0000-4000-8000-000000000003',
  'oita-city-mayor-2027',
  '野田 慎太郎',
  'のだ しんたろう',
  39,
  '新人',
  '無所属・推薦未発表',
  '新人。無所属での立候補予定が報じられている。',
  '{}'::text[],
  '{"childcare_education":"","economy_industry":"","transport_machizukuri":"","admin_dx":""}'::jsonb,
  null,
  null,
  null,
  '2026年12月18日時点の報道ベース（詳細確認中）',
  false
)
on conflict (id) do nothing;
