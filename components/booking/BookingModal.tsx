"use client";

import { useCallback, useEffect, useRef } from "react";
import { site, type GroupId, type ProgramId, type ServiceId } from "@/content/site";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { blurInSet, blurInTo } from "@/lib/effects";
import { PopupShell } from "@/components/ui/PopupShell";
import { BookingForm, type BookingFormStatus } from "./BookingForm";
import type { BookingState } from "./types";

const b = site.booking;
const IDP = "bk";

/** Попап записи: оверлей + панель, внутри та же BookingForm, что и на странице. */
export function BookingModal({
  initialService,
  initialGroup,
  initialProgram,
  restore,
  onClosed,
}: {
  initialService?: ServiceId;
  initialGroup?: GroupId;
  initialProgram?: ProgramId;
  restore?: BookingState;
  onClosed: () => void;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const status = useRef<BookingFormStatus>({ dirty: false, done: false });
  const onStatus = useCallback((st: BookingFormStatus) => {
    status.current = st;
  }, []);

  /* ── появление: оверлей 0 → 1 (0.3s), панель - Blur In (0.9s) ── */
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.set(overlayRef.current, { opacity: 0 });
    gsap.to(overlayRef.current, { opacity: 1, duration: 0.3, ease: "power1.out" });
    const panel = panelRef.current ? [panelRef.current] : [];
    blurInSet(panel);
    blurInTo(panel, { duration: 0.9 });
  }, []);

  /* ── закрытие ── */
  const finish = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    if (prefersReducedMotion()) return onClosed();
    gsap.to(overlayRef.current, { opacity: 0, duration: 0.3, ease: "power1.out", onComplete: onClosed });
  }, [onClosed]);

  const requestClose = useCallback(() => {
    const { dirty, done } = status.current;
    if (!done && dirty && !window.confirm(b.confirmClose)) return;
    finish();
  }, [finish]);

  /* ── Esc, ловушка фокуса, возврат фокуса ── */
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    // видимая кнопка закрытия: мобайл - крестик, с 768px - «Закрыть»
    Array.from(panelRef.current?.querySelectorAll<HTMLElement>("[data-popup-close]") ?? [])
      .find((n) => n.offsetParent !== null)
      ?.focus({ preventScroll: true });
    const html = document.documentElement;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = "";
      prev?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        requestClose();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const nodes = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((n) => n.offsetParent !== null || n.classList.contains("sr-only"));
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && (document.activeElement === first || !panelRef.current.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [requestClose]);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] flex items-center justify-center"
      style={{ background: "var(--overlay)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      {/* одна колонка: на мобайле - весь экран, с 768px - панель по центру, высота по содержимому */}
      <PopupShell
        id="booking"
        labelledBy={`${IDP}-title`}
        panelRef={panelRef}
        onClose={requestClose}
        title={
          <h2 id={`${IDP}-title`} className="t-label text-ink-soft">
            {b.title}
          </h2>
        }
        panelClass="md:max-h-[calc(100svh-80px)] md:w-[min(680px,calc(100vw-48px))] md:rounded-card md:border md:border-line"
        scrollClass="scroll-pb-32 px-5 pt-6 md:mb-8 md:pt-2 md:scroll-pb-0 md:px-10 md:pb-2"
      >
        <BookingForm
          idp={IDP}
          variant="modal"
          initialService={initialService}
          initialGroup={initialGroup}
          initialProgram={initialProgram}
          restore={restore}
          onClose={finish}
          onStatus={onStatus}
        />
      </PopupShell>
    </div>
  );
}
