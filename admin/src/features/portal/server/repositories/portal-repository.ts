import "server-only";
import { createAdminClient } from "@mirai-gikai/supabase";
import {
  BROKEN_THRESHOLD_DAYS,
  BROKEN_THRESHOLD_MS,
  computePortalSiteLinkUpdate,
  isReachableHttpStatus,
} from "../../shared/utils/portal-link-check";
import { sortPortalSubmissions } from "../../shared/utils/sort-portal-submissions";

export type PortalSubmission = {
  id: string;
  report_type: "new" | "update" | "broken";
  prefecture: string | null;
  municipality: string | null;
  site_name: string;
  url: string | null;
  github_url?: string | null;
  author_name: string | null;
  author_social_url: string | null;
  description: string | null;
  genres: string[];
  governance_type: string;
  region: string;
  reporter_name: string | null;
  reporter_contact: string | null;
  broken_detail: string | null;
  status: "pending" | "approved" | "rejected";
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
};

export type PortalSite = {
  id: string;
  prefecture: string;
  municipality: string;
  site_name: string;
  url: string;
  github_url: string | null;
  author_name: string;
  author_social_url: string | null;
  description: string | null;
  genres: string[];
  governance_type: string;
  region: string;
  is_official: boolean;
  display_order: number;
  is_active: boolean;
  broken_since: string | null;
  broken_notified_at: string | null;
  last_checked_at: string | null;
  last_check_status: string | null;
  created_at: string;
  updated_at: string;
};

/**
 * 届いた申請一覧を取得（未対応優先）
 */
export async function getPortalSubmissions() {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("portal_submissions")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch portal submissions:", error);
    return [];
  }
  return sortPortalSubmissions((data ?? []) as unknown as PortalSubmission[]);
}

/**
 * 掲載中サイト一覧を取得
 */
export async function getPortalSites(): Promise<PortalSite[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("portal_sites")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    console.error("Failed to fetch portal sites:", error);
    return [];
  }
  return (data ?? []) as unknown as PortalSite[];
}

/**
 * 申請を承認して、サイト一覧に追加（新規）または反映
 */
export async function approvePortalSubmission(
  submissionId: string,
  siteData: {
    id: string;
    prefecture: string;
    municipality: string;
    site_name: string;
    url: string;
    github_url?: string | null;
    author_name: string;
    author_social_url?: string | null;
    description?: string | null;
    genres: string[];
    governance_type: string;
    region: string;
  }
) {
  const supabase = createAdminClient();

  // 1. サイトテーブルに登録（または更新）
  const { error: siteError } = await supabase.from("portal_sites").upsert({
    ...siteData,
    description: siteData.description ?? null,
    github_url: siteData.github_url ?? null,
    updated_at: new Date().toISOString(),
  });

  if (siteError) {
    throw new Error(`サイトの登録に失敗しました: ${siteError.message}`);
  }

  // 2. 申請ステータスを approved に更新
  const { error: subError } = await supabase
    .from("portal_submissions")
    .update({
      status: "approved",
      updated_at: new Date().toISOString(),
    })
    .eq("id", submissionId);

  if (subError) {
    throw new Error(`申請ステータスの更新に失敗しました: ${subError.message}`);
  }
}

/**
 * 申請を対応済み・却下に更新
 */
export async function updatePortalSubmissionStatus(
  submissionId: string,
  status: "approved" | "rejected" | "pending",
  adminNotes?: string
) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("portal_submissions")
    .update({
      status,
      admin_notes: adminNotes ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", submissionId);

  if (error) {
    throw new Error(`更新に失敗しました: ${error.message}`);
  }
}

/**
 * 掲載サイトの更新
 */
export async function updatePortalSite(
  siteId: string,
  updates: Partial<PortalSite>
) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("portal_sites")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", siteId);

  if (error) {
    throw new Error(`サイト情報の更新に失敗しました: ${error.message}`);
  }
}

/**
 * 掲載サイトの削除
 */
export async function deletePortalSite(siteId: string) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("portal_sites")
    .delete()
    .eq("id", siteId);

  if (error) {
    throw new Error(`サイトの削除に失敗しました: ${error.message}`);
  }
}

/**
 * 届いた申請・報告の削除
 */
export async function deletePortalSubmission(submissionId: string) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("portal_submissions")
    .delete()
    .eq("id", submissionId);

  if (error) {
    throw new Error(`申請・報告の削除に失敗しました: ${error.message}`);
  }
}

async function fetchPortalUrlOnce(url: string) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; MiraiGikaiPortalLinkChecker/1.0)",
        Accept: "text/html,application/xhtml+xml,*/*;q=0.8",
      },
    });
    if (isReachableHttpStatus(res.status)) {
      return { ok: true, statusLabel: `HTTP ${res.status}` };
    }
    return { ok: false, statusLabel: `HTTP ${res.status}` };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return { ok: false, statusLabel: "タイムアウト (10秒)" };
    }
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, statusLabel: `接続エラー (${message})` };
  } finally {
    clearTimeout(timer);
  }
}

async function checkPortalUrl(url: string) {
  const first = await fetchPortalUrlOnce(url);
  if (first.ok) return first;
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return fetchPortalUrlOnce(url);
}

export type PortalLinkCheckSummary = {
  totalChecked: number;
  brokenCount: number;
  newlyReportedCount: number;
};

/**
 * 掲載中の全ポータルサイトのリンク状態を一括チェックしてDBに保存する。
 * 5日間以上不通が継続したサイトは portal_submissions (broken / pending) へ自動登録する。
 */
export async function checkAllPortalLinks(): Promise<PortalLinkCheckSummary> {
  const supabase = createAdminClient();
  const nowIso = new Date().toISOString();
  const nowMs = Date.parse(nowIso);

  const { data: sites, error: sitesErr } = await supabase
    .from("portal_sites")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (sitesErr) {
    throw new Error(`掲載サイトの取得に失敗しました: ${sitesErr.message}`);
  }

  const activeSites = (sites ?? []) as unknown as PortalSite[];
  const outcomes = new Map<string, { ok: boolean; statusLabel: string }>();

  let index = 0;
  const concurrency = 5;
  async function worker() {
    while (index < activeSites.length) {
      const site = activeSites[index];
      index += 1;
      outcomes.set(site.id, await checkPortalUrl(site.url));
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(concurrency, activeSites.length) }, () =>
      worker()
    )
  );

  const { data: pendingSubs } = await supabase
    .from("portal_submissions")
    .select("url")
    .eq("report_type", "broken")
    .eq("status", "pending");
  const pendingUrls = new Set(
    (pendingSubs ?? []).map((s) => s.url?.trim().toLowerCase()).filter(Boolean)
  );

  let brokenCount = 0;
  let newlyReportedCount = 0;

  for (const site of activeSites) {
    const outcome = outcomes.get(site.id);
    if (!outcome) continue;

    const update = computePortalSiteLinkUpdate({
      prevBrokenSince: site.broken_since,
      prevNotifiedAt: site.broken_notified_at,
      outcome,
      nowIso,
    });

    if (!outcome.ok) {
      brokenCount += 1;
      const firstBrokenMs = update.broken_since
        ? Date.parse(update.broken_since)
        : nowMs;
      const elapsedMs = nowMs - firstBrokenMs;

      if (
        elapsedMs >= BROKEN_THRESHOLD_MS &&
        !update.broken_notified_at &&
        update.broken_since
      ) {
        const normalizedUrl = site.url.trim().toLowerCase();
        if (!pendingUrls.has(normalizedUrl)) {
          const { error: insertErr } = await supabase
            .from("portal_submissions")
            .insert({
              report_type: "broken",
              prefecture: site.prefecture,
              municipality: site.municipality,
              site_name: site.site_name,
              url: site.url,
              author_name: site.author_name,
              author_social_url: site.author_social_url,
              description: site.description,
              genres: site.genres,
              governance_type: site.governance_type,
              region: site.region,
              reporter_name: "自動リンクチェック",
              broken_detail: `${BROKEN_THRESHOLD_DAYS}日間連続でリンク切れを検知しました（初回検知: ${update.broken_since.slice(0, 10)} / 最終結果: ${update.last_check_status}）`,
              status: "pending",
            });
          if (!insertErr) {
            newlyReportedCount += 1;
            pendingUrls.add(normalizedUrl);
          }
        }
        update.broken_notified_at = nowIso;
      }
    }

    const { error: updateErr } = await supabase
      .from("portal_sites")
      .update(update)
      .eq("id", site.id);

    if (updateErr) {
      throw new Error(
        `リンク状態の保存に失敗しました（DBマイグレーション適用済みか確認してください）: ${updateErr.message}`
      );
    }
  }

  return {
    totalChecked: activeSites.length,
    brokenCount,
    newlyReportedCount,
  };
}

/**
 * 運営者による手動サイト新規登録
 */
export async function createPortalSite(siteData: {
  id: string;
  prefecture: string;
  municipality: string;
  site_name: string;
  url: string;
  github_url: string | null;
  author_name: string;
  author_social_url?: string | null;
  description?: string | null;
  genres: string[];
  governance_type: string;
  region: string;
}) {
  const supabase = createAdminClient();
  const nowIso = new Date().toISOString();
  const { error } = await supabase.from("portal_sites").insert({
    ...siteData,
    description: siteData.description ?? null,
    author_social_url: siteData.author_social_url ?? null,
    is_active: true,
    updated_at: nowIso,
  });

  if (error) {
    throw new Error(`サイトの登録に失敗しました: ${error.message}`);
  }
}

/**
 * 未確認（pending）の申請・候補を一括削除
 */
export async function clearPendingPortalSubmissions() {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("portal_submissions")
    .delete()
    .eq("status", "pending");

  if (error) {
    throw new Error(`未確認候補の一括削除に失敗しました: ${error.message}`);
  }
}
