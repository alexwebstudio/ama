import Image from "next/image";
import Link from "next/link";
import { site, type Program } from "@/content/site";
import { BlurIn } from "@/components/motion/BlurIn";
import { HoverFill } from "@/components/ui/HoverFill";
import { nbHyphen } from "@/lib/format";

/** Карточка программы: фото 4:5 → номер → название → подпись → «Подробнее →». Вся карточка - ссылка на /programs/[id]. */
function ProgramCard({ p, headingAs: H }: { p: Program; headingAs: "h2" | "h3" }) {
  return (
    <Link href={`/programs/${p.id}`} data-program-card="" className="photo-card-host hover-fill-host group m-center flex flex-col">
      <span className="photo-card block aspect-[4/5] w-full bg-surface">
        <span className="photo-card__zoom">
          <Image
            src={p.image}
            alt={p.imageAlt}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            data-blur-scale=""
            className="content-img object-cover"
            style={{ objectPosition: p.imagePosition }}
          />
        </span>
      </span>
      <span className="t-num mt-5">{p.num}</span>
      <H className="font-heading mt-3 text-[24px] leading-[1.1] font-medium uppercase">{nbHyphen(p.title)}</H>
      <span className="font-heading mt-2 text-[14px] leading-[1.3] font-light text-ink-soft uppercase">{p.caption}</span>
      <span className="btn-link mt-6 self-center md:self-start">
        <HoverFill>{site.programsPage.more}</HoverFill>
        <span aria-hidden="true">→</span>
      </span>
    </Link>
  );
}

/** Сетка карточек программ: 3 колонки (планшет 2, мобайл 1), gap 24px. */
export function ProgramCards({ programs = site.programs, headingAs = "h2" }: { programs?: Program[]; headingAs?: "h2" | "h3" }) {
  return (
    <BlurIn childSelector="[data-program-card]" className="grid grid-cols-1 gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
      {programs.map((p) => (
        <ProgramCard key={p.id} p={p} headingAs={headingAs} />
      ))}
    </BlurIn>
  );
}
