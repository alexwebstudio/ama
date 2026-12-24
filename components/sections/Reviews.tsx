"use client";

import { useRef } from "react";
import { site, type Review } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { BlurIn } from "@/components/motion/BlurIn";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { OnlyMobile, OnlyDesktop } from "@/components/ui/Only";

const SPEED = 40; // px/с

function Stars({ n }: { n: number }) {
  return (
    <span className="flex gap-0.5 text-accent" role="img" aria-label={site.ui.starsLabel(n)}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" opacity={i < n ? 1 : 0.25}>
          <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
        </svg>
      ))}
    </span>
  );
}

function Card({ r, hidden }: { r: Review; hidden?: boolean }) {
  return (
    <figure
      aria-hidden={hidden || undefined}
      className="flex h-[260px] w-[380px] shrink-0 flex-col rounded-card bg-surface p-card"
    >
      <Stars n={r.rating} />
      <blockquote className="t-body clamp-5 mt-4">{r.text}</blockquote>
      <figcaption className="mt-auto pt-4">
        <div aria-hidden="true" className="mb-4 h-px w-12 bg-line" />
        <div className="t-label">{r.name}</div>
      </figcaption>
    </figure>
  );
}

/** Отзыв на мобайле: карточка по центру, высота по тексту. */
function MobileCard({ r }: { r: Review }) {
  return (
    <figure className="flex flex-col items-center rounded-card bg-surface p-card text-center">
      <Stars n={r.rating} />
      <blockquote className="t-body mt-4">{r.text}</blockquote>
      <figcaption className="mt-5">
        <div aria-hidden="true" className="mx-auto mb-4 h-px w-12 bg-line" />
        <div className="t-label">{r.name}</div>
      </figcaption>
    </figure>
  );
}

/**
 * Отзывы. Десктоп (с 768px): бесконечная лента - список продублирован, translateX 0 → −50%, ~40px/с.
 * Мобайл: 3 отзыва столбиком, без прокрутки. Рейтинг и внешние ссылки на отзывы убраны по просьбе заказчика (итерация 7).
 */
export function Reviews({ className = "section overflow-x-clip" }: { className?: string }) {
  const { reviewsSection, reviews } = site;
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const tween = useRef<gsap.core.Tween | null>(null);

  useGSAP(
    () => {
      const track = trackRef.current;
      const vp = viewportRef.current;
      if (!track || !vp || !window.matchMedia("(min-width: 768px)").matches) return;
      if (prefersReducedMotion()) {
        vp.classList.add("overflow-x-auto");
        return;
      }
      const build = () => {
        tween.current?.kill();
        gsap.set(track, { xPercent: 0 });
        const half = track.scrollWidth / 2;
        tween.current = gsap.to(track, { xPercent: -50, duration: half / SPEED, ease: "none", repeat: -1 });
      };
      build();
      let w = window.innerWidth;
      const onResize = () => {
        if (Math.abs(window.innerWidth - w) < 2) return;
        w = window.innerWidth;
        build();
      };
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    },
    { scope: viewportRef },
  );

  const pause = () => tween.current && gsap.to(tween.current, { timeScale: 0, duration: 0.4, overwrite: true });
  const play = () => tween.current && gsap.to(tween.current, { timeScale: 1, duration: 0.4, overwrite: true });

  return (
    <section id="reviews" className={className}>
      <div className="container-x">
        <Heading text={reviewsSection.title} className="t-h2" />
        {/* мобайл: 3 карточки; десктоп - лента. В DOM остаётся только своя версия */}
        <OnlyMobile>
          <BlurIn as="ul" childSelector="li" stagger={0.12} className="after-h2 flex flex-col gap-card md:hidden">
            {reviews.slice(0, 3).map((r, i) => (
              <li key={i}>
                <MobileCard r={r} />
              </li>
            ))}
          </BlurIn>
        </OnlyMobile>
      </div>

      <OnlyDesktop>
      {/* full-bleed лента с растворяющимися краями */}
      <div
        ref={viewportRef}
        className="after-h2 no-scrollbar hidden [--fade-a:6%] [--fade-b:94%] md:block md:[--fade-a:12%] md:[--fade-b:88%]"
        style={{
          WebkitMaskImage: "linear-gradient(90deg, transparent 0, black var(--fade-a), black var(--fade-b), transparent 100%)",
          maskImage: "linear-gradient(90deg, transparent 0, black var(--fade-a), black var(--fade-b), transparent 100%)",
        }}
        onMouseEnter={pause}
        onMouseLeave={play}
        onTouchStart={pause}
        onTouchEnd={play}
        onTouchCancel={play}
        onFocus={pause}
        onBlur={play}
      >
        <div ref={trackRef} className="gap-card flex w-max pr-4 md:will-change-transform">
          {reviews.map((r, i) => (
            <Card key={i} r={r} />
          ))}
          {reviews.map((r, i) => (
            <Card key={`dup-${i}`} r={r} hidden />
          ))}
        </div>
      </div>
      </OnlyDesktop>

    </section>
  );
}
