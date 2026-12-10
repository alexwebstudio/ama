import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { programById, serviceById, site, teacherById, type Program, hasPhoto, isRealPhoto } from "@/content/site";
import { formatTenge, nbHyphen } from "@/lib/format";
import { PageHero } from "@/components/sections/PageHero";
import { Steps } from "@/components/sections/Steps";
import { ForWhom } from "@/components/sections/AboutBlocks";
import { ProgramCards } from "@/components/sections/ProgramCards";
import { Heading } from "@/components/ui/Heading";
import { DashList } from "@/components/ui/DashList";
import { BookButton } from "@/components/ui/Button";
import { FadeReveal } from "@/components/motion/FadeReveal";
import { BlurIn } from "@/components/motion/BlurIn";

type Props = { params: Promise<{ slug: string }> };

const t = site.programsPage;

export function generateStaticParams() {
  return site.programs.map((p) => ({ slug: p.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = programById((await params).slug);
  if (!p) return {};
  const title = t.seoTitle(p.title);
  const description = t.seoDescription(p.title, p.caption);
  const path = `/programs/${p.id}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, images: [{ url: isRealPhoto(p.image) ? p.image : site.seo.ogImage }] },
  };
}

/** О программе: десктоп - текст слева, фото справа; мобайл - текст по центру, фото под ним. */
function AboutProgram({ p }: { p: Program }) {
  const photo = hasPhoto(p.aboutImage);
  return (
    <section className="section">
      <div className="container-x">
        <div className="grid-x items-start gap-y-10">
          <div className={`m-center col-span-4 md:col-span-8 lg:col-start-1 ${photo ? "lg:col-end-6" : "lg:col-end-10"}`}>
            <Heading text={t.aboutTitle} className="t-h2" />
            <FadeReveal childSelector="p" className={`after-h2 flex flex-col gap-[18px] ${photo ? "md:max-w-[46ch]" : "md:max-w-[68ch]"}`}>
              {p.about.map((x) => (
                <p key={x} className="t-body">
                  {x}
                </p>
              ))}
            </FadeReveal>
          </div>
          {photo && (
          <BlurIn className="relative col-span-4 aspect-[4/3] overflow-hidden rounded-card bg-surface md:col-span-8 md:aspect-[3/2] lg:col-start-7 lg:col-end-13 lg:aspect-[4/3]">
            <Image
              src={p.aboutImage}
              alt={p.aboutImageAlt}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              data-blur-scale=""
              className="content-img object-cover"
            />
          </BlurIn>
          )}
        </div>
      </div>
    </section>
  );
}

/** Чему научится: список в 2 колонки с 768px (мобайл - по центру). */
function Learn({ p }: { p: Program }) {
  return (
    <section className="section">
      <div className="container-x">
        <Heading text={t.learnTitle} className="t-h2" />
        <div className="m-center after-h2">
          <DashList items={p.learn} className="gap-4 md:grid md:grid-cols-2 md:gap-x-6" />
        </div>
      </div>
    </section>
  );
}

/** Результат: 3-4 пункта крупно, между ними тонкие золотые линии. */
function Results({ p }: { p: Program }) {
  return (
    <section className="section">
      <div className="container-x">
        <div className="grid-x gap-y-8">
          <Heading text={t.resultTitle} className="t-h2 col-span-4 md:col-span-8 lg:col-start-1 lg:col-end-5" />
          <FadeReveal as="ul" childSelector="li" stagger={0.08} className="m-center col-span-4 md:col-span-8 lg:col-start-6 lg:col-end-13">
            {p.results.map((r, i) => (
              <li key={r}>
                {i > 0 && <div aria-hidden="true" className="rule-gold" />}
                <p className="t-h3 py-6 font-light">{r}</p>
              </li>
            ))}
          </FadeReveal>
        </div>
      </div>
    </section>
  );
}

/** Преподаватель направления: мини-карточки (фото, имя, роль). Мобайл: фото над именем, по центру. */
function Teachers({ p }: { p: Program }) {
  const list = p.teacherIds.map(teacherById).filter((x) => x !== undefined);
  return (
    <section className="section">
      <div className="container-x">
        <Heading text={list.length > 1 ? t.teachersTitle : t.teacherTitle} className="t-h2" />
        <BlurIn as="ul" childSelector="li" stagger={0.08} className="after-h2 grid grid-cols-1 gap-card-rows md:grid-cols-2 lg:grid-cols-3">
          {list.map((x) => (
            <li key={x.name} className="m-center flex flex-col items-center gap-5 md:flex-row">
              {hasPhoto(x.image) && (
                <div className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-card bg-surface md:w-28">
                  <Image src={x.image} alt={x.name} fill sizes="112px" className="content-img object-cover" style={{ objectPosition: x.imagePosition }} />
                </div>
              )}
              <div>
                <h3 className="t-h3">{x.name}</h3>
                <p className="t-label mt-1.5 text-ink-soft">{x.role}</p>
              </div>
            </li>
          ))}
        </BlurIn>
      </div>
    </section>
  );
}

/** Стоимость: компактная строка + кнопка пробного. */
function PriceRow() {
  const month = serviceById("month");
  return (
    <section className="section">
      <div className="container-x">
        <Heading text={t.priceTitle} className="t-h2" />
        <div className="after-h2 flex flex-col items-center gap-6 border-y border-line py-8 text-center md:flex-row md:items-center md:justify-between md:text-left">
          <p className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 md:justify-start">
            <span className="t-label text-ink-soft">{t.priceLabel} ·</span>
            <span className="t-price">{month ? formatTenge(month.price) : ""}</span>
            <span className="t-label text-ink-soft">{site.ui.perMonth}</span>
          </p>
          <BookButton service="trial" className="btn-main md:w-auto">
            {site.ui.signUpTrial}
          </BookButton>
        </div>
      </div>
    </section>
  );
}

export default async function ProgramPage({ params }: Props) {
  const p = programById((await params).slug);
  if (!p) notFound();
  const i = site.programs.findIndex((x) => x.id === p.id);
  const others = [1, 2, 3].map((k) => site.programs[(i + k) % site.programs.length]);
  return (
    <>
      <PageHero
        title={nbHyphen(p.title)}
        caption={p.caption}
        crumbs={[{ label: site.ui.programsShort, href: "/programs" }]}
        image={p.heroImage ?? p.image}
        imageAlt={p.imageAlt}
        imagePosition={p.heroImagePosition ?? p.imagePosition}
      />
      <AboutProgram p={p} />
      <Learn p={p} />
      <Steps title={t.lessonTitle} steps={p.lesson} className="section" />
      <ForWhom title={t.forWhomTitle} />
      <Results p={p} />
      <Teachers p={p} />
      <PriceRow />
      <section className="section">
        <div className="container-x">
          <Heading text={t.otherTitle} className="t-h2" />
          <div className="after-h2">
            <ProgramCards programs={others} headingAs="h3" />
          </div>
        </div>
      </section>
    </>
  );
}
