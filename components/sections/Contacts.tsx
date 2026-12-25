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
    case "executive":
      return (
        <>
          <span className="t-body">{c.executive.text}</span>
          <ExtLink href={c.executive.href} className="font-num t-lead mt-1 whitespace-nowrap">
            {c.executive.value}
          </ExtLink>
          <div className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
            <Button href={c.executive.href} variant="outline" arrow={false} height={48} className="!px-5">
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

/** Главная: что показываем из контактов (и на мобайле, и на десктопе). Руководитель, соцсети и почта - на /contacts и в подвале. */
const HOME_CARDS = ["address", "hours", "sales", "executive"] as const;

function HomeCardBody({ id }: { id: (typeof HOME_CARDS)[number] }) {
  const c = site.contacts;
  if (id !== "address") return <CardBody id={id} />;
  return (
    <>
      <span className="t-body">{c.address}</span>
      <Button href={c.gis2Url} variant="outline" arrow={false} height={48} className="mt-4 !px-5">
        {c.route}
      </Button>
    </>
  );
}

/** Контакты на главной. Мобайл: одна карточка строками, без карты. С 768px: карточки 2×2 и карта на их высоту, «Маршрут» один (в адресе). */
export function ContactsHome() {
  const c = site.contacts;
  const label = (id: ContactCard["id"]) => c.cards.find((x) => x.id === id)?.label;
  const row = "m-center flex flex-col items-center py-5 first:pt-0 last:pb-0";
  return (
    <section id="contacts" className="section">
      <div className="container-x">
        <Heading text={c.title} className="t-h2" />
        <OnlyMobile>
          <BlurIn className="after-h2 md:hidden">
            <div className="divide-y divide-line rounded-card bg-surface p-card">
              {HOME_CARDS.map((id) => (
                <div key={id} className={row}>
                  <span className="t-label mb-1 text-ink-soft">{label(id)}</span>
                  <HomeCardBody id={id} />
                </div>
              ))}
              <div className={row}>
                <Button href="/contacts" variant="outline" className="w-full">
                  {c.all}
                </Button>
              </div>
            </div>
          </BlurIn>
        </OnlyMobile>
        <OnlyDesktop>
          <div className="grid-x after-h2 items-stretch gap-y-[var(--card-gap)] max-md:hidden">
            <BlurIn as="ul" childSelector="li" className="col-span-8 grid grid-cols-2 gap-card lg:col-start-1 lg:col-end-8">
              {HOME_CARDS.map((id) => (
                <li key={id} className="flex items-start gap-4 rounded-card bg-surface p-card">
                  <ContactIcon id={id} className="mt-0.5 shrink-0 text-accent" />
                  <div className="flex min-w-0 flex-col items-start">
                    <span className="t-label mb-2 text-ink-soft">{label(id)}</span>
                    <HomeCardBody id={id} />
                  </div>
                </li>
              ))}
              <li className="col-span-2 flex">
                <Button href="/contacts" variant="outline" className="w-full">
                  {c.all}
                </Button>
              </li>
            </BlurIn>
            <BlurIn className="col-span-8 lg:col-start-8 lg:col-end-13">
              <MapEmbed route={false} className="aspect-[5/2] w-full lg:aspect-auto lg:h-full" />
            </BlurIn>
          </div>
        </OnlyDesktop>
      </div>
    </section>
  );
}

/**
 * Страница «Контакты»: слева (кол. 1-5) карточки друг под другом на --surface с золотой иконкой,
 * справа (кол. 6-12) карта на высоту колонки карточек (минимум 560px).
 */
export function Contacts() {
  const c = site.contacts;
  return (
    <section id="contacts" className="section">
      <div className="container-x">
        <div className="grid-x items-stretch gap-y-[var(--card-gap)]">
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

/** CTA-блок внутренних страниц и главной: карточка с кнопкой, форма открывается в попапе. */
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
