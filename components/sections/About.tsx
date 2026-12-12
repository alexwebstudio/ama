import Image from "next/image";
import { site } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { FadeReveal } from "@/components/motion/FadeReveal";
import { BlurIn } from "@/components/motion/BlurIn";
import { Button } from "@/components/ui/Button";

/**
 * Второй блок «Открой в себе модель» (слоган с афиши).
 * Мобайл и планшет: текст по центру → фото → 4 преимущества (2×2).
 * Десктоп (с 1024px): слева текст, справа фото, снизу 4 преимущества в ряд.
 */
export function About() {
  const { about } = site;
  return (
    <section id="about" className="section">
      <div className="container-x">
        <div className="grid-x gap-y-[var(--block-gap)] lg:items-stretch">
          <div className="col-span-4 flex flex-col items-center text-center md:col-span-8 lg:col-span-6 lg:items-start lg:text-left">
            <Heading text={about.title} className="t-h2 text-center lg:text-left" />
            {/* мобайл: короткий текст, полный - на /about; с 768px - полный, как было */}
            <FadeReveal childSelector="p" className="after-h2 flex max-w-[640px] flex-col gap-[18px]">
              {about.paragraphsShort.map((p) => (
                <p key={p} className="t-body about-text text-center md:hidden">
                  {p}
                </p>
              ))}
              {about.paragraphs.map((p) => (
                <p key={p} className="t-body about-text text-center max-md:hidden lg:text-left">
                  {p}
                </p>
              ))}
            </FadeReveal>
            <div className="mt-cta">
              <Button variant="link" href="/about">
                {about.cta}
              </Button>
            </div>
          </div>
          <BlurIn className="relative col-span-4 aspect-[4/3] overflow-hidden rounded-card bg-surface md:col-span-8 md:aspect-[3/2] lg:col-start-7 lg:col-end-13 lg:aspect-auto lg:min-h-[480px]">
            <Image
              src={about.image}
              alt={about.imageAlt}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              data-blur-scale=""
              className="content-img object-cover"
              style={{ objectPosition: about.imagePosition }}
            />
          </BlurIn>
        </div>

        <FadeReveal as="ul" childSelector="li" stagger={0.08} className="mt-block grid grid-cols-2 gap-card lg:grid-cols-4">
          {about.advantages.map((a) => (
            <li key={a.title} className="flex flex-col items-center rounded-card bg-surface p-card text-center">
              <h3 className="advantage-title">{a.title}</h3>
              <p className="t-small mt-3 text-ink-soft">{a.text}</p>
            </li>
          ))}
        </FadeReveal>
      </div>
    </section>
  );
}
