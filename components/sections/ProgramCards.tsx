import { Arrow } from "@/components/ui/Arrow";
import Image from "next/image";
import { site, hasPhoto, type Program } from "@/content/site";
import { ProgramTextCard } from "@/components/sections/ProgramsGrid";
import { ProgramLink } from "@/components/programs/ProgramLink";
import { CardVideo } from "@/components/programs/ProgramVideo";
import { BlurIn } from "@/components/motion/BlurIn";
import { HoverFill } from "@/components/ui/HoverFill";
import { nbHyphen } from "@/lib/format";

/** Карточка программы: фото 4:5 → номер → название → подпись → «Подробнее →». Вся карточка открывает попап программы. */
function ProgramCard({ p }: { p: Program }) {
  if (!hasPhoto(p.image)) return <ProgramTextCard p={p} headingAs="h2" />;
  return (
    <ProgramLink id={p.id} className="photo-card-host hover-fill-host group m-center flex flex-col">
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
      </span>
      <span className="t-num mt-5">{p.num}</span>
      <h2 className="t-h3 mt-3">{nbHyphen(p.title)}</h2>
      <span className="t-label mt-2 text-ink-soft">{p.caption}</span>
      <span className="btn-link mt-6 self-center md:self-start">
        <HoverFill>{site.programsPage.more}</HoverFill>
        <Arrow dir="right" />
      </span>
    </ProgramLink>
  );
}

/** Сетка карточек программ, gap 24px: с 768px 3 карточки в ряд, мобайл - по одной. */
export function ProgramCards() {
  return (
    <BlurIn childSelector="[data-program-card]" className="grid grid-cols-1 gap-card-rows md:grid-cols-3">
      {site.programs.map((p) => (
        <ProgramCard key={p.id} p={p} />
      ))}
    </BlurIn>
  );
}
