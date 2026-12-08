import Image from "next/image";
import Link from "next/link";
import { site, type Program } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { Button } from "@/components/ui/Button";
import { BlurIn } from "@/components/motion/BlurIn";
import { nbHyphen } from "@/lib/format";

/** Карточка программы (разметка карточек «Почему»): фото, затемнение снизу, номер, название, подпись. */
function ProgramCard({ p }: { p: Program }) {
  return (
    <Link
      href={`/programs/${p.id}`}
      data-program-card=""
      className="photo-card block aspect-[3/4] bg-surface"
      aria-label={`${p.num} ${p.title}`}
    >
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
      <span
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: "linear-gradient(180deg, transparent 30%, var(--photo-shade) 100%)" }}
      />
      {/* мобайл: стрелка в правом верхнем углу - видно, что карточка открывается */}
      <span aria-hidden="true" className="pcard-arrow">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 17 17 7M9 7h8v8" />
        </svg>
      </span>
      <span className="m-center absolute inset-x-0 bottom-0 flex flex-col p-6 text-on-photo">
        <span className="t-num pcard-num text-on-photo opacity-75">{p.num}</span>
        <span className="font-heading pcard-title mt-3 leading-[1.1] font-medium uppercase">{nbHyphen(p.title)}</span>
        <span className="t-caps pcard-cap mt-2 opacity-85">{p.caption}</span>
      </span>
    </Link>
  );
}

/** Программы на главной: сетка 3×2, планшет - 2 колонки, мобайл - по одной карточке в ряд. */
export function ProgramsGrid() {
  const { programsSection, programs } = site;
  return (
    <section id="programs" className="section">
      <div className="container-x">
        <Heading text={programsSection.title} className="t-h2" />
        <BlurIn
          childSelector="[data-program-card]"
          className="after-h2 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {programs.map((p) => (
            <ProgramCard key={p.id} p={p} />
          ))}
        </BlurIn>
        <div className="mt-10 flex justify-center md:mt-14">
          <Button variant="link" href="/programs">
            {site.ui.allPrograms}
          </Button>
        </div>
      </div>
    </section>
  );
}
