"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { hasPhoto, serviceById, site, teacherById, type Program, type ProgramId } from "@/content/site";
import { formatTenge, nbHyphen } from "@/lib/format";
import { gsap, useGSAP, isLite, prefersReducedMotion } from "@/lib/gsap";
import { blurInSet, blurInTo } from "@/lib/effects";
import { Arrow } from "@/components/ui/Arrow";
import { Button } from "@/components/ui/Button";
import { useProgramPopup } from "./ProgramPopupProvider";

const t = site.programsPage;

/**
 * Галерея: нативная прокрутка с прилипанием. Мобайл - одно фото на ширину попапа и точки,
 * с 768px - три фото 2:3 в ряд и стрелки. Снизу фото уходят в фон попапа.
 */
function PopupGallery({ p }: { p: Program }) {
  const track = useRef<HTMLUListElement>(null);
  const [pos, setPos] = useState({ index: 0, start: true, end: false });
  const many = p.gallery.length > 1;

  const step = () => (track.current?.firstElementChild as HTMLElement | null)?.offsetWidth || 1;
  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    setPos({
      index: Math.round(el.scrollLeft / step()),
      start: el.scrollLeft < 8,
      end: el.scrollLeft > el.scrollWidth - el.clientWidth - 8,
    });
  };
  const scrollTo = (i: number) => track.current?.scrollTo({ left: i * step(), behavior: prefersReducedMotion() ? "auto" : "smooth" });

  const arrow =
    "glass absolute top-1/2 z-10 hidden size-14 -translate-y-1/2 items-center justify-center rounded-full t-lead text-ink gold-fill [transition:var(--btn-transition)] disabled:invisible md:flex";
  return (
    <div className="relative">
      <ul
        ref={track}
        data-popup-track=""
        onScroll={onScroll}
        aria-label={t.gallery(p.title)}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        {p.gallery.map((g) => (
          <li key={g.src} className={`relative h-[40svh] shrink-0 snap-start bg-surface md:h-[480px] ${many ? "w-full md:w-1/3" : "w-full"}`}>
            <Image
              src={g.src}
              alt={g.alt}
              fill
              sizes={many ? "(min-width: 768px) 320px, 100vw" : "(min-width: 768px) 960px, 100vw"}
              className="content-img object-cover"
              style={{ objectPosition: g.position }}
            />
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-px h-1/2" style={{ background: "linear-gradient(180deg, transparent, var(--bg))" }} />
      {many && (
        <>
          <button type="button" aria-label={site.ui.prev} disabled={pos.start} onClick={() => scrollTo(pos.index - 1)} className={`${arrow} left-6`}>
            <Arrow dir="left" size={18} />
          </button>
          <button type="button" aria-label={site.ui.next} disabled={pos.end} onClick={() => scrollTo(pos.index + 1)} className={`${arrow} right-6`}>
            <Arrow dir="right" size={18} />
          </button>
          <div className="absolute inset-x-0 bottom-14 flex justify-center md:hidden">
            {p.gallery.map((g, i) => (
              <button key={g.src} type="button" aria-label={t.openPhoto(i + 1, p.gallery.length)} aria-current={pos.index === i || undefined} onClick={() => scrollTo(i)} className="flex h-6 w-4 items-center justify-center">
                <span className={`size-1.5 rounded-full ${pos.index === i ? "bg-accent" : "bg-ink opacity-40"}`} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** Содержимое попапа. Мобайл - коротко (short, группы фразой, имена), с 768px - полнее (about, «Чему научится», фото преподавателей). */
function PopupBody({ p }: { p: Program }) {
  const { book } = useProgramPopup();
  const month = serviceById("month");
  const trial = serviceById("trial");
  const teachers = p.teacherIds.map(teacherById).filter((x) => x !== undefined);
  const row = "border-t border-line py-3 md:py-5 md:first:border-t-0 md:first:pt-0";
  return (
    <div className="m-center relative px-5 pb-5 md:px-10 md:pb-10">
      <h2 id={`popup-${p.id}`} className="t-h2 pointer-events-none relative -mt-12 md:-mt-14">
        {nbHyphen(p.title)}
      </h2>
      <div className="mt-3 md:mt-8 md:grid md:grid-cols-[minmax(0,1fr)_320px] md:gap-12">
        <div>
          <p className="t-body text-ink-soft md:hidden">{p.short}</p>
          <div className="flex flex-col gap-[18px] max-md:hidden">
            {p.about.map((x) => (
              <p key={x} className="t-body">
                {x}
              </p>
            ))}
          </div>
          <div className="max-md:hidden">
            <h3 className="t-h3 mt-8">{t.learnTitle}</h3>
            <ul className="dash-list t-body mt-5">
              {p.learn.map((x) => (
                <li key={x}>
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="max-md:mt-4">
          <dl>
            <div className={row}>
              <dt className="t-label text-ink-soft">{t.forWhomTitle}</dt>
              <dd className="mt-1.5 md:mt-3">
                <p className="t-body md:hidden">{t.forWhomShort}</p>
                <ul className="flex flex-col gap-1.5 max-md:hidden">
                  {site.groups.map((g) => (
                    <li key={g.id} className="t-body">
                      {g.title} <span className="text-ink-soft">{g.ages}</span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            <div className={row}>
              <dt className="t-label text-ink-soft">{t.teacherTitle}</dt>
              <dd className="mt-1.5 md:mt-3">
                <p className="t-body md:hidden">{teachers.map((x) => x.name).join(", ")}</p>
                <ul className="flex flex-col gap-3 max-md:hidden">
                  {teachers.map((x) => (
                    <li key={x.name} className="flex items-center gap-4">
                      {hasPhoto(x.image) && (
                        <span className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-surface">
                          <Image src={x.image} alt="" fill sizes="64px" className="content-img object-cover" style={{ objectPosition: x.imagePosition }} />
                        </span>
                      )}
                      <span>
                        <span className="t-body block">{x.name}</span>
                        <span className="t-label mt-1 block text-ink-soft">{x.role}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            <div className={row}>
              <dt className="t-label text-ink-soft">{t.priceTitle}</dt>
              <dd className="mt-1.5 md:mt-3">
                <p className="flex flex-wrap items-baseline gap-x-3 max-md:justify-center">
                  <span className="t-price">{month ? formatTenge(month.price) : ""}</span>
                  <span className="t-label text-ink-soft">{site.ui.perMonth}</span>
                </p>
                {trial && <p className="t-body mt-2 text-ink-soft max-md:hidden">{t.trialPrice(formatTenge(trial.price))}</p>}
              </dd>
            </div>
          </dl>
          <Button className="mt-2 w-full" onClick={() => book(p.id)}>
            {site.ui.signUp}
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Попапы программ: один компонент для главной и «Программ». Все три попапа сразу в HTML (закрытые - hidden),
 * поэтому текст виден поисковикам, а фото грузятся только при открытии (loading=lazy).
 * Слой ниже шапки (z-50): лого и кнопка закрытия остаются на месте и не прокручиваются.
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
        panel.scrollTop = 0;
        panel.querySelector("[data-popup-track]")?.scrollTo({ left: 0 });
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

  /* ── фокус: на сам попап, Tab ходит по шапке и попапу, Esc закрывает, после закрытия фокус на карточке ── */
  useEffect(() => {
    if (!openId) return;
    const prev = document.activeElement as HTMLElement | null;
    overlayRef.current?.querySelector<HTMLElement>("[data-popup-panel]:not([hidden])")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const nodes = Array.from(document.querySelectorAll<HTMLElement>("header a[href], header button, [data-popup-panel]:not([hidden]) button")).filter(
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
      // сверху место под шапку: мобайл 12 + 56 + 12, десктоп 16 + 64 + 16
      className={`fixed inset-0 z-[45] flex items-start justify-center px-3 pt-20 pb-3 md:px-6 md:pb-6 lg:pt-24 ${openId ? "" : "pointer-events-none"}`}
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
          data-lenis-prevent=""
          role="dialog"
          tabIndex={-1}
          aria-modal="true"
          aria-labelledby={`popup-${p.id}`}
          className="no-scrollbar max-h-full w-full max-w-[960px] overflow-x-hidden overflow-y-auto overscroll-contain rounded-card border border-accent bg-bg outline-none"
        >
          <PopupGallery p={p} />
          <PopupBody p={p} />
        </div>
      ))}
    </div>
  );
}
