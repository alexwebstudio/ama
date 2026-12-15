"use client";

import type { ReactNode } from "react";
import { useProgramPopup } from "@/components/programs/ProgramPopupProvider";

/** Карточка показа на главной: открывает попап показа. Обычная ссылка на якорь, как у карточки программы. */
export function ShowLink({ id, className = "", children }: { id: string; className?: string; children: ReactNode }) {
  const { open } = useProgramPopup();
  return (
    <a
      id={id}
      href={`#${id}`}
      data-show-card=""
      aria-haspopup="dialog"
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
