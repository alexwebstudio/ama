import Image from "next/image";
import { site } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { BlurIn } from "@/components/motion/BlurIn";
import { ShowLink } from "@/components/shows/ShowLink";

/** IQ Collection на «Достижениях»: одна широкая карточка в стиле карточек показов с логотипом на его родном фоне, открывает попап. */
export function Collection() {
  const c = site.collection;
  return (
    <section id={c.id} className="section">
      <div className="container-x">
        <Heading text={c.title} className="t-h2" />
        <BlurIn className="after-h2">
          <ShowLink id={c.id} anchor={false} className="photo-card-host group block">
            <div className="photo-card aspect-[4/3] md:aspect-[3/1]" style={{ background: c.logoBg }}>
              <div className="photo-card__zoom">
                {/* мобайл: снизу место под подпись */}
                <span className="absolute inset-x-5 top-5 bottom-[calc(2*var(--fs-h3)*1.2+36px)] md:inset-y-[11%]">
                  <Image src={c.logo} alt="" fill unoptimized className="object-contain" />
                </span>
              </div>
              <span aria-hidden="true" className="pcard-arrow">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 17 17 7M9 7h8v8" />
                </svg>
              </span>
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
