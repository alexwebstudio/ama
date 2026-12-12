"use client";

import type { ReactNode } from "react";
import type { ProgramId } from "@/content/site";
import { useProgramPopup } from "./ProgramPopupProvider";

/** Карточка программы: открывает попап. Обычная ссылка на якорь, поэтому работают новая вкладка и «Копировать адрес». */
export function ProgramLink({ id, className, ariaLabel, children }: { id: ProgramId; className: string; ariaLabel?: string; children: ReactNode }) {
  const { open } = useProgramPopup();
  return (
    <a
      id={id}
      href={`#${id}`}
      data-program-card=""
      aria-haspopup="dialog"
      aria-label={ariaLabel}
      className={`anchor ${className}`}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        open(id);
      }}
    >
      {children}
    </a>
  );
}
