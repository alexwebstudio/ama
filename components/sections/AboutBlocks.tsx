import Image from "next/image";
import { Fragment } from "react";
import { site } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { DashList } from "@/components/ui/DashList";
import { BookButton } from "@/components/ui/Button";
import { FadeReveal } from "@/components/motion/FadeReveal";
import { BlurIn } from "@/components/motion/BlurIn";
import { Founder } from "./Team";

const a = site.aboutPage;

/** История и опыт: десктоп - текст слева, фото справа.
 * Мобайл и планшет: фото после первого абзаца, чтобы оно не стояло вплотную к фото основательницы в следующем блоке. */
export function History() {
  const photo = (cls: string) => (
    <BlurIn className={`relative aspect-[4/3] overflow-hidden rounded-card bg-surface md:aspect-[3/2] ${cls}`}>
      <Image src={a.historyImage} alt={a.historyImageAlt} fill sizes="(min-width: 1024px) 42vw, 100vw" data-blur-scale="" className="content-img object-cover" />
    </BlurIn>
  );
  return (
    <section className="section">
      <div className="container-x">
        <div className="grid-x items-start gap-y-10">
          <div className="m-center col-span-4 md:col-span-8 lg:col-start-1 lg:col-end-7">
            <Heading text={a.historyTitle} className="t-h2" />
            <FadeReveal childSelector="p" className="after-h2 flex flex-col gap-[18px] md:max-w-[68ch]">
              {a.history.map((p, i) => (
                <Fragment key={p}>
                  <p className="t-body">{p}</p>
                  {i === 0 && photo("my-[calc(var(--block-gap)-18px)] lg:hidden")}
                </Fragment>
              ))}
            </FadeReveal>
          </div>
          {photo("hidden lg:block lg:col-start-8 lg:col-end-13 lg:aspect-[4/3]")}
        </div>
      </div>
    </section>
  );
}

/** Основатель - общий блок с главной и /teachers. */
export function FounderSection() {
  return (
    <section className="section">
      <div className="container-x">
        <Founder nameAs="h2" />
      </div>
    </section>
  );
}

/** Для кого - 3 группы; кнопка открывает форму с предвыбранной группой. */
export function ForWhom({ title = a.forWhomTitle, className = "section pt-0 md:pt-0 lg:pt-0" }: { title?: string; className?: string }) {
  return (
    <section className={className}>
      <div className="container-x">
        <Heading text={title} className="t-h2" />
        <BlurIn childSelector="[data-age-card]" className="after-h2 grid grid-cols-1 gap-card md:grid-cols-3">
          {a.forWhom.map((card) => (
            <article
              key={card.groupId}
              data-age-card=""
              className="m-center flex flex-col justify-between gap-10 rounded-card bg-surface p-card md:min-h-[380px]"
            >
              <div>
                {/* мобайл: шапка карточки как на главной - «Дети 3,5-9 лет» одной строкой и золотая черта, без крупных цифр над заголовком блока */}
                <h3 className="t-h3">
                  {card.title}
                  <span className="md:hidden"> {card.ages}</span>
                </h3>
                <div aria-hidden="true" className="rule-gold mx-auto mt-4 w-16 md:hidden" />
                <p className="t-price mt-3 max-md:hidden">{card.ages}</p>
                <DashList items={card.items} className="mt-4 md:mt-8" />
              </div>
              <BookButton service="trial" group={card.groupId} className="btn-main md:w-auto md:self-start">
                {site.ui.signUp}
              </BookButton>
            </article>
          ))}
        </BlurIn>
      </div>
    </section>
  );
}

/** Пространство - разметка «Почему»: 4 карточки с фото. */
export function Space() {
  return (
    <section className="section">
      <div className="container-x">
        <Heading text={a.spaceTitle} className="t-h2" />
        <BlurIn
          childSelector="[data-space-cell]"
          className="after-h2 grid grid-cols-1 gap-card sm:grid-cols-2 lg:grid-cols-4"
        >
          {a.space.map((item) => (
            <div key={item.title} data-space-cell="" className="relative aspect-[3/4] overflow-hidden rounded-card bg-surface">
              <Image
                src={item.image}
                alt={item.alt}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                data-blur-scale=""
                className="content-img object-cover"
                style={{ objectPosition: item.imagePosition }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{ background: "linear-gradient(180deg, transparent 35%, var(--photo-shade) 100%)" }}
              />
              <div className="m-center absolute inset-x-0 bottom-0 flex flex-col p-card text-on-photo">
                <h3 className="t-h3">{item.title}</h3>
                <p className="t-small mt-2 opacity-85">{item.text}</p>
              </div>
            </div>
          ))}
        </BlurIn>
      </div>
    </section>
  );
}

/**
 * Партнёры: 3 в ряд на всех экранах. Карточка --surface с рамкой, 88px (с 768px - 120px).
 * Логотип (поле logo в site.ts, файлы - public/images/partners/<slug>.png): ч/б, по наведению ярче, под ним название.
 * Пока логотипа нет - только название.
 */
export function Partners() {
  return (
    <section className="section">
      <div className="container-x">
        <Heading text={a.partnersTitle} className="t-h2" />
        <BlurIn as="ul" childSelector="li" stagger={0.03} className="after-h2 grid grid-cols-3 gap-2 md:gap-3">
          {a.partners.map((p) => (
            <li
              key={p.name}
              className="group flex h-[88px] min-w-0 flex-col items-center justify-center gap-2 rounded-card border border-line bg-surface px-2 text-center md:h-[120px] md:px-4"
            >
              {p.logo ? (
                <>
                  <Image
                    src={p.logo}
                    alt=""
                    width={240}
                    height={96}
                    className="h-auto max-h-8 w-auto max-w-[70%] object-contain opacity-80 [filter:grayscale(1)_brightness(1.6)] transition-opacity duration-300 group-hover:opacity-100 md:max-h-12"
                  />
                  <span className="t-small w-full truncate text-ink-soft">{p.name}</span>
                </>
              ) : (
                <span className="t-label">{p.name}</span>
              )}
            </li>
          ))}
        </BlurIn>
      </div>
    </section>
  );
}
