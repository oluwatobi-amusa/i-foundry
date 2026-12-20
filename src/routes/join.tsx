import { createFileRoute } from "@tanstack/react-router";
import { AuthLayout } from "@/components/auth-layout";
import { JoinForm } from "@/components/join-form";
import { seoHead } from "@/seo.config";

export const Route = createFileRoute("/join")({
  head: () => seoHead("/join"),
  component: JoinPage,
});

function JoinPage() {
  return (
    <AuthLayout fullViewport wide backgroundVariant="responsive">
      <JoinForm />
    </AuthLayout>
  );
}
