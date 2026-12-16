"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileEdit,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  approveSubmissionAction,
  checkAllPortalLinksAction,
  clearPendingSubmissionsAction,
  createSiteAction,
  deleteSiteAction,
  deleteSubmissionAction,
  toggleSiteFeatureTagAction,
  updateSiteAction,
  updateSubmissionStatusAction,
} from "../../server/actions/portal-actions";
import type {
  PortalSite,
  PortalSubmission,
} from "../../server/repositories/portal-repository";
import { formatBrokenDaysLabel } from "../../shared/utils/portal-link-check";
import { validateManualSiteInput } from "../../shared/utils/portal-site-form";
import { sortPortalSubmissions } from "../../shared/utils/sort-portal-submissions";

type Props = {
  submissions: PortalSubmission[];
  sites: PortalSite[];
};

type SiteEditForm = {
  siteName: string;
  url: string;
  githubUrl: string;
  prefecture: string;
  municipality: string;
  governanceType: string;
  region: string;
  authorName: string;
  authorSocialUrl: string;
  description: string;
  genres: string[];
};

const INITIAL_CREATE_FORM: SiteEditForm = {
  siteName: "",
  url: "",
  githubUrl: "",
  prefecture: "",
  municipality: "",
  governanceType: "市区",
  region: "関東",
  authorName: "",
  authorSocialUrl: "",
  description: "",
  genres: [],
};

export const EDITABLE_PORTAL_TAGS = [
  "ルビ機能",
  "簡単・難しいの切り替え",
  "AIアシスタント",
  "AIインタビュー",
  "オープンソース",
] as const;

const GOVERNANCE_TYPES = ["本家・全国", "都道府県", "市区", "町村"];
const REGIONS = [
  "全国",
  "北海道・東北",
  "関東",
  "中部",
  "近畿",
  "中国・四国",
  "九州・沖縄",
];

function toSiteEditForm(site: PortalSite): SiteEditForm {
  return {
    siteName: site.site_name,
    url: site.url,
    githubUrl: site.github_url ?? "",
    prefecture: site.prefecture,
    municipality: site.municipality,
    governanceType: site.governance_type,
    region: site.region,
    authorName: site.author_name,
    authorSocialUrl: site.author_social_url ?? "",
    description: site.description ?? "",
    genres: Array.isArray(site.genres) ? [...site.genres] : [],
  };
}

export function PortalManager({ submissions, sites }: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"submissions" | "sites">(
    "submissions"
  );
  const [selectedSubmission, setSelectedSubmission] =
    useState<PortalSubmission | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCheckingLinks, setIsCheckingLinks] = useState(false);
  const brokenSites = useMemo(
    () => sites.filter((s) => s.is_active && Boolean(s.broken_since)),
    [sites]
  );

  // 編集・承認用のフォームステート
  const [approveForm, setApproveForm] = useState<{
    siteId: string;
    siteName: string;
    url: string;
    githubUrl: string;
    prefecture: string;
    municipality: string;
    governanceType: string;
    region: string;
    authorName: string;
    authorSocialUrl: string;
    description: string;
    genres: string[];
  }>({
    siteId: "",
    siteName: "",
    url: "",
    githubUrl: "",
    prefecture: "",
    municipality: "",
    governanceType: "市区",
    region: "関東",
    authorName: "",
    authorSocialUrl: "",
    description: "",
    genres: ["Webアプリ"],
  });
  const [editingSite, setEditingSite] = useState<PortalSite | null>(null);
  const [siteForm, setSiteForm] = useState<SiteEditForm | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] =
    useState<SiteEditForm>(INITIAL_CREATE_FORM);
  const [updatingTagKey, setUpdatingTagKey] = useState<string | null>(null);

  const pendingCount = submissions.filter((s) => s.status === "pending").length;
  const sortedSubmissions = useMemo(
    () => sortPortalSubmissions(submissions),
    [submissions]
  );

  const handleOpenApproveModal = (sub: PortalSubmission) => {
    setSelectedSubmission(sub);
    const initialGenres =
      Array.isArray(sub.genres) && sub.genres.length > 0
        ? [...sub.genres]
        : ["Webアプリ"];
    let cleanDesc = sub.description || "";
    if (cleanDesc.includes("特徴:")) {
      cleanDesc = cleanDesc.replace(/【(?:自薦|他薦)】特徴:.*$/, "").trim();
    }
    setApproveForm({
      siteId: sub.site_name ? `site-${Date.now()}` : "",
      siteName: sub.site_name || "",
      url: sub.url || "",
      githubUrl: sub.github_url || "",
      prefecture: sub.prefecture || "",
      municipality: sub.municipality || "",
      governanceType: sub.governance_type || "市区",
      region: sub.region || "関東",
      authorName: sub.author_name || "",
      authorSocialUrl: sub.author_social_url || "",
      description: cleanDesc,
      genres: initialGenres,
    });
  };

  const handleApproveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubmission) return;
    setIsProcessing(true);

    try {
      const formData = new FormData();
      formData.set("submissionId", selectedSubmission.id);
      formData.set("siteId", approveForm.siteId);
      formData.set("siteName", approveForm.siteName);
      formData.set("url", approveForm.url);
      formData.set("githubUrl", approveForm.githubUrl);
      formData.set("prefecture", approveForm.prefecture);
      formData.set("municipality", approveForm.municipality);
      formData.set("governanceType", approveForm.governanceType);
      formData.set("region", approveForm.region);
      formData.set("authorName", approveForm.authorName);
      formData.set("authorSocialUrl", approveForm.authorSocialUrl);
      formData.set("description", approveForm.description);
      formData.set("genres", approveForm.genres.join(", "));

      await approveSubmissionAction(formData);
      setSelectedSubmission(null);
    } catch (err) {
      alert(
        `エラーが発生しました: ${err instanceof Error ? err.message : String(err)}`
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStatusChange = async (
    id: string,
    status: "approved" | "rejected" | "pending"
  ) => {
    if (!confirm(`ステータスを「${status}」に変更しますか？`)) return;
    setIsProcessing(true);
    try {
      await updateSubmissionStatusAction(id, status);
    } catch (err) {
      alert(`エラー: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleActive = async (site: PortalSite) => {
    try {
      await updateSiteAction(site.id, { is_active: !site.is_active });
      router.refresh();
    } catch (err) {
      alert(`エラー: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const handleOpenSiteEdit = (site: PortalSite) => {
    setEditingSite(site);
    setSiteForm(toSiteEditForm(site));
  };

  const handleSaveSite = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingSite || !siteForm) return;
    if (!siteForm.siteName.trim() || !siteForm.url.trim()) {
      alert("サイト名とURLは必須です");
      return;
    }
    setIsProcessing(true);
    try {
      await updateSiteAction(editingSite.id, {
        site_name: siteForm.siteName.trim(),
        url: siteForm.url.trim(),
        github_url: siteForm.githubUrl.trim() || null,
        prefecture: siteForm.prefecture.trim(),
        municipality: siteForm.municipality.trim(),
        governance_type: siteForm.governanceType,
        region: siteForm.region,
        author_name: siteForm.authorName.trim(),
        author_social_url: siteForm.authorSocialUrl.trim() || null,
        description: siteForm.description.trim() || null,
        genres: siteForm.genres,
      });
      setEditingSite(null);
      setSiteForm(null);
      router.refresh();
    } catch (err) {
      alert(`エラー: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteSite = async (site: PortalSite) => {
    if (!confirm(`「${site.site_name}」を掲載リストから削除しますか？`)) return;
    try {
      await deleteSiteAction(site.id);
    } catch (err) {
      alert(`エラー: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const handleClearPendingSubmissions = async () => {
    if (
      !confirm(
        `未対応の候補（${pendingCount}件）をすべて削除しますか？この操作は取り消せません。`
      )
    ) {
      return;
    }
    setIsProcessing(true);
    try {
      await clearPendingSubmissionsAction();
      toast.success("未確認候補を一括削除しました");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "一括削除に失敗しました"
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreateSiteSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateManualSiteInput({
      siteName: createForm.siteName,
      url: createForm.url,
      municipality: createForm.municipality,
      githubUrl: createForm.githubUrl,
    });
    if (!validation.ok) {
      alert(validation.error);
      return;
    }

    setIsProcessing(true);
    try {
      await createSiteAction({
        siteName: createForm.siteName,
        url: createForm.url,
        prefecture: createForm.prefecture,
        municipality: createForm.municipality,
        governanceType: createForm.governanceType,
        region: createForm.region,
        githubUrl: createForm.githubUrl,
        authorName: createForm.authorName,
        description: createForm.description,
        genres: createForm.genres,
      });
      toast.success("サイトを登録しました");
      setIsCreateModalOpen(false);
      setCreateForm(INITIAL_CREATE_FORM);
      router.refresh();
    } catch (err) {
      alert(
        `登録に失敗しました: ${err instanceof Error ? err.message : String(err)}`
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteSubmission = async (sub: PortalSubmission) => {
    if (
      !confirm(
        `「${sub.site_name}」の申請・報告を削除しますか？この操作は取り消せません。`
      )
    ) {
      return;
    }
    setIsProcessing(true);
    try {
      await deleteSubmissionAction(sub.id);
      router.refresh();
    } catch (err) {
      alert(`エラー: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleFeatureTag = async (site: PortalSite, tag: string) => {
    const key = `${site.id}:${tag}`;
    if (updatingTagKey) return;
    setUpdatingTagKey(key);
    try {
      await toggleSiteFeatureTagAction(site.id, site.genres ?? [], tag);
      router.refresh();
    } catch (err) {
      alert(`エラー: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setUpdatingTagKey(null);
    }
  };

  const handleCheckLinks = async () => {
    setIsCheckingLinks(true);
    try {
      const summary = await checkAllPortalLinksAction();
      toast.success(
        `${summary.totalChecked}件をチェックしました（不通: ${summary.brokenCount}件${
          summary.newlyReportedCount > 0
            ? ` / 新規報告登録: ${summary.newlyReportedCount}件`
            : ""
        }）`
      );
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "リンクチェックに失敗しました"
      );
    } finally {
      setIsCheckingLinks(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* タブ切り替え＋今すぐリンクチェック */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-2">
        <div className="flex gap-2">
          <Button
            type="button"
            variant={activeTab === "submissions" ? "default" : "ghost"}
            onClick={() => setActiveTab("submissions")}
            className="flex items-center gap-2"
          >
            <span>届いた申請・報告</span>
            {pendingCount > 0 && (
              <span className="bg-rose-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                {pendingCount}件未対応
              </span>
            )}
          </Button>

          <Button
            type="button"
            variant={activeTab === "sites" ? "default" : "ghost"}
            onClick={() => setActiveTab("sites")}
            className="flex items-center gap-2"
          >
            <span>掲載中サイト一覧</span>
            <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">
              {sites.length}件
            </span>
          </Button>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCheckLinks}
          disabled={isCheckingLinks}
          className="flex items-center gap-1.5"
        >
          <RefreshCw
            className={`w-4 h-4 ${isCheckingLinks ? "animate-spin" : ""}`}
          />
          <span>
            {isCheckingLinks ? "チェック中..." : "リンク切れを今すぐチェック"}
          </span>
        </Button>
      </div>

      {/* 不通中サイトのサマリー表示（何日不通か一目で確認） */}
      {brokenSites.length > 0 && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-rose-800">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>不通中のサイト（{brokenSites.length}件）</span>
          </div>
          <ul className="space-y-1.5 text-xs text-rose-900">
            {brokenSites.map((site) => {
              const daysLabel = formatBrokenDaysLabel(site.broken_since);
              return (
                <li
                  key={site.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/80 px-3 py-2 border border-rose-100"
                >
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="font-bold">{site.site_name}</span>
                    <a
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline truncate max-w-xs"
                    >
                      {site.url}
                    </a>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {daysLabel && (
                      <span className="rounded-full bg-rose-600 px-2 py-0.5 font-bold text-white">
                        {daysLabel}
                      </span>
                    )}
                    <span className="text-rose-700">
                      {site.last_check_status ?? "エラー"}
                      {site.broken_since
                        ? `（初回: ${site.broken_since.slice(0, 10)}）`
                        : ""}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* 1. 届いた申請一覧 */}
      {activeTab === "submissions" && (
        <div className="space-y-4">
          {pendingCount > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
              <p className="text-xs text-gray-600">
                未対応の申請・自動検出候補が{" "}
                <span className="font-bold text-gray-900">
                  {pendingCount}件
                </span>{" "}
                あります
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isProcessing}
                onClick={handleClearPendingSubmissions}
                className="text-xs text-rose-700 border-rose-200 hover:bg-rose-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                未確認候補を一括削除（クリア）
              </Button>
            </div>
          )}

          {sortedSubmissions.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center text-gray-400 border border-gray-200">
              現在、届いている申請・報告はありません。
            </div>
          ) : (
            sortedSubmissions.map((sub) => {
              const isPending = sub.status === "pending";

              return (
                <div
                  key={sub.id}
                  className={`bg-white rounded-xl border p-5 shadow-sm space-y-4 transition-all ${
                    isPending
                      ? "border-emerald-300 ring-1 ring-emerald-200"
                      : "border-gray-200 opacity-75"
                  }`}
                >
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div className="flex items-center gap-2">
                      {sub.report_type === "broken" ? (
                        <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-800 text-xs px-2.5 py-1 rounded-full font-bold">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          リンク切れ・閉鎖報告
                        </span>
                      ) : sub.report_type === "update" ? (
                        <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 text-xs px-2.5 py-1 rounded-full font-bold">
                          <FileEdit className="w-3.5 h-3.5" />
                          掲載内容の変更連絡
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-xs px-2.5 py-1 rounded-full font-bold">
                          <Sparkles className="w-3.5 h-3.5" />
                          新規掲載の申請（自薦・他薦）
                        </span>
                      )}

                      <span
                        className={`text-xs px-2 py-0.5 rounded font-medium ${
                          isPending
                            ? "bg-amber-100 text-amber-800"
                            : sub.status === "approved"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {isPending
                          ? "未対応"
                          : sub.status === "approved"
                            ? "承認済み"
                            : "対応済み/却下"}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(sub.created_at).toLocaleString("ja-JP")}
                    </div>
                  </div>

                  {/* 申請内容 */}
                  <div className="space-y-2 text-sm">
                    <div className="flex items-baseline gap-2">
                      <span className="font-bold text-base text-gray-900">
                        {sub.site_name}
                      </span>
                      {(sub.prefecture || sub.municipality) && (
                        <span className="text-xs text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded">
                          {sub.prefecture} {sub.municipality}
                        </span>
                      )}
                    </div>

                    {sub.url && (
                      <div className="text-xs">
                        <a
                          href={sub.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline inline-flex items-center gap-1"
                        >
                          {sub.url}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}

                    {sub.github_url && (
                      <div className="text-xs">
                        <span className="font-semibold text-gray-500 mr-1">
                          GitHub:
                        </span>
                        <a
                          href={sub.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline inline-flex items-center gap-1"
                        >
                          {sub.github_url}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}

                    {sub.author_name && (
                      <div className="text-xs text-gray-600">
                        <span className="font-semibold">製作者:</span>{" "}
                        {sub.author_name}
                        {sub.author_social_url && (
                          <a
                            href={sub.author_social_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-400 hover:underline ml-2"
                          >
                            (SNS/URL)
                          </a>
                        )}
                      </div>
                    )}

                    {sub.description &&
                      !sub.description.startsWith("【自薦】特徴:") &&
                      !sub.description.startsWith("【他薦】特徴:") && (
                        <p className="text-xs text-gray-700 bg-gray-50 p-3 rounded-lg leading-relaxed">
                          {sub.description}
                        </p>
                      )}

                    {sub.genres && sub.genres.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[11px] font-bold text-gray-500">
                          特徴タグ:
                        </span>
                        {sub.genres
                          .filter((g) => g !== "Webアプリ")
                          .map((g) => (
                            <span
                              key={g}
                              className="text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded border border-emerald-300"
                            >
                              ✓ {g}
                            </span>
                          ))}
                      </div>
                    )}

                    {sub.broken_detail && (
                      <div className="text-xs text-rose-800 bg-rose-50 p-3 rounded-lg">
                        <span className="font-bold">状況の詳細:</span>{" "}
                        {sub.broken_detail}
                      </div>
                    )}

                    {/* 連絡者情報 */}
                    {(sub.reporter_name || sub.reporter_contact) && (
                      <div className="text-xs text-gray-400 pt-1">
                        連絡者: {sub.reporter_name || "匿名"} (
                        {sub.reporter_contact || "連絡先なし"})
                      </div>
                    )}
                  </div>

                  {/* アクションボタン */}
                  <div className="pt-2 flex flex-wrap justify-between items-center gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      {sub.report_type !== "broken" ? (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleOpenApproveModal(sub)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 shadow-sm"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          確認して掲載承認（サイトに追加）
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => handleStatusChange(sub.id, "approved")}
                          className="font-bold"
                        >
                          確認済みにする
                        </Button>
                      )}

                      {isPending && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusChange(sub.id, "rejected")}
                          className="text-gray-600 font-medium"
                        >
                          対応済みにする
                        </Button>
                      )}
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteSubmission(sub)}
                      className="text-xs text-red-600 hover:bg-red-50 p-1.5 ml-auto"
                      title="申請・報告を削除"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span className="sr-only">削除</span>
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* 2. 掲載中サイト一覧 */}
      {activeTab === "sites" && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="p-4 bg-gray-50 border-b border-gray-200 flex flex-wrap justify-between items-center gap-2 text-xs font-bold text-gray-500">
            <span>
              掲載サイト（全{sites.length}件 / 公開中{" "}
              {sites.filter((s) => s.is_active).length}件）
            </span>
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline font-normal">
                内容の修正・GitHub登録・公開切替を行えます
              </span>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setCreateForm(INITIAL_CREATE_FORM);
                  setIsCreateModalOpen(true);
                }}
                className="text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                手動でサイトを登録
              </Button>
            </div>
          </div>

          <div className="divide-y divide-gray-100">
            {sites.map((site) => (
              <div
                key={site.id}
                className="p-4 hover:bg-gray-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-sm"
              >
                <div className="space-y-1 max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                      {site.prefecture} {site.municipality}
                    </span>
                    <span className="font-bold text-gray-900">
                      {site.site_name}
                    </span>
                    {site.is_official && (
                      <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">
                        公式
                      </span>
                    )}
                    {site.broken_since && (
                      <span className="text-[10px] bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full font-bold">
                        {formatBrokenDaysLabel(site.broken_since)}（
                        {site.last_check_status ?? "エラー"}）
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-400 truncate">
                    <a
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline text-blue-600 inline-flex items-center gap-1"
                    >
                      {site.url}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <span className="ml-3">製作者: {site.author_name}</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    GitHub:{" "}
                    {site.github_url ? (
                      <a
                        href={site.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline text-blue-600 inline-flex items-center gap-1"
                      >
                        {site.github_url}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-amber-700">
                        未登録（編集から追記可能）
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-600 line-clamp-1">
                    {site.description ||
                      "（紹介文なし：OGPまたは定型文を自動表示）"}
                  </p>
                  {/* 特徴タグ ボタン（紹介カード上で直接タグを付与・解除可能） */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
                    <span className="text-[11px] font-bold text-gray-500 mr-0.5">
                      特徴タグ:
                    </span>
                    {EDITABLE_PORTAL_TAGS.map((tag) => {
                      const isActive =
                        site.genres?.includes(tag) ||
                        (tag === "簡単・難しいの切り替え" &&
                          site.genres?.includes("簡単難しい切り替え"));
                      const isThisUpdating =
                        updatingTagKey === `${site.id}:${tag}`;
                      return (
                        <button
                          key={tag}
                          type="button"
                          disabled={Boolean(updatingTagKey)}
                          onClick={() => handleToggleFeatureTag(site, tag)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs transition-all border ${
                            isActive
                              ? "bg-emerald-600 text-white border-emerald-600 font-bold shadow-2xs hover:bg-emerald-700 active:scale-95 cursor-pointer"
                              : "bg-slate-50 text-slate-600 border-slate-200 hover:border-emerald-400 hover:text-emerald-700 hover:bg-emerald-50 active:scale-95 cursor-pointer"
                          } ${isThisUpdating ? "opacity-50 animate-pulse" : ""}`}
                          title={`クリックして${tag}を${isActive ? "外す" : "つける"}`}
                        >
                          <span className="text-[10px]">
                            {isActive ? "✓" : "+"}
                          </span>
                          <span>{tag}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleOpenSiteEdit(site)}
                    className="text-xs"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    内容を編集
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={site.is_active ? "outline" : "secondary"}
                    onClick={() => handleToggleActive(site)}
                    className="text-xs"
                  >
                    {site.is_active ? "公開中" : "非公開・アーカイブ"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteSite(site)}
                    className="text-xs text-red-600 hover:bg-red-50 p-1.5"
                    title="削除"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {editingSite && siteForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Pencil className="w-5 h-5 text-emerald-600" />
              掲載内容を編集
            </h3>
            <p className="text-xs text-gray-500">
              サイト名、URL、紹介文、地域、区分を直せます。公開・非公開は一覧のボタンで切り替えます。
            </p>
            <form onSubmit={handleSaveSite} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="edit-pref"
                    className="block font-bold text-gray-700 mb-1"
                  >
                    都道府県
                  </label>
                  <input
                    id="edit-pref"
                    type="text"
                    required
                    value={siteForm.prefecture}
                    onChange={(event) =>
                      setSiteForm({
                        ...siteForm,
                        prefecture: event.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-muni"
                    className="block font-bold text-gray-700 mb-1"
                  >
                    市区町村
                  </label>
                  <input
                    id="edit-muni"
                    type="text"
                    required
                    value={siteForm.municipality}
                    onChange={(event) =>
                      setSiteForm({
                        ...siteForm,
                        municipality: event.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="edit-sitename"
                  className="block font-bold text-gray-700 mb-1"
                >
                  サイト名
                </label>
                <input
                  id="edit-sitename"
                  type="text"
                  required
                  value={siteForm.siteName}
                  onChange={(event) =>
                    setSiteForm({ ...siteForm, siteName: event.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label
                  htmlFor="edit-url"
                  className="block font-bold text-gray-700 mb-1"
                >
                  公開URL
                </label>
                <input
                  id="edit-url"
                  type="url"
                  required
                  value={siteForm.url}
                  onChange={(event) =>
                    setSiteForm({ ...siteForm, url: event.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label
                  htmlFor="edit-github-url"
                  className="block font-bold text-gray-700 mb-1"
                >
                  フォーク元 GitHub リポジトリ URL
                </label>
                <input
                  id="edit-github-url"
                  type="url"
                  placeholder="https://github.com/owner/repo"
                  value={siteForm.githubUrl}
                  onChange={(event) =>
                    setSiteForm({ ...siteForm, githubUrl: event.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="edit-governance"
                    className="block font-bold text-gray-700 mb-1"
                  >
                    議会の単位
                  </label>
                  <select
                    id="edit-governance"
                    value={siteForm.governanceType}
                    onChange={(event) =>
                      setSiteForm({
                        ...siteForm,
                        governanceType: event.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    {GOVERNANCE_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="edit-region"
                    className="block font-bold text-gray-700 mb-1"
                  >
                    地図の地域
                  </label>
                  <select
                    id="edit-region"
                    value={siteForm.region}
                    onChange={(event) =>
                      setSiteForm({ ...siteForm, region: event.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    {REGIONS.map((region) => (
                      <option key={region} value={region}>
                        {region}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="edit-author"
                    className="block font-bold text-gray-700 mb-1"
                  >
                    製作者名
                  </label>
                  <input
                    id="edit-author"
                    type="text"
                    required
                    value={siteForm.authorName}
                    onChange={(event) =>
                      setSiteForm({
                        ...siteForm,
                        authorName: event.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-social"
                    className="block font-bold text-gray-700 mb-1"
                  >
                    SNS・URL（任意）
                  </label>
                  <input
                    id="edit-social"
                    type="url"
                    value={siteForm.authorSocialUrl}
                    onChange={(event) =>
                      setSiteForm({
                        ...siteForm,
                        authorSocialUrl: event.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="edit-desc"
                  className="block font-bold text-gray-700 mb-1"
                >
                  紹介文（任意・空欄時はOGPまたは定型文を自動表示）
                </label>
                <textarea
                  id="edit-desc"
                  rows={4}
                  value={siteForm.description}
                  onChange={(event) =>
                    setSiteForm({
                      ...siteForm,
                      description: event.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded-lg leading-relaxed"
                />
              </div>
              <div>
                <div className="block font-bold text-gray-700 mb-1.5">
                  特徴タグ（選択して編集）
                </div>
                <div className="grid grid-cols-2 gap-2 p-3 bg-gray-50 border rounded-lg">
                  {EDITABLE_PORTAL_TAGS.map((tag) => {
                    const isChecked =
                      siteForm.genres.includes(tag) ||
                      (tag === "簡単・難しいの切り替え" &&
                        siteForm.genres.includes("簡単難しい切り替え"));
                    return (
                      <label
                        key={tag}
                        className={`flex items-center gap-2 p-2 rounded-md text-xs font-medium cursor-pointer border transition-colors ${
                          isChecked
                            ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold"
                            : "bg-white border-gray-200 text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            const newGenres = siteForm.genres.filter(
                              (g) => g !== tag && g !== "簡単難しい切り替え"
                            );
                            if (e.target.checked) {
                              newGenres.push(tag);
                            }
                            setSiteForm({ ...siteForm, genres: newGenres });
                          }}
                          className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                        />
                        <span>{tag}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditingSite(null);
                    setSiteForm(null);
                  }}
                >
                  キャンセル
                </Button>
                <Button type="submit" disabled={isProcessing}>
                  {isProcessing ? "保存中..." : "掲載内容を保存"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 承認モーダル */}
      {selectedSubmission && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              掲載内容の確認・編集して承認
            </h3>
            <p className="text-xs text-gray-500">
              内容に問題がなければ「承認して公開リストに追加」を押してください。誤字等の修正も可能です。
            </p>

            <form
              onSubmit={handleApproveSubmit}
              className="space-y-4 text-xs sm:text-sm"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="approve-pref"
                    className="block font-bold text-gray-700 mb-1"
                  >
                    都道府県
                  </label>
                  <input
                    id="approve-pref"
                    type="text"
                    required
                    value={approveForm.prefecture}
                    onChange={(e) =>
                      setApproveForm({
                        ...approveForm,
                        prefecture: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="approve-muni"
                    className="block font-bold text-gray-700 mb-1"
                  >
                    市区町村
                  </label>
                  <input
                    id="approve-muni"
                    type="text"
                    required
                    value={approveForm.municipality}
                    onChange={(e) =>
                      setApproveForm({
                        ...approveForm,
                        municipality: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="approve-sitename"
                  className="block font-bold text-gray-700 mb-1"
                >
                  サイト名
                </label>
                <input
                  id="approve-sitename"
                  type="text"
                  required
                  value={approveForm.siteName}
                  onChange={(e) =>
                    setApproveForm({ ...approveForm, siteName: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>

              <div>
                <label
                  htmlFor="approve-url"
                  className="block font-bold text-gray-700 mb-1"
                >
                  公開URL
                </label>
                <input
                  id="approve-url"
                  type="url"
                  required
                  value={approveForm.url}
                  onChange={(e) =>
                    setApproveForm({ ...approveForm, url: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>

              <div>
                <label
                  htmlFor="approve-github-url"
                  className="block font-bold text-gray-700 mb-1"
                >
                  フォーク元 GitHub リポジトリ URL
                </label>
                <input
                  id="approve-github-url"
                  type="url"
                  placeholder="https://github.com/owner/repo"
                  value={approveForm.githubUrl}
                  onChange={(e) =>
                    setApproveForm({
                      ...approveForm,
                      githubUrl: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="approve-author"
                    className="block font-bold text-gray-700 mb-1"
                  >
                    製作者名
                  </label>
                  <input
                    id="approve-author"
                    type="text"
                    required
                    value={approveForm.authorName}
                    onChange={(e) =>
                      setApproveForm({
                        ...approveForm,
                        authorName: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="approve-social"
                    className="block font-bold text-gray-700 mb-1"
                  >
                    SNS・URL（任意）
                  </label>
                  <input
                    id="approve-social"
                    type="url"
                    value={approveForm.authorSocialUrl}
                    onChange={(e) =>
                      setApproveForm({
                        ...approveForm,
                        authorSocialUrl: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="approve-desc"
                  className="block font-bold text-gray-700 mb-1"
                >
                  紹介文（任意・空欄時はOGPまたは定型文を自動表示）
                </label>
                <textarea
                  id="approve-desc"
                  rows={3}
                  value={approveForm.description}
                  onChange={(e) =>
                    setApproveForm({
                      ...approveForm,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded-lg leading-relaxed"
                />
              </div>

              <div>
                <div className="block font-bold text-gray-700 mb-1.5">
                  特徴タグ（選択して承認）
                </div>
                <div className="grid grid-cols-2 gap-2 p-3 bg-gray-50 border rounded-lg">
                  {EDITABLE_PORTAL_TAGS.map((tag) => {
                    const isChecked =
                      approveForm.genres.includes(tag) ||
                      (tag === "簡単・難しいの切り替え" &&
                        approveForm.genres.includes("簡単難しい切り替え"));
                    return (
                      <label
                        key={tag}
                        className={`flex items-center gap-2 p-2 rounded-md text-xs font-medium cursor-pointer border transition-colors ${
                          isChecked
                            ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold"
                            : "bg-white border-gray-200 text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            const newGenres = approveForm.genres.filter(
                              (g) => g !== tag && g !== "簡単難しい切り替え"
                            );
                            if (e.target.checked) {
                              newGenres.push(tag);
                            }
                            setApproveForm({
                              ...approveForm,
                              genres: newGenres,
                            });
                          }}
                          className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                        />
                        <span>{tag}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedSubmission(null)}
                >
                  キャンセル
                </Button>
                <Button
                  type="submit"
                  disabled={isProcessing}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2 rounded-lg shadow-sm"
                >
                  {isProcessing ? "登録中..." : "承認して公開リストに追加"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 手動サイト新規登録モーダル */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Plus className="w-5 h-5 text-emerald-600" />
              手動でサイトを登録
            </h3>
            <p className="text-xs text-gray-500">
              公開サイト一覧へ直接新規サイトを追加します。紹介文は空欄でも登録できます。
            </p>
            <form
              onSubmit={handleCreateSiteSubmit}
              className="space-y-4 text-xs sm:text-sm"
            >
              <div>
                <label
                  htmlFor="create-sitename"
                  className="block font-bold text-gray-700 mb-1"
                >
                  サイト名 <span className="text-rose-600">*</span>
                </label>
                <input
                  id="create-sitename"
                  type="text"
                  required
                  placeholder="例：みらい議会＠○○市"
                  value={createForm.siteName}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, siteName: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>

              <div>
                <label
                  htmlFor="create-url"
                  className="block font-bold text-gray-700 mb-1"
                >
                  サイトURL <span className="text-rose-600">*</span>
                </label>
                <input
                  id="create-url"
                  type="url"
                  required
                  placeholder="https://example.vercel.app"
                  value={createForm.url}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, url: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>

              <div>
                <label
                  htmlFor="create-github-url"
                  className="block font-bold text-gray-700 mb-1"
                >
                  フォーク元のGitHubリポジトリURL{" "}
                  <span className="text-rose-600">*</span>
                </label>
                <input
                  id="create-github-url"
                  type="url"
                  required
                  placeholder="https://github.com/owner/repo"
                  value={createForm.githubUrl}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, githubUrl: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="create-pref"
                    className="block font-bold text-gray-700 mb-1"
                  >
                    都道府県
                  </label>
                  <input
                    id="create-pref"
                    type="text"
                    placeholder="例：大分県"
                    value={createForm.prefecture}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        prefecture: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="create-muni"
                    className="block font-bold text-gray-700 mb-1"
                  >
                    対象自治体名 <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="create-muni"
                    type="text"
                    required
                    placeholder="例：大分市"
                    value={createForm.municipality}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        municipality: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="create-governance"
                    className="block font-bold text-gray-700 mb-1"
                  >
                    議会の単位
                  </label>
                  <select
                    id="create-governance"
                    value={createForm.governanceType}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        governanceType: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border rounded-lg bg-white"
                  >
                    {GOVERNANCE_TYPES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="create-region"
                    className="block font-bold text-gray-700 mb-1"
                  >
                    地方区分
                  </label>
                  <select
                    id="create-region"
                    value={createForm.region}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, region: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg bg-white"
                  >
                    {REGIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="create-author"
                  className="block font-bold text-gray-700 mb-1"
                >
                  運営者・製作者名（任意）
                </label>
                <input
                  id="create-author"
                  type="text"
                  placeholder="空欄時は「運営登録」"
                  value={createForm.authorName}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, authorName: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>

              <div>
                <label
                  htmlFor="create-desc"
                  className="block font-bold text-gray-700 mb-1"
                >
                  紹介文（任意・空欄時はOGPまたは定型文を自動表示）
                </label>
                <textarea
                  id="create-desc"
                  rows={3}
                  value={createForm.description}
                  onChange={(e) =>
                    setCreateForm({
                      ...createForm,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded-lg leading-relaxed"
                />
              </div>

              <div>
                <div className="block font-bold text-gray-700 mb-1.5">
                  機能タグ（任意・複数選択）
                </div>
                <div className="grid grid-cols-2 gap-2 p-3 bg-gray-50 border rounded-lg">
                  {EDITABLE_PORTAL_TAGS.map((tag) => {
                    const isChecked = createForm.genres.includes(tag);
                    return (
                      <label
                        key={tag}
                        className={`flex items-center gap-2 p-2 rounded-md text-xs font-medium cursor-pointer border transition-colors ${
                          isChecked
                            ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold"
                            : "bg-white border-gray-200 text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            const nextGenres = e.target.checked
                              ? [...createForm.genres, tag]
                              : createForm.genres.filter((g) => g !== tag);
                            setCreateForm({
                              ...createForm,
                              genres: nextGenres,
                            });
                          }}
                          className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                        />
                        <span>{tag}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateModalOpen(false)}
                >
                  キャンセル
                </Button>
                <Button type="submit" disabled={isProcessing}>
                  {isProcessing ? "登録中..." : "サイトを登録"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
