import Link from "next/link";
import Image from "next/image";
import { site, showHref } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { BlurIn } from "@/components/motion/BlurIn";

const p = site.achievementsPage;

/** Публикации: 3 карточки 3:4 в ряд. */
export function Publications() {
  return (
    <section className="section pt-0 md:pt-0 lg:pt-0">
      <div className="container-x">
        <Heading text={p.publicationsTitle} className="t-h2" />
        <BlurIn as="ul" childSelector="li" className="after-h2 grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-4">
          {p.publications.map((pub, i) => (
            <li key={`${pub.title}-${i}`} className="m-center flex flex-col">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-card bg-surface">
                <Image src={pub.image} alt={pub.title} fill sizes="(min-width: 768px) 33vw, 100vw" data-blur-scale="" className="content-img object-cover" />
              </div>
              <h3 className="t-h3 mt-5">{pub.title}</h3>
              <p className="t-label mt-1.5 text-ink-soft">{pub.caption}</p>
            </li>
          ))}
        </BlurIn>
      </div>
    </section>
  );
}

/** Охваты: 3 карточки одного размера - фото 4:5 (заготовка под скриншоты статистики), цифра, подпись. */
export function Reach() {
  return (
    <section className="section pt-0 md:pt-0 lg:pt-0">
      <div className="container-x">
        <Heading text={p.reachTitle} className="t-h2" />
        <BlurIn as="ul" childSelector="li" className="after-h2 grid grid-cols-1 gap-12 text-center md:grid-cols-3 md:gap-6 md:text-left">
          {p.reach.map((r) => (
            <li key={r.label}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-surface">
                <Image src={r.image} alt={r.alt} fill sizes="(min-width: 768px) 33vw, 100vw" data-blur-scale="" className="content-img object-cover" />
              </div>
              <div className="t-stat mt-5">{r.value}</div>
              <p className="t-label mt-3 text-ink-soft">{r.label}</p>
            </li>
          ))}
        </BlurIn>
        <p className="t-small mt-8 text-center text-ink-soft md:text-left">{p.reachNote}</p>
      </div>
    </section>
  );
}

/** Показы: 4 галереи друг под другом - название и город, золотая линия, ровная сетка фото 4:5. Ничего не кликается. */
export function ShowGalleries() {
  return (
    <section className="section">
      <div className="container-x">
        <Heading text={p.showsTitle} className="t-h2" />
        <div className="after-h2 flex flex-col gap-16">
          {site.shows.map((show) => (
            <article key={show.id}>
              <div className="flex flex-col items-center gap-2 text-center md:items-start md:text-left">
                <h3 className="t-h3">
                  <Link href={showHref(show.id)} className="hover-fill-host">
                    {show.title}
                  </Link>
                </h3>
                <span className="t-label text-ink-soft">{show.place}</span>
              </div>
              <div aria-hidden="true" className="rule-gold mx-auto mt-4 w-[120px] md:mx-0" />
              <BlurIn as="ul" childSelector="li" className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {show.gallery.map((src, i) => (
                  <li key={`${i}-${src}`} className="relative aspect-[4/5] overflow-hidden rounded-card bg-surface">
                    <Image
                      src={src}
                      alt={`${show.title}, ${site.ui.photoOf(i + 1, show.gallery.length)}`}
                      fill
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      data-blur-scale=""
                      className="content-img object-cover"
                    />
                  </li>
                ))}
              </BlurIn>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
