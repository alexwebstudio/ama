import { Arrow } from "@/components/ui/Arrow";
import { site, type ContactCard } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { HoverFill } from "@/components/ui/HoverFill";
import { BookButton, Button } from "@/components/ui/Button";
import { ContactIcon } from "@/components/ui/ContactIcon";
import { MapEmbed } from "@/components/ui/MapEmbed";
import { SocialButtons } from "@/components/ui/SocialButtons";
import { FadeReveal } from "@/components/motion/FadeReveal";
import { BlurIn } from "@/components/motion/BlurIn";

function ExtLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  const ext = /^https?:/.test(href);
  return (
    <a href={href} {...(ext ? { target: "_blank", rel: "noopener" } : {})} className={`hover-fill-host self-center [overflow-wrap:anywhere] md:self-start ${className}`}>
      <HoverFill>{children}</HoverFill>
    </a>
  );
}

/** Содержимое карточки контакта по её id. */
function CardBody({ id }: { id: ContactCard["id"] }) {
  const c = site.contacts;
  const [sales, director] = c.phones;
  switch (id) {
    case "address":
      return (
        <>
          <span className="t-body">{c.address}</span>
          <ExtLink href={c.gis2Url} className="t-body mt-2 inline-flex items-center gap-2">
            {c.route}
          </ExtLink>
        </>
      );
    case "sales":
      return (
        <>
          <ExtLink href={sales.href} className="font-num t-lead whitespace-nowrap">
            {sales.value}
          </ExtLink>
          <div className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
            <Button href={c.whatsapp.url} variant="outline" arrow={false} height={48} className="!px-5">
              {c.whatsapp.label}
            </Button>
            <Button href={sales.href} variant="outline" arrow={false} height={48} className="!px-5">
              {c.call}
            </Button>
          </div>
        </>
      );
    case "director":
      return (
        <>
          <span className="t-body">{c.directorName}</span>
          <ExtLink href={director.href} className="font-num t-lead mt-1 whitespace-nowrap">
            {director.value}
          </ExtLink>
        </>
      );
    case "instagram":
      return (
        <ExtLink href={c.instagram.url} className="t-body">
          {c.instagram.label}
        </ExtLink>
      );
    case "email":
      return (
        <ExtLink href={`mailto:${c.email}`} className="t-body">
          {c.email.replace("@", "@\u200b")}
        </ExtLink>
      );
    case "hours":
      return <span className="t-body">{c.hours}</span>;
  }
}

/**
 * Контакты: слева (кол. 1-5) карточки друг под другом на --surface с золотой иконкой,
 * справа (кол. 6-12) карта на высоту колонки карточек (минимум 560px).
 */
export function Contacts({ showTitle = true }: { showTitle?: boolean }) {
  const c = site.contacts;
  return (
    <section id="contacts" className="section">
      <div className="container-x">
        {showTitle && <Heading text={c.title} className="t-h2" />}
        <div className={`grid-x items-stretch gap-y-[var(--card-gap)] ${showTitle ? "after-h2" : ""}`}>
          <BlurIn as="ul" childSelector="li" className="col-span-4 flex flex-col gap-card md:col-span-8 lg:col-start-1 lg:col-end-6">
            {c.cards.map((card) => (
              <li key={card.id} className="m-center flex flex-col items-center gap-4 rounded-card bg-surface p-card md:flex-row md:items-start">
                <ContactIcon id={card.id} className="mt-0.5 shrink-0 text-accent" />
                <div className="m-center flex min-w-0 flex-col">
                  <span className="t-label mb-2 text-ink-soft">{card.label}</span>
                  <CardBody id={card.id} />
                </div>
              </li>
            ))}
            <li className="rounded-card bg-surface p-card">
              <SocialButtons />
            </li>
          </BlurIn>
          <BlurIn className="col-span-4 md:col-span-8 lg:col-start-6 lg:col-end-13">
            <MapEmbed className="aspect-[4/5] h-full w-full md:aspect-[4/3] lg:aspect-auto lg:min-h-[560px]" />
          </BlurIn>
        </div>
      </div>
    </section>
  );
}

/**
 * CTA-блок внутренних страниц.
 * С 768px - как остальные блоки: H2 по левому краю контейнера, под ним (after-h2) карточка: текст слева, кнопка справа.
 * Мобайл: одна карточка, всё по центру.
 */
export function Cta() {
  const t = site.cta;
  return (
    <section id="contacts" className="section">
      <div className="container-x">
        <div className="max-md:rounded-[var(--radius-card)] max-md:border max-md:border-accent max-md:bg-surface max-md:p-card">
          <Heading text={t.title} className="t-h2 md:max-w-none" />
          <div className="mt-6 flex flex-col items-center gap-8 text-center md:mt-[var(--head-gap)] md:flex-row md:justify-between md:rounded-[var(--radius-card)] md:border md:border-accent md:bg-surface md:p-card md:text-left">
            <FadeReveal as="p" className="t-body section-lead text-ink-soft md:max-w-[68ch]!">
              {t.text}
            </FadeReveal>
            <BookButton service="trial" className="btn-main shrink-0 md:w-auto">
              {t.button}
            </BookButton>
          </div>
        </div>
      </div>
    </section>
  );
}
