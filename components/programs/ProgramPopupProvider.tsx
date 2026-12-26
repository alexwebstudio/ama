"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { programById, showById, site, type ProgramId } from "@/content/site";
import { useBooking } from "@/components/booking/BookingProvider";
import { setScrollLock, useLenis } from "@/components/motion/SmoothScroll";

/** Какие попапы есть на странице: программы (главная, «Программы»), показы и коллекция («Достижения»). */
export type PopupKind = "program" | "show" | "collection";

type PopupCtx = {
  /** открытый попап: id программы или показа (или null) */
  openId: string | null;
  /** открыть попап; если уже открыт другой - заменить его без новой записи в истории */
  open: (id: string) => void;
  /** replace: не возвращаться по истории, а просто убрать якорь (дальше будет переход на другую страницу) */
  close: (replace?: boolean) => void;
  /** состояние из адреса: якорь при загрузке, «Назад» и «Вперёд» */
  sync: () => void;
  /** набор попапов на странице подключён (для якорей в адресе); возвращает отключение */
  mount: (kind: PopupKind) => () => void;
  /** закрыть попап программы и открыть форму записи с этой программой */
  book: (id: ProgramId) => void;
  /** закрыть попап и открыть форму записи на пробное занятие */
  bookTrial: () => void;
};

const Ctx = createContext<PopupCtx | null>(null);

export function useProgramPopup() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useProgramPopup: нет ProgramPopupProvider");
  return ctx;
}

/**
 * Какой попап открыт (программы или показа). Общее для шапки (уезжает вверх), карточек и самих попапов.
 * Якорь в адресе (#defile, #kfd) открывает попап, только если такие попапы есть на этой странице.
 */
export function ProgramPopupProvider({ children }: { children: ReactNode }) {
  const lenis = useLenis();
  const { open: openBooking } = useBooking();
  const [openId, setOpenId] = useState<string | null>(null);
  const current = useRef<string | null>(null);
  // якорь добавили мы (карточкой): при закрытии шаг назад, чтобы не копить записи в истории
  const pushed = useRef(false);
  const kinds = useRef(new Map<PopupKind, number>());

  const idFromHash = useCallback((): string | null => {
    const h = decodeURIComponent(window.location.hash.slice(1));
    if (!h) return null;
    if (kinds.current.get("program") && programById(h)) return h;
    if (kinds.current.get("show") && showById(h)) return h;
    if (kinds.current.get("collection") && h === site.collection.id) return h;
    return null;
  }, []);

  const set = (id: string | null) => {
    current.current = id;
    setOpenId(id);
  };

  const open = useCallback(
    (id: string) => {
      if (idFromHash() !== id) {
        // из одного попапа в другой (миниатюры «Другие показы»): адрес меняется, история не растёт
        if (current.current && idFromHash()) window.history.replaceState(null, "", `#${id}`);
        else {
          window.history.pushState(null, "", `#${id}`);
          pushed.current = true;
        }
      }
      set(id);
    },
    [idFromHash],
  );

  const close = useCallback(
    (replace = false) => {
      set(null);
      if (idFromHash()) {
        if (pushed.current && !replace) window.history.back();
        else window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
      pushed.current = false;
    },
    [idFromHash],
  );

  const sync = useCallback(() => {
    pushed.current = false;
    set(idFromHash());
  }, [idFromHash]);

  const mount = useCallback((kind: PopupKind) => {
    kinds.current.set(kind, (kinds.current.get(kind) ?? 0) + 1);
    return () => {
      kinds.current.set(kind, (kinds.current.get(kind) ?? 1) - 1);
    };
  }, []);

  const book = useCallback(
    (id: ProgramId) => {
      close();
      openBooking({ service: "trial", program: id });
    },
    [close, openBooking],
  );

  const bookTrial = useCallback(() => {
    close();
    openBooking({ service: "trial" });
  }, [close, openBooking]);

  const isOpen = openId !== null;
  useEffect(() => {
    if (!isOpen) return;
    setScrollLock(lenis, true);
    return () => setScrollLock(lenis, false);
  }, [isOpen, lenis]);

  const value = useMemo(() => ({ openId, open, close, sync, mount, book, bookTrial }), [openId, open, close, sync, mount, book, bookTrial]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
