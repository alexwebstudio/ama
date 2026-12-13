"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
}

export { gsap, ScrollTrigger, SplitText, useGSAP };

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Снимает «ожидание JS» с элемента (см. .js-wait в globals.css). */
export function markReady(el: Element | null | undefined) {
  el?.setAttribute("data-anim-ready", "");
}

/** Лёгкий режим (телефон или тач): без Lenis, blur, scale, SplitText, параллакса и бесконечных анимаций. */
export const LITE_QUERY = "(max-width: 767px), (pointer: coarse)";
export function isLite(): boolean {
  return typeof window !== "undefined" && window.matchMedia(LITE_QUERY).matches;
}

/** Триггер появления: «top 95%», один раз. */
export function onEnter(trigger: Element, play: () => void) {
  return ScrollTrigger.create({ trigger, start: "top 95%", once: true, onEnter: play });
}

/**
 * Появление в лёгком режиме: только opacity и y 16 → 0 за .6s, через ScrollTrigger.batch.
 * Что уже на экране при загрузке - не трогаем (контент виден сразу). После анимации стили снимаются.
 */
export function liteReveal(targets: HTMLElement[]) {
  const below = targets.filter((t) => t.getBoundingClientRect().top > window.innerHeight * 0.95);
  if (!below.length) return;
  gsap.set(below, { opacity: 0, y: 16 });
  ScrollTrigger.batch(below, {
    start: "top 95%",
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.06, overwrite: true, clearProps: "opacity,transform" }),
  });
}

/** Перелистывание фото во всех галереях сайта: одно плавное движение. */
export const SLIDE = { duration: 0.8, ease: "power2.inOut" } as const;
