"use client";

import { Children, useCallback, useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion, SLIDE } from "@/lib/gsap";
import { SlideArrows } from "./SlideArrows";

/**
 * Слайдер карточек («Пространство», «Публикации»): один слайд на экране, листает человек -
 * стрелками (как в попапах) или свайпом. Сам не листается. Один слайд - без стрелок.
 */
export function CardSlider({ label, lowArrows, children }: { /** подпись для экранных дикторов */ label: string; /** стрелки снизу справа */ lowArrows?: boolean; children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const target = useRef<number | null>(null);
  const count = Children.count(children);

  const halt = useCallback(() => {
    const el = track.current;
    if (!el) return;
    gsap.killTweensOf(el);
    el.style.scrollSnapType = "";
    target.current = null;
  }, []);

  /** на слайд вперёд или назад, по кругу */
  const move = (dir: 1 | -1) => () => {
    const el = track.current;
    if (!el) return;
    const from = target.current ?? Math.round(el.scrollLeft / el.clientWidth);
    const to = (from + dir + count) % count;
    halt();
    if (prefersReducedMotion()) return void (el.scrollLeft = to * el.clientWidth);
    target.current = to;
    // прилипание на время движения выключено, иначе оно дёргает ленту
    el.style.scrollSnapType = "none";
    gsap.to(el, { scrollLeft: to * el.clientWidth, ...SLIDE, onComplete: halt });
  };

  return (
    <div className="relative overflow-hidden rounded-card" onTouchStart={(e) => !(e.target as Element).closest("button") && halt()}>
      <ul ref={track} aria-label={label} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain">
        {Children.map(children, (slide) => (
          <li className="w-full shrink-0 snap-start">{slide}</li>
        ))}
      </ul>
      {count > 1 && <SlideArrows onPrev={move(-1)} onNext={move(1)} low={lowArrows} />}
    </div>
  );
}
