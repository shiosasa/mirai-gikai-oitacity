import type { Metadata } from "next";
import { siteConfig } from "@/config/site.config";
import { BudgetNaviView } from "@/features/budget-navi/server/components/budget-navi-view";

export const metadata: Metadata = {
  title: `予算ナビ | ${siteConfig.siteName}`,
  description: `${siteConfig.cityName}の当初予算の使い道や財源をグラフでわかりやすく確認できるページです。`,
};

export default function BudgetNaviPage() {
  return <BudgetNaviView />;
}
