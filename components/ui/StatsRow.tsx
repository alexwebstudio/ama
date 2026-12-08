import type { Stat } from "@/content/site";
import { BlurIn } from "@/components/motion/BlurIn";

/**
 * Ряд из 4 цифр: 2×2 на мобайле/планшете (с линиями между ячейками), 4 в ряд на десктопе.
 * Мобайл: текст в ячейках по центру; с 768px - слева, как раньше.
 */
export function StatsRow({ stats, className = "" }: { stats: Stat[]; className?: string }) {
  return (
    <BlurIn
      as="ul"
      childSelector="li"
      stagger={0.08}
      className={`grid grid-cols-2 border-t border-line lg:grid-cols-12 ${className}`}
    >
      {stats.map((s, i) => (
        <li
          key={s.label}
          className={[
            "flex flex-col items-center px-3 py-6 text-center md:items-start md:px-0 md:pr-4 md:text-left lg:col-span-3 lg:pt-7 lg:pr-6 lg:pb-0",
            // 2×2: линия слева у правой колонки, сверху у второй строки
            i % 2 === 1 ? "border-l border-line md:pl-4 lg:pl-6" : "",
            i >= 2 ? "border-t border-line lg:border-t-0" : "",
            // десктоп: линия слева у всех, кроме первой
            i === 2 ? "lg:border-l lg:pl-6" : "",
          ].join(" ")}
        >
          <div className="t-stat">{s.value}</div>
          <div className="t-caps mt-4 text-[15px]">{s.label}</div>
          {s.text && <p className="t-small mt-4 max-w-[28ch] text-ink-soft md:mt-5">{s.text}</p>}
        </li>
      ))}
    </BlurIn>
  );
}
