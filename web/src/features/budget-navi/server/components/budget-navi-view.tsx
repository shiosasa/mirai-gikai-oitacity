import "server-only";

import { ExternalLink } from "lucide-react";
import { siteConfig } from "@/config/site.config";

/**
 * まるっと予算ナビをメインバー直下に埋め込み表示するビュー
 */
export function BudgetNaviView() {
  const budgetNaviUrl = siteConfig.externalLinks.budgetNavi;

  return (
    <section
      aria-label={`${siteConfig.cityName} 予算ナビ`}
      className="px-3 pb-6"
    >
      <div className="overflow-hidden rounded-2xl border border-mirai-border bg-white shadow-sm">
        <iframe
          src={budgetNaviUrl}
          title={`まるっと予算ナビ＠${siteConfig.cityName}`}
          className="h-[calc(100dvh-136px)] min-h-[680px] w-full border-0"
          loading="lazy"
        />
        <div className="flex items-center justify-end border-t border-mirai-border bg-mirai-surface px-4 py-2 text-xs text-mirai-text-muted">
          <a
            href={budgetNaviUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-primary-accent transition-colors"
          >
            <span>別タブで全画面表示する</span>
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
