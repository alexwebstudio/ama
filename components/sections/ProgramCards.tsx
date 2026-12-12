import { Arrow } from "@/components/ui/Arrow";
import Image from "next/image";
import Link from "next/link";
import { site, hasPhoto, type Program } from "@/content/site";
import { ProgramTextCard } from "@/components/sections/ProgramsGrid";
import { BlurIn } from "@/components/motion/BlurIn";
import { HoverFill } from "@/components/ui/HoverFill";
import { nbHyphen } from "@/lib/format";

/** Карточка программы: фото 4:5 → номер → название → подпись → «Подробнее →». Вся карточка - ссылка на /programs/[id]. */
function ProgramCard({ p, headingAs: H, wide }: { p: Program; headingAs: "h2" | "h3"; wide: boolean }) {
  if (!hasPhoto(p.image)) return <ProgramTextCard p={p} headingAs={H} />;
  return (
    <Link href={`/programs/${p.id}`} data-program-card="" className="photo-card-host hover-fill-host group m-center flex flex-col">
      <span className={`photo-card block aspect-[4/5] w-full bg-surface ${wide ? "md:aspect-[4/3]" : ""}`}>
        <span className="photo-card__zoom">
          <Image
            src={p.image}
            alt={p.imageAlt}
            fill
            sizes={`(min-width: 768px) ${wide ? 50 : 33}vw, 100vw`}
            data-blur-scale=""
            className="content-img object-cover"
            style={{ objectPosition: p.imagePosition }}
          />
        </span>
      </span>
      <span className="t-num mt-5">{p.num}</span>
      <H className="t-h3 mt-3">{nbHyphen(p.title)}</H>
      <span className="t-label mt-2 text-ink-soft">{p.caption}</span>
      <span className="btn-link mt-6 self-center md:self-start">
        <HoverFill>{site.programsPage.more}</HoverFill>
        <Arrow dir="right" />
      </span>
    </Link>
  );
}

/** Сетка карточек программ, gap 24px: с 768px все в один ряд (3 карточки или 2 пошире, фото 4:3), мобайл - по одной. */
export function ProgramCards({ programs = site.programs, headingAs = "h2" }: { programs?: Program[]; headingAs?: "h2" | "h3" }) {
  const wide = programs.length === 2;
  return (
    <BlurIn childSelector="[data-program-card]" className={`grid grid-cols-1 gap-card-rows ${wide ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
      {programs.map((p) => (
        <ProgramCard key={p.id} p={p} headingAs={headingAs} wide={wide} />
      ))}
    </BlurIn>
  );
}
