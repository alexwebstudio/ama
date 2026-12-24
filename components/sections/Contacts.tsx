import { Arrow } from "@/components/ui/Arrow";
import { site, type ContactCard } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { HoverFill } from "@/components/ui/HoverFill";
import { BookButton, Button } from "@/components/ui/Button";
import { ContactIcon } from "@/components/ui/ContactIcon";
import { MapEmbed } from "@/components/ui/MapEmbed";
import { SocialButtons } from "@/components/ui/SocialButtons";
import { OnlyDesktop, OnlyMobile } from "@/components/ui/Only";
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
          {/* те же кнопки, что у отдела продаж */}
          <div className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
            <Button href={c.whatsappDirector} variant="outline" arrow={false} height={48} className="!px-5">
              {c.whatsapp.label}
            </Button>
            <Button href={director.href} variant="outline" arrow={false} height={48} className="!px-5">
              {c.call}
            </Button>
          </div>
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
      return (
        <>
          <span className="t-body">{c.hours.days}</span>
          <span className="t-body mt-1">{c.hours.time}</span>
        </>
      );
  }
}

/** Главная, мобайл: одна карточка: адрес, часы, отдел продаж, кнопка на страницу «Контакты». Без руководителя, соцсетей и карты. */
function ContactsShort() {
  const c = site.contacts;
  const label = (id: ContactCard["id"]) => <span className="t-label mb-1 text-ink-soft">{c.cards.find((x) => x.id === id)?.label}</span>;
  const row = "m-center flex flex-col items-center py-5 first:pt-0 last:pb-0";
  return (
    <BlurIn className="after-h2 md:hidden">
      <div className="divide-y divide-line rounded-card bg-surface p-card">
        <div className={row}>
          {label("address")}
          <span className="t-body">{c.address}</span>
          <Button href={c.gis2Url} variant="outline" arrow={false} height={48} className="mt-4 !px-5">
            {c.route}
          </Button>
        </div>
        <div className={row}>
          {label("hours")}
          <CardBody id="hours" />
        </div>
        <div className={row}>
          {label("sales")}
          <CardBody id="sales" />
        </div>
        <div className={row}>
          <Button href="/contacts" variant="outline" className="w-full">
            {c.all}
          </Button>
        </div>
      </div>
    </BlurIn>
  );
}

/**
 * Контакты: слева (кол. 1-5) карточки друг под другом на --surface с золотой иконкой,
 * справа (кол. 6-12) карта на высоту колонки карточек (минимум 560px).
 * shortOnMobile (главная): на мобайле вместо этого короткая карточка без карты.
 */
export function Contacts({ showTitle = true, shortOnMobile = false }: { showTitle?: boolean; shortOnMobile?: boolean }) {
  const c = site.contacts;
  const full = (
    <div className={`grid-x items-stretch gap-y-[var(--card-gap)] ${showTitle ? "after-h2" : ""} ${shortOnMobile ? "max-md:hidden" : ""}`}>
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
  );
  return (
    <section id="contacts" className="section">
      <div className="container-x">
        {showTitle && <Heading text={c.title} className="t-h2" />}
        {shortOnMobile ? (
          <>
            <OnlyMobile>
              <ContactsShort />
            </OnlyMobile>
            <OnlyDesktop>{full}</OnlyDesktop>
          </>
        ) : (
          full
        )}
      </div>
    </section>
  );
}

/** CTA-блок внутренних страниц (и главной на мобайле): карточка, всё по центру. */
export function Cta({ id = "contacts", className = "" }: { id?: string; className?: string }) {
  const t = site.cta;
  return (
    <section id={id} className={`section ${className}`}>
      <div className="container-x">
        <div className="flex flex-col items-center gap-8 rounded-card bg-surface p-card text-center md:flex-row md:items-end md:justify-between md:text-left">
          {/* десктоп: заголовок и описание сдвинуты вправо на 20px */}
          <div className="max-w-[720px] lg:ml-5">
            <Heading text={t.title} className="t-h2" />
            <FadeReveal as="p" className="t-body section-lead mt-6 text-ink-soft">
              {t.text}
            </FadeReveal>
          </div>
          <BookButton service="trial" className="btn-main shrink-0 md:w-auto">
            {t.button}
          </BookButton>
        </div>
      </div>
    </section>
  );
}
