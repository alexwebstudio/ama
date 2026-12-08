import type { Metadata } from "next";
import { site } from "@/content/site";
import { LegalPage } from "@/components/sections/LegalPage";

export const metadata: Metadata = {
  title: site.terms.seoTitle,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  const t = site.terms;
  return <LegalPage title={t.title} sections={t.sections} back={t.back} />;
}
