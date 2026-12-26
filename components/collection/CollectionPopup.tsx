"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { isRealPhoto, site, type Look } from "@/content/site";
import { formatTenge, pad2 } from "@/lib/format";
import { prefersReducedMotion } from "@/lib/gsap";
import { Button } from "@/components/ui/Button";
import { POPUP_BAR } from "@/components/ui/PopupShell";
import { PopupOverlay } from "@/components/ui/PopupOverlay";
import { SlideArrows } from "@/components/ui/SlideArrows";
import { useProgramPopup } from "@/components/programs/ProgramPopupProvider";

const c = site.collection;
const looks: Look[] = c.looks;
const count = looks.length;

/** смена образа: прежний быстро гаснет, новый проявляется; одинаково у фото, текста и цены */
const fade = (on: boolean) =>
  `transition-[opacity,visibility] motion-reduce:transition-none ${on ? "opacity-100 delay-100 duration-400" : "invisible opacity-0 duration-200"}`;

/** ссылка в WhatsApp с готовым текстом про этот образ */
const chatUrl = (look: Look) => `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(c.message(look.title).replace(/\u00A0/g, " "))}`;

/** Свойство всех образов в одной клетке сетки, видно текущее: высота - по самому длинному, при листании ничего не прыгает. */
function Stack({ cur, className = "", children }: { cur: number; className?: string; children: (look: Look) => ReactNode }) {
  return (
    <div className={`grid ${className}`}>
      {looks.map((look, i) => (
        <div key={i} aria-hidden={i !== cur || undefined} className={`min-w-0 [grid-area:1/1] ${fade(i === cur)}`}>
          {children(look)}
        </div>
      ))}
    </div>
  );
}

/** Миниатюры всех образов в ряд; ряд листается вбок и сам подъезжает к текущему. Фото ещё нет - номер образа. */
function Thumbs({ cur, active, onPick }: { cur: number; active: boolean; onPick: (i: number) => void }) {
  const row = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = row.current;
    const item = el?.children[cur] as HTMLElement | undefined;
    if (!active || !el || !item) return;
    el.scrollTo({ left: item.offsetLeft - (el.clientWidth - item.offsetWidth) / 2, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [active, cur]);
  return (
    <ul ref={row} data-look-thumbs="" aria-label={c.thumbsLabel} className="no-scrollbar relative flex gap-2 overflow-x-auto overscroll-x-contain">
      {looks.map((look, i) => (
        <li key={i} className="shrink-0">
          <button
            type="button"
            aria-label={look.title}
            aria-current={i === cur || undefined}
            onClick={() => onPick(i)}
            className="relative flex aspect-[3/4] w-14 items-center justify-center overflow-hidden rounded-[10px] bg-surface-2 md:w-16"
          >
            {isRealPhoto(look.image) ? (
              <Image src={look.image} alt="" fill sizes="64px" className="content-img object-cover object-top" />
            ) : (
              <span aria-hidden="true" className="t-num text-ink-soft">
                {pad2(i + 1)}
              </span>
            )}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 rounded-[10px] border-2 border-accent transition-opacity duration-300 ${i === cur ? "opacity-100" : "opacity-0"}`}
            />
          </button>
        </li>
      ))}
    </ul>
  );
}

/**
 * Попап «Наша коллекция»: та же оболочка, что у показов, но листаются образы - вместе с фото меняются название, описание, цена
 * и ссылка в WhatsApp. Образы - site.collection.looks, число любое. Фото грузятся по мере листания: текущее и два соседних.
 */
export function CollectionPopup() {
  const { openId } = useProgramPopup();
  const active = openId === c.id;
  const [cur, setCur] = useState(0);
  // какие фото уже нужны: до открытия - ни одного
  const [ready, setReady] = useState<ReadonlySet<number>>(new Set());
  const show = useCallback((to: number) => {
    const i = (to + count) % count;
    setCur(i);
    setReady((s) => new Set([...s, i, (i + 1) % count, (i - 1 + count) % count]));
  }, []);

  // открыли заново - с первого образа
  const [wasActive, setWasActive] = useState(false);
  if (active !== wasActive) {
    setWasActive(active);
    if (active) show(0);
  }

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      show(cur + (e.key === "ArrowRight" ? 1 : -1));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, cur, show]);

  const touch = useRef<{ x: number; y: number } | null>(null);
  const many = count > 1;

  const body = (
    <div
      // pan-y: горизонтальный жест листает образы, а не возвращает браузер на прошлую страницу (Android); zoom двумя пальцами работает
      className="min-h-full touch-pan-y touch-pinch-zoom md:grid md:h-full md:grid-cols-2"
      // свайп по фото и тексту; ряд миниатюр листается сам
      onTouchStart={(e) => {
        const own = (e.target as Element).closest("[data-look-thumbs]");
        touch.current = own || e.touches.length > 1 ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        const from = touch.current;
        touch.current = null;
        if (!from || !many) return;
        const dx = e.changedTouches[0].clientX - from.x;
        const dy = e.changedTouches[0].clientY - from.y;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) show(cur + (dx < 0 ? 1 : -1));
      }}
    >
      <h2 id={`popup-${c.id}`} className="sr-only">
        {c.title}
      </h2>
      {/* одежда целиком: фото вписано в рамку, а не обрезано по ней */}
      <div className="relative h-[52svh] bg-surface md:h-full">
        {looks.map(
          (look, i) =>
            ready.has(i) && (
              <div key={i} aria-hidden={i !== cur || undefined} className={`absolute inset-0 ${fade(i === cur)}`}>
                <Image src={look.image} alt={look.title} fill loading="eager" sizes="(min-width: 768px) 540px, 100vw" className="content-img object-contain" />
              </div>
            ),
        )}
        {many && <SlideArrows onPrev={() => show(cur - 1)} onNext={() => show(cur + 1)} />}
        <p aria-live="polite" data-look-count="" className="glass t-label absolute right-3 bottom-3 z-10 rounded-full px-4 py-2 text-ink md:right-4 md:bottom-4">
          {cur + 1} / {count}
        </p>
      </div>
      <div className="m-center px-5 pt-6 pb-6 md:flex md:min-h-0 md:flex-col md:px-10 md:pt-20 md:pb-8">
        <div className="no-scrollbar md:min-h-0 md:flex-1 md:overflow-y-auto">
          <Stack cur={cur}>
            {(look) => (
              <>
                <h3 className="t-h2 break-words" style={{ fontSize: "min(var(--fs-h2), 44px)" }}>
                  {look.title}
                </h3>
                <p className="t-body mt-3 md:mt-5">{look.text}</p>
              </>
            )}
          </Stack>
        </div>
        {many && (
          <div className="mt-6 shrink-0">
            <Thumbs cur={cur} active={active} onPick={show} />
          </div>
        )}
      </div>
    </div>
  );

  /** Панель внизу: слева цена образа, справа WhatsApp */
  const bar = (
    <div className={`flex shrink-0 touch-pan-y items-center justify-between gap-3 md:border-t md:border-line md:bg-bg md:px-10 md:py-4 ${POPUP_BAR}`}>
      <Stack cur={cur} className="min-w-0 items-center">
        {(look) =>
          look.price ? (
            <span className="t-price whitespace-nowrap max-md:!text-[length:min(var(--fs-h3),5.6vw)]">{formatTenge(look.price)}</span>
          ) : (
            <span className="t-body block leading-tight">{c.noPrice}</span>
          )
        }
      </Stack>
      <Button variant="gold" href={chatUrl(looks[cur])} className="look-cta shrink-0">
        {c.cta}
      </Button>
    </div>
  );

  return (
    <PopupOverlay
      kind="collection"
      items={[{ id: c.id, labelledBy: `popup-${c.id}`, panelClass: "md:!h-[760px]", bar, body: () => body }]}
    />
  );
}
