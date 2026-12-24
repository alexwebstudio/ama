import { site } from "@/content/site";
import { pageMeta } from "@/lib/meta";
import { Breadcrumbs, ProgramsLd } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/sections/PageHero";
import { ProgramCards } from "@/components/sections/ProgramCards";
import { Schedule } from "@/components/sections/Schedule";
import { Prices } from "@/components/sections/Prices";
import { ProgramPopups } from "@/components/programs/ProgramPopups";
import { Cta } from "@/components/sections/Contacts";

export const metadata = pageMeta("programs", "/programs");

export default function ProgramsPage() {
  const p = site.pages.programs;
  return (
    <>
      <Breadcrumbs items={[[site.pages.programs.title, "/programs"]]} />
      <ProgramsLd />
      <PageHero title={p.title} image={p.image} imageAlt={p.imageAlt} imagePosition={p.imagePosition} imageMobile={p.imageMobile} />
      <section className="section">
        <div className="container-x">
          <ProgramCards />
        </div>
      </section>
      <Schedule />
      <Prices />
      <Cta />
      <ProgramPopups />
    </>
  );
}
