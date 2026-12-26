"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

type Ym = { (...args: unknown[]): void; a?: unknown[][]; l?: number };
declare global {
  interface Window {
    ym?: Ym;
  }
}

/** Стандартная загрузка Метрики: очередь ym создаётся сразу, сам скрипт качается, когда страница уже загрузилась. */
function start(id: number) {
  const ym: Ym = (...args) => {
    (ym.a = ym.a || []).push(args);
  };
  ym.l = Date.now();
  window.ym = ym;
  // defer: просмотры отправляем сами (ниже), иначе первый посчитался бы дважды
  ym(id, "init", { defer: true, clickmap: true, trackLinks: true, accurateTrackBounce: true });

  const load = () => {
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://mc.yandex.ru/metrika/tag.js?id=${id}`;
    document.head.appendChild(s);
  };
  if (document.readyState === "complete") load();
  else window.addEventListener("load", load, { once: true });
}

/**
 * Яндекс Метрика. Работает только на основном домене: на превью и локально скрипт не загружается.
 * Просмотр - первое открытие и каждый переход на другую страницу; якоря и попапы (#...) просмотром не считаются.
 */
export function Metrika({ id, host }: { id: number; host: string }) {
  const pathname = usePathname();
  const last = useRef<{ path: string; url: string } | null>(null);

  useEffect(() => {
    if (window.location.hostname !== host || last.current?.path === pathname) return;
    if (!window.ym) start(id);
    const url = window.location.href;
    const referer = last.current?.url ?? document.referrer;
    last.current = { path: pathname, url };
    window.ym?.(id, "hit", url, { title: document.title, referer });
  }, [pathname, id, host]);

  return null;
}
