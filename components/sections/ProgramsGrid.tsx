import Image from "next/image";
import { site, hasPhoto, type Program } from "@/content/site";
import { Arrow } from "@/components/ui/Arrow";
import { Heading } from "@/components/ui/Heading";
import { Button } from "@/components/ui/Button";
import { ProgramLink } from "@/components/programs/ProgramLink";
import { CardVideo } from "@/components/programs/ProgramVideo";
import { BlurIn } from "@/components/motion/BlurIn";
import { nbHyphen } from "@/lib/format";

/** Карточка программы (разметка карточек «Почему»): фото, затемнение снизу, номер, название, подпись. */
function ProgramCard({ p }: { p: Program }) {
  if (!hasPhoto(p.image)) return <ProgramTextCard p={p} />;
  return (
    <ProgramLink
      id={p.id}
      className="photo-card-host group relative block md:aspect-[3/4] md:overflow-hidden md:rounded-card"
      ariaLabel={`${p.num} ${p.title}`}
    >
      <span className="photo-card block aspect-video bg-surface md:absolute md:inset-0 md:aspect-auto">
      <span className="photo-card__zoom">
        <Image
          src={p.image}
          alt={p.imageAlt}
          fill
          sizes="(min-width: 768px) 33vw, calc(100vw - 40px)"
          data-blur-scale=""
          className="content-img object-cover"
          style={{ objectPosition: p.imagePosition }}
        />
        {p.video && <CardVideo src={p.video} position={p.imagePosition} />}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 hidden md:block"
        style={{ background: "linear-gradient(180deg, transparent 30%, var(--photo-shade) 100%)" }}
      />
      {/* мобайл: стрелка в правом верхнем углу - видно, что карточка открывается */}
      <span aria-hidden="true" className="pcard-arrow">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 17 17 7M9 7h8v8" />
        </svg>
      </span>
      </span>
      <span className="m-center mt-4 flex flex-col md:absolute md:inset-x-0 md:bottom-0 md:mt-0 md:p-card md:text-on-photo">
        <span className="t-num pcard-num hidden text-on-photo opacity-75 md:block">{p.num}</span>
        <span className="t-h3 pcard-title md:mt-3">{nbHyphen(p.title)}</span>
        <span className="t-label pcard-cap mt-2 text-ink-soft md:text-on-photo md:opacity-85">{p.caption}</span>
      </span>
    </ProgramLink>
  );
}

/** Программа без фото (пока заказчик не прислал): текстовая карточка вместо пустой рамки. */
export function ProgramTextCard({ p, headingAs: H = "span" }: { p: Program; headingAs?: "h2" | "h3" | "span" }) {
  return (
    <ProgramLink
      id={p.id}
      className="group m-center flex min-h-[200px] flex-col rounded-card bg-surface p-card transition-colors duration-500 hover:bg-surface-2 md:min-h-[240px]"
    >
      <span className="t-num text-ink-soft">{p.num}</span>
      <H className="t-h3 mt-3">{nbHyphen(p.title)}</H>
      <span className="t-label mt-2 text-ink-soft">{p.caption}</span>
      <span className="btn-link mt-auto self-center pt-6 md:self-start">
        {site.programsPage.more}
        <Arrow dir="right" />
      </span>
    </ProgramLink>
  );
}

/** Программы на главной: 3 карточки в ряд с 768px, мобайл - по одной карточке в ряд. */
export function ProgramsGrid() {
  const { programsSection, programs } = site;
  return (
    <section id="programs" className="section">
      <div className="container-x">
        <Heading text={programsSection.title} className="t-h2" />
        <BlurIn
          childSelector="[data-program-card]"
          className="after-h2 grid grid-cols-1 gap-card-rows md:gap-card md:grid-cols-3"
        >
          {programs.map((p) => (
            <ProgramCard key={p.id} p={p} />
          ))}
        </BlurIn>
        <div className="mt-cta flex justify-center">
          <Button variant="link" href="/programs">
            {site.ui.allPrograms}
          </Button>
        </div>
      </div>
    </section>
  );
}
