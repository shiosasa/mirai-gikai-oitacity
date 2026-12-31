export type PoliticianExternalLink = {
  label: string;
  url: string;
};

const HTTP_URL_REGEX = /^https?:\/\/[^/\s@?#]+([/?#]\S*)?$/;

export function isValidExternalLinkUrl(url: string): boolean {
  return HTTP_URL_REGEX.test(url.trim());
}

/**
 * Normalizes form rows by trimming text and removing completely empty rows.
 */
export function normalizePoliticianExternalLinks(
  links: readonly PoliticianExternalLink[]
): PoliticianExternalLink[] {
  return links
    .map((link) => ({
      label: link.label.trim(),
      url: link.url.trim(),
    }))
    .filter((link) => link.label !== "" || link.url !== "");
}

/**
 * Safely parses `external_links` from Supabase JSONB or unknown input.
 * Invalid entries are skipped rather than throwing on public pages.
 */
export function parsePoliticianExternalLinks(
  raw: unknown
): PoliticianExternalLink[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const result: PoliticianExternalLink[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") {
      continue;
    }
    const label = "label" in item && typeof item.label === "string" ? item.label.trim() : "";
    const url = "url" in item && typeof item.url === "string" ? item.url.trim() : "";
    if (!label || !url || !isValidExternalLinkUrl(url)) {
      continue;
    }
    result.push({ label, url });
  }
  return result;
}
