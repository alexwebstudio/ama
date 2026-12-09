import Image from "next/image";
import { site } from "@/content/site";

/**
 * Логотип академии из логобука (public/brand, скрипт scripts/logo-cutout.mjs). Светлый (--ink) на тёмном фоне.
 * horizontal - крыло + «American Modeling Academy» в строку; header - она же с утолщёнными линиями (шапка и меню);
 * stacked - вертикальный (подвал, 404, оплата).
 * Высоту задаёт className (h-…), ширина по пропорции.
 */
const FILES = {
  horizontal: { src: "/brand/logo-h.svg", width: 441, height: 144 },
  /** шапка: те же контуры с обводкой - надпись читается на 44-56px */
  header: { src: "/brand/logo-h-header.svg", width: 441, height: 144 },
  stacked: { src: "/brand/logo.svg", width: 269, height: 360 },
} as const;

export function Logo({
  variant = "horizontal",
  className = "",
  priority = false,
}: {
  variant?: keyof typeof FILES;
  className?: string;
  priority?: boolean;
}) {
  const f = FILES[variant];
  return (
    <Image
      src={f.src}
      width={f.width}
      height={f.height}
      alt={site.brand.name}
      priority={priority}
      unoptimized
      draggable={false}
      className={`block w-auto select-none ${className}`}
    />
  );
}
