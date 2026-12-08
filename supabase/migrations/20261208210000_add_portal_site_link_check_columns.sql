-- portal_sites にリンク切れ監視・不通日数表示用のカラムを追加
alter table portal_sites
  add column if not exists broken_since timestamptz,
  add column if not exists last_checked_at timestamptz,
  add column if not exists last_check_status text,
  add column if not exists broken_notified_at timestamptz;
