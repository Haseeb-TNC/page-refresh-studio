import { createFileRoute } from "@tanstack/react-router";
import { OnboardingPage } from "@/components/onboarding-page";

export const Route = createFileRoute("/review-chart")({
  head: () => ({ meta: [
    { title: "Review your chart of accounts · Haseeb" },
    { name: "description", content: "Check the accounts Haseeb read from your file, fix the ones that need review, and confirm the import." },
    { property: "og:title", content: "Review your imported chart of accounts" },
    { property: "og:description", content: "See every account from your file in one place, fix what needs review, and confirm the import." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ReviewChartPage,
});
function ReviewChartPage() { return <OnboardingPage reviewChart />; }
