import { site } from "@/content/site";
import { pageMeta } from "@/lib/meta";
import { PageHero } from "@/components/sections/PageHero";
import { Founder, TeamGrid } from "@/components/sections/Team";
import { Cta } from "@/components/sections/Contacts";

export const metadata = pageMeta("teachers", "/teachers");

export default function TeachersPage() {
  const p = site.pages.teachers;
  return (
    <>
      <PageHero title={p.title} image={p.image} imageAlt={p.imageAlt} imagePosition={p.imagePosition} />
      <section className="section">
        <div className="container-x">
          <Founder nameAs="h2" />
          <div className="mt-block">
            <TeamGrid withFacts />
          </div>
        </div>
      </section>
      <Cta />
    </>
  );
}
