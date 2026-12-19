import { createFileRoute } from "@tanstack/react-router";
import { OnboardingPage } from "@/components/onboarding-page";

export const Route = createFileRoute("/accountant")({
  head: () => ({ meta: [
    { title: "Invite your accountant · Haseeb" },
    { name: "description", content: "Choose who sets up your accounting books in Haseeb: invite your accountant or do it yourself." },
    { property: "og:title", content: "Who will set up your books? · Haseeb" },
    { property: "og:description", content: "Invite your accountant to set up your books in Haseeb, or do it yourself." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: AccountantPage,
});
function AccountantPage() { return <OnboardingPage accountant />; }
