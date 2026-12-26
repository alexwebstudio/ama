"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";
import { Button } from "@/components/ui/Button";
import { useBooking } from "@/components/booking/BookingProvider";
import { useProgramPopup } from "@/components/programs/ProgramPopupProvider";

const c = site.collection;
const t = c.toast;
/** визит = вкладка браузера: переживает переходы и перезагрузку страницы */
const START = "ama-collection-start";
const DONE = "ama-collection-done";
const CHECK = 300;
/** столько экран должен быть свободен, чтобы плашка не выскакивала сразу вслед за закрытым попапом */
const CALM = 1200;

function read(key: string) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // хранилище закрыто: плашка просто живёт до перезагрузки страницы
  }
}

/** открыто меню или любой попап (запись, программы, показы, просмотр фото) */
const somethingOpen = () =>
  !!document.querySelector('[data-menu]:not([data-menu="closed"])') ||
  Array.from(document.querySelectorAll('[aria-modal="true"]')).some((el) => el.getClientRects().length > 0);

/**
 * Всплывающая плашка «Наша коллекция»: через delaySeconds после захода, один раз за визит. Экран не затемняет.
 * Мобайл - полоса снизу во всю ширину, с 768px - карточка в правом нижнем углу.
 * Ждёт, пока закроют меню, попап или форму; не показывается на «Достижениях» и страницах оплаты, и пока заполняют форму на странице.
 */
export function CollectionToast() {
  const pathname = usePathname();
  const { isOpen: booking } = useBooking();
  const { openId } = useProgramPopup();
  const [due, setDue] = useState(false);
  const [done, setDone] = useState(false);
  const [free, setFree] = useState(false);
  // начали заполнять форму на странице: до ухода с неё не мешаем
  const filling = useRef(false);
  // когда экран в последний раз был занят попапом, меню или формой
  const busyAt = useRef(0);

  // отсчёт от захода на сайт
  useEffect(() => {
    if (read(DONE)) return;
    const start = Number(read(START)) || Date.now();
    write(START, String(start));
    const id = window.setTimeout(() => setDue(true), Math.max(0, start + t.delaySeconds * 1000 - Date.now()));
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    filling.current = false;
    const onForm = (e: Event) => {
      if ((e.target as Element | null)?.closest?.("main form")) filling.current = true;
    };
    document.addEventListener("focusin", onForm);
    document.addEventListener("pointerdown", onForm);
    return () => {
      document.removeEventListener("focusin", onForm);
      document.removeEventListener("pointerdown", onForm);
    };
  }, [pathname]);

  // закрыли запись или попап: пауза CALM, прежде чем показаться
  const popup = booking || openId !== null;
  useEffect(() => {
    if (!popup) return;
    return () => {
      busyAt.current = Date.now();
    };
  }, [popup]);

  const allowed = due && !done && !popup && pathname !== "/achievements" && !pathname.startsWith("/pay");
  useEffect(() => {
    if (!allowed) return;
    const check = () => {
      if (filling.current || somethingOpen()) {
        busyAt.current = Date.now();
        setFree(false);
      } else if (Date.now() - busyAt.current >= CALM) setFree(true);
    };
    const first = window.setTimeout(check, 50);
    const id = window.setInterval(check, CHECK);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
      busyAt.current = Date.now();
      setFree(false);
    };
  }, [allowed]);

  const shown = allowed && free;
  const finish = () => {
    write(DONE, "1");
    setDone(true);
  };

  if (!due) return null;
  return (
    <aside
      data-collection-toast=""
      aria-label={t.title}
      inert={!shown}
      className={`fixed inset-x-0 bottom-0 z-30 bg-surface px-5 pt-6 pb-[calc(20px+env(safe-area-inset-bottom))] shadow-[0_-12px_40px_rgba(0,0,0,.45)] transition-[transform,opacity,visibility] duration-600 ease-out motion-reduce:transition-none md:right-6 md:bottom-6 md:left-auto md:w-[380px] md:p-7 md:shadow-[0_16px_48px_rgba(0,0,0,.5)] ${
        shown ? "" : "invisible translate-y-full md:translate-y-6 md:opacity-0"
      }`}
    >
      <p className="t-h3 pr-14">{t.title}</p>
      <p className="t-body mt-2 text-ink-soft">
        {t.text.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </p>
      <Button variant="gold" href={c.href} onClick={finish} className="mt-5 w-full">
        {t.cta}
      </Button>
      <button
        type="button"
        aria-label={site.ui.close}
        onClick={finish}
        className="glass gold-fill absolute top-3 right-3 flex size-11 items-center justify-center rounded-full text-ink [transition:var(--btn-transition)]"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
          <path d="M5 5l14 14M19 5 5 19" />
        </svg>
      </button>
    </aside>
  );
}
