import Link from "next/link";
import Image from "next/image";
import { site, showHref, hasPhoto } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { BlurIn } from "@/components/motion/BlurIn";
import { FadeReveal } from "@/components/motion/FadeReveal";

const p = site.achievementsPage;

/** Публикации: 3 карточки 3:4 в ряд. */
export function Publications() {
  // без обложки публикация не показывается (TODO: обложки от заказчика)
  const pubs = p.publications.filter((x) => hasPhoto(x.image));
  if (!pubs.length) return null;
  const cols = pubs.length >= 3 ? "md:grid-cols-3" : pubs.length === 2 ? "md:grid-cols-2" : "max-w-[420px] mx-auto md:mx-0";
  return (
    <section className="section">
      <div className="container-x">
        <Heading text={p.publicationsTitle} className="t-h2" />
        <BlurIn as="ul" childSelector="li" className={`after-h2 grid grid-cols-1 gap-card-rows ${cols}`}>
          {pubs.map((pub, i) => (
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

/** Охваты: цифра от заказчика «Более 200 млн просмотров» и скриншоты статистики.
 * Мобайл - как показы на главной: 1 большое фото 4:3 и 2 маленьких квадрата; с 768px - 3 в ряд 4:5 (как было). */
export function Reach() {
  const r = p.reach[0];
  return (
    <section className="section">
      <div className="container-x text-center">
        <Heading text={p.reachTitle} className="t-h2 mx-auto text-center" />
        <FadeReveal className="after-h2 mx-auto flex max-w-[640px] flex-col items-center rounded-card bg-surface p-card">
          <div className="t-stat">{r.value}</div>
          <p className="t-label mt-3 text-ink-soft">{r.label}</p>
          <p className="t-small mt-4 text-ink-soft">{p.reachNote}</p>
        </FadeReveal>
        <BlurIn as="ul" childSelector="li" className="mt-block grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-card">
          {p.reachImages.map((im, i) => (
            <li
              key={im.src}
              className={`photo-card relative bg-surface md:aspect-[4/5] ${i === 0 ? "col-span-2 aspect-[4/3] md:col-span-1" : "aspect-square"}`}
            >
              <Image
                src={im.src}
                alt={im.alt}
                fill
                sizes={i === 0 ? "(min-width: 768px) 33vw, calc(100vw - 40px)" : "(min-width: 768px) 33vw, 50vw"}
                data-blur-scale=""
                className="content-img object-cover"
                style={{ objectPosition: im.position }}
              />
            </li>
          ))}
        </BlurIn>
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
        <div className="after-h2 flex flex-col gap-[var(--block-gap)]">
          {site.shows.map((show) => {
            // фото, уже стоящие в «Публикациях» на этой же странице, второй раз не показываем
            const photos = show.gallery.filter((src) => hasPhoto(src) && !p.publications.some((x) => x.image === src));
            return (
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
              {photos.length > 0 && (
              <BlurIn as="ul" childSelector="li" className="mt-6 grid grid-cols-2 gap-card lg:grid-cols-4">
                {photos.map((src, i) => (
                  <li key={`${i}-${src}`} className="relative aspect-[4/5] overflow-hidden rounded-card bg-surface">
                    <Image
                      src={src}
                      alt={`${show.title}, ${site.ui.photoOf(i + 1, photos.length)}`}
                      fill
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      data-blur-scale=""
                      className="content-img object-cover"
                    />
                  </li>
                ))}
              </BlurIn>
              )}
            </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
