import type { ReactNode } from "react";
import { Heading } from "@/components/ui/Heading";
import { Logo } from "@/components/ui/Logo";

/** Экран-сообщение на всю высоту (404, итог оплаты): сатиновый фон, текст по центру. */
export function StatusScreen({ big, title, text, children, logo = false }: { big?: string; title: string; text?: string; children?: ReactNode; logo?: boolean }) {
  return (
    <section id="top" className="flex min-h-svh items-center justify-center px-[var(--gutter)] py-32 text-center">
      <div className="flex flex-col items-center">
        {logo && <Logo variant="stacked" className="mb-10 h-12 md:h-16" />}
        {big && (
          <div aria-hidden="true" className="font-num t-code text-gold">
            {big}
          </div>
        )}
        <Heading as="h1" text={title} trigger="load" className={big ? "t-h3 mt-6 font-light" : "t-h2"} />
        {text && <p className="t-body mt-5 max-w-[44ch] text-ink-soft">{text}</p>}
        {children && <div className="mt-10 flex flex-col items-center gap-6 sm:flex-row sm:gap-10">{children}</div>}
      </div>
    </section>
  );
}
