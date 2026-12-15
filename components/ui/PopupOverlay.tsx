"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, useGSAP, isLite, prefersReducedMotion } from "@/lib/gsap";
import { blurInSet, blurInTo } from "@/lib/effects";
import { useProgramPopup, type PopupKind } from "@/components/programs/ProgramPopupProvider";
import { PopupShell } from "./PopupShell";

export type PopupItem = {
  id: string;
  /** id заголовка попапа (aria-labelledby) */
  labelledBy: string;
  /** панель с кнопкой под прокруткой */
  bar: ReactNode;
  /** содержимое прокрутки; active - этот попап сейчас открыт (галерея листается) */
  body: (active: boolean) => ReactNode;
};

/**
 * Оверлей попапов одного набора (программы или показы): все попапы сразу в HTML (закрытые - hidden),
 * поэтому текст виден поисковикам, а фото грузятся только при открытии. Открывается по id из ProgramPopupProvider.
 * Появление и закрытие как у попапа записи, фокус внутри попапа, Esc закрывает, якорь в адресе открывает.
 * Шапка сайта на это время уезжает вверх (Header). Мобайл - та же оболочка, что у попапа записи (PopupShell).
 */
export function PopupOverlay({ kind, items }: { kind: PopupKind; items: PopupItem[] }) {
  const { openId, close, sync, mount } = useProgramPopup();
  const mine = openId !== null && items.some((x) => x.id === openId);
  const active = mine ? openId : null;
  // что показываем: при закрытии остаётся до конца анимации
  const [shown, setShown] = useState<string | null>(null);
  if (active && active !== shown) setShown(active);
  const overlayRef = useRef<HTMLDivElement>(null);

  // якорь в адресе: при загрузке, «Назад» и «Вперёд», правка адреса руками
  useEffect(() => {
    const unmount = mount(kind);
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
      unmount();
      sync();
    };
  }, [kind, mount, sync]);

  /* ── появление и закрытие: как у попапа записи; переход между попапами набора - без мигания оверлея ── */
  const wasOpen = useRef(false);
  useGSAP(
    () => {
      const overlay = overlayRef.current;
      const panel = overlay?.querySelector<HTMLElement>("[data-popup-panel]:not([hidden])");
      if (!overlay || !panel) return;
      gsap.killTweensOf([overlay, panel]);
      if (active) {
        panel.querySelector("[data-popup-scroll]")?.scrollTo({ top: 0 });
        const switched = wasOpen.current;
        wasOpen.current = true;
        if (prefersReducedMotion()) return void gsap.set([overlay, panel], { clearProps: "all" });
        if (!switched) gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" });
        else gsap.set(overlay, { opacity: 1 });
        if (isLite()) gsap.fromTo(panel, { y: 16 }, { y: 0, duration: 0.6, ease: "power2.out", clearProps: "transform" });
        else {
          blurInSet([panel]);
          blurInTo([panel], { duration: 0.9 });
        }
      } else {
        wasOpen.current = false;
        if (prefersReducedMotion()) setShown(null);
        else gsap.to(overlay, { opacity: 0, duration: 0.3, ease: "power1.out", onComplete: () => setShown(null) });
      }
    },
    { dependencies: [active] },
  );

  /* ── фокус: на сам попап, Tab ходит по попапу, Esc закрывает, после закрытия фокус на карточке ── */
  const isOpen = active !== null;
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.activeElement as HTMLElement | null;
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
  }, [isOpen, close]);

  // фокус на открытый попап (и при переходе к другому попапу набора)
  useEffect(() => {
    if (!active) return;
    overlayRef.current?.querySelector<HTMLElement>("[data-popup-panel]:not([hidden]) [data-popup-scroll]")?.focus({ preventScroll: true });
  }, [active]);

  return (
    <div
      ref={overlayRef}
      hidden={!shown}
      data-popup-overlay={kind}
      className={`fixed inset-0 z-[45] flex items-center justify-center md:px-6 md:py-10 ${active ? "" : "pointer-events-none"}`}
      style={{ background: "var(--overlay)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      {items.map((x) => (
        <PopupShell
          key={x.id}
          id={x.id}
          hidden={shown !== x.id}
          labelledBy={x.labelledBy}
          onClose={() => close()}
          panelClass="md:max-h-full md:max-w-[1080px] md:rounded-[var(--radius-sm)]"
          // мобайл: попап в один экран без прокрутки - галерея занимает оставшееся место (PopupGallery), текст под ней короткий
          scrollClass="max-md:flex max-md:flex-col"
          bar={x.bar}
        >
          {x.body(active === x.id)}
        </PopupShell>
      ))}
    </div>
  );
}
