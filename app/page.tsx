import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { ForWhom } from "@/components/sections/ForWhom";
import { Schedule } from "@/components/sections/Schedule";
import { ProgramsGrid } from "@/components/sections/ProgramsGrid";
import { Why } from "@/components/sections/Why";
import { Prices } from "@/components/sections/Prices";
import { Faq } from "@/components/sections/Faq";
import { ProgramPopups } from "@/components/programs/ProgramPopups";
import { ContactsHome, Cta } from "@/components/sections/Contacts";
import { ProgramsLd } from "@/components/seo/JsonLd";

/**
 * Главная: одни и те же блоки в одном порядке на мобайле и десктопе (итерация 26).
 * Команда, показы и форма записи - на своих страницах (/teachers, /achievements, /contacts). Отступы - .home-flow в globals.css.
 * Отзывы сняты с главной: components/sections/Reviews.tsx, вернуть - поставить <Reviews /> перед <Faq />.
 */
export default function Home() {
  return (
    <>
      <div className="home-flow">
        <Hero />
        <About />
        <ForWhom />
        <ProgramsGrid />
        <Schedule />
        <Prices tariffsOnMobile />
        <Why />
        <Faq />
        <ContactsHome />
        <Cta id="signup" />
      </div>
      <ProgramPopups />
      {/* тексты попапов программ - ещё и в разметке schema.org */}
      <ProgramsLd />
    </>
  );
}
