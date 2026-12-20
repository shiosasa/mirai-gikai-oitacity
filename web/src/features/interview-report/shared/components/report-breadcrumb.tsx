import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb";
import {
  getBillDetailLink,
  getElectionDetailLink,
  getElectionInterviewLPLink,
  getInterviewLPLink,
  getInterviewReportCompleteLink,
} from "@/features/interview-config/shared/utils/interview-links";

interface ReportBreadcrumbProps {
  billId?: string | null;
  election?: { slug: string; title: string } | null;
  reportId?: string;
  additionalItems?: BreadcrumbItem[];
}

export function ReportBreadcrumb({
  billId,
  election,
  reportId,
  additionalItems = [],
}: ReportBreadcrumbProps) {
  const baseItems: BreadcrumbItem[] = election
    ? [
        { label: "TOP", href: "/" },
        {
          label: election.title,
          href: getElectionDetailLink(election.slug),
        },
        {
          label: "AIインタビュー",
          href: getElectionInterviewLPLink(election.slug),
        },
        {
          label: "レポート",
          href: reportId ? getInterviewReportCompleteLink(reportId) : undefined,
        },
      ]
    : [
        { label: "TOP", href: "/" },
        {
          label: "議案詳細",
          href: billId ? getBillDetailLink(billId) : "/",
        },
        {
          label: "AIインタビュー",
          href: billId ? getInterviewLPLink(billId) : "/",
        },
        {
          label: "レポート",
          href: reportId ? getInterviewReportCompleteLink(reportId) : undefined,
        },
      ];

  return <Breadcrumb items={[...baseItems, ...additionalItems]} />;
}
