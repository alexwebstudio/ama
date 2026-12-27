import Image from "next/image";
import { site } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { BlurIn } from "@/components/motion/BlurIn";
import { ShowLink } from "@/components/shows/ShowLink";

/** IQ Collection на «Достижениях»: одна широкая карточка, логотип по центру над текстом. Открывает попап коллекции. */
export function Collection() {
  const c = site.collection;
  return (
    <section id={c.id} className="section">
      <div className="container-x">
        <Heading text={c.title} className="t-h2" />
        <BlurIn className="after-h2">
          <ShowLink id={c.id} anchor={false} className="photo-card-host group block">
            <div className="photo-card flex aspect-square flex-col border border-accent bg-surface md:aspect-[5/2] lg:aspect-[3/1]">
              {/* снизу на 4px меньше: их добавляет высота строки заголовка, отступы до рисунка одинаковые */}
              <div className="relative mx-5 mt-[38px] mb-[34px] min-h-0 flex-1 md:mt-[26px] md:mb-[22px] lg:mt-[34px] lg:mb-[30px]">
                <div className="photo-card__zoom">
                  <Image src={c.logo} alt="" fill unoptimized className="object-contain" />
                </div>
              </div>
              <div className="px-5 pb-5 md:px-6 md:pb-6 lg:px-8 lg:pb-8">
                <h3 className="t-h3">{c.title}</h3>
                <p className="t-body mt-1 text-ink-soft">{c.caption}</p>
              </div>
            </div>
          </ShowLink>
        </BlurIn>
      </div>
    </section>
  );
}
