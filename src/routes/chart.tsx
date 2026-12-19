import { createFileRoute } from "@tanstack/react-router";
import { OnboardingPage } from "@/components/onboarding-page";

export const Route = createFileRoute("/chart")({
  head: () => ({ meta: [
    { title: "Chart of accounts · Haseeb" },
    { name: "description", content: "Choose the chart of accounts your Haseeb company starts with: core, industry, or your own." },
    { property: "og:title", content: "Choose your chart of accounts · Haseeb" },
    { property: "og:description", content: "Start with Haseeb's core chart, add your industry's accounts, or import your own." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ChartPage,
});
function ChartPage() { return <OnboardingPage chart />; }
