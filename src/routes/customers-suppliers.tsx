import { createFileRoute } from "@tanstack/react-router";
import { OnboardingPage } from "@/components/onboarding-page";

export const Route = createFileRoute("/customers-suppliers")({
  head: () => ({ meta: [
    { title: "Add customers, suppliers and stock · Haseeb" },
    { name: "description", content: "List the unpaid invoices, unpaid bills and stock behind your opening balances, by upload or by hand." },
    { property: "og:title", content: "Add the customers, suppliers and stock behind your opening balances" },
    { property: "og:description", content: "Upload your aged receivables, aged payables and stock list, or add them by hand, and see them match your opening balances." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: CustomersSuppliersPage,
});
function CustomersSuppliersPage() { return <OnboardingPage openItems />; }
