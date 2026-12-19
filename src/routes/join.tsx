import { createFileRoute } from "@tanstack/react-router";
import { AuthLayout } from "@/components/auth-layout";
import { JoinForm } from "@/components/join-form";

export const Route = createFileRoute("/join")({
  head: () => ({
    meta: [
      { title: "Create an Account — Innovators Foundry" },
      {
        name: "description",
        content: "Create an account and begin your Innovators Foundry application.",
      },
      { property: "og:title", content: "Create an Account — Innovators Foundry" },
      {
        property: "og:description",
        content:
          "Create an account and take the first step toward building something that matters.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: JoinPage,
});

function JoinPage() {
  return (
    <AuthLayout>
      <JoinForm />
    </AuthLayout>
  );
}
