import type { Metadata } from "next";
import { site } from "@/content/site";
import { Button, BookButton } from "@/components/ui/Button";
import { StatusScreen } from "@/components/ui/StatusScreen";

export const metadata: Metadata = { title: site.notFound.seoTitle, robots: { index: false }, alternates: { canonical: null } };

export default function NotFound() {
  const t = site.notFound;
  return (
    <StatusScreen logo big={t.code} title={t.title}>
      <Button href="/" variant="outline" arrow={false}>
        {t.home}
      </Button>
      <BookButton service="trial">{t.signUp}</BookButton>
    </StatusScreen>
  );
}
