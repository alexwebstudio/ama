"use client";

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { setScrollLock, useLenis } from "@/components/motion/SmoothScroll";
import type { GroupId, ProgramId, ServiceId } from "@/content/site";
import type { BookingState } from "./types";

const BookingModal = dynamic(() => import("./BookingModal").then((m) => m.BookingModal), { ssr: false });

export type OpenOptions = {
  /** предвыбор услуги */
  service?: ServiceId;
  /** предвыбор группы */
  group?: GroupId;
  /** программа (кнопка в попапе программы) */
  program?: ProgramId;
  /** данные прошлой попытки (страница «Оплата не прошла») */
  restore?: BookingState;
};

type BookingCtx = {
  /** форма записи; можно предвыбрать услугу и группу */
  open: (opts?: OpenOptions) => void;
  close: () => void;
  isOpen: boolean;
};

const Ctx = createContext<BookingCtx>({ open: () => {}, close: () => {}, isOpen: false });

export function useBooking() {
  return useContext(Ctx);
}

type State = { kind: "none"; key: number } | ({ kind: "booking"; key: number } & OpenOptions);

export function BookingProvider({ children }: { children: ReactNode }) {
  const lenis = useLenis();
  const [state, setState] = useState<State>({ kind: "none", key: 0 });

  const open = useCallback((opts?: OpenOptions) => {
    setState((s) => ({ kind: "booking", key: s.key + 1, ...opts }));
  }, []);
  const close = useCallback(() => setState((s) => ({ kind: "none", key: s.key })), []);

  const isOpen = state.kind !== "none";
  useEffect(() => {
    setScrollLock(lenis, isOpen);
  }, [isOpen, lenis]);

  const value = useMemo(() => ({ open, close, isOpen }), [open, close, isOpen]);

  return (
    <Ctx.Provider value={value}>
      {children}
      {state.kind === "booking" && (
        <BookingModal
          key={state.key}
          initialService={state.service}
          initialGroup={state.group}
          initialProgram={state.program}
          restore={state.restore}
          onClosed={close}
        />
      )}
    </Ctx.Provider>
  );
}
