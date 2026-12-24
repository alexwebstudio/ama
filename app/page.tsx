import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { ForWhom } from "@/components/sections/ForWhom";
import { Schedule } from "@/components/sections/Schedule";
import { ProgramsGrid } from "@/components/sections/ProgramsGrid";
import { Shows } from "@/components/sections/Shows";
import { TeamSection } from "@/components/sections/Team";
import { OnlyDesktop, OnlyMobile } from "@/components/ui/Only";
import { Why } from "@/components/sections/Why";
import { Prices } from "@/components/sections/Prices";
import { Reviews } from "@/components/sections/Reviews";
import { Faq } from "@/components/sections/Faq";
import { ProgramPopups } from "@/components/programs/ProgramPopups";
import { ShowPopups } from "@/components/shows/ShowPopups";
import { Contacts, Cta } from "@/components/sections/Contacts";
import { BookingSection } from "@/components/sections/BookingSection";
import { ProgramsLd, ShowsLd } from "@/components/seo/JsonLd";

export default function Home() {
  // мобайл: порядок блоков через CSS order (.home-flow в globals.css), на десктопе - как в разметке
  return (
    <>
    <div className="home-flow">
      <Hero />
      <About />
      {/* «Для кого», подиумы и отзывы на мобайле скрыты (итерация 21): вернуть - убрать OnlyDesktop и max-md:hidden */}
      <OnlyDesktop>
        <ForWhom className="section max-md:hidden" />
      </OnlyDesktop>
      <Schedule />
      <ProgramsGrid />
      <OnlyDesktop>
        <Shows className="section max-md:hidden" />
      </OnlyDesktop>
      {/* команда на мобайле не показывается (есть страница «Преподаватели») */}
      <OnlyDesktop>
        <TeamSection className="max-md:hidden" />
      </OnlyDesktop>
      <Why />
      <Prices />
      <OnlyDesktop>
        <Reviews className="section overflow-x-clip max-md:hidden" />
      </OnlyDesktop>
      <Faq />
      {/* мобайл: вместо формы карточка с кнопкой «Записаться», после контактов (порядок в .home-flow) */}
      <OnlyDesktop>
        <BookingSection className="max-md:hidden" />
      </OnlyDesktop>
      <Contacts shortOnMobile />
      <OnlyMobile>
        <Cta id="signup" className="md:hidden" />
      </OnlyMobile>
    </div>
    <ProgramPopups />
    <ShowPopups />
    {/* тексты попапов программ и показов - ещё и в разметке schema.org */}
    <ProgramsLd />
    <ShowsLd />
    </>
  );
}
