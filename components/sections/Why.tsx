"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { site, type Reason } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { DashList } from "@/components/ui/DashList";
import { Button } from "@/components/ui/Button";
import { BlurIn } from "@/components/motion/BlurIn";
import { FadeReveal } from "@/components/motion/FadeReveal";
import { useAccordion } from "@/lib/accordion";
import { pad2 } from "@/lib/format";

/** Десктоп: пункт-аккордеон. Вся строка кликабельна, справа кружок +/−; внутри абзац и фото 4:3. */
function ReasonRow({ r, i, open, onToggle }: { r: Reason; i: number; open: boolean; onToggle: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);
  // высота задаётся только при первом рендере - дальше её ведёт GSAP (иначе React обрывает анимацию)
  const [initialOpen] = useState(open);
  useAccordion(open, panelRef, innerRef, imgRef);

  const id = `why-${i}`;
  return (
    <li className="border-b border-line">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-btn`}
          onClick={onToggle}
          className="group flex w-full cursor-pointer items-center gap-6 py-7 text-left"
        >
          <span className="t-num w-8 shrink-0">{pad2(i + 1)}</span>
          <span
            className={`t-caps flex-1 text-[22px] leading-[1.2] transition-colors duration-500 group-hover:text-ink ${
              open ? "text-ink" : "text-ink-soft"
            }`}
          >
            {r.title}
          </span>
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line text-[18px] leading-none transition-colors duration-500 group-hover:border-ink group-hover:bg-ink group-hover:text-bg"
          >
            {open ? "−" : "+"}
          </span>
        </button>
      </h3>
      <div
        ref={panelRef}
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-btn`}
        className="overflow-hidden"
        style={{ height: initialOpen ? "auto" : 0 }}
        inert={!open}
      >
        <div ref={innerRef} className="grid grid-cols-12 gap-6 pb-7 pl-14" style={{ opacity: initialOpen ? 1 : 0 }}>
          <p className="t-body col-span-8 text-ink-soft">{r.text}</p>
          <div ref={imgRef} className="relative col-span-4 aspect-[4/3] overflow-hidden rounded-card bg-surface">
            <Image src={r.image} alt={r.alt} fill sizes="(min-width: 1024px) 200px, 30vw" className="content-img object-cover" />
          </div>
        </div>
      </div>
    </li>
  );
}

/**
 * Почему выбирают нас.
 * Десктоп (с 768px): слева 5 пунктов-аккордеонов (первый открыт, открыт всегда один), справа «Ваш ребёнок получает».
 * Мобайл: без аккордеона - все пункты раскрыты (заголовок → текст → фото), из «получает» 4 пункта и ссылка на /about.
 */
export function Why() {
  const w = site.whySection;
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return (
    <section id="why" className="section">
      <div className="container-x">
        <Heading text={w.title} className="t-h2" />

        {/* мобайл: всё раскрыто */}
        <ol className="after-h2 flex flex-col gap-12 md:hidden">
          {w.reasons.map((r, i) => (
            <li key={r.title} className="m-center flex flex-col">
              <FadeReveal>
                <span className="t-num">{pad2(i + 1)}</span>
                <h3 className="t-caps mt-3 text-[20px] leading-[1.2]">{r.title}</h3>
                <p className="t-body mt-4 text-ink-soft">{r.text}</p>
              </FadeReveal>
              <BlurIn className="relative mt-6 aspect-[4/3] w-full overflow-hidden rounded-card bg-surface">
                <Image src={r.image} alt={r.alt} fill sizes="100vw" data-blur-scale="" className="content-img object-cover" />
              </BlurIn>
            </li>
          ))}
        </ol>

        <div className="grid-x after-h2 items-start gap-y-12">
          <FadeReveal
            as="ul"
            childSelector="li"
            stagger={0.08}
            className="hidden border-t border-line [overflow-anchor:none] md:col-span-8 md:block lg:col-start-1 lg:col-end-8"
          >
            {w.reasons.map((r, i) => (
              <ReasonRow key={r.title} r={r} i={i} open={openIndex === i} onToggle={() => setOpenIndex(openIndex === i ? null : i)} />
            ))}
          </FadeReveal>

          <BlurIn className="m-center col-span-4 flex flex-col rounded-card bg-surface p-6 md:col-span-8 md:block md:p-10 lg:col-start-9 lg:col-end-13">
            <h3 className="font-heading text-[22px] leading-[1.1] font-medium uppercase">{w.benefitsTitle}</h3>
            <div aria-hidden="true" className="rule-gold mt-6 w-full" />
            {/* .dash-list задаёт display сам - видимость переключаем обёрткой */}
            <div className="mt-8 md:hidden">
              <DashList items={w.benefits.slice(0, 4)} dots className="gap-[14px]" />
            </div>
            <div className="mt-8 hidden md:block">
              <DashList items={w.benefits} dots className="gap-[14px]" />
            </div>
            <div className="mt-8 md:hidden">
              <Button variant="link" href="/about">
                {site.ui.aboutMore}
              </Button>
            </div>
          </BlurIn>
        </div>
      </div>
    </section>
  );
}
