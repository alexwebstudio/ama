import type { ReactNode } from "react";
import { Heading } from "@/components/ui/Heading";

/** Экран-сообщение на всю высоту (404, итог оплаты): сатиновый фон, текст по центру. */
export function StatusScreen({ big, title, text, children }: { big?: string; title: string; text?: string; children?: ReactNode }) {
  return (
    <section id="top" className="flex min-h-svh items-center justify-center px-[var(--gutter)] py-32 text-center">
      <div className="flex flex-col items-center">
        {big && (
          <div aria-hidden="true" className="font-num text-gold text-[110px] leading-none md:text-[160px]">
            {big}
          </div>
        )}
        <Heading as="h1" text={title} trigger="load" className={big ? "t-caps mt-6 text-[22px] font-light md:text-[28px]" : "t-h2"} />
        {text && <p className="t-body mt-5 max-w-[44ch] text-ink-soft">{text}</p>}
        {children && <div className="mt-10 flex flex-col items-center gap-6 sm:flex-row sm:gap-10">{children}</div>}
      </div>
    </section>
  );
}
