import { createFileRoute } from "@tanstack/react-router";
import { OnboardingPage } from "@/components/onboarding-page";

export const Route = createFileRoute("/import-chart")({
  head: () => ({ meta: [
    { title: "Import your chart of accounts · Haseeb" },
    { name: "description", content: "Upload the account list from your old system as a CSV or Excel file, or keep Haseeb's standard chart." },
    { property: "og:title", content: "Import your chart of accounts · Haseeb" },
    { property: "og:description", content: "Bring your own accounts into Haseeb from a CSV or Excel file, or start with the standard chart." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ImportChartPage,
});
function ImportChartPage() { return <OnboardingPage importChart />; }
