"use client";

import { Arrow } from "@/components/ui/Arrow";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";

/**
 * Карта с меткой студии. Грузится лениво (когда секция подходит к экрану).
 *
 * Почему Яндекс, а не 2ГИС: публичный JS API 2ГИС (maps.api.2gis.ru/2.0) без ключа
 * загружается, но отдаёт пустые тайлы - улиц не видно. Виджет Яндекса (map-widget)
 * работает без ключа. Кнопка ведёт в 2ГИС (site.contacts.gis2Url).
 * Когда у клиента будет ключ 2ГИС MapGL - заменить iframe на MapGL.
 *
 * Мобайл и тач-экраны: вместо iframe - статичная картинка (public/images/map-static.jpg)
 * и кнопка «Маршрут»: iframe карты тяжёлый и мешает скроллу на iPhone.
 * На десктопе та же картинка лежит под iframe: пока Яндекс грузится (или заблокирован), вместо пустого прямоугольника видна карта.
 */
export function MapEmbed({ className = "", route = true }: { className?: string; /** кнопка «Маршрут» на карте */ route?: boolean }) {
  const c = site.contacts;
  const wrapRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  // по умолчанию - статичная картинка; iframe только на десктопе с мышью
  const [interactive, setInteractive] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || window.matchMedia("(max-width: 767px), (pointer: coarse)").matches) return;
    setInteractive(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const { lat, lng } = c.coords;
  const src = `https://yandex.ru/map-widget/v1/?ll=${lng}%2C${lat}&z=${c.mapZoom}&pt=${lng}%2C${lat}%2Cpm2gnm`;

  return (
    <div ref={wrapRef} data-lenis-prevent="" className={`relative overflow-hidden rounded-card border border-line bg-surface ${className}`}>
      <a href={c.gis2Url} target="_blank" rel="noopener" aria-label={site.ui.openIn2gis} className="absolute inset-0 block">
        <Image src="/images/map-static.jpg" alt={site.ui.mapTitle} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
      </a>
      {interactive && visible && (
        <iframe
          title={site.ui.mapTitle}
          src={src}
          onLoad={() => setLoaded(true)}
          className={`absolute inset-0 h-full w-full border-0 transition-opacity duration-500 ${loaded ? "opacity-100" : "pointer-events-none opacity-0"}`}
        />
      )}

      {route && (
        <a
          href={c.gis2Url}
          target="_blank"
          rel="noopener"
          className="btn btn--map absolute bottom-4 left-1/2 z-20 -translate-x-1/2 md:top-3 md:bottom-auto md:left-3 md:translate-x-0"
        >
          <span>{site.ui.openIn2gis}</span>
          <span className="btn__arrow" aria-hidden="true">
            <Arrow dir="up-right" />
          </span>
        </a>
      )}
    </div>
  );
}
