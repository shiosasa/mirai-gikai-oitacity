-- 選挙特設ページ向け 匿名AIインタビュー対応（interview_configs に election_id を追加）

alter table interview_configs
  alter column bill_id drop not null;

alter table interview_configs
  add column if not exists election_id uuid references election_settings(id) on delete cascade;

create unique index if not exists idx_interview_configs_election_id
  on interview_configs(election_id)
  where election_id is not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'interview_configs_target_check'
  ) then
    alter table interview_configs
      add constraint interview_configs_target_check
      check (bill_id is not null or election_id is not null);
  end if;
end $$;

-- 2027年 大分市長選挙 用の初期AIインタビュー設定（初期状態は draft：管理画面から公開可能）
do $$
declare
  v_election_id uuid;
  v_config_id uuid;
begin
  select id into v_election_id
  from election_settings
  where slug = 'oita-city-mayor-2027'
  limit 1;

  if v_election_id is not null then
    select id into v_config_id
    from interview_configs
    where election_id = v_election_id
    limit 1;

    if v_config_id is null then
      insert into interview_configs (
        election_id,
        bill_id,
        name,
        status,
        mode,
        estimated_duration,
        themes,
        knowledge_source
      )
      values (
        v_election_id,
        null,
        '2027年 大分市長選挙 市民の声インタビュー',
        'closed',
        'loop',
        3,
        ARRAY['有権者の立場・投票意向', '投票に行く・行かない理由', 'これからの大分市に期待すること'],
        '【選挙AIインタビュー中立性ルール】
・特定の候補者や政党を推奨・批判・評価しない。
・回答者が特定の候補者名を出した場合も中立に受け止め、重視する政策テーマや市政への期待として整理する。
・有権者でない方（18歳未満、市外からの通勤・通学等）の「どんな街になってほしいか」という声も大切に聴き取る。
・投票に「行かない予定」「迷っている」と答えた方に対しても否定や説得はせず、なぜ行きにくいと感じるのか（日程・仕事、情報不足、変化への実感など）をフラットに聴き取る。'
      )
      returning id into v_config_id;

      insert into interview_questions (
        interview_config_id,
        question_order,
        question,
        follow_up_guide,
        quick_replies
      )
      values
        (
          v_config_id,
          1,
          'まずお聞きします。今回の大分市長選挙の有権者（大分市にお住まいの18歳以上）ですか？',
          '有権者であってもなくても歓迎する一言を添えて、次の質問へ自然につなげる。',
          ARRAY['はい（大分市の有権者）', '市外在住（通勤・通学など）', '18歳未満', '答えたくない']
        ),
        (
          v_config_id,
          2,
          '今回の選挙に投票へ行く予定はありますか？（期日前投票・当日・迷っている・行かない予定など。有権者でない方は「対象外」を選んでください）',
          '行く予定の方には期日前／当日を選んだ理由や投票のしやすさを、行かない予定・迷っている方には「なぜ行きにくい・行かないと感じるか」を否定せずフラットに1回だけ深掘りする。有権者でない方は深掘りせず次の質問へ進む。',
          ARRAY['期日前投票に行く予定', '投票日当日に行く予定', 'まだ迷っている', '行かない予定', '有権者ではない（対象外）']
        ),
        (
          v_config_id,
          3,
          '有権者かどうかに関わらずお聞きします。これからの大分市がどんな街になってほしいですか？特に力を入れてほしい分野や日々の暮らしで感じていることを教えてください。',
          '回答されたテーマについて、具体的にどんな暮らしや街の変化を望んでいるかを1回だけ丁寧に深掘りする。',
          ARRAY['子育て・教育', '経済・雇用・物価対策', '交通・まちづくり', '医療・福祉', '行財政・DX']
        ),
        (
          v_config_id,
          4,
          '最後に、候補者や政策を見るときに重視したいポイントや、これからの大分市・議会に届けたい声があれば自由に教えてください。',
          '回答を受け止めて感謝を伝え、特定の候補者・政党の評価はせず中立にまとめて終了・要約ステージへ進む。',
          ARRAY['政策・公約の中身', '実績・経歴', '人柄・発信姿勢', '特にない・これから考える']
        );
    end if;
  end if;
end $$;
