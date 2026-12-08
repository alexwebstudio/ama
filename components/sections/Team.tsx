import Image from "next/image";
import { site } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { Button } from "@/components/ui/Button";
import { FadeReveal } from "@/components/motion/FadeReveal";
import { BlurIn } from "@/components/motion/BlurIn";

/**
 * Основатель - большой блок: фото 4:5 слева (кол. 1-6), справа по центру подпись, имя,
 * один золотой разделитель, 3 строки капсом, абзац и девиз. Мобайл: фото сверху.
 */
export function Founder({ nameAs = "h3" }: { nameAs?: "h2" | "h3" }) {
  const f = site.founder;
  return (
    <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
      <BlurIn className="relative aspect-[4/5] overflow-hidden rounded-card bg-surface lg:col-span-6">
        <Image
          src={f.image}
          alt={f.imageAlt}
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          data-blur-scale=""
          className="content-img object-cover"
          style={{ objectPosition: f.imagePosition }}
        />
      </BlurIn>
      <div className="m-center flex flex-col lg:col-span-6">
        <p className="font-heading text-[13px] leading-[1.3] font-light tracking-[.2em] text-ink-soft uppercase">{f.label}</p>
        <Heading as={nameAs} text={f.name} className="t-founder mt-4" />
        <div aria-hidden="true" className="rule-gold mx-auto my-7 w-[120px] max-w-full md:mx-0" />
        <FadeReveal as="ul" childSelector="li" stagger={0.08} className="m-center flex flex-col gap-3">
          {f.roles.map((r) => (
            <li key={r} className="font-heading text-[18px] leading-[1.3] font-light uppercase">
              {r}
            </li>
          ))}
        </FadeReveal>
        <FadeReveal as="p" className="t-body mt-7 max-w-[52ch] text-ink-soft">
          {f.text}
        </FadeReveal>
        {/* девиз - выделен золотой плашкой (как маркер), при переносе плашка повторяется на каждой строке */}
        <p className="font-heading mt-8 text-[22px] leading-[1.5] font-medium uppercase">
          <span className="bg-accent px-1.5 py-0.5 text-on-accent [box-decoration-break:clone] [-webkit-box-decoration-break:clone]">{f.motto}</span>
        </p>
      </div>
    </div>
  );
}

/** Команда: сетка 3 колонки (планшет 2, мобайл 1). Карточки не кликабельные, фото чуть увеличивается при наведении. */
export function TeamGrid({ withFacts = false, nameAs = "h3" }: { withFacts?: boolean; nameAs?: "h2" | "h3" }) {
  const Name = nameAs;
  return (
    <BlurIn as="ul" childSelector="li" className="grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
      {site.teachers.map((t) => (
        <li key={t.id} className="photo-card-host m-center flex flex-col">
          <div className="photo-card aspect-[4/5] w-full bg-surface">
            <div className="photo-card__zoom">
              <Image
                src={t.image}
                alt={t.name}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                data-blur-scale=""
                className="content-img object-cover"
                style={{ objectPosition: t.imagePosition }}
              />
            </div>
          </div>
          <Name className="font-heading mt-4 text-[20px] leading-[1.15] font-medium uppercase">{t.name}</Name>
          <p className="font-heading mt-1.5 text-[14px] leading-[1.3] font-light text-ink-soft uppercase">{t.role}</p>
          {withFacts && (
            <ul className="mt-3 flex flex-col gap-1">
              {t.facts.map((x) => (
                <li key={x} className="text-[14px] leading-[1.5] text-ink-soft">
                  {x}
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </BlurIn>
  );
}

/** Главная - «Команда профессионалов»: основатель + сетка из 6 преподавателей + ссылка на всю команду. */
export function TeamSection() {
  return (
    <section id="team" className="section">
      <div className="container-x">
        <Heading text={site.teachersSection.title} className="t-h2" />
        <div className="after-h2">
          <Founder />
        </div>
        <div className="mt-24">
          <TeamGrid />
        </div>
        <div className="mt-12 flex justify-center md:mt-16 md:justify-start">
          <Button variant="link" href="/teachers">
            {site.ui.allTeam}
          </Button>
        </div>
      </div>
    </section>
  );
}
