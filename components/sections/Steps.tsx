import type { Step } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { BlurIn } from "@/components/motion/BlurIn";
import { FadeReveal } from "@/components/motion/FadeReveal";

/** tight - «Подход к обучению» на /about: на мобайле пункты плотнее и ровнее (на страницах программ без изменений). */
export function Steps({ title, steps, className = "section", tight = false }: { title: string; steps: Step[]; className?: string; tight?: boolean }) {
  return (
    <section className={className}>
      <div className="container-x">
        <Heading text={title} className="t-h2" />
        <BlurIn
          as="ol"
          childSelector="li"
          stagger={0.1}
          className={`after-h2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 ${tight ? "gap-y-8 md:gap-card-rows" : "gap-card-rows"}`}
        >
          {steps.map((step) => (
            <li key={step.num} className="m-center flex flex-col border-t border-line pt-6 lg:col-span-3">
              <div className="t-num">{step.num}</div>
              <h3 className={`t-h3 md:mt-10 ${tight ? "mt-3" : "mt-6"}`}>{step.title}</h3>
              <FadeReveal as="p" className="t-body mt-3 max-w-[46ch] text-ink-soft max-md:mx-auto">
                {step.textShort ? (
                  <>
                    <span className="md:hidden">{step.textShort}</span>
                    <span className="max-md:hidden">{step.text}</span>
                  </>
                ) : (
                  step.text
                )}
              </FadeReveal>
            </li>
          ))}
        </BlurIn>
      </div>
    </section>
  );
}
