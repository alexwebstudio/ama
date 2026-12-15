import type { Metadata } from "next";
import { site } from "@/content/site";
import { Button, BookButton } from "@/components/ui/Button";
import { Heading } from "@/components/ui/Heading";
import { FadeReveal } from "@/components/motion/FadeReveal";

export const metadata: Metadata = { title: site.notFound.seoTitle, robots: { index: false }, alternates: { canonical: null } };

/**
 * 404: один блок на весь экран, без подвала (скрыт в globals.css по data-page="404").
 * «404» - шрифтом и золотом названия в hero (Bodoni Moda, --gold), ниже слоган (H1), текст и две кнопки.
 */
export default function NotFound() {
  const t = site.notFound;
  return (
    <section id="top" data-page="404" className="flex min-h-svh items-center justify-center px-[var(--gutter)] py-28 text-center">
      <div className="flex flex-col items-center">
        <FadeReveal trigger="load" aria-hidden="true" className="hero-h1 nf-code">
          <span className="hero-title">{t.code}</span>
        </FadeReveal>
        <Heading as="h1" text={t.title} trigger="load" className="t-h2 mt-6 md:mt-8" />
        <p className="t-body mt-5 max-w-[44ch] text-ink-soft">{t.text}</p>
        <div className="mt-10 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:gap-4">
          <Button href="/" variant="outline" arrow={false} className="btn-main sm:w-auto">
            {t.home}
          </Button>
          <BookButton service="trial" className="btn-main sm:w-auto">
            {t.signUp}
          </BookButton>
        </div>
      </div>
    </section>
  );
}
