"use client";

import Image from "next/image";
import { hasPhoto, isRealPhoto, serviceById, site, type Show } from "@/content/site";
import { formatTenge } from "@/lib/format";
import { Arrow } from "@/components/ui/Arrow";
import { Button } from "@/components/ui/Button";
import { POPUP_BAR } from "@/components/ui/PopupShell";
import { PopupOverlay } from "@/components/ui/PopupOverlay";
import { PopupGallery } from "@/components/programs/PopupGallery";
import { useProgramPopup } from "@/components/programs/ProgramPopupProvider";

const t = site.showPopup;

/** Миниатюра показа: первое настоящее фото; фото ещё нет - номер показа на фоне карточки. */
function Thumb({ show }: { show: Show }) {
  const src = show.images.find(isRealPhoto);
  return (
    <span className="relative flex aspect-[4/5] w-11 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-surface-2 md:w-16">
      {src ? (
        <Image src={src} alt={show.title} fill sizes="64px" className="content-img object-cover object-[50%_20%]" />
      ) : (
        <span aria-hidden="true" className="t-num text-ink-soft">
          {show.num}
        </span>
      )}
    </span>
  );
}

/**
 * Содержимое под галереей - как у попапа программы: название → плашка (город) → описание →
 * вместо «Кто ведёт» - «Другие показы» миниатюрами (открывают попап того показа).
 */
function ShowBody({ show, photos }: { show: Show; /** есть галерея - заголовок заходит на неё; нет - отступ под крестик */ photos: boolean }) {
  const { open } = useProgramPopup();
  const others = site.shows.filter((x) => x.id !== show.id);
  return (
    <div className="m-center relative px-5 pb-6 md:px-10 md:pb-10">
      <h2 id={`popup-${show.id}`} className={`t-h2 pointer-events-none relative ${photos ? "-mt-12 md:-mt-14" : "pt-20 md:pt-24"}`}>
        {show.title}
      </h2>
      {show.place && (
        <ul className="mt-4 flex flex-wrap gap-2 max-md:justify-center md:mt-6">
          <li className="t-label rounded-chip bg-surface-2 px-3 py-2 whitespace-nowrap">{show.place}</li>
        </ul>
      )}
      <div className="mt-5 grid gap-3 md:mt-8 md:grid-cols-2 md:gap-12">
        <p className="t-body">{show.about}</p>
        <p className="t-body">{t.text}</p>
      </div>

      <section className="mt-6 md:mt-10">
        <h3 className="t-h3">{t.otherTitle}</h3>
        <ul className="mt-4 grid gap-2 md:mt-5 md:grid-cols-2 md:gap-4">
          {others.map((x) => (
            <li key={x.id}>
              <a
                href={`#${x.id}`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  open(x.id);
                }}
                className="group flex h-full items-center gap-3 rounded-chip bg-surface p-2 text-left md:gap-4 md:p-3 transition-colors duration-500 hover:bg-surface-2"
              >
                <Thumb show={x} />
                <span className="min-w-0 flex-1">
                  <span className="t-body block">{x.title}</span>
                  {x.place && <span className="t-label mt-1 block text-ink-soft">{x.place}</span>}
                </span>
                <span aria-hidden="true" className="text-ink-soft transition-colors duration-300 group-hover:text-accent">
                  <Arrow dir="right" size={16} />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** Панель внизу - как у попапа программы: слева цена пробного занятия, справа золотая «Записаться». */
function ShowBar() {
  const { bookTrial } = useProgramPopup();
  const trial = serviceById("trial");
  return (
    <div className={`flex shrink-0 items-center justify-between gap-4 max-md:flex-col md:border-t md:border-line md:bg-bg md:px-10 md:py-4 ${POPUP_BAR} max-md:pt-4`}>
      <div className="flex flex-wrap items-baseline gap-x-2 md:gap-x-3">
        <span className="t-price">{trial ? formatTenge(trial.price) : ""}</span>
        <span className="t-label text-ink-soft">{t.trialLabel}</span>
      </div>
      <Button variant="gold" className="shrink-0 max-md:w-full" onClick={bookTrial}>
        {site.ui.signUp}
      </Button>
    </div>
  );
}

/** Попапы показов (главная, «Наши ученики на международных подиумах»): дизайн как у попапов программ. */
export function ShowPopups() {
  return (
    <PopupOverlay
      kind="show"
      items={site.shows.map((show) => ({ show, photos: show.gallery.filter(hasPhoto) })).map(({ show, photos }) => ({
        id: show.id,
        labelledBy: `popup-${show.id}`,
        bar: <ShowBar />,
        body: (active: boolean) => (
          <>
            {photos.length > 0 && <PopupGallery
              title={t.gallery(show.title)}
              items={photos.map((src, i, all) => ({ src, alt: `${show.title}, ${site.ui.photoOf(i + 1, all.length)}`, position: show.galleryPosition?.[src] ?? "50% 25%" }))}
              active={active}
            />}
            <ShowBody show={show} photos={photos.length > 0} />
          </>
        ),
      }))}
    />
  );
}
