"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { hasPhoto, serviceById, site, teacherById, type Program, type ProgramId } from "@/content/site";
import { formatTenge, nbHyphen } from "@/lib/format";
import { gsap, useGSAP, isLite, prefersReducedMotion } from "@/lib/gsap";
import { blurInSet, blurInTo } from "@/lib/effects";
import { Arrow } from "@/components/ui/Arrow";
import { Button } from "@/components/ui/Button";
import { PopupGallery } from "./PopupGallery";
import { useProgramPopup } from "./ProgramPopupProvider";

const t = site.programsPage;

/**
 * Содержимое под галереей, порядок ведёт к записи: название → для кого (плашки) → описание → чему научится → кто ведёт → результат.
 * Мобайл - короче: описание short, без «Результата».
 */
function PopupBody({ p }: { p: Program }) {
  const teachers = p.teacherIds.map((id) => ({ id, data: teacherById(id) }));
  const section = "mt-6 md:mt-10";
  return (
    <div className="m-center relative px-5 pb-6 md:px-10 md:pb-10">
      <h2 id={`popup-${p.id}`} className="t-h2 pointer-events-none relative -mt-12 md:-mt-14">
        {nbHyphen(p.title)}
      </h2>
      <ul aria-label={t.forWhomTitle} className="mt-4 flex flex-wrap gap-2 max-md:justify-center md:mt-6">
        {t.groupChips.map((x) => (
          <li key={x} className="t-label rounded-chip bg-surface-2 px-3 py-2 whitespace-nowrap">
            {x}
          </li>
        ))}
      </ul>

      <p className="t-body mt-5 md:hidden">{p.short}</p>
      <div className="mt-8 grid grid-cols-2 gap-12 max-md:hidden">
        {p.about.map((x) => (
          <p key={x} className="t-body">
            {x}
          </p>
        ))}
      </div>

      <section className={section}>
        <h3 className="t-h3">{t.learnTitle}</h3>
        <ul className="dash-list t-body mt-4 md:mt-5 md:grid md:grid-cols-2 md:gap-x-12">
          {p.learn.map((x) => (
            <li key={x} className="max-md:last:hidden">
              <span>{x}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={section}>
        <h3 className="t-h3">{t.teacherTitle}</h3>
        <ul className="mt-4 grid gap-2 md:mt-5 md:grid-cols-3 md:gap-4">
          {teachers.map(
            ({ id, data: x }) =>
              x && (
                <li key={id}>
                  <Link href={`/teachers#${id}`} className="group flex h-full items-center gap-3 rounded-chip bg-surface p-2 text-left md:gap-4 md:p-3 transition-colors duration-500 hover:bg-surface-2">
                    {hasPhoto(x.image) && (
                      <span className="relative aspect-[4/5] w-11 shrink-0 overflow-hidden rounded-[10px] bg-surface-2 md:w-16">
                        <Image src={x.image} alt="" fill sizes="64px" className="content-img object-cover" style={{ objectPosition: x.imagePosition }} />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="t-body block">{x.name}</span>
                      <span className="t-label mt-1 block text-ink-soft">{x.role}</span>
                    </span>
                    <span aria-hidden="true" className="text-ink-soft transition-colors duration-300 group-hover:text-accent">
                      <Arrow dir="right" size={16} />
                    </span>
                  </Link>
                </li>
              ),
          )}
        </ul>
      </section>

      <section className={`${section} max-md:hidden`}>
        <h3 className="t-h3">{t.resultTitle}</h3>
        <ul className="mt-5 grid grid-cols-3 gap-4">
          {p.results.map((x) => (
            <li key={x} className="t-body border-t border-line pt-4">
              {x}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** Прилипшая панель внизу попапа: слева цена, справа «Записаться». Видна при любой прокрутке. */
function PopupBar({ id }: { id: ProgramId }) {
  const { book } = useProgramPopup();
  const month = serviceById("month");
  const trial = serviceById("trial");
  return (
    <div className="flex shrink-0 items-center justify-between gap-4 border-t border-line bg-bg px-5 py-3 md:px-10 md:py-4">
      <div className="flex flex-wrap items-baseline gap-x-2 md:gap-x-3">
        <span className="t-price max-md:text-[length:var(--fs-h3)]">{month ? formatTenge(month.price) : ""}</span>
        <span className="t-label text-ink-soft">{site.ui.perMonth}</span>
        {trial && <span className="t-body ml-5 text-ink-soft max-lg:hidden">{t.trialPrice(formatTenge(trial.price))}</span>}
      </div>
      <Button className="shrink-0" onClick={() => book(id)}>
        {site.ui.signUp}
      </Button>
    </div>
  );
}

/**
 * Попапы программ: один компонент для главной и «Программ». Все три попапа сразу в HTML (закрытые - hidden),
 * поэтому текст виден поисковикам, а фото грузятся только при открытии (loading=lazy).
 * Шапка сайта на это время уезжает вверх (Header). Прокручивается только середина попапа: крестик на фото и панель с ценой видны всегда.
 */
export function ProgramPopups() {
  const { openId, close, sync } = useProgramPopup();
  // что показываем: при закрытии остаётся до конца анимации
  const [shown, setShown] = useState<ProgramId | null>(null);
  if (openId && openId !== shown) setShown(openId);
  const overlayRef = useRef<HTMLDivElement>(null);

  // якорь в адресе: при загрузке, «Назад» и «Вперёд», правка адреса руками
  useEffect(() => {
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
      sync();
    };
  }, [sync]);

  /* ── появление и закрытие: как у попапа записи ── */
  useGSAP(
    () => {
      const overlay = overlayRef.current;
      const panel = overlay?.querySelector<HTMLElement>("[data-popup-panel]:not([hidden])");
      if (!overlay || !panel) return;
      gsap.killTweensOf([overlay, panel]);
      if (openId) {
        panel.querySelector("[data-popup-scroll]")?.scrollTo({ top: 0 });
        if (prefersReducedMotion()) return void gsap.set([overlay, panel], { clearProps: "all" });
        gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" });
        if (isLite()) gsap.fromTo(panel, { y: 16 }, { y: 0, duration: 0.6, ease: "power2.out", clearProps: "transform" });
        else {
          blurInSet([panel]);
          blurInTo([panel], { duration: 0.9 });
        }
      } else if (prefersReducedMotion()) setShown(null);
      else gsap.to(overlay, { opacity: 0, duration: 0.3, ease: "power1.out", onComplete: () => setShown(null) });
    },
    { dependencies: [openId] },
  );

  /* ── фокус: на сам попап, Tab ходит по попапу, Esc закрывает, после закрытия фокус на карточке ── */
  useEffect(() => {
    if (!openId) return;
    const prev = document.activeElement as HTMLElement | null;
    overlayRef.current?.querySelector<HTMLElement>("[data-popup-panel]:not([hidden]) [data-popup-scroll]")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-popup-panel]:not([hidden]) :is(a, button)")).filter(
        (n) => !n.closest("[inert]") && !n.matches(":disabled") && getComputedStyle(n).visibility !== "hidden" && n.getClientRects().length > 0,
      );
      if (!nodes.length) return;
      e.preventDefault();
      const i = nodes.indexOf(document.activeElement as HTMLElement);
      nodes[i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + nodes.length) % nodes.length].focus();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus?.({ preventScroll: true });
    };
  }, [openId, close]);

  return (
    <div
      ref={overlayRef}
      hidden={!shown}
      data-popup-overlay=""
      className={`fixed inset-0 z-[45] flex items-center justify-center p-2 md:px-6 md:py-10 ${openId ? "" : "pointer-events-none"}`}
      style={{ background: "var(--overlay)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      {site.programs.map((p) => (
        <div
          key={p.id}
          hidden={shown !== p.id}
          data-popup-panel=""
          role="dialog"
          aria-modal="true"
          aria-labelledby={`popup-${p.id}`}
          className="relative flex max-h-full w-full max-w-[1080px] flex-col overflow-hidden rounded-[var(--radius-sm)] bg-bg"
        >
          <div data-popup-scroll="" data-lenis-prevent="" tabIndex={-1} className="no-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain outline-none">
            <PopupGallery p={p} active={openId === p.id} />
            <PopupBody p={p} />
          </div>
          <PopupBar id={p.id} />
          {/* крестик на фото, вне прокрутки; тёмная подложка - виден на любом кадре */}
          <button
            type="button"
            aria-label={site.ui.close}
            onClick={() => close()}
            className="glass gold-fill absolute top-3 right-3 z-20 flex size-12 items-center justify-center rounded-full text-ink [transition:var(--btn-transition)] md:top-4 md:right-4"
            style={{ background: "rgba(18, 17, 16, .82)" }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
              <path d="M5 5l14 14M19 5 5 19" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
