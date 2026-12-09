import type { Step } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { BlurIn } from "@/components/motion/BlurIn";
import { FadeReveal } from "@/components/motion/FadeReveal";

export function Steps({ title, steps, className = "section" }: { title: string; steps: Step[]; className?: string }) {
  return (
    <section className={className}>
      <div className="container-x">
        <Heading text={title} className="t-h2" />
        <BlurIn
          as="ol"
          childSelector="li"
          stagger={0.1}
          className="after-h2 grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-5 lg:grid-cols-12 lg:gap-6"
        >
          {steps.map((step) => (
            <li key={step.num} className="m-center flex flex-col border-t border-line pt-6 lg:col-span-3">
              <div className="t-num">{step.num}</div>
              <h3 className="t-h3 mt-6 md:mt-10">{step.title}</h3>
              <FadeReveal as="p" className="t-body mt-3 max-w-[46ch] text-ink-soft">
                {step.text}
              </FadeReveal>
            </li>
          ))}
        </BlurIn>
      </div>
    </section>
  );
}
