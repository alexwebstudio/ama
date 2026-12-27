"use client";

import { Arrow } from "@/components/ui/Arrow";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { HoverFill } from "@/components/ui/HoverFill";
import { useBooking } from "@/components/booking/BookingProvider";
import { useProgramPopup } from "@/components/programs/ProgramPopupProvider";
import { setScrollLock, useLenis } from "@/components/motion/SmoothScroll";
import { gsap, useGSAP, prefersReducedMotion, isLite } from "@/lib/gsap";
import { blurInSet, blurInTo } from "@/lib/effects";
import { MobileMenuPanel } from "./MobileMenu";
import { Logo } from "@/components/ui/Logo";

/** Лого в шапке: горизонтальный логотип академии ссылкой на главную. В открытом мобильном меню 40px. */
export function HeaderLogo({ className = "", menuOpen = false, small = false, top = menuOpen }: { className?: string; menuOpen?: boolean; small?: boolean; /** прижать к верху строки (открытое меню и его закрытие) */ top?: boolean }) {
  return (
    <Link href="/" aria-label={site.ui.homeLabel} className={`hit inline-flex items-center ${top ? "self-start lg:self-center" : "self-center"} ${className}`}>
      {/* вверху страницы: мобайл 44px, десктоп 56px; в плашке после скролла: 40 / 44px; в открытом меню 40px */}
      <Logo
        variant="header"
        priority
        className={`transition-[height] duration-500 ease-out ${menuOpen ? "h-10" : small ? "h-10 lg:h-11" : "h-11 lg:h-14"}`}
      />
    </Link>
  );
}

/** Ссылка пункта меню: «/#prices» на главной превращается в якорь (плавная прокрутка Lenis). */
export function navHref(href: string, pathname: string) {
  return href.startsWith("/#") && pathname === "/" ? href.slice(1) : href;
}

export function isNavActive(href: string, pathname: string, activeSection: string | null) {
  if (href.startsWith("/#")) return pathname === "/" && activeSection === href.slice(2);
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Пункты меню: не на главной первым идёт «Главная». */
export function navItems(pathname: string) {
  return pathname === "/" ? site.nav : [site.navHome, ...site.nav];
}

/** Какая секция сейчас в зоне видимости (для точки под пунктом меню). */
function useActiveSection(ids: string[], enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids, enabled]);
  return active;
}

const NAV_IDS = site.nav.filter((n) => n.href.startsWith("/#")).map((n) => n.href.slice(2));
const SCROLL_GLASS = 80;

type Mode = "top" | "glass" | "compact" | "panel";

/**
 * Шапка - ОДИН элемент, который морфится между состояниями (GSAP, 0.5s, power2.out, обратимо):
 *  top     - наверху над hero: без фона и рамки (под шапкой скрим в HeroPhoto); на страницах без hero (404, документы, оплата) сразу glass;
 *  glass   - после 80px скролла: карточка 1080×64, radius 24 (--radius), кнопка «Забронировать».
 *            Меню всегда прозрачное (итерация 17): фон-стекло (glass: 1) только у раскрытой мобильной панели;
 *  compact - скролл вниз: карточка чуть уже (1020×60), при скролле вверх - обратно в glass;
 *  panel   - мобайл: карточка разворачивается в панель меню.
 */
/** panelH - наибольшая высота раскрытой мобильной панели: с пунктом IQ Collection на строку выше */
function targetFor(mode: Mode, desktop: boolean, cw: number, vh: number, panelH: number) {
  if (desktop) {
    if (mode === "top") return { top: 0, width: Math.min(1440, cw), height: 80, borderRadius: 0, glass: 0, padL: 40, padR: 40, btn: 1 };
    if (mode === "compact") return { top: 16, width: Math.min(1120, cw - 48), height: 60, borderRadius: 24, glass: 0, padL: 24, padR: 10, btn: 1 };
    return { top: 16, width: Math.min(1180, cw - 48), height: 64, borderRadius: 24, glass: 0, padL: 24, padR: 10, btn: 1 };
  }
  // мобайл: кнопка «Записаться» в шапке во всех состояниях, кроме раскрытой панели (там своя CTA)
  if (mode === "panel") return { top: 12, width: cw - 24, height: Math.min(panelH, vh - 24), borderRadius: 24, glass: 1, padL: 20, padR: 6, btn: 0 };
  // круглые кнопки: кружок в 20px от края экрана и вверху страницы, и при прокрутке
  if (mode === "top") return { top: 8, width: cw, height: 56, borderRadius: 0, glass: 0, padL: 18, padR: 18, btn: 1 };
  return { top: 12, width: cw - 24, height: 56, borderRadius: 24, glass: 0, padL: 6, padR: 6, btn: 1 };
}

export function Header({ collection = false }: { /** пункт IQ Collection в мобильном меню */ collection?: boolean }) {
  const pathname = usePathname();
  const panelH = collection ? 733 : 680;
  const onHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [compact, setCompact] = useState(false);
  const [menu, setMenu] = useState<"closed" | "open" | "closing">("closed");
  const [ready, setReady] = useState(false);
  const lastY = useRef(0);
  const cardRef = useRef<HTMLElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { open: openBooking } = useBooking();
  // открыт попап программы: шапка целиком плавно уезжает вверх, при закрытии возвращается
  const popup = useProgramPopup().openId !== null;
  const lenis = useLenis();
  const active = useActiveSection(NAV_IDS, onHome);
  // есть ли на странице тёмный hero (главная или малый hero); без него шапка сразу стеклянная
  const [hasHero, setHasHero] = useState(true);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHasHero(!!document.querySelector("[data-hero]"));
  }, [pathname]);

  // скролл: состояние стекла, сжатие по направлению, цвет текста по низу тёмного hero
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y >= SCROLL_GLASS);
      if (y > 200 && y > lastY.current + 2) setCompact(true);
      else if (y < lastY.current - 2 || y <= 200) setCompact(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const mode: Mode = menu === "open" ? "panel" : !scrolled && hasHero && menu === "closed" ? "top" : compact ? "compact" : "glass";

  // морф между состояниями
  useGSAP(
    () => {
      const card = cardRef.current;
      if (!card) return;
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      const cw = document.documentElement.clientWidth;
      const t = targetFor(mode, desktop, cw, window.innerHeight, panelH);
      const dur = !ready || prefersReducedMotion() ? 0 : 0.5;
      // закрытие бургера: сначала гаснут пункты (снизу вверх), затем панель плавно сворачивается в шапку
      const closing = menu === "closing" && dur > 0;
      const ease = closing ? "power3.inOut" : "power2.out";
      const cardDur = closing ? 0.6 : dur;
      const delay = closing ? 0.14 : 0;
      if (closing) {
        const items = gsap.utils.toArray<HTMLElement>("[data-menu-item]", card);
        gsap.to(items, { opacity: 0, y: -10, duration: 0.24, stagger: { each: 0.025, from: "end" }, ease: "power1.in", overwrite: "auto" });
      }
      gsap.to(card, { top: t.top, width: t.width, height: t.height, borderRadius: t.borderRadius, duration: cardDur, delay, ease, overwrite: "auto" });
      gsap.to(glassRef.current, { opacity: t.glass, duration: cardDur, delay, ease, overwrite: "auto" });
      gsap.to(rowRef.current, { paddingLeft: t.padL, paddingRight: t.padR, duration: cardDur, delay, ease, overwrite: "auto" });
      // строка 96px → 56px и лого 24px → по центру закрытой шапки - вместе с панелью, без скачка
      if (closing && !window.matchMedia("(min-width: 1024px)").matches) gsap.to(rowRef.current, { height: 56, paddingTop: 6, duration: cardDur, delay, ease });
      if (menu !== "closing") gsap.set(rowRef.current, { clearProps: "height,paddingTop" });
      // кнопка «Записаться»: при открытии бургера прячется в том же кадре (без перехода),
      // появляется только после закрытия панели - opacity за .2s
      if (menu !== "closed") {
        gsap.killTweensOf(btnRef.current);
        gsap.set(btnRef.current, { opacity: 0, scale: 1 });
      } else {
        gsap.to(btnRef.current, { opacity: t.btn, scale: 1, duration: dur ? 0.2 : 0, ease: "none", overwrite: "auto" });
      }

      if (menu === "open" && dur) {
        const items = gsap.utils.toArray<HTMLElement>("[data-menu-item]", card);
        if (isLite()) gsap.fromTo(items, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.05, delay: 0.1, ease: "power2.out", clearProps: "opacity,transform" });
        else {
          blurInSet(items);
          blurInTo(items, { stagger: 0.05, delay: 0.1 });
        }
      }
      if (menu === "closing") {
        gsap.delayedCall(closing ? delay + cardDur : dur, () => setMenu("closed"));
      }
      if (!ready) setReady(true);
    },
    { dependencies: [mode, menu, panelH] },
  );

  // пересчёт размеров при ресайзе
  useEffect(() => {
    const onResize = () => {
      const card = cardRef.current;
      if (!card) return;
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      const t = targetFor(mode, desktop, document.documentElement.clientWidth, window.innerHeight, panelH);
      gsap.set(card, { top: t.top, width: t.width, height: t.height, borderRadius: t.borderRadius });
      gsap.set(rowRef.current, { paddingLeft: t.padL, paddingRight: t.padR });
      if (desktop && menu !== "closed") setMenu("closed");
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [mode, menu, panelH]);

  const closeMenu = useCallback(() => setMenu((m) => (m === "open" ? "closing" : m)), []);

  // Lenis, Esc, фокус в открытой мобильной панели
  useEffect(() => {
    if (menu !== "open") return;
    setScrollLock(lenis, true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
      if (e.key === "Tab" && cardRef.current) {
        const f = cardRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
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
    return () => {
      document.removeEventListener("keydown", onKey);
      setScrollLock(lenis, false);
    };
  }, [menu, lenis, closeMenu]);

  const btnVisible = menu === "closed";
  // мобайл: бургер в тёмном кружке; на внутренних слева ещё кружок со стрелкой и название страницы (есть в меню - показываем).
  // В открытом меню кружков нет
  const round = menu === "closed";
  const back = round && !onHome;
  const pageTitle = site.nav.find((n) => n.href === pathname)?.label;

  return (
    <>
      {/* затемнение под мобильной панелью */}
      <div
        aria-hidden="true"
        onClick={closeMenu}
        className="fixed inset-0 z-40 lg:hidden"
        style={{
          background: "var(--menu-dim)",
          opacity: menu === "open" ? 1 : 0,
          pointerEvents: menu === "open" ? "auto" : "none",
          transition: "opacity .6s ease",
        }}
      />

      <header
        ref={cardRef}
        data-menu={menu}
        inert={popup}
        className={`fixed top-2 left-1/2 z-50 h-14 w-full -translate-x-1/2 lg:top-0 overflow-hidden lg:h-20 lg:w-[min(1440px,100%)] transition-[translate,opacity] duration-500 ease-out ${popup ? "-translate-y-[160%] opacity-0" : ""}`}
        style={{ color: "var(--ink)" }}
      >
        {/* стекло - отдельный слой, проявляется при морфе */}
        <div ref={glassRef} aria-hidden="true" className="glass pointer-events-none absolute inset-0" style={{ opacity: 0, borderRadius: "inherit" }} />

        {/* открытое меню: лого 40px, сверху 24px, до первого пункта 32px (строка 96px) */}
        <div
          ref={rowRef}
          className={`relative flex justify-between px-5 lg:h-full lg:items-center lg:px-10 ${menu === "closed" ? "h-14 items-center" : "h-24 items-start pt-6"}`}
        >
          {/* логотип: на десктопе есть, на мобайле скрыт (занимает место кружка, чтобы на 320px бургер не выталкивало за край).
              Мобайл, не главная: на месте логотипа круглая кнопка со стрелкой, всегда ведёт на главную */}
          <div className="relative z-10 shrink-0 max-lg:w-12">
            <HeaderLogo className="max-lg:invisible relative z-10 shrink-0" menuOpen={menu === "open"} top={menu !== "closed"} small={mode === "glass" || mode === "compact"} />
            {/* заголовок страницы уже есть в H1, поэтому для дикторов надпись скрыта */}
            {back && pageTitle && <span aria-hidden="true" className="header-page t-menu">{pageTitle}</span>}
            {back && (
              <Link href="/" aria-label={site.ui.toHome} className="absolute top-1/2 left-0 z-10 flex size-12 -translate-y-1/2 items-center justify-center lg:hidden">
                <span aria-hidden="true" className="header-round" />
                <Arrow dir="left" size={18} />
              </Link>
            )}
          </div>

          <nav aria-label={site.ui.menu} className="hidden min-w-0 flex-1 justify-center px-6 lg:flex">
            {/* не на главной пунктов на один больше («Главная»): на 1024-1279 отступы меньше, чтобы не залезть под кнопку */}
            <ul className={`flex xl:gap-10 ${onHome ? "gap-7" : "gap-4"}`}>
              {navItems(pathname).map((item) => {
                const isActive = isNavActive(item.href, pathname, active);
                return (
                  <li key={item.href} className="relative">
                    <Link
                      href={navHref(item.href, pathname)}
                      className="t-nav hover-fill-host hit whitespace-nowrap"
                      aria-current={isActive ? "page" : undefined}
                    >
                      <HoverFill>{item.label}</HoverFill>
                    </Link>
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-2.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-accent"
                      style={{ opacity: isActive ? 1 : 0, transition: "opacity .3s" }}
                    />
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className={`relative z-10 flex shrink-0 items-center gap-3 ${menu === "open" ? "-mt-1 lg:mt-0" : ""}`}>
            <button
              ref={btnRef}
              type="button"
              onClick={() => openBooking()}
              tabIndex={btnVisible ? 0 : -1}
              aria-hidden={!btnVisible}
              className="btn btn--primary hit header-btn h-10 shrink-0 rounded-full px-[18px] lg:px-5"
              style={{ opacity: 0, visibility: btnVisible ? "visible" : "hidden", transition: "var(--btn-transition)", pointerEvents: btnVisible ? "auto" : "none" }}
            >
              <span>{site.ui.signUp}</span>
              <span className="btn__arrow hidden lg:inline-flex" aria-hidden="true">
                <Arrow dir="up-right" />
              </span>
            </button>

            {/* бургер без подписи: две линии 24px, зона нажатия 48×48 */}
            <button
              ref={toggleRef}
              type="button"
              className="relative z-10 flex size-12 items-center justify-center lg:hidden"
              aria-expanded={menu === "open"}
              aria-controls="mobile-menu"
              aria-label={menu === "open" ? site.ui.close : site.ui.menu}
              onClick={() => (menu === "open" ? closeMenu() : setMenu("open"))}
            >
              {round && <span aria-hidden="true" className="header-round" />}
              <span aria-hidden="true" className={`relative block h-[9px] ${round ? "w-[18px]" : "w-6"}`}>
                <span
                  className="absolute top-0 left-0 h-[1.5px] w-full bg-current transition-transform duration-300"
                  style={{ transform: menu === "open" ? "translateY(3.75px) rotate(45deg)" : "none" }}
                />
                <span
                  className="absolute bottom-0 left-0 h-[1.5px] w-full bg-current transition-transform duration-300"
                  style={{ transform: menu === "open" ? "translateY(-3.75px) rotate(-45deg)" : "none" }}
                />
              </span>
            </button>
          </div>
        </div>

        {menu !== "closed" && <MobileMenuPanel onClose={closeMenu} collection={collection} />}
      </header>
    </>
  );
}
