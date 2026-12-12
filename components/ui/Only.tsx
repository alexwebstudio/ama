"use client";

import { useSyncExternalStore, type ReactNode } from "react";

/**
 * Мобайл (<768px) или десктоп - только одна версия блока в DOM.
 * Сервер не знает ширину экрана, поэтому отдаёт обе (вторая скрыта CSS-классом у самого блока),
 * а сразу после загрузки лишняя версия удаляется из DOM вместе с анимациями, картинками и эффектами.
 * При повороте/ресайзе через 768px версия меняется.
 */
const QUERY = "(min-width: 768px)";

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const getSnapshot = () => window.matchMedia(QUERY).matches;
const getServerSnapshot = () => null;

/** true - десктоп, false - мобайл, null - ещё не известно (сервер и гидратация) */
function useIsDesktop(): boolean | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Блок только для мобайла. Дочерний элемент сам должен быть скрыт с 768px (md:hidden). */
export function OnlyMobile({ children }: { children: ReactNode }) {
  return useIsDesktop() === true ? null : <>{children}</>;
}

/** Блок только для десктопа (с 768px). Дочерний элемент сам должен быть скрыт на мобайле (hidden md:… / max-md:hidden). */
export function OnlyDesktop({ children }: { children: ReactNode }) {
  return useIsDesktop() === false ? null : <>{children}</>;
}
