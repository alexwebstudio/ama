"use client";

import { useRef, useState } from "react";
import { site, serviceById, type PriceCard, type ServiceId } from "@/content/site";
import { formatTenge } from "@/lib/format";
import { Heading } from "@/components/ui/Heading";
import { DashList } from "@/components/ui/DashList";
import { Button } from "@/components/ui/Button";
import { OnlyDesktop, OnlyMobile } from "@/components/ui/Only";
import { BlurIn } from "@/components/motion/BlurIn";
import { useBooking } from "@/components/booking/BookingProvider";
import { useAccordion } from "@/lib/accordion";

function CardIcon() {
  return (
    <svg width="22" height="16" viewBox="0 0 22 16" fill="none" aria-hidden="true" className="shrink-0 text-ink-soft">
      <rect x=".75" y=".75" width="20.5" height="14.5" rx="2.25" stroke="currentColor" strokeWidth="1.5" />
      <path d="M1 5h20" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4.5 11h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Тариф строкой: слева название, справа цена, нажимается вся строка. Выбранный - в золотой рамке, под строкой список. */
function TariffRow({ card, active, onSelect }: { card: PriceCard; active: boolean; onSelect: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  // высота задаётся только при первом рендере - дальше её ведёт GSAP
  const [initial] = useState(active);
  useAccordion(active, panelRef, innerRef);
  const service = serviceById(card.serviceId);
  if (!service) return null;
  const id = `tariff-${card.serviceId}`;
  return (
    <li className="tariff" data-active={active}>
      <h3>
        <button type="button" id={`${id}-btn`} aria-expanded={active} aria-controls={`${id}-panel`} onClick={onSelect} className="block w-full px-4 py-4 text-left">
          {service.badge && service.fullPrice && (
            <span className="mb-2 flex items-center justify-between gap-3">
              <span className="t-label rounded-full border border-line px-3 py-1.5 leading-none whitespace-nowrap text-ink-soft">{service.badge}</span>
              <s className="font-num t-lead leading-none whitespace-nowrap text-ink-soft decoration-1">{formatTenge(service.fullPrice)}</s>
            </span>
          )}
          <span className="flex items-center justify-between gap-3">
            <span className="t-h3 min-w-0">{card.title}</span>
            <span className="t-price tariff__price shrink-0 whitespace-nowrap">{formatTenge(service.price)}</span>
          </span>
        </button>
      </h3>
      <div ref={panelRef} id={`${id}-panel`} role="region" aria-labelledby={`${id}-btn`} className="overflow-hidden" style={{ height: initial ? "auto" : 0 }} inert={!active}>
        <div ref={innerRef} className="px-4 pb-4" style={{ opacity: initial ? 1 : 0 }}>
          <p className="t-small text-ink-soft">{card.subtitle}</p>
          <ul className="dash-list dash-list--dots t-body mt-2 !gap-1.5">
            {card.items.map((item) => (
              <li key={item}>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
}

/** Главная, мобайл: выбор тарифа. Раскрыт всегда один, кнопка общая - открывает форму с выбранным тарифом. */
function Tariffs() {
  const { open } = useBooking();
  const [selected, setSelected] = useState<ServiceId>(site.prices[0].serviceId);
  return (
    <div className="after-h2 md:hidden">
      <ul className="flex flex-col gap-3 [overflow-anchor:none]">
        {site.prices.map((card) => (
          <TariffRow key={card.serviceId} card={card} active={selected === card.serviceId} onSelect={() => setSelected(card.serviceId)} />
        ))}
      </ul>
      <Button className="btn-main mt-5" onClick={() => open({ service: selected })}>
        {site.ui.signUp}
      </Button>
      <Installment className="mt-5" />
    </div>
  );
}

function Installment({ className = "" }: { className?: string }) {
  return (
    <p className={`t-label flex items-center justify-center gap-3 text-center ${className}`}>
      <CardIcon />
      {site.ui.installment}
    </p>
  );
}

/** Стоимость обучения: три карточки. tariffsOnMobile (главная): до 768px вместо карточек - компактный выбор тарифа. */
export function Prices({ tariffsOnMobile = false }: { tariffsOnMobile?: boolean }) {
  const { pricesSection, prices } = site;
  const { open } = useBooking();
  const cards = (
    <div className={tariffsOnMobile ? "max-md:hidden" : undefined}>
      <BlurIn
        childSelector="[data-price-card]"
        className="after-h2 grid grid-cols-1 gap-card md:grid-cols-2 xl:grid-cols-3 md:[&>*:last-child]:col-span-2 xl:[&>*:last-child]:col-span-1"
      >
        {prices.map((card) => {
          const service = serviceById(card.serviceId);
          if (!service) return null;
          return (
            <article
              key={card.serviceId}
              data-price-card=""
              className={`m-center relative flex flex-col justify-between gap-10 rounded-card p-card md:min-h-[420px] xl:min-h-[480px] ${
                card.dark ? "border border-line bg-surface-2" : "bg-surface"
              }`}
            >
              <div>
                <div className="flex flex-col items-center gap-3 md:flex-row md:items-start md:justify-between md:gap-4">
                  <h3 className="t-h3">{card.title}</h3>
                  {service.badge && service.fullPrice && (
                    <span className="t-label rounded-full border border-line px-3 py-1.5 leading-none whitespace-nowrap text-ink-soft">
                      {service.badge}
                    </span>
                  )}
                </div>
                <p className="t-small mt-3 text-ink-soft">{card.subtitle}</p>
                <DashList items={card.items} className="mt-9" />
              </div>
              <div>
                {service.fullPrice && (
                  <div className="font-num t-lead text-ink-soft line-through decoration-1">{formatTenge(service.fullPrice)}</div>
                )}
                <div className="flex items-baseline justify-center gap-2 md:justify-start">
                  <span className="t-price whitespace-nowrap">{formatTenge(service.price)}</span>
                  {card.priceNote && <span className="t-small text-ink-soft">{card.priceNote}</span>}
                </div>
                <div className="mt-6">
                  <Button className="btn-main md:w-auto" onClick={() => open({ service: card.serviceId })}>
                    {site.ui.signUp}
                  </Button>
                </div>
              </div>
            </article>
          );
        })}
      </BlurIn>

      <div className="mt-cta flex flex-col items-center gap-8">
        <Installment />
        <Button variant="link" onClick={() => open({ service: "consult" })}>
          {site.ui.freeConsult}
        </Button>
      </div>
    </div>
  );
  return (
    <section id="prices" className="section">
      <div className="container-x">
        <Heading text={pricesSection.title} className="t-h2 mx-auto md:text-center" />
        {tariffsOnMobile ? (
          <>
            <OnlyMobile>
              <Tariffs />
            </OnlyMobile>
            <OnlyDesktop>{cards}</OnlyDesktop>
          </>
        ) : (
          cards
        )}
      </div>
    </section>
  );
}
