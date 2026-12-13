"use client";

import { Arrow } from "@/components/ui/Arrow";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { site, hasPhoto, type GalleryItem } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { BlurIn } from "@/components/motion/BlurIn";
import { useLenis } from "@/components/motion/SmoothScroll";
import { gsap, prefersReducedMotion, SLIDE, useGSAP } from "@/lib/gsap";

/** Полноэкранный просмотр: стрелки, Esc, свайп; фото плавно сдвигаются (SLIDE); прокрутка страницы на это время остановлена. */
function Lightbox({ items, index, onIndex, onClose }: { items: GalleryItem[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const lenis = useLenis();
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const total = items.length;
  // фото, которое уезжает, и направление
  const [leaving, setLeaving] = useState<{ i: number; dir: 1 | -1 } | null>(null);
  const step = useCallback(
    (dir: 1 | -1) => {
      if (total < 2) return;
      if (!prefersReducedMotion()) setLeaving({ i: index, dir });
      onIndex((index + dir + total) % total);
    },
    [index, total, onIndex],
  );
  const prev = useCallback(() => step(-1), [step]);
  const next = useCallback(() => step(1), [step]);
  // соседние фото уже загружены, чтобы при листании не въезжала пустота
  const mounted = [...new Set([index, (index + 1) % total, (index - 1 + total) % total, ...(leaving ? [leaving.i] : [])])];

  useGSAP(
    () => {
      const slide = (i: number) => ref.current?.querySelector(`[data-slide="${i}"]`) ?? null;
      const cur = slide(index);
      if (!cur) return;
      gsap.killTweensOf("[data-slide]");
      if (!leaving) return void gsap.set(cur, { xPercent: 0 });
      gsap.fromTo(cur, { xPercent: 100 * leaving.dir }, { xPercent: 0, ...SLIDE, onComplete: () => setLeaving(null) });
      gsap.to(slide(leaving.i), { xPercent: -100 * leaving.dir, ...SLIDE });
    },
    { dependencies: [index, leaving], scope: ref },
  );

  useEffect(() => {
    lenis?.stop();
    const html = document.documentElement;
    html.style.overflow = "hidden";
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    if (ref.current && !prefersReducedMotion()) gsap.fromTo(ref.current, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    return () => {
      html.style.overflow = "";
      lenis?.start();
      before?.focus?.({ preventScroll: true });
    };
  }, [lenis]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "Tab" && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>("button");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, prev, next]);

  const arrowCls =
    "glass absolute top-1/2 z-10 hidden size-14 -translate-y-1/2 items-center justify-center rounded-full t-lead text-ink gold-fill [transition:var(--btn-transition)] md:flex";

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={site.achievementsPage.galleryTitle}
      className="fixed inset-0 z-[100] flex items-center justify-center"
      style={{ background: "var(--overlay)", backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) (dx > 0 ? prev : next)();
      }}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {mounted.map((i) => (
          <div
            key={i}
            data-slide={i}
            aria-hidden={i !== index || undefined}
            className={`absolute inset-0 flex items-center justify-center ${i === index || i === leaving?.i ? "" : "invisible"}`}
          >
            <div className="flex h-[calc(100svh-140px)] w-[calc(100vw-32px)] items-center justify-center md:w-[calc(100vw-200px)]">
              {/* размер по самому фото, чтобы скругление было у снимка, а не у пустой рамки */}
              <Image
                src={items[i].src}
                alt={items[i].alt}
                width={1600}
                height={2000}
                sizes="100vw"
                loading="eager"
                className="h-auto max-h-full w-auto max-w-full rounded-card object-contain"
              />
            </div>
          </div>
        ))}
      </div>

      <button ref={closeRef} type="button" onClick={onClose} className="t-label hit absolute top-5 right-5 text-ink md:top-8 md:right-8">
        {site.ui.closeGallery}
      </button>
      <button type="button" onClick={prev} aria-label={site.ui.prev} className={`${arrowCls} left-6`}>
        <Arrow dir="left" size={18} />
      </button>
      <button type="button" onClick={next} aria-label={site.ui.next} className={`${arrowCls} right-6`}>
        <Arrow dir="right" size={18} />
      </button>
      <div className="font-num t-small absolute bottom-6 left-1/2 -translate-x-1/2 text-ink-soft" aria-live="polite">
        {site.ui.photoOf(index + 1, total)}
      </div>
    </div>
  );
}

/** Фотогалерея: ровная сетка 3 колонки (мобайл 2), все фото 4:5, 12 штук - последний ряд полный. По клику - лайтбокс. */
export function Gallery() {
  const g = site.achievementsPage;
  // заглушки «Здесь будет фото» не показываем
  const items = g.gallery.filter((x) => hasPhoto(x.src));
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  return (
    <section className="section">
      <div className="container-x">
        <Heading text={g.galleryTitle} className="t-h2" />
        <BlurIn childSelector="[data-gallery-item]" className={`after-h2 grid gap-card ${items.length === 1 ? "mx-auto max-w-[480px] grid-cols-1 md:mx-0" : "grid-cols-2 lg:grid-cols-3"}`}>
          {items.map((item, i) => (
            <button
              key={`${item.src}-${i}`}
              type="button"
              data-gallery-item=""
              onClick={() => setOpen(i)}
              aria-label={site.ui.openPhoto(i + 1)}
              className="photo-card block aspect-[4/5] w-full bg-surface"
            >
              <span className="photo-card__zoom">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(min-width: 1024px) 33vw, 50vw"
                  data-blur-scale=""
                  className="content-img object-cover"
                />
              </span>
            </button>
          ))}
        </BlurIn>
      </div>
      {open !== null && <Lightbox items={items} index={open} onIndex={setOpen} onClose={close} />}
    </section>
  );
}
