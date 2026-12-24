import Link from "next/link";
import { Fragment } from "react";
import { site } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { HeroPhoto, type HeroMobile } from "./Hero";
import { FadeReveal } from "@/components/motion/FadeReveal";

/** Малый hero внутренних страниц: тот же фон и затемнение, что у главной, 70svh; крошки, H1 и подпись по центру.
 * Фото: «Об академии» и «Контакты» - залы, «Программы» - ученики, «Преподаватели» - команда, «Достижения» - показ. */
export function PageHero({
  title,
  image,
  imageAlt,
  imagePosition,
  imagePositionMobile,
  imageMobile,
  crumbs = [],
  caption,
}: {
  title: string;
  image: string;
  imageAlt: string;
  imagePosition: string;
  /** кадр до 768px, если другой */
  imagePositionMobile?: string;
  /** отдельное фото для узких экранов */
  imageMobile?: HeroMobile;
  /** промежуточные крошки между «Главная» и текущей страницей */
  crumbs?: { label: string; href: string }[];
  caption?: string;
}) {
  // самое длинное слово заголовка: на мобайле кегль как у H1 главной, но слово целиком влезает в строку
  const longest = Math.max(...title.split(/[\s ]+/).map((w) => w.length));
  return (
    <section id="top" data-hero="" className="relative h-[70svh] min-h-[520px] overflow-hidden text-ink">
      <HeroPhoto src={image} alt={imageAlt} pos={imagePosition} posMobile={imageMobile?.position ?? imagePositionMobile} mobile={imageMobile} />
      <div className="absolute bottom-10 flex flex-col items-center text-center md:bottom-14 md:items-start md:text-left" style={{ left: "var(--edge)", right: "var(--edge)", ["--h1-chars" as string]: longest }}>
        <FadeReveal as="nav" trigger="load" aria-label={site.ui.breadcrumbs}>
          <ol className="t-label flex flex-wrap items-center justify-center gap-2 text-ink-soft md:justify-start">
            {[{ label: site.ui.home, href: "/" }, ...crumbs].map((c) => (
              <Fragment key={c.href}>
                <li>
                  <Link href={c.href} className="hover-fill-host hit">
                    {c.label}
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
              </Fragment>
            ))}
            <li aria-current="page" className="text-ink">
              {title}
            </li>
          </ol>
        </FadeReveal>
        <Heading
          as="h1"
          text={title}
          trigger="load"
          delay={0.1}
          className="t-h2 page-h1 mt-5 max-w-[16ch] md:!text-[clamp(64px,7.2vw,120px)] !leading-[.95]"
        />
        {caption && (
          <FadeReveal as="p" trigger="load" delay={0.5} className="t-label mt-5 text-ink-soft">
            {caption}
          </FadeReveal>
        )}
      </div>
    </section>
  );
}
