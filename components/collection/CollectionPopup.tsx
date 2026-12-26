"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { isRealPhoto, site, type Look, type LookTab } from "@/content/site";
import { useAccordion } from "@/lib/accordion";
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
const TABS = Object.keys(c.tabs) as LookTab[];

/** смена образа: прежний быстро гаснет, новый проявляется; одинаково у фото, текста и цены */
const fade = (on: boolean) =>
  `transition-[opacity,visibility] motion-reduce:transition-none ${on ? "opacity-100 delay-100 duration-400" : "invisible opacity-0 duration-200"}`;

/** ссылка в WhatsApp с готовым текстом: свой текст образа или общий с его названием */
const chatUrl = (look: Look) => `https://wa.me/${c.whatsapp}?text=${encodeURIComponent((look.message.trim() || c.message(look.title)).replace(/\u00A0/g, " "))}`;

/** Миниатюры всех образов в ряд; ряд листается вбок и сам подъезжает к текущему. Фото ещё нет - номер образа. */
function Thumbs({ cur, active, onPick }: { cur: number; active: boolean; onPick: (i: number) => void }) {
  const row = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = row.current;
    const item = el?.children[cur] as HTMLElement | undefined;
    if (!active || !el || !item) return;
    // образов мало и ряду некуда листаться: жест вбок не должен уводить браузер на прошлую страницу
    el.style.touchAction = el.scrollWidth > el.clientWidth ? "" : "pan-y";
    el.scrollTo({ left: item.offsetLeft - (el.clientWidth - item.offsetWidth) / 2, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [active, cur]);
  return (
    <ul ref={row} data-look-thumbs="" aria-label={c.thumbsLabel} className="no-scrollbar relative flex min-w-0 flex-1 gap-2 overflow-x-auto overscroll-x-contain">
      {looks.map((look, i) => (
        <li key={i} className="shrink-0">
          <button
            type="button"
            aria-label={look.title}
            aria-current={i === cur || undefined}
            onClick={() => onPick(i)}
            className="relative flex aspect-[3/4] w-12 items-center justify-center overflow-hidden rounded-[10px] bg-surface-2 md:w-14"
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

/** Вкладка с подробностями: раскрывается так же, как «Частые вопросы». */
function Tab({ id, title, text, open, onToggle }: { id: string; title: string; text: string; open: boolean; onToggle: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLParagraphElement>(null);
  useAccordion(open, panelRef, innerRef);
  // раскрылась у нижнего края - подкрутить, чтобы текст не остался под панелью с кнопкой
  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => panelRef.current?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" }), 820);
    return () => window.clearTimeout(id);
  }, [open]);
  return (
    <li className="border-b border-line text-left">
      <button type="button" id={`${id}-btn`} aria-expanded={open} aria-controls={`${id}-panel`} onClick={onToggle} className="flex min-h-[60px] w-full items-center justify-between gap-4 py-3 text-left">
        <span className="t-h3">{title}</span>
        <span
          aria-hidden="true"
          className="t-h3 shrink-0 leading-none"
          style={{ transform: `rotate(${open ? 45 : 0}deg)`, transition: "transform .8s cubic-bezier(.45,0,.55,1)" }}
        >
          +
        </span>
      </button>
      <div ref={panelRef} id={`${id}-panel`} role="region" aria-labelledby={`${id}-btn`} className="overflow-hidden" style={{ height: 0 }} inert={!open}>
        <p ref={innerRef} className="t-body !mx-0 pr-8 pb-5 !text-left text-ink-soft" style={{ opacity: 0 }}>
          {text}
        </p>
      </div>
    </li>
  );
}

/**
 * Попап «Наша коллекция»: та же оболочка, что у показов, но листаются образы - вместе с фото меняются название, описание,
 * вкладки, цена и текст для WhatsApp. Образы - site.collection.looks, число любое.
 * Мобайл: фото → галерея со счётчиком → название → описание → вкладки. С 768px слева фото и галерея, справа текст.
 * Фото грузятся по мере листания: текущее и два соседних.
 */
export function CollectionPopup() {
  const { openId } = useProgramPopup();
  const active = openId === c.id;
  const [cur, setCur] = useState(0);
  // открытая вкладка текущего образа (одна или ни одной)
  const [tab, setTab] = useState<LookTab | null>(null);
  // какие фото уже нужны: до открытия - ни одного
  const [ready, setReady] = useState<ReadonlySet<number>>(new Set());
  const root = useRef<HTMLDivElement>(null);
  const textCol = useRef<HTMLDivElement>(null);

  const show = useCallback((to: number) => {
    const i = (to + count) % count;
    setCur(i);
    setTab(null);
    setReady((s) => new Set([...s, i, (i + 1) % count, (i - 1 + count) % count]));
  }, []);

  // открыли заново - с первого образа
  const [wasActive, setWasActive] = useState(false);
  if (active !== wasActive) {
    setWasActive(active);
    if (active) show(0);
  }

  // новый образ - текст с начала (мобайл прокручивает весь попап, с 768px - колонка текста)
  useEffect(() => {
    root.current?.closest("[data-popup-scroll]")?.scrollTo({ top: 0 });
    textCol.current?.scrollTo({ top: 0 });
  }, [cur]);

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
    // pan-y: горизонтальный жест не возвращает браузер на прошлую страницу (Android); zoom двумя пальцами работает
    <div ref={root} className="min-h-full touch-pan-y touch-pinch-zoom md:grid md:h-full md:grid-cols-2">
      <h2 id={`popup-${c.id}`} className="sr-only">
        {c.title}
      </h2>
      <div className="bg-surface md:flex md:min-h-0 md:flex-col">
        {/* одежда целиком: фото вписано в рамку, а не обрезано по ней */}
        <div
          data-look-photo=""
          className="relative h-[52svh] md:h-auto md:min-h-0 md:flex-1"
          onTouchStart={(e) => (touch.current = e.touches.length > 1 ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY })}
          onTouchEnd={(e) => {
            const from = touch.current;
            touch.current = null;
            if (!from || !many) return;
            const dx = e.changedTouches[0].clientX - from.x;
            const dy = e.changedTouches[0].clientY - from.y;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) show(cur + (dx < 0 ? 1 : -1));
          }}
        >
          {looks.map(
            (look, i) =>
              ready.has(i) && (
                <div key={i} aria-hidden={i !== cur || undefined} className={`absolute inset-0 ${fade(i === cur)}`}>
                  <Image src={look.image} alt={look.title} fill loading="eager" sizes="(min-width: 768px) 540px, 100vw" className="content-img object-contain" />
                </div>
              ),
          )}
          {many && <SlideArrows onPrev={() => show(cur - 1)} onNext={() => show(cur + 1)} prev={c.prev} next={c.next} />}
        </div>
        {many && (
          <div className="flex shrink-0 items-center gap-4 border-t border-line px-5 py-3 md:px-4">
            <Thumbs cur={cur} active={active} onPick={show} />
            <p aria-live="polite" data-look-count="" className="t-label shrink-0 whitespace-nowrap text-ink-soft">
              {cur + 1} / {count}
            </p>
          </div>
        )}
      </div>
      <div ref={textCol} className="m-center no-scrollbar relative overflow-hidden px-5 pt-6 pb-6 md:min-h-0 md:overflow-y-auto md:overscroll-contain md:px-10 md:pt-20 md:pb-8">
        {/* тексты всех образов в HTML; высоту даёт только текущий, остальные лежат поверх невидимыми */}
        <div className="relative overflow-hidden">
          {looks.map((look, i) => {
            const on = i === cur;
            const tabs = TABS.filter((k) => look[k].trim());
            return (
              <div key={i} data-look={i + 1} aria-hidden={!on || undefined} className={`${on ? "" : "absolute inset-x-0 top-0"} ${fade(on)}`}>
                <h3 className="t-h2 break-words" style={{ fontSize: "min(var(--fs-h2), 44px)" }}>
                  {look.title}
                </h3>
                <p className="t-body mt-3 md:mt-5">{look.text}</p>
                {tabs.length > 0 && (
                  <ul className="mt-5 border-t border-line [overflow-anchor:none] md:mt-7">
                    {tabs.map((k) => (
                      <Tab key={k} id={`look-${i + 1}-${k}`} title={c.tabs[k]} text={look[k]} open={on && tab === k} onToggle={() => setTab(tab === k ? null : k)} />
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  /** Панель внизу: слева цена образа, справа WhatsApp */
  const bar = (
    <div className={`flex shrink-0 touch-pan-y items-center justify-between gap-3 md:border-t md:border-line md:bg-bg md:px-10 md:py-4 ${POPUP_BAR}`}>
      <div data-look-price="" className="grid min-w-0 items-center">
        {looks.map((look, i) => (
          <div key={i} aria-hidden={i !== cur || undefined} className={`min-w-0 [grid-area:1/1] ${fade(i === cur)}`}>
            {look.price ? (
              <span className="t-price whitespace-nowrap max-md:!text-[length:min(var(--fs-h3),5.6vw)]">{formatTenge(look.price)}</span>
            ) : (
              <span className="t-body block leading-tight">{c.noPrice}</span>
            )}
          </div>
        ))}
      </div>
      <Button variant="gold" href={chatUrl(looks[cur])} className="look-cta shrink-0">
        {c.cta}
      </Button>
    </div>
  );

  return (
    <PopupOverlay
      kind="collection"
      items={[{ id: c.id, labelledBy: `popup-${c.id}`, panelClass: "md:!h-[840px]", bar, body: () => body }]}
    />
  );
}
