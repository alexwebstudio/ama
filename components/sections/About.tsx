import Image from "next/image";
import { site } from "@/content/site";
import { nbHyphen } from "@/lib/format";
import { Heading } from "@/components/ui/Heading";
import { FadeReveal } from "@/components/motion/FadeReveal";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { LookPhotos } from "@/components/collection/LookPhotos";
import { showCollection } from "@/lib/collection";

/** Стрелка в углу карточки */
function TileArrow() {
  return (
    <span aria-hidden="true" className="about-tile__arrow">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 17 17 7M9 7h8v8" />
      </svg>
    </span>
  );
}

/**
 * Второй блок «Открой в себе модель» (слоган с афиши).
 * 5 карточек-картинок: Fashion Week, Программы, Расписание, Цены (2×2) и под ними широкая «Команда» с 4 лицами.
 * Мобайл и планшет: текст по центру → карточки. Десктоп (с 1024px): слева текст, справа карточки на высоту текста.
 */
export function About() {
  const { about, collection } = site;
  return (
    <section id="about" className="section">
      <div className="container-x">
        <div className="grid-x gap-y-[var(--block-gap)] lg:items-stretch">
          <div className="col-span-4 flex flex-col items-center text-center md:col-span-8 lg:col-span-6 lg:items-start lg:justify-center lg:text-left">
            <Heading text={about.title} className="t-h2 text-center lg:text-left" />
            <FadeReveal childSelector="p" className="after-h2 flex max-w-[640px] flex-col gap-[18px]">
              {about.paragraphs.map((p) => (
                <p key={p} className="t-body about-text text-center lg:text-left">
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
          {/* фото на всю карточку, снизу затемнение и название; мобайл и планшет - под текстом, десктоп - справа от текста */}
          <FadeReveal as="ul" childSelector="li" stagger={0.08} className="col-span-4 grid grid-cols-2 gap-2 md:col-span-8 md:auto-rows-fr md:gap-card lg:col-start-7 lg:col-end-13">
            {about.tiles.map((t) => (
              <li key={t.title} className="flex">
                <Link href={t.href} className="about-tile photo-card-host">
                  <span className="photo-card__zoom">
                    <Image src={t.image} alt={t.imageAlt} fill sizes="(min-width: 1024px) 25vw, 50vw" className="content-img object-cover" style={{ objectPosition: t.imagePosition }} />
                  </span>
                  <span aria-hidden="true" className="about-tile__shade" />
                  <span className="about-tile__body">
                    <span className="t-h3">{t.title}</span>
                    <span className="t-small mt-1 block opacity-85">{t.text}</span>
                  </span>
                  <TileArrow />
                </Link>
              </li>
            ))}
            <li className="col-span-2 flex">
              <Link href={about.teamTile.href} className="about-tile about-tile--team photo-card-host">
                <span className="photo-card__zoom">
                  <Image src={about.teamTile.image} alt={about.teamTile.imageAlt} fill sizes="(min-width: 1024px) 33vw, 100vw" className="content-img object-cover" />
                </span>
                <span aria-hidden="true" className="about-tile__shade" />
                <span className="about-tile__body">
                  <span className="t-h3">{about.teamTile.title}</span>
                  <span className="t-small mt-1 block opacity-85">{nbHyphen(about.teamTile.text)}</span>
                </span>
                <TileArrow />
              </Link>
            </li>
            {showCollection && (
              <li className="col-span-2 flex">
                <Link href={collection.href} className="about-tile about-tile--team about-tile--collection photo-card-host">
                  <span className="photo-card__zoom">
                    <LookPhotos className="about-tile__looks" sizes="(min-width: 1024px) 9vw, 25vw" />
                  </span>
                  <span aria-hidden="true" className="about-tile__shade" />
                  <span className="about-tile__body">
                    <span className="t-h3">{collection.title}</span>
                    <span className="t-small mt-1 block opacity-85">{collection.caption}</span>
                  </span>
                  <TileArrow />
                </Link>
              </li>
            )}
          </FadeReveal>
        </div>
      </div>
    </section>
  );
}
