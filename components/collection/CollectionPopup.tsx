"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { isRealPhoto, site, type Look, type LookTab } from "@/content/site";
import { useAccordion } from "@/lib/accordion";
import { formatTenge, pad2 } from "@/lib/format";
import { gsap, prefersReducedMotion, SLIDE } from "@/lib/gsap";
import { Button } from "@/components/ui/Button";
import { POPUP_BAR } from "@/components/ui/PopupShell";
import { PopupOverlay } from "@/components/ui/PopupOverlay";
import { SlideArrows } from "@/components/ui/SlideArrows";
import { useProgramPopup } from "@/components/programs/ProgramPopupProvider";

const c = site.collection;
const TABS = Object.keys(c.tabs) as LookTab[];
/** отпустили палец: фото доезжает сразу, без разгона */
const RELEASE = { duration: 0.45, ease: "power2.out" } as const;

/** смена образа: прежний текст быстро гаснет, новый проявляется; цена - так же */
const fade = (on: boolean) =>
  `transition-[opacity,visibility] motion-reduce:transition-none ${on ? "opacity-100 delay-100 duration-400" : "invisible opacity-0 duration-200"}`;

/** ссылка в WhatsApp с готовым текстом: свой текст образа или общий с его названием */
const chatUrl = (look: Look) => `https://wa.me/${c.whatsapp}?text=${encodeURIComponent((look.message.trim() || c.message(look.title)).replace(/\u00A0/g, " "))}`;

/** Миниатюры всех образов в ряд; ряд листается вбок и сам подъезжает к текущему. Фото ещё нет - номер образа. cur: -1 - логотип, его в ряду нет. */
function Thumbs({ looks, cur, active, onPick }: { looks: Look[]; cur: number; active: boolean; onPick: (i: number) => void }) {
  const row = useRef<HTMLUListElement>(null);
  // у края ряда дальше листать некуда: жест в эту сторону не должен уводить браузер на прошлую страницу (Android)
  const edges = (el: HTMLElement) => {
    const start = el.scrollLeft < 2;
    const end = el.scrollLeft > el.scrollWidth - el.clientWidth - 2;
    el.style.touchAction = start && end ? "pan-y" : start ? "pan-y pan-right" : end ? "pan-y pan-left" : "";
  };
  useEffect(() => {
    const el = row.current;
    const item = el?.children[Math.max(cur, 0)] as HTMLElement | undefined;
    if (!active || !el || !item) return;
    edges(el);
    el.scrollTo({ left: item.offsetLeft - (el.clientWidth - item.offsetWidth) / 2, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [active, cur]);
  return (
    <ul ref={row} data-look-thumbs="" onScroll={(e) => edges(e.currentTarget)} aria-label={c.thumbsLabel} className="no-scrollbar relative flex min-w-0 flex-1 gap-2 overflow-x-auto overscroll-x-contain">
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
 * Попап IQ Collection: та же оболочка, что у показов, но листаются образы - вместе с фото меняются название, описание,
 * вкладки, цена и текст для WhatsApp. Образы - site.collection.looks (отбор - lib/collection.ts), число любое, первый - логотип.
 * Мобайл: фото → галерея со счётчиком → название → описание → вкладки. С 768px слева фото и галерея, справа текст.
 * Логотип в галерею и счётчик не входит: первый образ - «1 / 10».
 * Фото идёт за пальцем; стрелки и клавиатура сдвигают его так же. Грузятся по мере листания: текущее и два соседних.
 */
export function CollectionPopup({ looks }: { looks: Look[] }) {
  const count = looks.length;
  const many = count > 1;
  const { openId } = useProgramPopup();
  const active = openId === c.id;
  // место на бесконечной ленте: 0 - первый образ, после последнего снова первый
  const [at, setAt] = useState(0);
  const indexOf = (k: number) => ((k % count) + count) % count;
  const cur = indexOf(at);
  // образы без логотипа: они в галерее и счётчике
  const shots = looks.filter((x) => !x.logo);
  const shift = count - shots.length;
  // нажали миниатюру не соседнего образа: уезжает то фото, что было на экране (key - его место на ленте), а не сосед нового
  const [leaving, setLeaving] = useState<{ key: number; place: number; index: number } | null>(null);
  // открытая вкладка текущего образа (одна или ни одной)
  const [tab, setTab] = useState<LookTab | null>(null);
  // фото появляются в разметке с первым открытием
  const [opened, setOpened] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const textCol = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  const move = useCallback(
    (dir: 1 | -1) => {
      if (!many) return;
      setAt((k) => k + dir);
      setTab(null);
      setLeaving(null);
    },
    [many],
  );

  const pick = (i: number) => {
    if (i === cur) return;
    const to = at + i - cur;
    setLeaving(Math.abs(i - cur) > 1 ? { key: at, place: i > cur ? to - 1 : to + 1, index: cur } : null);
    setAt(to);
    setTab(null);
  };

  // открыли заново - с первого образа
  const [wasActive, setWasActive] = useState(false);
  if (active !== wasActive) {
    setWasActive(active);
    if (active) {
      setAt(0);
      setTab(null);
      setLeaving(null);
      setOpened(true);
    }
  }

  /** лента едет к текущему образу; отстала больше чем на одно фото (быстрые нажатия) - догоняет сразу */
  const released = useRef(false);
  const settle = useCallback((k: number, instant = false) => {
    const how = released.current ? RELEASE : SLIDE;
    released.current = false;
    const el = track.current;
    if (!el) return;
    gsap.killTweensOf(el);
    if (instant || prefersReducedMotion()) return void gsap.set(el, { xPercent: -100 * k, x: 0 });
    const from = Number(gsap.getProperty(el, "xPercent")) + (Number(gsap.getProperty(el, "x")) / (el.clientWidth || 1)) * 100;
    gsap.set(el, { xPercent: gsap.utils.clamp(-100 * (k + 1), -100 * (k - 1), from), x: 0 });
    gsap.to(el, { xPercent: -100 * k, ...how, onComplete: () => setLeaving(null) });
  }, []);

  const wasOpen = useRef(false);
  useLayoutEffect(() => {
    if (active) settle(at, !wasOpen.current);
    wasOpen.current = active;
  }, [active, at, settle]);

  // новый образ - текст с начала (мобайл прокручивает весь попап, с 768px - колонка текста)
  useEffect(() => {
    root.current?.closest("[data-popup-scroll]")?.scrollTo({ top: 0 });
    textCol.current?.scrollTo({ top: 0 });
  }, [at]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      move(e.key === "ArrowRight" ? 1 : -1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, move]);

  /* ── фото за пальцем: base - где лента была в момент касания, x - последняя точка, v - скорость (px/мс) ── */
  const drag = useRef<{ x0: number; y0: number; base: number; x: number; t: number; v: number; on: boolean } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const el = track.current;
    if (!many || !el || (e.target as Element).closest("button")) return;
    if (e.touches.length > 1) return onTouchEnd(true);
    const { clientX: x, clientY: y } = e.touches[0];
    drag.current = { x0: x, y0: y, base: 0, x, t: e.timeStamp, v: 0, on: false };
  };
  const onTouchMove = (e: React.TouchEvent) => {
    const d = drag.current;
    const el = track.current;
    if (!d || !el) return;
    const { clientX: x, clientY: y } = e.touches[0];
    if (!d.on) {
      if (Math.abs(x - d.x0) < 6 || Math.abs(x - d.x0) < Math.abs(y - d.y0)) return;
      // взяли ленту: если она ещё ехала, продолжаем с того места, где она сейчас
      gsap.killTweensOf(el);
      setLeaving(null);
      d.on = true;
      d.base = ((Number(gsap.getProperty(el, "xPercent")) + 100 * at) / 100) * el.clientWidth + Number(gsap.getProperty(el, "x"));
      d.x0 = x;
    }
    const w = el.clientWidth;
    gsap.set(el, { xPercent: -100 * at, x: gsap.utils.clamp(-w, w, d.base + x - d.x0) });
    if (e.timeStamp > d.t) d.v = (x - d.x) / (e.timeStamp - d.t);
    d.x = x;
    d.t = e.timeStamp;
  };
  const onTouchEnd = (cancel = false, time = 0) => {
    const d = drag.current;
    const el = track.current;
    drag.current = null;
    if (!d?.on || !el) return;
    const shift = d.base + d.x - d.x0;
    const far = Math.abs(shift) > el.clientWidth * 0.2;
    // палец остановился перед тем, как его убрали, - это не рывок
    const fast = time - d.t < 80 && Math.abs(d.v) > 0.3 && d.v * shift > 0;
    released.current = true;
    if (!cancel && (far || fast)) move(shift < 0 ? 1 : -1);
    else settle(at);
  };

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
          className="relative h-[52svh] overflow-hidden md:h-auto md:min-h-0 md:flex-1"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={(e) => onTouchEnd(false, e.timeStamp)}
          onTouchCancel={() => onTouchEnd(true)}
        >
          <div ref={track} data-look-track="" className="absolute inset-0">
            {opened &&
              (many ? [at - 1, at, at + 1] : [at]).map((k) => {
                const out = leaving?.place === k ? leaving : null;
                const look = looks[out ? out.index : indexOf(k)];
                return (
                  <div key={out ? out.key : k} aria-hidden={k !== at || undefined} className="absolute inset-y-0 w-full" style={{ left: `${k * 100}%` }}>
                    {look.logo ? (
                      <span className="absolute inset-x-[14%] inset-y-[68px] md:inset-y-20">
                        <Image src={look.image} alt={look.title} fill unoptimized loading="eager" className="object-contain" />
                      </span>
                    ) : (
                      <Image src={look.image} alt={look.title} fill loading="eager" sizes="(min-width: 768px) 540px, 100vw" className="content-img object-contain" />
                    )}
                  </div>
                );
              })}
          </div>
          {many && <SlideArrows onPrev={() => move(-1)} onNext={() => move(1)} prev={c.prev} next={c.next} />}
        </div>
        <p aria-live="polite" className="sr-only">
          {looks[cur].title}
        </p>
        {many && (
          <div className="flex shrink-0 items-center gap-4 border-t border-line px-5 py-3 md:px-4">
            <Thumbs looks={shots} cur={cur - shift} active={active} onPick={(i) => pick(i + shift)} />
            {cur >= shift && (
              <p data-look-count="" className="t-label shrink-0 whitespace-nowrap text-ink-soft">
                {cur - shift + 1} / {shots.length}
              </p>
            )}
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
                <p className="t-body mt-3 md:mt-5">{look.logo && many ? `${look.text}. ${c.hint}` : look.text}</p>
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

  /** Панель внизу: слева цена образа, справа WhatsApp; у логотипа только WhatsApp (мобайл - во всю ширину) */
  const bar = (
    <div className={`relative flex shrink-0 touch-pan-y items-center justify-between gap-3 md:border-t md:border-line md:bg-bg md:px-10 md:py-4 ${POPUP_BAR}`}>
      <div data-look-price="" className="grid min-w-0 items-center max-md:absolute max-md:left-5 max-md:max-w-[calc(100%-232px)]">
        {looks.map((look, i) => !look.logo && (
          <div key={i} aria-hidden={i !== cur || undefined} className={`min-w-0 [grid-area:1/1] ${fade(i === cur)}`}>
            {look.price ? (
              <span className="t-price whitespace-nowrap max-md:!text-[length:min(var(--fs-h3),5.6vw)]">{formatTenge(look.price)}</span>
            ) : (
              <span className="t-body block leading-tight">{c.noPrice}</span>
            )}
          </div>
        ))}
      </div>
      <Button variant="gold" href={chatUrl(looks[cur])} className={`look-cta shrink-0 max-md:ml-auto ${looks[cur].logo ? "max-md:w-full" : "max-md:w-[180px]"}`}>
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
