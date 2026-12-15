"use client";

import Image from "next/image";
import Link from "next/link";
import { hasPhoto, serviceById, site, teacherById, type Program, type ProgramId } from "@/content/site";
import { formatTenge, nbHyphen } from "@/lib/format";
import { Arrow } from "@/components/ui/Arrow";
import { Button } from "@/components/ui/Button";
import { POPUP_BAR } from "@/components/ui/PopupShell";
import { PopupOverlay } from "@/components/ui/PopupOverlay";
import { PopupGallery } from "./PopupGallery";
import { useProgramPopup } from "./ProgramPopupProvider";

const t = site.programsPage;

/**
 * Содержимое под галереей, порядок ведёт к записи: название → для кого (плашки) → описание → чему научится → кто ведёт → результат.
 * Мобайл - в один экран без прокрутки: описание short, без «Чему научится» и «Результата» (текст остаётся в HTML),
 * преподаватели - строкой из трёх карточек (фото и имя).
 */
function PopupBody({ p }: { p: Program }) {
  const teachers = p.teacherIds.map((id) => ({ id, data: teacherById(id) }));
  const section = "mt-5 md:mt-10";
  return (
    <div className="m-center relative px-5 pb-6 md:px-10 md:pb-10">
      <h2 id={`popup-${p.id}`} className="t-h2 pointer-events-none relative -mt-12 md:-mt-14">
        {nbHyphen(p.title)}
      </h2>
      <ul aria-label={t.forWhomTitle} className="mt-4 flex flex-wrap gap-2 max-md:justify-center md:mt-6">
        {t.groupChips.map((x) => (
          <li key={x} className="t-label rounded-chip bg-surface-2 px-3 py-2 whitespace-nowrap">
            {x}
          </li>
        ))}
      </ul>

      <p className="t-body mt-5 md:hidden">{p.short}</p>
      <div className="mt-8 grid grid-cols-2 gap-12 max-md:hidden">
        {p.about.map((x) => (
          <p key={x} className="t-body">
            {x}
          </p>
        ))}
      </div>

      <section className={`${section} max-md:hidden`}>
        <h3 className="t-h3">{t.learnTitle}</h3>
        <ul className="dash-list t-body mt-4 md:mt-5 md:grid md:grid-cols-2 md:gap-x-12">
          {p.learn.map((x) => (
            <li key={x} className="max-md:last:hidden">
              <span>{x}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={section}>
        <h3 className="t-h3">{t.teacherTitle}</h3>
        <ul className="mt-3 grid grid-cols-3 gap-2 md:mt-5 md:gap-4">
          {teachers.map(
            ({ id, data: x }) =>
              x && (
                <li key={id}>
                  <Link href={`/teachers#${id}`} className="group flex h-full items-center gap-3 rounded-chip bg-surface p-2 text-left max-md:flex-col max-md:gap-1.5 max-md:text-center md:gap-4 md:p-3 transition-colors duration-500 hover:bg-surface-2">
                    {hasPhoto(x.image) && (
                      <span className="relative aspect-[4/5] w-11 shrink-0 overflow-hidden rounded-[10px] bg-surface-2 md:w-16">
                        <Image src={x.image} alt={x.name} fill sizes="64px" className="content-img object-cover" style={{ objectPosition: x.imagePosition }} />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="t-body block max-md:text-[13px] max-md:leading-tight">{x.name}</span>
                      <span className="t-label mt-1 block text-ink-soft max-md:hidden">{x.role}</span>
                    </span>
                    <span aria-hidden="true" className="text-ink-soft transition-colors duration-300 group-hover:text-accent max-md:hidden">
                      <Arrow dir="right" size={16} />
                    </span>
                  </Link>
                </li>
              ),
          )}
        </ul>
      </section>

      <section className={`${section} max-md:hidden`}>
        <h3 className="t-h3">{t.resultTitle}</h3>
        <ul className="mt-5 grid grid-cols-3 gap-4">
          {p.results.map((x) => (
            <li key={x} className="t-body border-t border-line pt-4">
              {x}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** Прилипшая панель внизу попапа: слева цена, справа «Записаться» (мобайл - тоже в одну строку, чтобы попап влез в экран). */
function PopupBar({ id }: { id: ProgramId }) {
  const { book } = useProgramPopup();
  const month = serviceById("month");
  const trial = serviceById("trial");
  return (
    <div className={`flex shrink-0 items-center justify-between gap-4 md:border-t md:border-line md:bg-bg md:px-10 md:py-4 ${POPUP_BAR}`}>
      <div className="flex flex-wrap items-baseline gap-x-2 md:gap-x-3">
        <span className="t-price">{month ? formatTenge(month.price) : ""}</span>
        <span className="t-label text-ink-soft">{site.ui.perMonth}</span>
        {trial && <span className="t-body ml-5 text-ink-soft max-lg:hidden">{t.trialPrice(formatTenge(trial.price))}</span>}
      </div>
      <Button variant="gold" className="shrink-0" onClick={() => book(id)}>
        {site.ui.signUp}
      </Button>
    </div>
  );
}

/**
 * Попапы программ: один компонент для главной и «Программ». Оверлей, анимация, фокус и якорь в адресе - PopupOverlay
 * (общий с попапами показов). Прокручивается только середина попапа: закрытие и панель с ценой видны всегда.
 */
export function ProgramPopups() {
  return (
    <PopupOverlay
      kind="program"
      items={site.programs.map((p) => ({
        id: p.id,
        labelledBy: `popup-${p.id}`,
        bar: <PopupBar id={p.id} />,
        body: (active: boolean) => (
          <>
            <PopupGallery title={t.gallery(p.title)} items={p.gallery} active={active} />
            <PopupBody p={p} />
          </>
        ),
      }))}
    />
  );
}
