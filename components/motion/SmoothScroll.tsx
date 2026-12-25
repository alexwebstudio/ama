"use client";

import Lenis from "lenis";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, prefersReducedMotion, isLite } from "@/lib/gsap";

const LenisContext = createContext<Lenis | null>(null);

export function useLenis() {
  return useContext(LenisContext);
}

/** отступ под фиксированную шапку при прокрутке к якорю: мобайл 84px, с 768px 96px (как scroll-margin-top в CSS) */
export const anchorOffset = () => (typeof window !== "undefined" && window.innerWidth < 768 ? -84 : -96);

/** Блокировка прокрутки под попапом/меню: Lenis (десктоп) или overflow у <html> (телефон без Lenis). */
export function setScrollLock(lenis: Lenis | null, locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
    return;
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

/** Прокрутка к якорю/элементу/позиции через Lenis (или нативно, если Lenis ещё нет). */
export function scrollToTarget(lenis: Lenis | null, target: string | number | HTMLElement) {
  const reduced = prefersReducedMotion();
  if (lenis) {
    // позицию считаем сами: Lenis добавляет к элементу ещё и scroll-margin-top, отступ под шапку получался двойным
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (el === null) return;
    lenis.scrollTo(typeof el === "number" ? el : el.getBoundingClientRect().top + window.scrollY + anchorOffset(), {
      duration: 1.2,
      immediate: reduced,
    });
    return;
  }
  // без Lenis (телефон): нативная плавная прокрутка
  const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
  if (typeof target === "number") window.scrollTo({ top: target, behavior });
  else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + anchorOffset(), behavior });
  }
}

/**
 * Ссылки «/#prices» и «#prices» на самой главной (меню, карточки второго блока, подвал): next/link прыгает к якорю мгновенно.
 * Ловим клик раньше него (capture) и прокручиваем плавно. С других страниц такие ссылки ведут на главную как обычно.
 * Мобильное меню прокручивает само (сначала закрывается).
 */
function useHomeAnchors(lenis: Lenis | null) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || window.location.pathname !== "/") return;
      const a = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="/#"], a[href^="#"]:not(.skip-link)');
      if (!a || a.closest("[data-menu-item]")) return;
      const hash = a.getAttribute("href")?.replace(/^\//, "");
      const target = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
      if (!hash || !target) return;
      e.preventDefault();
      scrollToTarget(lenis, target);
      history.replaceState(null, "", hash);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [lenis]);
}

/** Телефон / тач: без Lenis (нативный скролл iOS), якоря - нативной плавной прокруткой с отступом под шапку. */
function useNativeAnchors(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      const a = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const hash = a.getAttribute("href") ?? "";
      e.preventDefault();
      if (hash === "#" || hash === "#top") return scrollToTarget(null, 0);
      const target = document.querySelector<HTMLElement>(hash);
      if (!target) return;
      scrollToTarget(null, target);
      history.replaceState(null, "", hash);
    };
    document.addEventListener("click", onClick);
    const refresh = () => ScrollTrigger.refresh();
    if (document.readyState === "complete") refresh();
    else window.addEventListener("load", refresh, { once: true });
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("load", refresh);
    };
  }, [enabled]);
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const [lite, setLite] = useState(false);
  useNativeAnchors(lite);
  useHomeAnchors(lenis);

  useEffect(() => {
    // Lenis только на десктопе с мышью: на таче и уже 1024px его нет вообще (нативный скролл)
    if (isLite() || matchMedia("(pointer: coarse)").matches || window.innerWidth < 1024) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLite(true);
      document.documentElement.classList.remove("js-wait");
      return;
    }
    const instance = new Lenis({ lerp: 0.065, smoothWheel: !prefersReducedMotion() });
    instance.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => instance.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // для проверки в рантайме (на мобильном профиле window.lenis === undefined)
    (window as unknown as { lenis?: Lenis }).lenis = instance;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLenis(instance);

    // якорные ссылки на странице
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const hash = a.getAttribute("href") ?? "";
      if (hash === "#" || hash === "#top") {
        e.preventDefault();
        instance.scrollTo(0, { duration: 1.2, immediate: prefersReducedMotion() });
        return;
      }
      const target = document.querySelector<HTMLElement>(hash);
      if (!target) return;
      e.preventDefault();
      scrollToTarget(instance, target);
      history.replaceState(null, "", hash);
    };
    document.addEventListener("click", onClick);

    // Автоскролл по нажатию колёсика (Chrome/Edge на Windows): браузер крутит страницу сам, Lenis ему мешает.
    // Нажали колёсико → Lenis стоп. Пока стоит - каждый кадр подтягиваем его позицию к нативной.
    // Отпустили после движения или долгого удержания / следующий клик / клавиша / колесо → сверка и старт.
    let autoscroll: { x: number; y: number; t: number } | null = null;
    let syncFrame = 0;
    const sync = () => {
      instance.scrollTo(window.scrollY, { immediate: true, force: true });
      ScrollTrigger.update();
    };
    const resume = () => {
      if (!autoscroll) return;
      autoscroll = null;
      cancelAnimationFrame(syncFrame);
      sync();
      instance.start();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (autoscroll) resume(); // клик любой кнопкой завершает автоскролл
      if (e.button !== 1 || e.pointerType !== "mouse") return;
      // Lenis уже остановлен попапом, меню или лайтбоксом - их состояние не трогаем
      if (instance.isStopped) return;
      autoscroll = { x: e.clientX, y: e.clientY, t: performance.now() };
      instance.stop();
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!autoscroll || e.button !== 1) return;
      // короткий щелчок без движения: Chrome остаётся в режиме автоскролла до следующего действия
      const moved = Math.hypot(e.clientX - autoscroll.x, e.clientY - autoscroll.y) > 4;
      if (moved || performance.now() - autoscroll.t > 300) resume();
    };
    const onNativeScroll = () => {
      if (!autoscroll || syncFrame) return;
      syncFrame = requestAnimationFrame(() => {
        syncFrame = 0;
        if (autoscroll) sync();
      });
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("pointerup", onPointerUp, true);
    window.addEventListener("keydown", resume, true);
    window.addEventListener("wheel", resume, { capture: true, passive: true });
    window.addEventListener("scroll", onNativeScroll, { passive: true });

    // пересчёт триггеров после загрузки шрифтов и изображений
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    if (document.readyState === "complete") refresh();
    else window.addEventListener("load", refresh, { once: true });

    // страховка: снимаем «ожидание JS», если какой-то эффект не смонтировался
    const safety = window.setTimeout(() => document.documentElement.classList.remove("js-wait"), 2500);

    return () => {
      window.clearTimeout(safety);
      document.removeEventListener("click", onClick);
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("pointerup", onPointerUp, true);
      window.removeEventListener("keydown", resume, true);
      window.removeEventListener("wheel", resume, { capture: true });
      window.removeEventListener("scroll", onNativeScroll);
      cancelAnimationFrame(syncFrame);
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(tick);
      instance.destroy();
      delete (window as unknown as { lenis?: Lenis }).lenis;
    };
  }, []);

  return (
    <LenisContext.Provider value={lenis}>
      <RouteSync lenis={lenis} lite={lite} />
      {children}
    </LenisContext.Provider>
  );
}

/** Смена страницы (главная ↔ зал): наверх или к якорю, пересчёт Lenis и ScrollTrigger. */
function RouteSync({ lenis, lite }: { lenis: Lenis | null; lite: boolean }) {
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (lite) {
      // телефон: наверх при смене страницы делает Next; к якорю докручиваем с учётом шапки
      if (first.current) {
        first.current = false;
        return;
      }
      const target = window.location.hash ? document.querySelector<HTMLElement>(window.location.hash) : null;
      const id = window.setTimeout(() => {
        ScrollTrigger.refresh();
        if (target) scrollToTarget(null, target);
      }, 120);
      return () => window.clearTimeout(id);
    }
    if (!lenis) return;
    if (first.current) {
      // первая загрузка: позицию и якорь восстанавливает браузер
      first.current = false;
      return;
    }
    lenis.resize();
    const hash = window.location.hash;
    const target = hash ? document.querySelector<HTMLElement>(hash) : null;
    if (target) {
      // ждём, пока секции встанут на место, и докручиваем с учётом шапки
      const id = window.setTimeout(() => {
        ScrollTrigger.refresh();
        scrollToTarget(lenis, target);
      }, 120);
      return () => window.clearTimeout(id);
    }
    lenis.scrollTo(0, { immediate: true, force: true });
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(id);
  }, [pathname, lenis, lite]);
  return null;
}
