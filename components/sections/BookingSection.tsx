"use client";

import { site, type ServiceId } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { SocialButtons } from "@/components/ui/SocialButtons";
import { FadeReveal } from "@/components/motion/FadeReveal";
import { BookingForm } from "@/components/booking/BookingForm";

/**
 * Запись прямо на странице (главная - перед подвалом, /contacts - под картой).
 * Десктоп: слева заголовок, текст и кнопки соцсетей (липкие), справа карточка с формой.
 * Мобайл: всё по центру, форма под текстом (кнопки соцсетей - в блоке «Контакты» ниже).
 */
export function BookingSection({ defaultService = "consult", className = "" }: { defaultService?: ServiceId; className?: string }) {
  const t = site.bookingSection;
  const links = (cls: string) => <SocialButtons className={cls} align="start" />;
  return (
    <section id="booking" className={`section ${className}`}>
      <div className="container-x">
        <div className="grid-x items-start gap-y-10">
          <div className="m-center col-span-4 md:col-span-8 lg:sticky lg:top-[120px] lg:col-start-1 lg:col-end-6">
            <Heading text={t.title} className="t-h2" />
            <FadeReveal as="p" className="t-body mt-6 text-ink-soft md:max-w-[40ch]">
              {t.text}
            </FadeReveal>
            {links("mt-8 hidden md:block")}
          </div>

          <div className="col-span-4 rounded-card bg-surface p-card md:col-span-8 lg:col-start-6 lg:col-end-13">
            <BookingForm idp="bk-inline" variant="inline" initialService={defaultService} />
          </div>
        </div>
      </div>
    </section>
  );
}
