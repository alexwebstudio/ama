import Image from "next/image";
import type { CSSProperties } from "react";
import { site } from "@/content/site";
import { BlurIn } from "@/components/motion/BlurIn";
import { FadeReveal } from "@/components/motion/FadeReveal";
import { Heading } from "@/components/ui/Heading";
import { BookButton, Button } from "@/components/ui/Button";

/** Фото на весь экран + 3 затемняющих слоя (общие для hero главной и малого hero страниц). */
export function HeroPhoto({ src, alt, pos, posMobile }: { src: string; alt: string; pos: string; posMobile?: string }) {
  return (
    <>
      <BlurIn
        trigger="load"
        duration={1.2}
        className="absolute inset-0 overflow-hidden"
        style={{ "--hero-pos": posMobile ?? pos, "--hero-pos-md": pos } as CSSProperties}
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority
          sizes="100vw"
          data-blur-scale=""
          className="content-img object-cover [object-position:var(--hero-pos)] md:[object-position:var(--hero-pos-md)]"
        />
      </BlurIn>
      {/* слои поверх фото (снизу вверх) */}
      <div aria-hidden="true" className="absolute inset-0" style={{ background: "rgba(18,17,16,.42)" }} />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: "linear-gradient(180deg, rgba(18,17,16,.7) 0%, rgba(18,17,16,0) 55%)" }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: "linear-gradient(0deg, rgba(18,17,16,.85) 0%, rgba(18,17,16,.65) 35%, rgba(18,17,16,0) 70%)" }}
      />
      {/* скрим под шапкой: меню читается над любым фото */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-40"
        style={{ background: "linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 100%)" }}
      />
    </>
  );
}

/**
 * Фото hero главной - вертикальный ч/б коллаж 3:4, снизу уходит в чёрный.
 * Мобайл: на всю ширину сверху, ниже - чёрный фон под текстом (Blur In на телефоне не запускается).
 * С 768px: на весь экран (object-cover), в кадре - лица.
 */
function HeroCollage({ src, alt }: { src: string; alt: string }) {
  return (
    <>
      <BlurIn
        trigger="load"
        duration={1.2}
        className="absolute inset-x-0 top-0 aspect-[3/4] overflow-hidden md:inset-0 md:aspect-auto"
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          data-blur-scale=""
          className="content-img object-cover object-top md:object-[50%_22%]"
        />
        {/* низ фото (чистый чёрный) плавно переходит в графит фона - без шва */}
        <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(0deg, var(--bg) 0%, rgba(18,17,16,.7) 15%, rgba(18,17,16,0) 40%)" }} />
      </BlurIn>
      {/* общее затемнение фото, тон - графит сайта */}
      <div aria-hidden="true" className="absolute inset-0" style={{ background: "rgba(18,17,16,.30)" }} />
      {/* низ: текст читается поверх нижней части фото */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: "linear-gradient(0deg, var(--bg) 0%, rgba(18,17,16,.92) 28%, rgba(18,17,16,.35) 55%, rgba(18,17,16,0) 72%)" }}
      />
      {/* скрим под шапкой (без изменений) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-40"
        style={{ background: "linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 100%)" }}
      />
    </>
  );
}

/**
 * Hero главной.
 * Десктоп (как до итерации 5): H1 и строка доверия слева, текст и кнопки справа, прижаты к низу.
 * Мобайл: H1 → одна строка текста → «Пробное занятие» → строка доверия, всё по центру.
 */
export function Hero() {
  const { hero } = site;
  return (
    <section id="top" data-hero="" className="relative overflow-hidden bg-bg text-ink md:h-svh md:min-h-[720px]">
      <HeroCollage src={hero.image} alt={hero.imageAlt} />

      <div className="relative pt-[80vw] pb-12 md:absolute md:inset-x-0 md:bottom-[120px] md:p-0">
        <div className="container-x">
          <div className="grid-x items-end gap-y-5 md:gap-y-7">
            <div className="col-span-4 flex flex-col items-center text-center md:col-span-8 md:items-start md:text-left">
              <Heading as="h1" text={hero.title} trigger="load" delay={0.3} className="t-h1" />
              {/* десктоп: строка доверия под H1 */}
              <FadeReveal
                as="ul"
                trigger="load"
                delay={0.6}
                childSelector="li"
                stagger={0.08}
                className="mt-[52px] hidden items-center justify-start gap-8 md:flex"
              >
                {hero.facts.map((f, i) => (
                  <li key={f.label} className="flex items-center gap-8">
                    {i > 0 && <span aria-hidden="true" className="h-8 w-px shrink-0 bg-line" />}
                    <span className="flex flex-row items-center gap-3">
                      <span className="font-num hero-fact leading-none whitespace-nowrap">{f.value}</span>
                      <span className="font-heading hero-fact-label leading-[1.2] font-light whitespace-nowrap text-ink-soft uppercase">
                        {f.labelFull}
                      </span>
                    </span>
                  </li>
                ))}
              </FadeReveal>
            </div>
            <div className="col-span-4 text-center md:col-span-6 md:text-left lg:col-start-9 lg:col-end-13">
              {/* мобайл - одна строка, десктоп - прежний текст */}
              <p className="t-lead mx-auto max-w-[34ch] text-ink opacity-90 md:hidden">{hero.text}</p>
              <FadeReveal as="p" trigger="load" delay={0.8} className="hero-text hidden text-ink opacity-90 md:block">
                {hero.textFull}
              </FadeReveal>
              <BlurIn
                trigger="load"
                delay={0.9}
                className="mt-7 flex flex-col items-center gap-4 md:mt-6 md:flex-row md:flex-wrap md:items-center md:gap-x-8"
              >
                <BookButton service="trial" className="btn-main md:w-auto">
                  {hero.primary}
                </BookButton>
                <Button variant="link" href="/programs" className="hidden md:inline-flex">
                  {hero.secondary}
                </Button>
              </BlurIn>
              {/* мобайл: строка доверия одной строкой */}
              <p className="t-small mt-6 text-ink-soft md:hidden">
                {hero.facts.map((f, i) => (
                  <span key={f.label} className="whitespace-nowrap">
                    {i > 0 && <span aria-hidden="true"> · </span>}
                    <span className="text-ink">{f.value}</span> {f.label}
                  </span>
                ))}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
