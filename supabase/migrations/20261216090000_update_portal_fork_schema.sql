-- portal_sites / portal_submissions をフォーク専用基準・任意紹介文に対応
alter table portal_sites
  add column if not exists github_url text,
  alter column description drop not null;

alter table portal_submissions
  add column if not exists github_url text;
