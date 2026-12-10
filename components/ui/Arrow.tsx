/**
 * Стрелка-иконка вместо символов ↗ → ↑ ← (на iPhone они рисуются синими эмодзи).
 * 14px, currentColor, линия 1.5. Всегда декоративная (aria-hidden).
 */
export type ArrowDir = "up-right" | "right" | "up" | "left" | "down";

const ROTATE: Record<ArrowDir, number> = { right: 0, "up-right": -45, up: -90, left: 180, down: 90 };

export function Arrow({ dir = "right", size = 14, className = "" }: { dir?: ArrowDir; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`arrow-icon shrink-0 ${className}`}
      style={{ transform: `rotate(${ROTATE[dir]}deg)` }}
    >
      <path d="M2 7h10M8 3l4 4-4 4" />
    </svg>
  );
}
