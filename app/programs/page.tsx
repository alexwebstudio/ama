import { site } from "@/content/site";
import { pageMeta } from "@/lib/meta";
import { Breadcrumbs, JsonLd } from "@/components/seo/JsonLd";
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
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: site.programs.map((x, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Course",
              name: x.title,
              description: x.short,
              url: `${site.brand.url}/programs#${x.id}`,
              inLanguage: "ru",
              provider: { "@type": "EducationalOrganization", name: site.brand.name, url: site.brand.url },
            },
          })),
        }}
      />
      <PageHero title={p.title} image={p.image} imageAlt={p.imageAlt} imagePosition={p.imagePosition} />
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
