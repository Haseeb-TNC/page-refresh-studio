import { createFileRoute } from "@tanstack/react-router";
import { OnboardingPage } from "@/components/onboarding-page";

export const Route = createFileRoute("/opening-balances")({
  head: () => ({ meta: [
    { title: "Opening balances · Haseeb" },
    { name: "description", content: "Upload your trial balance from your old system so Haseeb records it as your starting point." },
    { property: "og:title", content: "Bring your opening balances into Haseeb" },
    { property: "og:description", content: "Upload your trial balance, match each account, and post your opening balances to finish setup." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: OpeningBalancesPage,
});
function OpeningBalancesPage() { return <OnboardingPage openingBalances />; }
