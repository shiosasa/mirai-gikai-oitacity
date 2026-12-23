-- 2027年4月 大分市長選挙 立候補予定者データ更新（docs/prompts/candidate-summary.md 準拠・非公開下書き）

-- 1. 足立 信也（取材報道ベース）
update election_candidates
set
  profile_summary = '大分市出身。医師、参議院議員（3期）、厚生労働副大臣を歴任。
2023年4月の大分市長選挙で初当選し、現在1期目。',
  policy_tags = ARRAY['市政継続', '公約は2027年2月発表予定']::text[],
  social_links = '[
    {"type":"公式サイト","url":"https://www.adachishinya.com/"},
    {"type":"X","url":"https://x.com/shinya8484"},
    {"type":"Facebook","url":"https://www.facebook.com/adachishinya8484/"},
    {"type":"選挙ドットコム","url":"https://go2senkyo.com/seijika/68508"}
  ]'::jsonb,
  official_url = 'https://www.adachishinya.com/',
  sns_url = 'https://x.com/shinya8484',
  press_summary = '現職の大分市長として、12月17日の定例記者会見後に市議会各会派代表へ再選を目指す意向を伝え、翌18日の報道各社の取材で「事業を継続する責任がある」と述べました。正式な出馬会見は開かない方針で、具体的な公約は2027年2月頃に発表する予定としています。',
  press_sources = '[
    {"title":"読売新聞オンライン「大分市長選に現職の足立信也氏が再選出馬の意向」","url":"https://www.yomiuri.co.jp/local/kyushu/news/20261218-GYS1T00011/","date":"2026-12-18"},
    {"title":"FNNプライムオンライン（TOSテレビ大分）報道","url":"https://www.fnn.jp/articles/-/1174023","date":"2026-12-18"},
    {"title":"OAB 大分朝日放送ニュース報道","url":"https://www.oab.co.jp/news/2026-12-18/202612185003/","date":"2026-12-18"}
  ]'::jsonb,
  is_ai_summarized = true,
  issue_answers = '{
    "childcare_education": "未公表（報道時点・2027年2月に公約発表予定）",
    "economy_industry": "未公表（報道時点・2027年2月に公約発表予定）",
    "transport_machizukuri": "未公表（報道時点・2027年2月に公約発表予定）",
    "admin_dx": "未公表（報道時点・2027年2月に公約発表予定）"
  }'::jsonb,
  source_note = '2026年12月18日 報道各社（読売新聞・TOS/FNN・OAB）取材報道ベース',
  is_published = false,
  updated_at = timezone('utc'::text, now())
where id = '20270000-0000-4000-8000-000000000001'
  and election_slug = 'oita-city-mayor-2027';

-- 2. 阿部 洋樹（2026年12月16日 出馬表明記者会見ベース）
update election_candidates
set
  profile_summary = '大分市出身。1993年にテレビ大分（TOS）へ入社し、アナウンサーや番組プロデューサー、執行役員編成業務局長などを歴任。
2026年12月4日付で同社を退職。',
  policy_tags = ARRAY['企業誘致・税収増', '教育投資', '情報公開・市民対話']::text[],
  social_links = '[
    {"type":"公式サイト","url":"https://abehiroki.oita.jp/"},
    {"type":"X","url":"https://x.com/hiropochi_172"},
    {"type":"Instagram","url":"https://www.instagram.com/hiropochi_172/"},
    {"type":"Facebook","url":"https://www.facebook.com/hirokiabe.172"},
    {"type":"選挙ドットコム","url":"https://go2senkyo.com/seijika/198752"}
  ]'::jsonb,
  official_url = 'https://abehiroki.oita.jp/',
  sns_url = 'https://x.com/hiropochi_172',
  press_summary = '2026年12月16日に大分県庁で記者会見を開き、無所属での立候補を表明しました。「わくわくする大分」を掲げ、企業誘致による税収増と教育分野への投資を主張しています。また、民間出身の立場から情報公開や市民対話の推進、大型アリーナや交通関連施設の整備についても言及しました。',
  press_sources = '[
    {"title":"読売新聞オンライン「大分市長選に阿部洋樹氏が出馬表明」","url":"https://www.yomiuri.co.jp/local/kyushu/news/20261217-GYS1T00056/","date":"2026-12-17"},
    {"title":"OAB 大分朝日放送ニュース報道","url":"https://www.oab.co.jp/news/2026-12-16/202612165005/","date":"2026-12-16"},
    {"title":"テレビ大分（TOS）出馬会見報道（YouTube）","url":"https://www.youtube.com/watch?v=s86RiTYsISk","date":"2026-12-16"}
  ]'::jsonb,
  is_ai_summarized = true,
  issue_answers = '{
    "childcare_education": "企業誘致による税収増を原資とし、教育分野へ投資する方針を掲げました。",
    "economy_industry": "企業誘致や新産業の育成により税収を増やす考えを示しました。",
    "transport_machizukuri": "大型アリーナや交通結節施設の整備などを進める意向を述べました。",
    "admin_dx": "情報公開と市民対話の推進、積極財政への転換を掲げました（DX分野は未公表）。"
  }'::jsonb,
  source_note = '2026年12月16日 出馬表明記者会見（読売新聞・OAB・TOS報道ベース）',
  is_published = false,
  updated_at = timezone('utc'::text, now())
where id = '20270000-0000-4000-8000-000000000002'
  and election_slug = 'oita-city-mayor-2027';

-- 3. 野田 慎太郎（2026年8月26日 出馬表明記者会見ベース）
update election_candidates
set
  profile_summary = '大分市出身。大分鶴崎高校卒業。陸上自衛隊、ヤマト運輸、日本郵便での勤務を経て、28歳で運送会社を起業。
物流業界で現場と経営の両方に携わる。',
  policy_tags = ARRAY['子育て・夜間保育', '交通利便性向上', '民間経営経験']::text[],
  social_links = '[
    {"type":"公式サイト","url":"https://lit.link/aetransport","label":"公式リンク集"},
    {"type":"X","url":"https://x.com/shintarou58noda"},
    {"type":"Instagram","url":"https://www.instagram.com/shintarou.noda/"},
    {"type":"TikTok","url":"https://www.tiktok.com/@aeofficer"},
    {"type":"YouTube","url":"https://www.youtube.com/channel/UCgabSoe9GiN0X4uiAxTjHvg"}
  ]'::jsonb,
  official_url = 'https://lit.link/aetransport',
  sns_url = 'https://x.com/shintarou58noda',
  press_summary = '2026年8月26日に大分県庁で記者会見を開き、無所属での立候補を表明しました。民間での起業・経営および現場での経験を市政に活かしたいと述べています。子育てと仕事の両立に向けた夜間保育の枠拡大や、ライドシェアを活用した交通利便性の向上などの施策を掲げました。',
  press_sources = '[
    {"title":"読売新聞オンライン「大分市長選に野田慎太郎氏が出馬表明」","url":"https://www.yomiuri.co.jp/local/kyushu/news/20260827-GYS1T00045/","date":"2026-08-27"},
    {"title":"テレビ報道・出馬表明記者会見（YouTube）","url":"https://www.youtube.com/watch?v=Q6dYyLuIVBY","date":"2026-08-26"}
  ]'::jsonb,
  is_ai_summarized = true,
  issue_answers = '{
    "childcare_education": "子育てと仕事を両立できる環境づくりとして、夜間保育の枠拡大などを掲げました。",
    "economy_industry": "未公表（報道時点）",
    "transport_machizukuri": "ライドシェアを活用した交通利便性の向上を掲げました。",
    "admin_dx": "未公表（報道時点）"
  }'::jsonb,
  source_note = '2026年8月26日 出馬表明記者会見（読売新聞・テレビ報道各社ベース）',
  is_published = false,
  updated_at = timezone('utc'::text, now())
where id = '20270000-0000-4000-8000-000000000003'
  and election_slug = 'oita-city-mayor-2027';
