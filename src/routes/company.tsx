import { createFileRoute } from "@tanstack/react-router";
import { OnboardingPage } from "@/components/onboarding-page";

export const Route = createFileRoute("/company")({
  head: () => ({ meta: [
    { title: "Company details · Haseeb" },
    { name: "description", content: "Set up your company and accounting preferences in Haseeb." },
    { property: "og:title", content: "Set up your company · Haseeb" },
    { property: "og:description", content: "A few simple details to make Haseeb feel like your business." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: CompanyPage,
});

function CompanyPage() {
  return <OnboardingPage company />;
}
