import Image from "next/image";
import { site, hasPhoto, isRealPhoto } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { GroupPhoto } from "@/components/ui/GroupPhoto";
import { CardSlider } from "@/components/ui/CardSlider";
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
              {/* мобайл: короткие абзацы (historyShort); с 768px - полный текст */}
              <p className="t-body md:hidden">{a.historyShort[0]}</p>
              <p className="t-body max-md:hidden">{a.history[0]}</p>
              {photo("my-[calc(var(--block-gap)-18px)] lg:hidden")}
              {a.historyShort.slice(1).map((p) => (
                <p key={p} className="t-body md:hidden">
                  {p}
                </p>
              ))}
              {a.history.slice(1).map((p) => (
                <p key={p} className="t-body max-md:hidden">
                  {p}
                </p>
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
        <Founder nameAs="h2" textShort={a.founderShort} />
      </div>
    </section>
  );
}

/** Для кого - 3 группы, фото на весь фон; кнопка открывает форму с предвыбранной группой. */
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
              className="group-card m-center flex flex-col justify-between gap-4 md:gap-10 rounded-card p-card"
            >
              <GroupPhoto group={card.groupId} />
              <div>
                {/* мобайл: шапка карточки как на главной - «Дети 4-9 лет» одной строкой и золотая черта, без крупных цифр над заголовком блока */}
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

/** Пространство: слайдер, один слайд = фото + заголовок + текст. */
export function Space() {
  return (
    <section className="section">
      <div className="container-x">
        <Heading text={a.spaceTitle} className="t-h2" />
        <BlurIn className="after-h2">
          <CardSlider label={a.spaceTitle}>
            {a.space.map((item) => (
              <div key={item.title} className="relative aspect-[3/4] bg-surface sm:aspect-[3/2] lg:aspect-[2/1]">
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(min-width: 1440px) 1360px, 100vw"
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
          </CardSlider>
        </BlurIn>
      </div>
    </section>
  );
}

/**
 * Партнёры: 3 в ряд на всех экранах, в карточке только картинка (без текста).
 * Картинки - поле logo в site.ts; пока стоит заглушка «Здесь будет фото». Название партнёра - в alt.
 * Мобайл: квадрат; с 768px - высота 120px (как было).
 */
export function Partners() {
  return (
    <section className="section">
      <div className="container-x">
        <Heading text={a.partnersTitle} className="t-h2" />
        <BlurIn as="ul" childSelector="li" stagger={0.03} className="after-h2 grid grid-cols-6 gap-2 md:gap-3">
          {a.partners.filter((p) => hasPhoto(p.logo)).map((p) => (
            // по 3 в ряд (каждая на 2 колонки из 6); в последнем ряду одна или две - по центру
            <li key={p.name} className="relative col-span-2 aspect-square min-w-0 overflow-hidden rounded-card border border-line bg-surface md:aspect-auto md:h-[120px] last:nth-[3n+1]:col-start-3 nth-last-2:nth-[3n+1]:col-start-2">
              <Image
                src={p.logo!}
                alt={p.name}
                fill
                sizes="(min-width: 1024px) 400px, 33vw"
                className={isRealPhoto(p.logo) ? "object-contain p-3 md:p-5" : "object-cover"}
              />
            </li>
          ))}
        </BlurIn>
      </div>
    </section>
  );
}
