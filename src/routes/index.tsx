import { createFileRoute } from "@tanstack/react-router";
import { OnboardingPage } from "@/components/onboarding-page";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Welcome to Haseeb · Set up your accounting" },
    { name: "description", content: "A fresh start for your business. Set up your Haseeb accounting workspace, one simple step at a time." },
    { property: "og:title", content: "Welcome to Haseeb" },
    { property: "og:description", content: "Set up your accounting workspace, one simple step at a time." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: OnboardingPage,
});

