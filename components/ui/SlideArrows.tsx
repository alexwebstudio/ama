import { site } from "@/content/site";
import { Arrow } from "./Arrow";

const cls =
  "glass absolute z-10 flex size-11 items-center justify-center rounded-full t-lead text-ink gold-fill [transition:var(--btn-transition)] md:size-14";
const top = "top-[14px] md:top-3";
const bottom = "bottom-[14px] md:bottom-3";

/**
 * Стрелки галерей и слайдеров: парой в левом верхнем углу (в попапе - в одну линию с крестиком, он справа).
 * low - в правом нижнем: на обложках сверху название журнала, снизу слева подпись фотографа.
 */
export function SlideArrows({ onPrev, onNext, low = false }: { onPrev: () => void; onNext: () => void; low?: boolean }) {
  return (
    <>
      <button type="button" aria-label={site.ui.prev} onClick={onPrev} className={`${cls} ${low ? `${bottom} right-16 md:right-[84px]` : `${top} left-3 md:left-4`}`}>
        <Arrow dir="left" size={18} />
      </button>
      <button type="button" aria-label={site.ui.next} onClick={onNext} className={`${cls} ${low ? `${bottom} right-3 md:right-4` : `${top} left-16 md:left-[84px]`}`}>
        <Arrow dir="right" size={18} />
      </button>
    </>
  );
}
