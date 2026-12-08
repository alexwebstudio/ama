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
 * Мобайл: на всю ширину сверху, ниже - чёрный фон под текстом.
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
          quality={90}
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
 * Hero главной. Десктоп: H1 и строка доверия слева, текст и кнопки справа, прижаты к низу.
 * Мобайл: всё по центру, строка доверия - в одну строку (цифра над подписью).
 */
export function Hero() {
  const { hero } = site;
  return (
    <section id="top" data-hero="" className="relative overflow-hidden bg-bg text-ink md:h-svh md:min-h-[720px]">
      <HeroCollage src={hero.image} alt={hero.imageAlt} />

      {/* мобайл: высота по контенту, текст заходит на нижнюю (затемнённую) часть фото; с 768px - прижат к низу экрана */}
      <div className="relative pt-[80vw] pb-12 md:absolute md:inset-x-0 md:bottom-[120px] md:p-0">
        <div className="container-x">
          <div className="grid-x items-end gap-y-7">
            <div className="col-span-4 flex flex-col items-center text-center md:col-span-8 md:items-start md:text-left">
              <FadeReveal as="p" trigger="load" delay={0.15} className="font-brand text-[14px] leading-none text-accent">
                {hero.label}
              </FadeReveal>
              <Heading as="h1" text={hero.title} trigger="load" delay={0.3} className="t-h1 mt-5" />
              <FadeReveal
                as="ul"
                trigger="load"
                delay={0.6}
                childSelector="li"
                stagger={0.08}
                className="mt-7 flex w-full items-center justify-center gap-3 md:mt-[52px] md:w-auto md:justify-start md:gap-8"
              >
                {hero.facts.map((f, i) => (
                  <li key={f.label} className="flex items-center gap-3 md:gap-8">
                    {i > 0 && <span aria-hidden="true" className="h-8 w-px shrink-0 bg-line" />}
                    <span className="flex flex-col items-center gap-1 md:flex-row md:items-center md:gap-3">
                      <span className="font-num text-[22px] leading-none whitespace-nowrap md:text-[32px]">{f.value}</span>
                      <span className="font-heading text-[11px] leading-[1.2] font-light whitespace-nowrap text-ink-soft uppercase md:text-[12px]">
                        {f.label}
                      </span>
                    </span>
                  </li>
                ))}
              </FadeReveal>
            </div>
            <div className="col-span-4 text-center md:col-span-6 md:text-left lg:col-start-9 lg:col-end-13">
              <FadeReveal as="p" trigger="load" delay={0.8} className="text-[15px] leading-[1.6] text-ink opacity-90">
                {hero.text}
              </FadeReveal>
              <BlurIn
                trigger="load"
                delay={0.9}
                className="mt-6 flex flex-col items-center gap-4 md:flex-row md:flex-wrap md:items-center md:gap-x-8"
              >
                <BookButton service="trial" className="btn-main md:w-auto">
                  {hero.primary}
                </BookButton>
                <Button variant="link" href="/programs">
                  {hero.secondary}
                </Button>
              </BlurIn>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
