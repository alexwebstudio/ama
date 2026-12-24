"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import { useProgramPopup } from "./ProgramPopupProvider";

/** Видна ли на экране хотя бы часть элемента (share - какая доля). */
function useInView(ref: RefObject<HTMLElement | null>, share: number) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting && e.intersectionRatio >= share), { threshold: [0, share] });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, share]);
  return inView;
}

/** Запуск без звука. onBlocked - браузер не разрешил автозапуск (на iPhone так в режиме энергосбережения). */
function playMuted(el: HTMLVideoElement, onBlocked?: () => void) {
  // React не всегда ставит атрибут muted, а без него iPhone автозапуск не разрешает
  el.muted = true;
  el.play().catch((e: unknown) => {
    if (e instanceof DOMException && e.name === "NotAllowedError") onBlocked?.();
  });
}

/**
 * Превью на карточке программы: поверх фото-заставки идёт короткий ролик по кругу, без звука.
 * Загружается и играет, только когда карточка на экране; открыт попап - пауза. «Меньше движения» - остаётся заставка.
 */
export function CardVideo({ src, position }: { src: string; position?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const inView = useInView(ref, 0.35);
  const { openId } = useProgramPopup();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView || openId || prefersReducedMotion()) return;
    if (!el.src) el.src = src;
    playMuted(el);
    return () => el.pause();
  }, [inView, openId, src]);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      aria-hidden="true"
      tabIndex={-1}
      onPlaying={() => setShown(true)}
      className={`content-img absolute inset-0 size-full object-cover ${shown ? "" : "opacity-0"}`}
      style={{ objectPosition: position }}
    />
  );
}

/**
 * Видео в галерее попапа: на всю рамку, без полос по бокам. Играет только текущее (current) и только на экране;
 * закончилось - onEnded включает следующее. next - следующее по очереди, подгружается заранее.
 */
export function GalleryVideo({ src, position, label, active, current, next, onEnded }: { src: string; position?: string; label: string; active: boolean; current: boolean; next: boolean; onEnded: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const inView = useInView(ref, 0.3);
  // автозапуск недоступен - показываем кнопки плеера, человек включит сам
  const [manual, setManual] = useState(false);
  const wanted = active && (current || next);

  useEffect(() => {
    const el = ref.current;
    if (!el || !wanted) return;
    if (!el.src) el.src = src;
    el.preload = "auto";
  }, [wanted, src]);

  // стало текущим - с начала
  useEffect(() => {
    if (active && current && ref.current?.src) ref.current.currentTime = 0;
  }, [active, current]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !active || !current || !inView) return;
    if (prefersReducedMotion()) setManual(true);
    else playMuted(el, () => setManual(true));
    return () => el.pause();
  }, [active, current, inView]);

  return <video ref={ref} muted playsInline preload="none" disablePictureInPicture controls={manual} aria-label={label} onEnded={onEnded} className="content-img absolute inset-0 size-full object-cover" style={{ objectPosition: position }} />;
}
