import { Arrow } from "@/components/ui/Arrow";
import Image from "next/image";
import { site, hasPhoto, type Program } from "@/content/site";
import { ProgramTextCard } from "@/components/sections/ProgramsGrid";
import { ProgramLink } from "@/components/programs/ProgramLink";
import { CardVideo } from "@/components/programs/ProgramVideo";
import { BlurIn } from "@/components/motion/BlurIn";
import { HoverFill } from "@/components/ui/HoverFill";
import { nbHyphen } from "@/lib/format";

/** Карточка программы: фото 4:5 → номер → название → подпись → «Подробнее →». Вся карточка открывает попап программы.
 * Мобайл: всё на фото, как у карточек показов - номер слева сверху, стрелка справа, название и подпись внизу. */
function ProgramCard({ p }: { p: Program }) {
  if (!hasPhoto(p.image)) return <ProgramTextCard p={p} headingAs="h2" />;
  return (
    <ProgramLink id={p.id} className="photo-card-host hover-fill-host group relative flex flex-col">
      <span className="photo-card block aspect-[4/5] w-full bg-surface">
        <span className="photo-card__zoom">
          <Image
            src={p.image}
            alt={p.imageAlt}
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            data-blur-scale=""
            className="content-img object-cover"
            style={{ objectPosition: p.imagePosition }}
          />
          {p.video && <CardVideo src={p.video} position={p.imagePosition} />}
        </span>
        <span aria-hidden="true" className="show-shade md:hidden" />
        <span aria-hidden="true" className="pcard-arrow">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
        </span>
      </span>
      <span className="t-num max-md:absolute max-md:top-5 max-md:left-5 max-md:text-on-photo md:mt-5">{p.num}</span>
      <div className="max-md:absolute max-md:inset-x-0 max-md:bottom-0 max-md:p-5 max-md:text-on-photo md:contents">
        <h2 className="t-h3 md:mt-3">{nbHyphen(p.title)}</h2>
        <span className="t-label block max-md:mt-1 max-md:opacity-85 md:mt-2 md:text-ink-soft">{p.caption}</span>
      </div>
      <span className="btn-link mt-6 self-start max-md:!hidden">
        <HoverFill>{site.programsPage.more}</HoverFill>
        <Arrow dir="right" />
      </span>
    </ProgramLink>
  );
}

/** Сетка карточек программ, с 768px 3 карточки в ряд, мобайл - по одной. */
export function ProgramCards() {
  return (
    <BlurIn childSelector="[data-program-card]" className="grid grid-cols-1 gap-card md:grid-cols-3 md:gap-card-rows">
      {site.programs.map((p) => (
        <ProgramCard key={p.id} p={p} />
      ))}
    </BlurIn>
  );
}
