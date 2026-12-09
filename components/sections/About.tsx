import Image from "next/image";
import { site } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { FadeReveal } from "@/components/motion/FadeReveal";
import { BlurIn } from "@/components/motion/BlurIn";
import { Button } from "@/components/ui/Button";
import { StatsRow } from "@/components/ui/StatsRow";

/**
 * Второй блок. Десктоп: текст слева (до 600px) по центру высоты фото; фото 3:2 справа (7-12), ниже 4 цифры.
 * Мобайл: текст и ссылка по центру, под ними фото, цифры 2×2.
 */
export function About() {
  const { about } = site;
  return (
    <section id="about" className="section">
      <div className="container-x">
        <Heading text={about.title} className="t-h2 mx-auto max-w-[1100px] md:text-center" />

        <div className="grid-x after-h2 items-start gap-y-10 lg:items-center">
          <FadeReveal
            childSelector="p"
            className="m-center col-span-4 flex flex-col gap-[18px] pt-2 md:col-span-6 md:max-w-[46ch] lg:order-1 lg:col-start-1 lg:col-end-7 lg:max-w-[600px] lg:pt-0"
          >
            {/* мобайл - 2 коротких абзаца, с 768px - полный текст */}
            {about.short.map((p) => (
              <p key={p} className="t-body about-text md:hidden">
                {p}
              </p>
            ))}
            {about.paragraphs.map((p) => (
              <p key={p} className="t-body about-text hidden md:block">
                {p}
              </p>
            ))}
            <Button variant="link" href="/about" className="mt-2 self-center md:mt-4 md:self-start">
              {site.ui.aboutMore}
            </Button>
          </FadeReveal>
          <BlurIn className="relative col-span-4 aspect-[4/3] overflow-hidden rounded-card bg-surface md:col-span-8 md:aspect-[3/2] lg:order-2 lg:col-start-7 lg:col-end-13">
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

        <StatsRow stats={about.stats} className="mt-16 md:mt-[120px]" />
      </div>
    </section>
  );
}
