import type { Metadata } from "next";
import { site } from "@/content/site";
import { meta } from "@/lib/meta";
import { LegalPage } from "@/components/sections/LegalPage";

// служебная страница: не индексируется (итерация 20), ссылки с неё учитываются
export const metadata: Metadata = { ...meta({ title: site.privacy.seoTitle, description: site.privacy.seoDescription, path: "/privacy" }), robots: { index: false, follow: true } };

export default function PrivacyPage() {
  const p = site.privacy;
  return <LegalPage title={p.title} edition={p.edition} titleClassName="h2-fit [--fit:0.0942]" sections={p.sections} back={p.back} />;
}
