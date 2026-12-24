"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { gsap, prefersReducedMotion, SLIDE } from "@/lib/gsap";
import { SlideArrows } from "@/components/ui/SlideArrows";
import { GalleryVideo } from "./ProgramVideo";

const t = site.programsPage;
const AUTOPLAY = 2000;

/**
 * Галерея попапа: нативная прокрутка с прилипанием (свайп), стрелки, точки. Мобайл - одно фото, с 768px - три в ряд.
 * Листается сама каждые 2 с по кругу, движение плавное (SLIDE). Человек полистал сам (стрелка, точка, свайп) - больше не листается,
 * курсор над фото - пауза. Снизу фото уходят в фон попапа.
 *
 * С роликами (video): играет один, закончился - сам включается следующий, по кругу. Стрелки, точки и свайп переключают ролик.
 * Ролики на всю рамку, снизу уходят в фон попапа так же, как фото.
 */
export type GalleryItem = { src: string; alt: string; position?: string; /** ролик; src - его заставка */ video?: string };

export function PopupGallery({ title, items, active }: { /** подпись ленты для экранных дикторов */ title: string; items: GalleryItem[]; active: boolean }) {
  const track = useRef<HTMLUListElement>(null);
  const stopped = useRef(false);
  const paused = useRef(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  // к какому фото едем сейчас; null - стоим
  const target = useRef<number | null>(null);
  // first - первое видимое фото, visible - сколько фото видно сразу
  const [pos, setPos] = useState({ first: 0, visible: 1 });
  const many = items.length > 1;
  const hasVideo = items.some((x) => x.video);
  // галерея с роликами: какой ролик или фото сейчас идёт (на десктопе видно три сразу)
  const [cur, setCur] = useState(0);

  const measure = useCallback(() => {
    const el = track.current;
    const step = (el?.firstElementChild as HTMLElement | null)?.getBoundingClientRect().width;
    if (!el || !step) return null;
    const visible = Math.max(1, Math.round(el.clientWidth / step));
    return { el, step, visible, first: Math.round(el.scrollLeft / step), last: items.length - visible };
  }, [items.length]);

  const update = useCallback(() => {
    const m = measure();
    if (!m) return;
    setPos((s) => (s.first === m.first && s.visible === m.visible ? s : { first: m.first, visible: m.visible }));
    // полистали пальцем: идёт то, что теперь на экране
    if (target.current === null) setCur((c) => (c >= m.first && c < m.first + m.visible ? c : m.first));
  }, [measure]);

  /** остановить перелистывание: свайп перехватывает ленту в любой момент */
  const halt = useCallback(() => {
    const el = track.current;
    if (!el) return;
    gsap.killTweensOf(el);
    el.style.scrollSnapType = "";
    target.current = null;
  }, []);

  const goTo = useCallback(
    (i: number) => {
      const m = measure();
      if (!m) return;
      const to = Math.min(i, m.last);
      const left = to * m.step;
      halt();
      if (prefersReducedMotion()) return void (m.el.scrollLeft = left);
      target.current = to;
      // прилипание на время движения выключено, иначе оно дёргает ленту
      m.el.style.scrollSnapType = "none";
      // возврат с последнего фото на первое - длиннее, путь больше
      const far = Math.abs(to - m.first) > 2;
      gsap.to(m.el, { scrollLeft: left, ...SLIDE, ...(far ? { duration: 1.2 } : {}), onComplete: halt });
    },
    [halt, measure],
  );

  /** на шаг вперёд или назад, по кругу */
  const move = useCallback(
    (dir: 1 | -1) => {
      const m = measure();
      if (!m) return;
      const next = (target.current ?? m.first) + dir;
      goTo(next < 0 ? m.last : next > m.last ? 0 : next);
    },
    [goTo, measure],
  );

  /** галерея с роликами: включить i-й и подвинуть ленту к нему */
  const select = useCallback(
    (i: number) => {
      setCur(i);
      goTo(i);
    },
    [goTo],
  );

  /** следующий или предыдущий по кругу; фото в конце ленты уже видны все сразу, на них не задерживаемся */
  const step = useCallback(
    (dir: 1 | -1) => {
      const last = measure()?.last ?? 0;
      const end = items.at(-1)?.video ? items.length - 1 : last;
      select(dir > 0 ? (cur < end ? cur + 1 : 0) : cur > 0 ? Math.min(cur, end + 1) - 1 : end);
    },
    [cur, items, measure, select],
  );

  const byHand = (fn: () => void) => () => {
    stopped.current = true;
    fn();
  };

  useEffect(() => {
    if (!active) return;
    stopped.current = false;
    paused.current = false;
    track.current?.scrollTo({ left: 0 });
    setCur(0);
    update();
    window.addEventListener("resize", update);
    const timer = many && !hasVideo && !prefersReducedMotion() ? window.setInterval(() => !stopped.current && !paused.current && !document.hidden && move(1), AUTOPLAY) : 0;
    return () => {
      halt();
      window.clearInterval(timer);
      window.removeEventListener("resize", update);
    };
  }, [active, halt, hasVideo, many, move, update]);

  // фото среди роликов: стоит 2 с, как в обычной галерее (ролик переключает себя сам, когда закончится)
  const onPhoto = hasVideo && !items[cur]?.video;
  useEffect(() => {
    if (!active || !onPhoto || prefersReducedMotion()) return;
    const timer = window.setInterval(() => !stopped.current && !paused.current && !document.hidden && step(1), AUTOPLAY);
    return () => window.clearInterval(timer);
  }, [active, onPhoto, step]);

  const go = hasVideo ? step : move;
  return (
    <div
      className="relative"
      // только настоящее движение мыши: попап может открыться прямо под неподвижным курсором
      onMouseMove={(e) => {
        if (e.movementX || e.movementY) paused.current = true;
      }}
      onMouseLeave={() => (paused.current = false)}
      onTouchStart={(e) => {
        paused.current = true;
        if (!(e.target as Element).closest("button")) halt();
        touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchMove={(e) => {
        if (!touch.current) return;
        const dx = Math.abs(e.touches[0].clientX - touch.current.x);
        if (dx > 8 && dx > Math.abs(e.touches[0].clientY - touch.current.y)) stopped.current = true;
      }}
      onTouchEnd={() => (paused.current = false)}
      onTouchCancel={() => (paused.current = false)}
      onWheel={(e) => {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          stopped.current = true;
          halt();
        }
      }}
    >
      <ul ref={track} data-popup-track="" onScroll={update} aria-label={title} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain">
        {items.map((g, i) => (
          <li key={`${i}-${g.src}`} className={`relative shrink-0 snap-start md:h-[480px] ${hasVideo ? "h-[60svh]" : "h-[40svh]"} bg-surface ${many ? "w-full md:w-1/3" : "w-full"}`} onClick={g.video && i !== cur ? byHand(() => select(i)) : undefined}>
            <Image
              src={g.src}
              alt={g.alt}
              fill
              sizes={many ? "(min-width: 768px) 360px, 100vw" : "(min-width: 768px) 1080px, 100vw"}
              className="content-img object-cover"
              style={{ objectPosition: g.position }}
            />
            {g.video && <GalleryVideo src={g.video} position={g.position} label={g.alt} active={active} current={i === cur} next={i === cur + 1} onEnded={() => step(1)} />}
          </li>
        ))}
      </ul>
      {/* у видео рамка на мобайле выше, а затемнение той же высоты, что на фото (половина от 40svh) */}
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 -bottom-px ${hasVideo ? "h-[20svh] md:h-1/2" : "h-1/2"}`} style={{ background: "linear-gradient(180deg, transparent, var(--bg))" }} />
      {many && (
        <>
          <SlideArrows onPrev={byHand(() => go(-1))} onNext={byHand(() => go(1))} />
          <div className="absolute inset-x-0 bottom-14 flex justify-center md:right-10 md:bottom-4 md:left-auto">
            {items.map((g, i) => {
              const on = hasVideo ? i === cur : i >= pos.first && i < pos.first + pos.visible;
              return (
                <button key={`${i}-${g.src}`} type="button" aria-label={(g.video ? t.openVideo : t.openPhoto)(i + 1, items.length)} aria-current={on || undefined} onClick={byHand(() => (hasVideo ? select : goTo)(i))} className="flex h-6 w-4 items-center justify-center">
                  <span className={`size-1.5 rounded-full transition-colors duration-300 ${on ? "bg-accent" : "bg-[rgba(237,232,223,.4)]"}`} />
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
