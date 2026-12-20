-- 選挙結果ステータス（当確・当選・無投票当選）および任意得票数の追加

alter table election_candidates
  add column if not exists election_result text not null default 'none',
  add column if not exists vote_count integer;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'election_candidates_election_result_check'
  ) then
    alter table election_candidates
      add constraint election_candidates_election_result_check
      check (election_result in ('none', 'projected', 'elected', 'uncontested'));
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'election_candidates_vote_count_check'
  ) then
    alter table election_candidates
      add constraint election_candidates_vote_count_check
      check (vote_count is null or vote_count >= 0);
  end if;
end $$;
