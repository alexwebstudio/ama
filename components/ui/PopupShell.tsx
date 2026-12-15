import type { ReactNode, Ref } from "react";
import { site } from "@/content/site";

/**
 * Общая оболочка попапов (запись и программа). Мобайл - одинаковая: весь экран, содержимое от самого верха,
 * крестик в правом верхнем углу (вне прокрутки, на тёмной подложке - виден на любом фото), внизу панель с кнопкой (POPUP_BAR).
 * С 768px размеры свои у каждого попапа (*Class); с title - строка «подпись + Закрыть» вместо крестика.
 */
/** нижняя панель с кнопкой, мобайл */
export const POPUP_BAR = "max-md:border-t max-md:border-line max-md:bg-bg max-md:px-5 max-md:pt-3 max-md:pb-[calc(12px+env(safe-area-inset-bottom))]";

export function PopupShell({
  id,
  labelledBy,
  hidden,
  onClose,
  panelRef,
  title,
  panelClass = "",
  scrollClass = "",
  closeRow = false,
  bar,
  children,
}: {
  id: string;
  labelledBy: string;
  hidden?: boolean;
  onClose: () => void;
  panelRef?: Ref<HTMLDivElement>;
  /** подпись в шапке попапа, с 768px */
  title?: ReactNode;
  panelClass?: string;
  scrollClass?: string;
  /**
   * крестик в своей строке над прокруткой (попапы с галереей): прокручиваемое фото и стрелки галереи
   * уходят под край строки и никогда не оказываются под крестиком. С 768px - только если нет title.
   */
  closeRow?: boolean;
  /** панель под прокруткой */
  bar?: ReactNode;
  /** содержимое прокрутки */
  children: ReactNode;
}) {
  return (
    <div
      ref={panelRef}
      hidden={hidden}
      data-popup-panel={id}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      className={`relative flex h-[100dvh] w-full flex-col overflow-hidden rounded-t-[var(--radius)] bg-bg md:h-auto ${panelClass}`}
    >
      {title && (
        <div className="flex shrink-0 items-center justify-between px-10 pt-8 pb-4 max-md:hidden">
          {title}
          <button data-popup-close="" type="button" onClick={onClose} className="t-label -my-2 py-2">
            {site.ui.close}
          </button>
        </div>
      )}
      {closeRow && (
        <div className={`flex shrink-0 justify-end px-3 pt-3 pb-2 md:px-4 md:pt-4 ${title ? "md:hidden" : ""}`}>
          <CloseButton onClose={onClose} />
        </div>
      )}
      {/* прокрутка внутри панели (Lenis не перехватывает) */}
      <div
        data-popup-scroll=""
        data-lenis-prevent=""
        tabIndex={-1}
        className={`no-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain outline-none ${scrollClass}`}
      >
        {children}
      </div>
      {bar}
      {!closeRow && <CloseButton onClose={onClose} className={`absolute top-3 right-3 z-20 md:top-4 md:right-4 ${title ? "md:hidden" : ""}`} />}
    </div>
  );
}

/** Круглый крестик закрытия: тёмная подложка, видна на любом фото. */
function CloseButton({ onClose, className = "" }: { onClose: () => void; className?: string }) {
  return (
    <button
      data-popup-close=""
      type="button"
      aria-label={site.ui.close}
      onClick={onClose}
      className={`glass gold-fill flex size-12 items-center justify-center rounded-full text-ink [transition:var(--btn-transition)] ${className}`}
      style={{ background: "rgba(18, 17, 16, .82)" }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
        <path d="M5 5l14 14M19 5 5 19" />
      </svg>
    </button>
  );
}
