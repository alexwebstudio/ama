import { site } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { BlurIn } from "@/components/motion/BlurIn";
import { ShowLink } from "@/components/shows/ShowLink";
import { LookPhotos } from "@/components/collection/LookPhotos";

/** «Наша коллекция» на «Достижениях»: одна широкая карточка в стиле карточек показов, открывает попап коллекции. */
export function Collection() {
  const c = site.collection;
  return (
    <section id={c.id} className="section">
      <div className="container-x">
        <Heading text={c.title} className="t-h2" />
        <BlurIn className="after-h2">
          <ShowLink id={c.id} anchor={false} className="photo-card-host group block">
            <div className="photo-card aspect-[4/3] bg-surface md:aspect-[3/1]">
              <div className="photo-card__zoom">
                <LookPhotos mobileTwo sizes="(min-width: 768px) 25vw, 50vw" className="absolute inset-0 grid auto-cols-fr grid-flow-col gap-px bg-accent" />
              </div>
              <span aria-hidden="true" className="pcard-arrow">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 17 17 7M9 7h8v8" />
                </svg>
              </span>
              <span aria-hidden="true" className="show-shade md:hidden" />
              <div className="show-body md:hidden">
                <h3 className="t-h3">{c.caption}</h3>
              </div>
            </div>
            <div className="mt-4 max-md:hidden">
              <h3 className="t-h3">{c.caption}</h3>
              <div aria-hidden="true" className="rule-gold mt-3 w-[120px]" />
            </div>
          </ShowLink>
        </BlurIn>
      </div>
    </section>
  );
}
