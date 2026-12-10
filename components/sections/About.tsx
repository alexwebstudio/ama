import { site } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { FadeReveal } from "@/components/motion/FadeReveal";
import { Button } from "@/components/ui/Button";

/**
 * Второй блок «Открой в себе модель» (слоган с афиши). Всё по центру: H2, 3 абзаца и кнопка в колонке 640px
 * (мобайл - на всю ширину контейнера). Ниже 4 преимущества: мобайл 2×2, десктоп 4 в ряд, без крупных цифр.
 */
export function About() {
  const { about } = site;
  return (
    <section id="about" className="section">
      <div className="container-x text-center">
        <Heading text={about.title} className="t-h2 mx-auto text-center" />

        <FadeReveal childSelector="p" className="after-h2 mx-auto flex max-w-[640px] flex-col gap-[18px]">
          {about.paragraphs.map((p) => (
            <p key={p} className="t-body about-text text-center">
              {p}
            </p>
          ))}
        </FadeReveal>
        <div className="mt-cta flex justify-center">
          <Button variant="link" href="/about">
            {about.cta}
          </Button>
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
