import { Arrow } from "@/components/ui/Arrow";
import Link from "next/link";
import { Heading } from "@/components/ui/Heading";

/** Разметка служебных текстовых страниц (политика, соглашение). Раздел: один или несколько абзацев. */
export function LegalPage({
  title,
  edition,
  titleClassName = "",
  sections,
  back,
}: {
  title: string;
  edition?: string;
  /** доп. классы заголовка (мобайл: h2-fit для длинного слова) */
  titleClassName?: string;
  sections: { title: string; text: string | string[] }[];
  back: string;
}) {
  return (
    <section id="top" className="section pt-[160px] md:pt-[180px] lg:pt-[200px]">
      <div className="container-x">
        <Heading text={title} as="h1" className={`t-h2 md:max-w-[18ch] ${titleClassName}`} animate={false} />
        <div className="after-h2 flex max-w-[64ch] flex-col gap-8">
          {edition && <p className="t-small text-ink-soft">{edition}</p>}
          {sections.map((s) => (
            <div key={s.title}>
              <h2 className="t-h3">{s.title}</h2>
              {(Array.isArray(s.text) ? s.text : [s.text]).map((p) => (
                <p key={p} className="t-body mt-3 text-ink-soft [overflow-wrap:anywhere]">
                  {p}
                </p>
              ))}
            </div>
          ))}
          <Link href="/" className="btn-link mt-6 self-start">
            <Arrow dir="left" />
            {back}
          </Link>
        </div>
      </div>
    </section>
  );
}
