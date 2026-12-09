import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { showById, showHref, site } from "@/content/site";
import { PageHero } from "@/components/sections/PageHero";
import { ShowCard } from "@/components/sections/Shows";
import { Cta } from "@/components/sections/Contacts";
import { Heading } from "@/components/ui/Heading";
import { BlurIn } from "@/components/motion/BlurIn";

type Props = { params: Promise<{ id: string }> };

const t = site.showPage;

export function generateStaticParams() {
  return site.shows.map((s) => ({ id: s.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = showById((await params).id);
  if (!s) return {};
  const title = t.seoTitle(s.title);
  const description = t.seoDescription(s.title, s.place);
  const path = showHref(s.id);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, images: [{ url: s.images[1] }] },
  };
}

/** Страница одного показа: hero с фото показа, галерея (2 колонки на мобайле, 4 на десктопе), другие показы, CTA. */
export default async function ShowPage({ params }: Props) {
  const show = showById((await params).id);
  if (!show) notFound();
  const others = site.shows.filter((s) => s.id !== show.id);
  return (
    <>
      <PageHero
        title={show.title}
        caption={show.place}
        crumbs={[{ label: site.pages.achievements.title, href: "/achievements" }]}
        image={show.heroImage ?? site.pages.achievements.image}
        imageAlt={show.title}
        imagePosition={show.heroImage ? "50% 25%" : site.pages.achievements.imagePosition}
      />

      <section className="section">
        <div className="container-x">
          <Heading text={t.galleryTitle} className="t-h2" />
          <div aria-hidden="true" className="rule-gold mx-auto mt-6 w-[120px] md:mx-0" />
          <BlurIn as="ul" childSelector="li" className="after-h2 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
            {show.gallery.map((src, i) => (
              <li key={`${i}-${src}`} className="relative aspect-[4/5] overflow-hidden rounded-card bg-surface">
                <Image
                  src={src}
                  alt={`${show.title}, ${site.ui.photoOf(i + 1, show.gallery.length)}`}
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  data-blur-scale=""
                  className="content-img object-cover"
                />
              </li>
            ))}
          </BlurIn>
        </div>
      </section>

      <section className="section pt-0 md:pt-0 lg:pt-0">
        <div className="container-x">
          <Heading text={t.otherTitle} className="t-h2" />
          <BlurIn as="ul" childSelector="li" stagger={0.12} className="after-h2 grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-4 lg:grid-cols-3">
            {others.map((s) => (
              <li key={s.id}>
                <ShowCard show={s} />
              </li>
            ))}
          </BlurIn>
        </div>
      </section>

      <Cta />
    </>
  );
}
