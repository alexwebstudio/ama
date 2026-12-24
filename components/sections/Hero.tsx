import Image, { getImageProps } from "next/image";
import { preload } from "react-dom";
import type { CSSProperties } from "react";
import { site } from "@/content/site";
import { BlurIn } from "@/components/motion/BlurIn";
import { FadeReveal } from "@/components/motion/FadeReveal";
import { BookButton, Button } from "@/components/ui/Button";

/** Свой кадр для узких экранов: до maxWidth px вместо src */
export type HeroMobile = { image: string; maxWidth: number; position: string };

/** Фото на весь экран + 3 затемняющих слоя (общие для hero главной и малого hero страниц). */
export function HeroPhoto({ src, alt, pos, posMobile, mobile }: { src: string; alt: string; pos: string; posMobile?: string; mobile?: HeroMobile }) {
  const className = "content-img object-cover [object-position:var(--hero-pos)] md:[object-position:var(--hero-pos-md)]";
  const photo = { alt, fill: true, sizes: "100vw", loading: "eager", fetchPriority: "high" } as const;
  return (
    <>
      <BlurIn
        trigger="load"
        duration={1.2}
        className="absolute inset-0 overflow-hidden"
        style={{ "--hero-pos": posMobile ?? pos, "--hero-pos-md": pos } as CSSProperties}
      >
        {mobile ? (
          // загружается только один из двух кадров
          <picture>
            <source media={`(max-width: ${mobile.maxWidth}px)`} srcSet={getImageProps({ ...photo, src: mobile.image }).props.srcSet} sizes="100vw" />
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img {...getImageProps({ ...photo, src }).props} data-blur-scale="" className={className} />
          </picture>
        ) : (
          <Image src={src} alt={alt} fill priority fetchPriority="high" sizes="100vw" data-blur-scale="" className={className} />
        )}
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
          // мобайл: не шире 1200px даже на 3x (400px × 3)
          sizes="(max-width: 767px) 400px, 100vw"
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
 * Hero главной. H1 - название академии (как в презентации), золотой градиент только здесь.
 * Под H1 строка «Топ-модельная академия Казахстана» (шрифт заголовков блоков) и короткое описание.
 * Мобайл: H1 в 3 строки → строка и текст → «Пробное занятие» и «Программы» → строка доверия, всё по центру.
 * Планшет и 1024-1279: H1 в 2 строки на всю ширину, ниже слева строка доверия, справа текст и кнопки.
 * С 1280px (как старый hero): H1 низко, сразу под ним слева строка доверия в одну линию;
 * справа текст и кнопки - рядом со второй строкой H1, низ кнопок на одной линии со строкой доверия.
 */
export function Hero() {
  // бренд-шрифт (Bodoni Moda) нужен только H1 главной - preload только здесь
  preload("/fonts/BodoniModa-Variable-Latin.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  const { hero } = site;
  const [w1, w2, w3] = hero.title.split(" ");
  return (
    <section id="top" data-hero="" className="relative overflow-hidden bg-bg text-ink md:h-svh md:min-h-[720px]">
      <HeroCollage src={hero.image} alt={hero.imageAlt} />

      <div className="relative pt-[80vw] pb-12 md:absolute md:inset-x-0 md:bottom-[96px] md:p-0">
        <div className="container-x xl:grid xl:grid-cols-12 xl:gap-x-6">
          <FadeReveal as="h1" trigger="load" delay={0.2} className="hero-h1 text-center md:text-left xl:col-start-1 xl:col-end-13 xl:row-start-1">
            {/* строки - фрагменты одного span: box-decoration-break: clone даёт каждой строке свой одинаковый градиент */}
            <span className="hero-title">
              {w1}
              <br className="md:hidden" /> {w2}{" "}
              <br />
              {w3}
            </span>
          </FadeReveal>

          <div className="grid-x mt-6 items-end gap-y-8 md:mt-10 xl:contents!">
            <div className="col-span-4 text-center md:order-1 md:col-span-8 md:text-left lg:order-2 lg:col-start-8 lg:col-end-13 xl:relative xl:z-10 xl:col-start-8 xl:col-end-13 xl:row-start-1 xl:row-span-2 xl:self-end">
              <FadeReveal as="p" trigger="load" delay={0.45} className="t-h3 text-ink">
                {hero.tagline}
              </FadeReveal>
              <FadeReveal as="p" trigger="load" delay={0.5} className="t-lead mx-auto mt-3 max-w-[34ch] text-ink opacity-90 md:mx-0 xl:max-w-[46ch]">
                {hero.text}
              </FadeReveal>
              <BlurIn trigger="load" delay={0.7} className="mt-7 flex flex-col items-center gap-3 md:mt-6 md:flex-row md:flex-wrap md:gap-4">
                <BookButton service="trial" className="btn-main md:w-auto">
                  {hero.primary}
                </BookButton>
                <Button variant="outline" href="/programs" className="btn-main md:w-auto">
                  {hero.secondary}
                </Button>
              </BlurIn>
            </div>
            {/* строка доверия: 3 равные колонки, разделители 1px */}
            <FadeReveal as="ul" trigger="load" delay={0.6} childSelector="li" stagger={0.08} className="hero-trust col-span-4 md:order-2 md:col-span-6 lg:order-1 lg:col-start-1 lg:col-end-6 xl:col-start-1 xl:col-end-8 xl:row-start-2 xl:mt-[45px]! xl:self-end">
              {hero.facts.map((f) => (
                <li key={f.label}>
                  <span className="hero-trust__value">{f.value}</span>
                  <span className="hero-trust__label">{f.label}</span>
                </li>
              ))}
            </FadeReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
