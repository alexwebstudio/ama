import { site } from "@/content/site";
import { Arrow } from "./Arrow";

const cls =
  "glass absolute top-[14px] z-10 flex size-11 items-center justify-center rounded-full t-lead text-ink gold-fill [transition:var(--btn-transition)] md:top-3 md:size-14";

/** Стрелки галерей и слайдеров: парой в левом верхнем углу (в попапе - в одну линию с крестиком, он справа). */
export function SlideArrows({ onPrev, onNext, prev = site.ui.prev, next = site.ui.next }: { onPrev: () => void; onNext: () => void; /** подписи для дикторов */ prev?: string; next?: string }) {
  return (
    <>
      <button type="button" aria-label={prev} onClick={onPrev} className={`${cls} left-3 md:left-4`}>
        <Arrow dir="left" size={18} />
      </button>
      <button type="button" aria-label={next} onClick={onNext} className={`${cls} left-16 md:left-[84px]`}>
        <Arrow dir="right" size={18} />
      </button>
    </>
  );
}
