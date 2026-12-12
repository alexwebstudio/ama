"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { programById, type ProgramId } from "@/content/site";
import { useBooking } from "@/components/booking/BookingProvider";
import { setScrollLock, useLenis } from "@/components/motion/SmoothScroll";

type PopupCtx = {
  /** открытый попап программы (или null) */
  openId: ProgramId | null;
  open: (id: ProgramId) => void;
  /** replace: не возвращаться по истории, а просто убрать якорь (дальше будет переход на другую страницу) */
  close: (replace?: boolean) => void;
  /** состояние из адреса: якорь при загрузке, «Назад» и «Вперёд» */
  sync: () => void;
  /** закрыть попап и открыть форму записи с этой программой */
  book: (id: ProgramId) => void;
};

const Ctx = createContext<PopupCtx | null>(null);

export function useProgramPopup() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useProgramPopup: нет ProgramPopupProvider");
  return ctx;
}

const idFromHash = (): ProgramId | null => programById(window.location.hash.slice(1))?.id ?? null;

/** Какой попап программы открыт. Общее для шапки (меню, кнопка закрытия), карточек и самого попапа. */
export function ProgramPopupProvider({ children }: { children: ReactNode }) {
  const lenis = useLenis();
  const { open: openBooking } = useBooking();
  const [openId, setOpenId] = useState<ProgramId | null>(null);
  // якорь добавили мы (карточкой): при закрытии шаг назад, чтобы не копить записи в истории
  const pushed = useRef(false);

  const open = useCallback((id: ProgramId) => {
    if (idFromHash() !== id) {
      window.history.pushState(null, "", `#${id}`);
      pushed.current = true;
    }
    setOpenId(id);
  }, []);

  const close = useCallback((replace = false) => {
    setOpenId(null);
    if (idFromHash()) {
      if (pushed.current && !replace) window.history.back();
      else window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    pushed.current = false;
  }, []);

  const sync = useCallback(() => {
    pushed.current = false;
    setOpenId(idFromHash());
  }, []);

  const book = useCallback(
    (id: ProgramId) => {
      close();
      openBooking({ service: "trial", program: id });
    },
    [close, openBooking],
  );

  const isOpen = openId !== null;
  useEffect(() => {
    if (!isOpen) return;
    setScrollLock(lenis, true);
    return () => setScrollLock(lenis, false);
  }, [isOpen, lenis]);

  const value = useMemo(() => ({ openId, open, close, sync, book }), [openId, open, close, sync, book]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
