import Image from "next/image";
import Link from "next/link";
import { site, showHref, hasPhoto, type Show } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { Button } from "@/components/ui/Button";
import { BlurIn } from "@/components/motion/BlurIn";
import { OnlyMobile, OnlyDesktop } from "@/components/ui/Only";
import { ShowLink } from "@/components/shows/ShowLink";
import { Arrow } from "@/components/ui/Arrow";
import { HoverFill } from "@/components/ui/HoverFill";

/** Карточка ведёт на страницу показа; на главной (popup) - открывает попап показа. */
function CardLink({ show, popup, className, children }: { show: Show; popup?: boolean; className: string; children: React.ReactNode }) {
  return popup ? (
    <ShowLink id={show.id} className={className}>
      {children}
    </ShowLink>
  ) : (
    <Link href={showHref(show.id)} className={className}>
      {children}
    </Link>
  );
}

/** «Подробнее →» под городом, как у карточек программ: видно, что карточка открывается. */
function More({ className = "" }: { className?: string }) {
  return (
    <span className={`btn-link mt-6 ${className}`}>
      <HoverFill>{site.programsPage.more}</HoverFill>
      <Arrow dir="right" />
    </span>
  );
}

/** Фото показа без заглушек «Здесь будет фото». */
export const showPhotos = (show: Show) => show.images.filter(hasPhoto);

/** Показ без фото (пока заказчик не прислал): текстовая карточка вместо пустой рамки. */
export function ShowTextCard({ show, headingAs = "h3", popup }: { show: Show; headingAs?: "h2" | "h3"; popup?: boolean }) {
  const Title = headingAs;
  return (
    <CardLink show={show} popup={popup} className="hover-fill-host m-center flex h-full flex-col rounded-card bg-surface p-card transition-colors duration-500 hover:bg-surface-2">
      <span className="t-num text-ink-soft">{show.num}</span>
      <Title className="t-h3 mt-1">{show.title}</Title>
      <div aria-hidden="true" className="rule-gold mx-auto mt-3 w-16 md:mx-0" />
      <p className="t-label mt-3 text-ink-soft">{show.place}</p>
      <More className="self-center md:self-start" />
    </CardLink>
  );
}

/** Карточка показа: фото 3:4, номер, название, золотая линия, город. Ведёт на страницу показа. */
export function ShowCard({ show, headingAs = "h3", popup }: { show: Show; headingAs?: "h2" | "h3"; popup?: boolean }) {
  const Title = headingAs;
  const photos = showPhotos(show);
  if (!photos.length) return <ShowTextCard show={show} headingAs={headingAs} popup={popup} />;
  return (
    <CardLink show={show} popup={popup} className="photo-card-host hover-fill-host group block">
      <div className="photo-card aspect-[3/4] bg-surface">
        <div className="photo-card__zoom">
          <Image
            src={photos[1] ?? photos[0]}
            alt={show.title}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            data-blur-scale=""
            className="content-img object-cover"
          />
        </div>
      </div>
      <div className="m-center mt-4">
        <span className="t-num text-ink-soft">{show.num}</span>
        <Title className="t-h3 mt-1">{show.title}</Title>
        <div aria-hidden="true" className="rule-gold mx-auto mt-3 w-16 md:mx-0 md:w-[120px]" />
        <p className="t-label mt-3 text-ink-soft">{show.place}</p>
        <More />
      </div>
    </CardLink>
  );
}

/** Мобайл: показ = одно фото, под ним номер, название и город; ведёт на страницу показа. */
function ShowMobile({ show }: { show: Show }) {
  const src = showPhotos(show)[0];
  return (
    <CardLink show={show} popup className="hover-fill-host block">
      <div className="photo-card aspect-[4/3] bg-surface">
        {/* фото с подиума вертикальные: в кадре 4:3 держим верх (голова и образ), а не середину */}
        <Image src={src} alt={show.title} fill sizes="calc(100vw - 40px)" className="content-img object-cover" style={{ objectPosition: show.cardPosition ?? "50% 20%" }} />
      </div>
      <div className="m-center mt-4">
        <span className="t-num text-ink-soft">{show.num}</span>
        <h3 className="t-h3 mt-1">{show.title}</h3>
        <p className="t-label mt-2 text-ink-soft">{show.place}</p>
        <More />
      </div>
    </CardLink>
  );
}

/**
 * Наши ученики на международных подиумах - компактно, без переключателей.
 * Заголовок, рядом кнопка «Все достижения» (с 768px - справа, мобайл - под заголовком).
 * С 768px ниже 4 показа «лесенкой»: каждая следующая карточка ниже на шаг (десктоп - 48px, планшет - через одну).
 * Мобайл: показы столбиком, у каждого одно фото и подпись.
 * Карточка открывает попап показа (ShowPopups, как у программ); страницы показов /achievements/[id] остаются.
 */
export function Shows() {
  const { showsSection } = site;
  return (
    <section id="shows" className="section">
      <div className="container-x">
        <div className="flex flex-col items-center gap-8 md:flex-row md:items-end md:justify-between md:gap-10">
          <Heading text={showsSection.title} className="t-h2 md:m-0" />
          <Button href="/achievements" className="btn-main shrink-0 md:w-auto">
            {site.ui.allAchievements}
          </Button>
        </div>

        <ShowsList />
      </div>
    </section>
  );
}

/** Список показов: мобайл - столбиком по одному фото с подписью, с 768px - карточки (на главной и в «Достижениях»). */
export function ShowsList() {
  // показы с фото - карточками с фото; без фото - текстовыми карточками ниже (без пустых рамок)
  const shows = site.shows.filter((x) => showPhotos(x).length > 0);
  const textShows = site.shows.filter((x) => showPhotos(x).length === 0);
  return (
    <>
      {/* мобайл: 4 показа, по одному фото с подписью; десктоп - карточки показов, как было. В DOM остаётся только своя версия */}
      <OnlyMobile>
        <ul className="after-h2 flex flex-col gap-14 md:hidden">
          {shows.map((show) => (
            <li key={show.id}>
              <ShowMobile show={show} />
            </li>
          ))}
          {textShows.map((show) => (
            <li key={show.id} className="-mt-8">
              <ShowTextCard show={show} popup />
            </li>
          ))}
        </ul>
      </OnlyMobile>

      <OnlyDesktop>
      <BlurIn
        as="ul"
        childSelector="li"
        stagger={0.12}
        // с 1024px все показы в один ряд (колонок столько, сколько показов)
        className="after-h2 hidden grid-cols-2 items-start md:grid gap-card-rows lg:grid-cols-[repeat(var(--shows),minmax(0,1fr))]"
        style={{ ["--shows" as string]: site.shows.length }}
      >
        {/* «лесенка» только когда все 4 показа с фото; иначе ровный ряд, текстовые карточки рядом */}
        {shows.map((show, i) => (
          <li key={show.id} className={textShows.length ? "" : i % 2 === 1 ? "md:mt-16 lg:mt-0" : ""}>
            <div style={{ ["--step" as string]: i }} className={textShows.length ? "" : "lg:mt-[calc(var(--step)*48px)]"}>
              <ShowCard show={show} popup />
            </div>
          </li>
        ))}
        {textShows.map((show) => (
          <li key={show.id}>
            <ShowTextCard show={show} popup />
          </li>
        ))}
      </BlurIn>
      </OnlyDesktop>
    </>
  );
}
