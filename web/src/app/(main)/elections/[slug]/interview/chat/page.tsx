import { notFound } from "next/navigation";
import { getPublicElectionSettings } from "@/features/election/server/repositories/election-repository";
import { getElectionInterviewConfig } from "@/features/interview-config/server/loaders/get-interview-config";
import { getInterviewQuestions } from "@/features/interview-config/server/loaders/get-interview-questions";
import { getElectionInterviewLPLink } from "@/features/interview-config/shared/utils/interview-links";
import { InterviewChatClient } from "@/features/interview-session/client/components/interview-chat-client";
import { InterviewSessionErrorView } from "@/features/interview-session/client/components/interview-session-error-view";
import { initializeInterviewChat } from "@/features/interview-session/server/loaders/initialize-interview-chat";

export const dynamic = "force-dynamic";

export default async function ElectionInterviewChatPage({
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

  const questions =
    interviewConfig.mode === "loop"
      ? await getInterviewQuestions(interviewConfig.id)
      : [];

  try {
    const { session, messages } = await initializeInterviewChat(
      undefined,
      interviewConfig.id,
      undefined,
      settings.title
    );

    return (
      <InterviewChatClient
        interviewConfigId={interviewConfig.id}
        sessionId={session.id}
        billTitle={settings.title}
        initialMessages={messages}
        mode={interviewConfig.mode}
        totalQuestions={questions.length}
        estimatedDuration={interviewConfig.estimated_duration}
        sessionStartedAt={session.started_at}
        hasRated={session.rating != null}
        initialNickname={session.nickname}
      />
    );
  } catch (error) {
    console.error("Failed to initialize election interview chat:", error);
    return (
      <InterviewSessionErrorView
        backHref={getElectionInterviewLPLink(settings.slug)}
      />
    );
  }
}
