"use client";

import { site } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { FadeReveal } from "@/components/motion/FadeReveal";
import { BookButton } from "@/components/ui/Button";
import { useBooking } from "@/components/booking/BookingProvider";

/** SVG-иконки направлений (линия 1.5, currentColor), без эмодзи. */
const ICON = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, focusable: false } as const;
const icons: Record<string, React.ReactNode> = {
  defile: (
    <svg {...ICON}>
      <path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" />
    </svg>
  ),
  photo: (
    <svg {...ICON}>
      <path d="M4 8h3l1.5-2h7L17 8h3v11H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  ),
  acting: (
    <svg {...ICON}>
      <path d="M4 10h16v10H4z" />
      <path d="m4 10 1.5-5 15 2.5L20 10" />
      <path d="m9 5.5 1 4M14.5 6.5l1 3.5" />
    </svg>
  ),
  style: (
    <svg {...ICON}>
      <path d="M6 4h12l3 5-9 11L3 9z" />
      <path d="M3 9h18M9 4l3 16 3-16" />
    </svg>
  ),
};

/**
 * Расписание групп по афише академии: 5 строк-карточек (время | группа и возраст), под ними 4 направления и кнопка.
 * Вся карточка кликабельна: открывает форму записи на пробное с выбранной группой.
 * Дни занятий на афише не указаны (TODO в site.groups[].days) - показываем только время.
 */
export function Schedule() {
  const { groups, schedule } = site;
  const { open } = useBooking();
  return (
    <section id="schedule" className="section">
      <div className="container-x">
        <Heading text={schedule.title} className="t-h2 mx-auto text-center" />
        <FadeReveal as="ul" childSelector="li" stagger={0.06} className="after-h2 mx-auto flex max-w-[880px] flex-col gap-3">
          {groups.map((g) => (
            <li key={g.id}>
              <button type="button" className="schedule-card" aria-label={schedule.cardLabel(g.time, g.title)} onClick={() => open({ service: "trial", group: g.id })}>
                <span className="schedule-card__time">{g.time}</span>
                <span aria-hidden="true" className="schedule-card__line" />
                <span className="flex min-w-0 flex-col items-start text-left">
                  <span className="schedule-card__title">{g.title}</span>
                  <span className="t-small text-ink-soft">{g.ages}</span>
                </span>
              </button>
            </li>
          ))}
        </FadeReveal>
        <ul className="mx-auto mt-10 grid max-w-[880px] grid-cols-2 gap-x-4 gap-y-5 md:flex md:justify-center md:gap-10">
          {schedule.directions.map((d) => (
            <li key={d.id} className="schedule-dir">
              <span className="text-ink-soft">{icons[d.id]}</span>
              {d.label}
            </li>
          ))}
        </ul>
        <div className="mt-cta flex justify-center">
          <BookButton service="trial" className="btn-main md:w-auto">
            {schedule.cta}
          </BookButton>
        </div>
      </div>
    </section>
  );
}
