import Image from "next/image";
import { site, hasPhoto } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { Button } from "@/components/ui/Button";
import { FadeReveal } from "@/components/motion/FadeReveal";
import { BlurIn } from "@/components/motion/BlurIn";

/**
 * Основатель - большой блок: фото 4:5 слева (кол. 1-6), справа девиз на плашке, подпись, имя,
 * один золотой разделитель, абзац и 3 строки капсом. Мобайл: фото сверху.
 * textShort - короткий текст для мобайла (на /about), без него везде полный.
 */
export function Founder({ nameAs = "h3", textShort }: { nameAs?: "h2" | "h3"; textShort?: string[] }) {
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
        {/* девиз над именем - выделен золотой плашкой (как маркер), при переносе плашка повторяется на каждой строке */}
        <p className="t-h3 mb-8 leading-[1.5]">
          <span className="bg-accent px-1.5 py-0.5 text-on-accent [box-decoration-break:clone] [-webkit-box-decoration-break:clone]">{f.motto}</span>
        </p>
        <p className="t-label text-ink-soft">{f.label}</p>
        <Heading as={nameAs} text={f.name} className="t-founder mt-4" />
        <div aria-hidden="true" className="rule-gold mx-auto my-7 w-[120px] max-w-full md:mx-0" />
        {textShort && (
          <FadeReveal childSelector="p" className="flex flex-col gap-[18px] md:hidden">
            {textShort.map((p) => (
              <p key={p} className="t-body text-ink-soft">
                {p}
              </p>
            ))}
          </FadeReveal>
        )}
        <FadeReveal as="p" className={`t-body max-w-[52ch] text-ink-soft ${textShort ? "max-md:hidden" : ""}`}>
          {f.text}
        </FadeReveal>
        {/* мобайл: строки регалий уже колонки описания (300px), переносы ровные */}
        <FadeReveal as="ul" childSelector="li" stagger={0.08} className="m-center mt-7 flex flex-col gap-3 max-md:mx-auto max-md:w-full max-md:max-w-[300px]">
          {f.roles.map((r) => (
            <li key={r} className="t-lead font-heading font-light uppercase max-md:[text-wrap:balance]">
              {r}
            </li>
          ))}
        </FadeReveal>
      </div>
    </div>
  );
}

/** Команда: сетка 3 колонки (планшет и мобайл 2). Карточки не кликабельные, фото чуть увеличивается при наведении. */
export function TeamGrid({ withFacts = false, nameAs = "h3" }: { withFacts?: boolean; nameAs?: "h2" | "h3" }) {
  const Name = nameAs;
  const withPhoto = site.teachers.filter((t) => hasPhoto(t.image));
  // пока нет портрета - текстовая карточка (имя, роль, факты) вместо пустой рамки
  const noPhoto = site.teachers.filter((t) => !hasPhoto(t.image));
  return (
    <>
    <BlurIn as="ul" childSelector="li" className="grid-odd-center grid grid-cols-2 gap-card-rows lg:grid-cols-3">
      {withPhoto.map((t) => (
        <li key={t.id} id={t.id} className="anchor photo-card-host m-center flex flex-col">
          <div className="photo-card aspect-[4/5] w-full bg-surface">
            <div className="photo-card__zoom">
              <Image
                src={t.image}
                alt={t.name}
                fill
                sizes="(min-width: 1024px) 33vw, 50vw"
                data-blur-scale=""
                className="content-img object-cover"
                style={{ objectPosition: t.imagePosition }}
              />
            </div>
          </div>
          <Name className="t-h3 mt-4">{t.name}</Name>
          <p className="t-label mt-1.5 text-ink-soft">{t.role}</p>
          {withFacts && (
            <ul className="mt-3 flex flex-col gap-1">
              {t.facts.map((x) => (
                <li key={x} className="t-small text-ink-soft">
                  {x}
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </BlurIn>
    {noPhoto.length > 0 && (
      <BlurIn as="ul" childSelector="li" className="mt-[var(--card-gap)] grid grid-cols-1 gap-card md:grid-cols-3">
        {noPhoto.map((t) => (
          <li key={t.id} className="m-center flex flex-col rounded-card bg-surface p-card">
            <Name className="t-h3">{t.name}</Name>
            <p className="t-label mt-1.5 text-ink-soft">{t.role}</p>
            <ul className="mt-3 flex flex-col gap-1">
              {t.facts.map((x) => (
                <li key={x} className="t-small text-ink-soft">
                  {x}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </BlurIn>
    )}
    </>
  );
}

/** Преподаватели под блоком основателя: заголовок по центру (отступ сверху как между секциями) и сетка карточек. */
export function TeamList({ withFacts = false }: { withFacts?: boolean }) {
  return (
    <>
      <Heading text={site.teachersSection.teamTitle} className="t-h2 mx-auto mt-[var(--section-y)] text-center" />
      <div className="after-h2">
        <TeamGrid withFacts={withFacts} />
      </div>
    </>
  );
}

/** Главная - «Команда профессионалов»: основатель + сетка из 6 преподавателей + ссылка на всю команду. */
export function TeamSection({ className = "" }: { className?: string }) {
  return (
    <section id="team" className={`section ${className}`}>
      <div className="container-x">
        <Heading text={site.teachersSection.title} className="t-h2" />
        <div className="after-h2">
          <Founder />
        </div>
        <TeamList />
        <div className="mt-cta flex justify-center md:justify-start">
          <Button variant="link" href="/teachers">
            {site.ui.allTeam}
          </Button>
        </div>
      </div>
    </section>
  );
}
