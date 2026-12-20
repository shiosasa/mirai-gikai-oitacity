import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ElectionInterviewLP } from "@/features/election/server/components/election-interview-lp";
import { getPublicElectionSettings } from "@/features/election/server/repositories/election-repository";
import { getElectionInterviewConfig } from "@/features/interview-config/server/loaders/get-interview-config";
import { getLatestInterviewSession } from "@/features/interview-session/server/loaders/get-latest-interview-session";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const settings = await getPublicElectionSettings(slug);
  if (!settings || !settings.isPublished) {
    return { title: "AIインタビュー | みらいぎかいっち＠大分市" };
  }
  return {
    title: `AIインタビュー - ${settings.title} | みらいぎかいっち＠大分市`,
    description: `${settings.title}に関する匿名AIインタビューページです。`,
  };
}

export default async function ElectionInterviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const settings = await getPublicElectionSettings(slug);
  if (!settings || !settings.isPublished) {
    notFound();
  }

  const interviewConfig = await getElectionInterviewConfig(settings.id);
  if (!interviewConfig) {
    notFound();
  }

  const sessionInfo = await getLatestInterviewSession(interviewConfig.id);

  return (
    <ElectionInterviewLP
      election={{ slug: settings.slug, title: settings.title }}
      interviewConfig={interviewConfig}
      sessionInfo={sessionInfo}
    />
  );
}
