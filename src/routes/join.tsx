import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { AuthLayout } from "@/components/auth-layout";
import { JoinForm } from "@/components/join-form";
import { useParticipantSession } from "@/hooks/use-participant-session";
import { seoHead } from "@/seo.config";

export const Route = createFileRoute("/join")({
  head: () => seoHead("/join"),
  component: JoinPage,
});

function JoinPage() {
  const navigate = useNavigate();
  const participantSession = useParticipantSession();

  useEffect(() => {
    if (participantSession.status !== "authenticated") return;
    void navigate({
      to: participantSession.destination ?? "/application",
      replace: true,
    });
  }, [navigate, participantSession.destination, participantSession.status]);

  if (
    participantSession.status === "loading" ||
    participantSession.status === "authenticated"
  ) {
    return null;
  }

  return (
    <AuthLayout fullViewport wide backgroundVariant="responsive">
      <JoinForm />
    </AuthLayout>
  );
}
