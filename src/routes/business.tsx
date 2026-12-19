import { createFileRoute } from "@tanstack/react-router";
import { OnboardingPage } from "@/components/onboarding-page";

export const Route = createFileRoute("/business")({
  head: () => ({ meta: [
    { title: "About your business · Haseeb" },
    { name: "description", content: "Tell Haseeb about your business finances and operations." },
    { property: "og:title", content: "About your business · Haseeb" },
    { property: "og:description", content: "A few simple questions to make accounting feel like you." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: BusinessPage,
});
function BusinessPage() { return <OnboardingPage business />; }
