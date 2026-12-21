import Image from "next/image";
import { site, hasPhoto } from "@/content/site";
import { ShowsList } from "@/components/sections/Shows";
import { Heading } from "@/components/ui/Heading";
import { BlurIn } from "@/components/motion/BlurIn";
import { FadeReveal } from "@/components/motion/FadeReveal";

const p = site.achievementsPage;

/** Публикации: 3 карточки 3:4 в ряд. */
export function Publications() {
  // только обложки (места под фото), без подписей: публикации заказчик добавит позже; название - в alt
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

/** Показы: такие же карточки, как на главной (фото, номер, название, город, «Подробнее →»); карточка открывает попап показа. */
export function ShowGalleries() {
  return (
    <section className="section">
      <div className="container-x">
        <Heading text={p.showsTitle} className="t-h2" />
        <ShowsList />
      </div>
    </section>
  );
}
