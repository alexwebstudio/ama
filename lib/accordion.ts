"use client";

import { useRef, type RefObject } from "react";
import { gsap, useGSAP, prefersReducedMotion, ScrollTrigger } from "@/lib/gsap";

/**
 * Плавный аккордеон (Почему выбирают нас, FAQ):
 * высота - power2.inOut .8s; содержимое - opacity 0 → 1 с задержкой .2s за .5s; фото внутри - Blur In .9s.
 * Закрытие соседнего пункта и открытие нового идут одновременно (оба пункта анимируются в одном кадре).
 * Высоту в разметке задаём только при первом рендере - дальше её ведёт GSAP.
 */
export function useAccordion(
  open: boolean,
  panelRef: RefObject<HTMLElement | null>,
  innerRef: RefObject<HTMLElement | null>,
  imgRef?: RefObject<HTMLElement | null>,
) {
  const mounted = useRef(false);
  useGSAP(
    () => {
      const panel = panelRef.current;
      const inner = innerRef.current;
      if (!panel || !inner) return;
      if (!mounted.current) {
        mounted.current = true;
        return;
      }
      const img = imgRef?.current;
      gsap.killTweensOf([panel, inner, ...(img ? [img] : [])]);
      if (prefersReducedMotion()) {
        gsap.set(panel, { height: open ? "auto" : 0 });
        gsap.set(inner, { opacity: open ? 1 : 0 });
        if (img) gsap.set(img, { filter: "none", scale: 1 });
        return;
      }
      if (open) {
        gsap.to(panel, { height: "auto", duration: 0.8, ease: "power2.inOut", onComplete: () => ScrollTrigger.refresh() });
        gsap.fromTo(inner, { opacity: 0 }, { opacity: 1, delay: 0.2, duration: 0.5, ease: "sine.out" });
        if (img)
          gsap.fromTo(
            img,
            { filter: "blur(10px)", scale: 1.03 },
            { filter: "blur(0px)", scale: 1, delay: 0.2, duration: 0.9, ease: "power2.out", clearProps: "filter,transform" },
          );
      } else {
        gsap.to(panel, { height: 0, duration: 0.8, ease: "power2.inOut", onComplete: () => ScrollTrigger.refresh() });
        gsap.to(inner, { opacity: 0, duration: 0.4, ease: "sine.out" });
      }
    },
    { dependencies: [open] },
  );
}
