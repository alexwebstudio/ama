import { site } from "@/content/site";
import { pageMeta } from "@/lib/meta";
import { Breadcrumbs } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/sections/PageHero";
import { Founder, TeamList } from "@/components/sections/Team";
import { Cta } from "@/components/sections/Contacts";

export const metadata = pageMeta("teachers", "/teachers");

export default function TeachersPage() {
  const p = site.pages.teachers;
  return (
    <>
      <Breadcrumbs items={[[site.pages.teachers.title, "/teachers"]]} />
      <PageHero title={p.title} image={p.image} imageAlt={p.imageAlt} imagePosition={p.imagePosition} imageMobile={p.imageMobile} />
      <section className="section">
        <div className="container-x">
          <Founder nameAs="h2" />
          <TeamList withFacts />
        </div>
      </section>
      <Cta />
    </>
  );
}
