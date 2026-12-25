import { site } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { BookButton } from "@/components/ui/Button";
import { GroupPhoto } from "@/components/ui/GroupPhoto";
import { FadeReveal } from "@/components/motion/FadeReveal";

/** «Для кого»: 3 карточки групп, фото на весь фон (лица сверху, текст под ними на затемнении). Кнопка «Записать» открывает форму с уже выбранной группой. */
export function ForWhom({ className = "section" }: { className?: string }) {
  const { forWhom } = site;
  return (
    <section id="for-whom" className={className}>
      <div className="container-x">
        <Heading text={forWhom.title} className="t-h2" />
        <FadeReveal as="ul" childSelector="li" stagger={0.08} className="after-h2 grid grid-cols-1 gap-card md:grid-cols-3">
          {forWhom.cards.map((c) => (
            <li key={c.group} className="group-card m-center flex flex-col rounded-card p-card">
              <GroupPhoto group={c.group} />
              <h3 className="t-h3">{c.title}</h3>
              <div aria-hidden="true" className="rule-gold mx-auto mt-4 w-16 md:mx-0" />
              <p className="t-body mt-4 opacity-85">
                {c.lines[0]}
                <br />
                {c.lines[1]}
              </p>
              <div className="mt-6 md:mt-auto md:pt-6">
                <BookButton service="trial" group={c.group} className="btn-main md:w-auto">
                  {forWhom.cta}
                </BookButton>
              </div>
            </li>
          ))}
        </FadeReveal>
      </div>
    </section>
  );
}
