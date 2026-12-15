import type { Metadata } from "next";
import { site } from "@/content/site";
import { meta } from "@/lib/meta";
import { LegalPage } from "@/components/sections/LegalPage";

export const metadata: Metadata = meta({ title: site.privacy.seoTitle, description: site.privacy.seoDescription, path: "/privacy" });

export default function PrivacyPage() {
  const p = site.privacy;
  return <LegalPage title={p.title} sections={p.sections} back={p.back} />;
}
