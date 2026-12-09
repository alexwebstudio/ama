import Image from "next/image";
import Link from "next/link";
import { site, showHref, type Show } from "@/content/site";
import { Heading } from "@/components/ui/Heading";
import { Button } from "@/components/ui/Button";
import { BlurIn } from "@/components/motion/BlurIn";

/** Карточка показа: фото 3:4, номер, название, золотая линия, город. Ведёт на страницу показа. */
export function ShowCard({ show, headingAs = "h3" }: { show: Show; headingAs?: "h2" | "h3" }) {
  const Title = headingAs;
  return (
    <Link href={showHref(show.id)} className="photo-card-host group block">
      <div className="photo-card aspect-[3/4] bg-surface">
        <div className="photo-card__zoom">
          <Image
            src={show.images[1]}
            alt={show.title}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            data-blur-scale=""
            className="content-img object-cover"
          />
        </div>
      </div>
      <div className="m-center mt-4">
        <span className="t-num text-ink-soft">{show.num}</span>
        <Title className="t-h3 mt-1">{show.title}</Title>
        <div aria-hidden="true" className="rule-gold mx-auto mt-3 w-16 md:mx-0 md:w-[120px]" />
        <p className="t-label mt-3 text-ink-soft">{show.place}</p>
      </div>
    </Link>
  );
}

/** Мобайл: показ = 1 большое фото + 2 маленьких, под ними название и город. */
function ShowMobile({ show }: { show: Show }) {
  return (
    <Link href={showHref(show.id)} className="block">
      <div className="photo-card aspect-[4/3] bg-surface">
        <Image src={show.images[0]} alt={show.title} fill sizes="calc(100vw - 40px)" className="content-img object-cover" />
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {show.images.slice(1, 3).map((src, i) => (
          <div key={`${i}-${src}`} className="photo-card aspect-square bg-surface">
            <Image src={src} alt="" fill sizes="50vw" className="content-img object-cover" />
          </div>
        ))}
      </div>
      <div className="m-center mt-4">
        <span className="t-num text-ink-soft">{show.num}</span>
        <h3 className="t-h3 mt-1">{show.title}</h3>
        <p className="t-label mt-2 text-ink-soft">{show.place}</p>
      </div>
    </Link>
  );
}

/**
 * Наши ученики на международных подиумах - компактно, без переключателей.
 * Заголовок, рядом кнопка «Все достижения» (с 768px - справа, мобайл - под заголовком).
 * Ниже 4 показа «лесенкой»: каждая следующая карточка ниже на шаг (десктоп - 48px, мобайл/планшет - через одну).
 * Карточка ведёт на страницу показа /achievements/[id].
 */
export function Shows() {
  const { showsSection, shows } = site;
  return (
    <section id="shows" className="section">
      <div className="container-x">
        <div className="flex flex-col items-center gap-8 md:flex-row md:items-end md:justify-between md:gap-10">
          <Heading text={showsSection.title} className="t-h2 md:m-0" />
          <Button href="/achievements" className="btn-main shrink-0 md:w-auto">
            {site.ui.allAchievements}
          </Button>
        </div>

        <ul className="after-h2 flex flex-col gap-14 md:hidden">
          {shows.map((show) => (
            <li key={show.id}>
              <ShowMobile show={show} />
            </li>
          ))}
        </ul>

        <BlurIn
          as="ul"
          childSelector="li"
          stagger={0.12}
          className="after-h2 hidden grid-cols-2 md:grid gap-x-3 gap-y-8 md:gap-x-4 lg:grid-cols-4 lg:items-start"
        >
          {shows.map((show, i) => (
            <li key={show.id} className={i % 2 === 1 ? "md:mt-16 lg:mt-0" : ""}>
              <div style={{ ["--step" as string]: i }} className="lg:mt-[calc(var(--step)*48px)]">
                <ShowCard show={show} />
              </div>
            </li>
          ))}
        </BlurIn>
      </div>
    </section>
  );
}
