import type { Metadata } from "next";
import { site } from "@/content/site";
import { meta } from "@/lib/meta";
import { LegalPage } from "@/components/sections/LegalPage";

// служебная страница: не индексируется (итерация 20), ссылки с неё учитываются
export const metadata: Metadata = { ...meta({ title: site.terms.seoTitle, description: site.terms.seoDescription, path: "/terms" }), robots: { index: false, follow: true } };

export default function TermsPage() {
  const t = site.terms;
  return <LegalPage title={t.title} edition={t.edition} titleClassName="h2-fit [--fit:0.1135]" sections={t.sections} back={t.back} />;
}
