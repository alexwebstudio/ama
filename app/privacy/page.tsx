import type { Metadata } from "next";
import { site } from "@/content/site";
import { LegalPage } from "@/components/sections/LegalPage";

export const metadata: Metadata = {
  title: site.privacy.seoTitle,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  const p = site.privacy;
  return <LegalPage title={p.title} sections={p.sections} back={p.back} />;
}
