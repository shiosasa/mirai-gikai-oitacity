"use server";

import { revalidatePath } from "next/cache";
import {
  buildPortalSiteId,
  normalizeOptionalText,
  validateManualSiteInput,
} from "../../shared/utils/portal-site-form";
import {
  approvePortalSubmission,
  checkAllPortalLinks,
  clearPendingPortalSubmissions,
  createPortalSite,
  deletePortalSite,
  deletePortalSubmission,
  updatePortalSite,
  updatePortalSubmissionStatus,
} from "../repositories/portal-repository";

export async function approveSubmissionAction(formData: FormData) {
  const submissionId = formData.get("submissionId") as string;
  const siteId = (formData.get("siteId") as string) || `site-${Date.now()}`;
  const prefecture = formData.get("prefecture") as string;
  const municipality = formData.get("municipality") as string;
  const siteName = formData.get("siteName") as string;
  const url = formData.get("url") as string;
  const githubUrl = normalizeOptionalText(formData.get("githubUrl") as string);
  const authorName = formData.get("authorName") as string;
  const authorSocialUrl = (formData.get("authorSocialUrl") as string) || null;
  const description = normalizeOptionalText(
    formData.get("description") as string
  );
  const region = (formData.get("region") as string) || "関東";
  const governanceType = (formData.get("governanceType") as string) || "市区";
  const genresRaw = formData.get("genres") as string;
  const genres = genresRaw
    ? genresRaw
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean)
    : ["Webアプリ"];

  if (!siteName || !url) {
    throw new Error("サイト名とURLは必須です");
  }

  await approvePortalSubmission(submissionId, {
    id: siteId,
    prefecture,
    municipality,
    site_name: siteName,
    url,
    github_url: githubUrl,
    author_name: authorName || "有志",
    author_social_url: authorSocialUrl,
    description,
    genres,
    governance_type: governanceType,
    region,
  });

  revalidatePath("/portal");
}

export async function updateSubmissionStatusAction(
  submissionId: string,
  status: "approved" | "rejected" | "pending",
  notes?: string
) {
  await updatePortalSubmissionStatus(submissionId, status, notes);
  revalidatePath("/portal");
}

export async function updateSiteAction(
  siteId: string,
  updates: {
    site_name?: string;
    url?: string;
    github_url?: string | null;
    description?: string | null;
    is_active?: boolean;
    author_name?: string;
    author_social_url?: string | null;
    prefecture?: string;
    municipality?: string;
    governance_type?: string;
    region?: string;
    genres?: string[];
  }
) {
  await updatePortalSite(siteId, updates);
  revalidatePath("/portal");
}

export async function toggleSiteFeatureTagAction(
  siteId: string,
  currentGenres: string[],
  tag: string
) {
  const normalizedTag =
    tag === "簡単難しい切り替え" ? "簡単・難しいの切り替え" : tag;
  const exists = currentGenres.some(
    (g) =>
      g === normalizedTag ||
      (normalizedTag === "簡単・難しいの切り替え" && g === "簡単難しい切り替え")
  );
  const newGenres = exists
    ? currentGenres.filter(
        (g) => g !== normalizedTag && g !== "簡単難しい切り替え"
      )
    : [...currentGenres, normalizedTag];

  await updatePortalSite(siteId, { genres: newGenres });
  revalidatePath("/portal");
}

export async function deleteSiteAction(siteId: string) {
  await deletePortalSite(siteId);
  revalidatePath("/portal");
}

export async function deleteSubmissionAction(submissionId: string) {
  await deletePortalSubmission(submissionId);
  revalidatePath("/portal");
}

export async function createSiteAction(input: {
  siteName: string;
  url: string;
  prefecture: string;
  municipality: string;
  governanceType: string;
  region: string;
  githubUrl: string;
  authorName?: string;
  description?: string;
  genres: string[];
}) {
  const validation = validateManualSiteInput(input);
  if (!validation.ok) {
    throw new Error(validation.error);
  }

  await createPortalSite({
    id: buildPortalSiteId(),
    site_name: input.siteName.trim(),
    url: input.url.trim(),
    prefecture: input.prefecture.trim() || "全国",
    municipality: input.municipality.trim(),
    governance_type: input.governanceType || "市区",
    region: input.region || "関東",
    github_url: input.githubUrl.trim(),
    author_name: normalizeOptionalText(input.authorName) ?? "運営登録",
    description: normalizeOptionalText(input.description),
    genres: input.genres,
  });
  revalidatePath("/portal");
}

export async function clearPendingSubmissionsAction() {
  await clearPendingPortalSubmissions();
  revalidatePath("/portal");
}

export async function checkAllPortalLinksAction() {
  const summary = await checkAllPortalLinks();
  revalidatePath("/portal");
  return summary;
}
