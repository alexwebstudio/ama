"use client";

import { useRef } from "react";
import { useGSAP, prefersReducedMotion, markReady, onEnter, isLite, liteReveal } from "@/lib/gsap";
import { splitStaggerSet, splitStaggerTo, type SplitMode } from "@/lib/effects";
import type { MotionProps } from "./types";

type Props = MotionProps & { mode?: SplitMode };

/**
 * 3.1 Split Stagger - буквы/слова поднимаются каскадом с наклоном.
 * Переносы строк одинаковые до, во время и после анимации:
 * - сплит делается только после загрузки шрифтов (document.fonts.ready), иначе слова меряются по запасному шрифту;
 * - слова держатся целиком (inline-block + nowrap), дефисы в заголовках - неразрывные (lib/format.ts → nbHyphen);
 * - после анимации revert() не вызывается: обёртки слов остаются, снимаются только transform/opacity.
 */
export function SplitStagger({
  as: Tag = "div",
  mode = "words",
  trigger = "scroll",
  delay = 0,
  playKey,
  children,
  ...rest
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (prefersReducedMotion()) return markReady(el);
      if (isLite()) {
        // телефон: без blur/scale/маски - только лёгкое появление; при загрузке страницы - сразу видно
        if (trigger !== "load") liteReveal([el]);
        return markReady(el);
      }
      let cancelled = false;
      let revert: (() => void) | undefined;
      let st: { kill: () => void } | undefined;
      el.style.visibility = "hidden";
      const fontsReady = document.fonts?.ready ?? Promise.resolve();
      fontsReady.then(() => {
        if (cancelled || !el.isConnected) return;
        const { split, parts } = splitStaggerSet(el, mode);
        revert = () => split.revert();
        el.style.visibility = "";
        markReady(el);
        const play = () => splitStaggerTo(parts, mode, delay);
        if (trigger === "load") play();
        else st = onEnter(el, play);
      });
      return () => {
        cancelled = true;
        st?.kill();
        revert?.();
        el.style.visibility = "";
      };
    },
    { dependencies: [playKey, mode], revertOnUpdate: true },
  );

  return (
    <Tag ref={ref} data-anim="" {...rest}>
      {children}
    </Tag>
  );
}
