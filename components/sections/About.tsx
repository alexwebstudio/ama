import Image from "next/image";
import { site } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { FadeReveal } from "@/components/motion/FadeReveal";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

/** Иконки карточек-ссылок (линия 1.5, цвет --accent) */
const TILE_ICONS: Record<string, React.ReactNode> = {
  sparkles: <path d="M9.94 15.5a2 2 0 0 0-1.44-1.44l-6.13-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.13a.5.5 0 0 1 .96 0l1.58 6.13a2 2 0 0 0 1.44 1.44l6.13 1.58a.5.5 0 0 1 0 .96l-6.13 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.13a.5.5 0 0 1-.96 0z" />,
  clapper: (
    <>
      <path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z" />
      <path d="m6.2 5.3 3.1 3.9M12.4 3.4l3.1 4M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      <circle cx="9" cy="7" r="4" />
    </>
  ),
  calendar: (
    <>
      <path d="M8 2v4M16 2v4M3 10h18" />
      <rect x="3" y="4" width="18" height="18" rx="2" />
    </>
  ),
};

/**
 * Второй блок «Открой в себе модель» (слоган с афиши).
 * 4 карточки-ссылки с картинками (2×2): Fashion Week, Программы, Команда, Расписание и цены.
 * Мобайл и планшет: текст по центру → карточки. Десктоп (с 1024px): слева текст, справа карточки на высоту текста.
 */
export function About() {
  const { about } = site;
  return (
    <section id="about" className="section">
      <div className="container-x">
        <div className="grid-x gap-y-[var(--block-gap)] lg:items-stretch">
          <div className="col-span-4 flex flex-col items-center text-center md:col-span-8 lg:col-span-6 lg:items-start lg:text-left">
            <Heading text={about.title} className="t-h2 text-center lg:text-left" />
            {/* мобайл: короткий текст, полный - на /about; с 768px - полный, как было */}
            <FadeReveal childSelector="p" className="after-h2 flex max-w-[640px] flex-col gap-[18px]">
              {about.paragraphsShort.map((p) => (
                <p key={p} className="t-body about-text text-center md:hidden">
                  {p}
                </p>
              ))}
              {about.paragraphs.map((p) => (
                <p key={p} className="t-body about-text text-center max-md:hidden lg:text-left">
                  {p}
                </p>
              ))}
            </FadeReveal>
            <div className="mt-cta">
              <Button variant="link" href="/about">
                {about.cta}
              </Button>
            </div>
          </div>
          {/* 4 карточки-ссылки (золотая обводка, слева фото, справа иконка, название, подпись), 2×2:
              мобайл и планшет - под текстом; десктоп - справа от текста, на его высоту (вместо общего фото и нижних преимуществ) */}
          <FadeReveal as="ul" childSelector="li" stagger={0.08} className="col-span-4 grid grid-cols-2 gap-2 md:col-span-8 md:gap-card lg:col-start-7 lg:col-end-13 lg:auto-rows-fr">
            {about.tiles.map((t) => (
              <li key={t.title} className="flex">
                <Link href={t.href} className="about-tile">
                  <span className="about-tile__photo">
                    <Image src={t.image} alt={t.imageAlt} fill sizes="(min-width: 1024px) 12vw, 20vw" className="content-img object-cover" />
                  </span>
                  <span className="about-tile__body">
                    <svg aria-hidden="true" className="about-tile__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                      {TILE_ICONS[t.icon]}
                    </svg>
                    <span className="about-tile__title">{t.title}</span>
                    <span className="about-tile__text">{t.text}</span>
                  </span>
                  <svg aria-hidden="true" className="about-tile__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </Link>
              </li>
            ))}
          </FadeReveal>
        </div>
      </div>
    </section>
  );
}
