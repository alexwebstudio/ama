"use client";

import { site, serviceById } from "@/content/site";
import { formatTenge } from "@/lib/format";
import { Heading } from "@/components/ui/Heading";
import { DashList } from "@/components/ui/DashList";
import { Button } from "@/components/ui/Button";
import { BlurIn } from "@/components/motion/BlurIn";
import { useBooking } from "@/components/booking/BookingProvider";

function CardIcon() {
  return (
    <svg width="22" height="16" viewBox="0 0 22 16" fill="none" aria-hidden="true" className="shrink-0 text-ink-soft">
      <rect x=".75" y=".75" width="20.5" height="14.5" rx="2.25" stroke="currentColor" strokeWidth="1.5" />
      <path d="M1 5h20" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4.5 11h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function Prices() {
  const { pricesSection, prices } = site;
  const { open } = useBooking();
  return (
    <section id="prices" className="section">
      <div className="container-x">
        <Heading text={pricesSection.title} className="t-h2 mx-auto md:text-center" />
        <BlurIn
          childSelector="[data-price-card]"
          className="after-h2 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-4 xl:grid-cols-3 md:[&>*:last-child]:col-span-2 xl:[&>*:last-child]:col-span-1"
        >
          {prices.map((card) => {
            const service = serviceById(card.serviceId);
            if (!service) return null;
            return (
              <article
                key={card.serviceId}
                data-price-card=""
                className={`m-center relative flex flex-col justify-between gap-10 rounded-card p-6 md:min-h-[420px] md:px-6 md:py-8 lg:px-8 lg:py-9 xl:min-h-[480px] ${
                  card.dark ? "border border-line bg-surface-2" : "bg-surface"
                }`}
              >
                <div>
                  <div className="flex flex-col items-center gap-3 md:flex-row md:items-start md:justify-between md:gap-4">
                    <h3 className="t-h4">{card.title}</h3>
                    {service.badge && service.fullPrice && (
                      <span className="t-caps rounded-full border border-line px-3 py-1.5 text-[12px] leading-none font-normal whitespace-nowrap text-ink-soft">
                        {service.badge}
                      </span>
                    )}
                  </div>
                  <p className="t-small mt-3 text-ink-soft">{card.subtitle}</p>
                  <DashList items={card.items} className="mt-9" />
                </div>
                <div>
                  {service.fullPrice && (
                    <div className="font-num text-[18px] text-ink-soft line-through decoration-1">{formatTenge(service.fullPrice)}</div>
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

        <div className="mt-10 flex flex-col items-center gap-8 md:mt-12">
          <p className="t-caps flex items-center justify-center gap-3 text-center text-[14px]">
            <CardIcon />
            {site.ui.installment}
          </p>
          <Button variant="link" onClick={() => open({ service: "consult" })}>
            {site.ui.freeConsult}
          </Button>
        </div>
      </div>
    </section>
  );
}
